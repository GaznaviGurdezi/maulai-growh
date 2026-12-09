import express, { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import type { DatabaseSync } from "node:sqlite";
import {
  checkAuthLockout,
  cleanEnvVar,
  clearAuthFailures,
  generateRecoveryCodes,
  getAdminMailerProvider,
  isAdminMailerConfigured,
  isValidAdminEmail,
  normalizeAdminEmail,
  recordAuthFailure,
  safeCompare,
  validateStrongPassword,
} from "./langarAdminSecurity";
import {
  buildDonationReceiptEmailContent,
  buildPackageDetailsFromOfflineCashRow,
  escapeHtmlForEmail,
  extractPackageDetailsFromDonationRow,
  generateOfficialReceiptPdf,
} from "./receiptPdf";
import {
  generateOfflineCashAdminBriefPdf,
  generateOfflineCashDonorSlipPdf,
} from "./offlineCashPdf";
import { createDegCustomPackageService } from "./degCustomPackageService";
import {
  getWritableUploadsDir,
  isServerlessRuntime,
  signStatelessAdminToken,
  verifyStatelessAdminToken,
} from "./runtimePaths";

const HOURS_24_MS = 24 * 60 * 60 * 1000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_WHATSAPP_AUTO_ATTEMPTS = 4;
const WHATSAPP_RETRY_DELAYS_MS = [2 * 60 * 1000, 10 * 60 * 1000, 30 * 60 * 1000];
const SHAHI_DEG_UPLOADS_DIR = getWritableUploadsDir();
const SHAHI_DEG_BACKUP_FILE = path.resolve(
  SHAHI_DEG_UPLOADS_DIR,
  "shahi-deg-registry-backup.json"
);

// Verified official Maulai Growh Foundation address & Google Maps location from website config
export const OFFICIAL_FOUNDATION_ADDRESS =
  "Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, India";
export const OFFICIAL_FOUNDATION_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Hotel+Khwaja+Mahal,+Langar+Khana+Street,+Ajmer,+Rajasthan+305001";

export interface OfflineCashDegBookingRow {
  id: number;
  booking_id: string;
  deg_type: "bari" | "chhoti" | "nonveg";
  deg_title: string;
  normal_diet: string;
  dish_label: string;
  size_label: string;
  quantity: number;
  contribution_mode: "full" | "partial";
  expected_amount: number;
  devotees: number;
  customer_name: string;
  customer_mobile: string;
  customer_email: string;
  city: string;
  country: string;
  occasion: string;
  preferred_deg_date: string;
  dua_names: string;
  special_notes: string;
  pan: string;
  require_80g: number;
  cash_payment_visit_date: string;
  payment_method: string;
  payment_status: "OFFLINE_PAYMENT_PENDING" | "PAID";
  cash_verification_status: "PENDING" | "VERIFIED";
  cash_amount_received: number | null;
  cash_receipt_number: string | null;
  cash_payment_datetime: string | null;
  cash_verified_by: string | null;
  cash_verified_at: string | null;
  cash_verification_notes: string;
  shahi_deg_booking_id: string | null;
  whatsapp_booking_status: string;
  whatsapp_booking_message_id: string;
  whatsapp_booking_error: string;
  whatsapp_paid_status: string;
  whatsapp_paid_error: string;
  email_receipt_status: string;
  email_receipt_error: string;
  cancelled_at?: string | null;
  cancelled_by?: string | null;
  cancellation_reason?: string;
  booking_language?: string;
  custom_package_code?: string;
  custom_package_title?: string;
  custom_package_rate_per_head?: number | null;
  custom_package_note?: string;
  custom_package_devotees?: number | null;
  created_at: string;
  updated_at: string;
}

export interface ShahiDegBookingRow {
  id: number;
  booking_id: string;
  deg_type: "bari" | "chhoti";
  deg_title: string;
  contribution_mode: "full" | "partial";
  amount: number;
  customer_name: string;
  customer_mobile: string;
  customer_email: string;
  city: string;
  country: string;
  occasion: string;
  dua_names: string;
  special_notes: string;
  payment_method: string;
  payment_reference: string;
  payment_status: string;
  booking_timestamp: string;
  allotment_deadline: string;
  allotment_status: "PENDING" | "OVERDUE" | "ALLOTTED";
  allotted_date: string | null;
  allotted_at: string | null;
  allotted_by: string | null;
  whatsapp_status: "NOT_SENT" | "SENT" | "FAILED" | "RETRY_SCHEDULED" | "NOT_CONFIGURED";
  whatsapp_message_id: string;
  whatsapp_attempts: number;
  whatsapp_last_error: string;
  whatsapp_sent_at: string | null;
  whatsapp_next_retry_at: string | null;
  email_allotment_status?: string;
  email_allotment_sent_at?: string | null;
  email_allotment_error?: string;
  reminder_sent_at: string | null;
  overdue_escalated_at: string | null;
  custom_package_code?: string;
  custom_package_title?: string;
  custom_package_rate_per_head?: number | null;
  custom_package_note?: string;
  custom_package_devotees?: number | null;
  created_at: string;
  updated_at: string;
}

function hashPasswordScrypt(password: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash: derived, salt };
}

function getClientIp(req: Request): string {
  const fwd = String(req.headers["x-forwarded-for"] || "")
    .split(",")[0]
    .trim();
  const raw = fwd || req.socket?.remoteAddress || "unknown";
  return raw.slice(0, 64);
}

function generateShahiDegBookingId(degType: "bari" | "chhoti"): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const code = degType === "bari" ? "BD" : "CD";
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `MGF-SD-${code}-${y}${m}${d}-${rand}`;
}

function normalizeWhatsappRecipient(rawMobile: string): string {
  const digits = String(rawMobile || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`;
  }
  return digits;
}

function getTodayIsoIst(): string {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function isValidCalendarDateIso(isoDate: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || "").trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function generateOfflineCashBookingId(degType: "bari" | "chhoti" | "nonveg"): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const code = degType === "bari" ? "BD" : degType === "chhoti" ? "CD" : "ND";
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `MGF-CASH-${code}-${y}${m}${d}-${rand}`;
}

function generateOfficialCashReceiptNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `MGF-${y}${m}${d}-${rand}`;
}

function formatAllottedDateHuman(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || "").trim());
  if (!match) return isoDate;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month, day));
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function buildShahiDegWhatsappMessage(bookingId: string, allottedDateIso: string): string {
  const formattedDate = formatAllottedDateHuman(allottedDateIso);
  return [
    "Assalamu Alaikum,",
    "Your Shahi Deg booking with Maulai Growh Foundation has been successfully confirmed.",
    `Booking ID: ${bookingId}`,
    `Confirmed Shahi Deg Date: ${formattedDate}`,
    "Thank you for choosing Maulai Growh Foundation.",
  ].join("\n");
}

export function buildOfflineCashBookingWhatsappMessage(params: {
  bookingId: string;
  degTypeLabel: string;
  quantity: number;
  cashPaymentVisitDate: string;
}): string {
  const formattedVisitDate = formatAllottedDateHuman(params.cashPaymentVisitDate);
  return [
    "Assalamu Alaikum,",
    "Your Deg booking request has been successfully registered with Maulai Growh Foundation.",
    `Booking ID: ${params.bookingId}`,
    `Deg Type: ${params.degTypeLabel}`,
    `Quantity: ${params.quantity}`,
    "Cash Payment Status: Pending",
    `Your Planned Cash Payment Visit Date: ${formattedVisitDate}`,
    "Foundation Address:",
    OFFICIAL_FOUNDATION_ADDRESS,
    `Google Maps: ${OFFICIAL_FOUNDATION_MAPS_URL}`,
    "Please visit the Foundation on your selected date to complete the cash payment. Your booking will be marked as paid only after the payment is verified by authorized Foundation staff.",
    "JazakAllah Khair.",
    "Maulai Growh Foundation",
  ].join("\n");
}

export function buildOfflineCashPaidWhatsappMessage(params: {
  bookingId: string;
  degTypeLabel: string;
  quantity: number;
  amountReceived: number;
  receiptNumber: string;
  isShahiDeg: boolean;
}): string {
  return [
    "Assalamu Alaikum,",
    "Your offline cash payment for your Deg booking with Maulai Growh Foundation has been verified and marked as PAID.",
    `Booking ID: ${params.bookingId}`,
    `Official Receipt Number: ${params.receiptNumber}`,
    `Deg Type: ${params.degTypeLabel}`,
    `Quantity: ${params.quantity}`,
    `Amount Verified: INR ${Math.round(params.amountReceived).toLocaleString("en-IN")}`,
    "Payment Status: PAID (Verified by Foundation Staff)",
    ...(params.isShahiDeg
      ? [
          "Shahi Deg Date Allotment: Your 24-hour Shahi Deg date allotment process has now started. Our admin team will confirm your Shahi Deg date shortly via WhatsApp.",
        ]
      : []),
    "JazakAllah Khair.",
    "Maulai Growh Foundation",
  ].join("\n");
}

function isWhatsappCloudConfigured(): boolean {
  return Boolean(
    cleanEnvVar("WHATSAPP_PHONE_NUMBER_ID") && cleanEnvVar("WHATSAPP_ACCESS_TOKEN")
  );
}

interface WhatsappSendResult {
  sent: boolean;
  notConfigured?: boolean;
  messageId?: string;
  error?: string;
}

async function sendWhatsappCloudMessage(params: {
  toMobile: string;
  bodyText: string;
  templateBookingId?: string;
  templateAllottedDate?: string;
  useApprovedTemplate?: boolean;
}): Promise<WhatsappSendResult> {
  const phoneNumberId = cleanEnvVar("WHATSAPP_PHONE_NUMBER_ID");
  const accessToken = cleanEnvVar("WHATSAPP_ACCESS_TOKEN");
  const apiVersion = cleanEnvVar("WHATSAPP_API_VERSION") || "v21.0";
  const templateName = cleanEnvVar("WHATSAPP_TEMPLATE_NAME");
  const templateLang = cleanEnvVar("WHATSAPP_TEMPLATE_LANG") || "en";

  if (!phoneNumberId || !accessToken) {
    return {
      sent: false,
      notConfigured: true,
      error:
        "WhatsApp Business Cloud API credentials (WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN) are not configured on the server.",
    };
  }

  const recipient = normalizeWhatsappRecipient(params.toMobile);
  if (recipient.length < 8 || recipient.length > 15) {
    return {
      sent: false,
      error: "Customer mobile number is not in a valid international WhatsApp format.",
    };
  }

  const endpoint = `https://graph.facebook.com/${encodeURIComponent(
    apiVersion
  )}/${encodeURIComponent(phoneNumberId)}/messages`;

  const payload =
    params.useApprovedTemplate && templateName && params.templateBookingId && params.templateAllottedDate
      ? {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipient,
          type: "template",
          template: {
            name: templateName,
            language: { code: templateLang },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: params.templateBookingId },
                  { type: "text", text: formatAllottedDateHuman(params.templateAllottedDate) },
                ],
              },
            ],
          },
        }
      : {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipient,
          type: "text",
          text: {
            preview_url: false,
            body: params.bodyText,
          },
        };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const json = (await response.json().catch(() => ({}))) as any;
    if (!response.ok) {
      const apiMsg =
        json?.error?.message ||
        json?.error?.error_user_msg ||
        `WhatsApp Cloud API returned HTTP ${response.status}`;
      return { sent: false, error: String(apiMsg).slice(0, 300) };
    }

    const messageId = String(json?.messages?.[0]?.id || "");
    return { sent: true, messageId };
  } catch (err: any) {
    const errMsg =
      err?.name === "AbortError"
        ? "WhatsApp Business Cloud API request timed out after 12s."
        : String(err?.message || "Network error contacting WhatsApp Business Cloud API.");
    return { sent: false, error: errMsg.slice(0, 300) };
  } finally {
    clearTimeout(timeout);
  }
}

type DonorEmailLang = "en" | "ur" | "hi";

function normalizeDonorEmailLang(raw: unknown): DonorEmailLang {
  const val = String(raw || "").trim().toLowerCase();
  if (val === "ur" || val === "urdu") return "ur";
  if (val === "hi" || val === "hindi") return "hi";
  return "en";
}

function formatVisitDateForLanguage(isoDate: string, lang: DonorEmailLang): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || "").trim());
  if (!match) return isoDate;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);

  if (lang === "ur") {
    const urduMonths = [
      "جنوری",
      "فروری",
      "مارچ",
      "اپریل",
      "مئی",
      "جون",
      "جولائی",
      "اگست",
      "ستمبر",
      "اکتوبر",
      "نومبر",
      "دسمبر",
    ];
    return `${String(day).padStart(2, "0")} ${urduMonths[monthIdx] || ""} ${year}`;
  }

  if (lang === "hi") {
    const hindiMonths = [
      "जनवरी",
      "फ़रवरी",
      "मार्च",
      "अप्रैल",
      "मई",
      "जून",
      "जुलाई",
      "अगस्त",
      "सितंबर",
      "अक्टूबर",
      "नवंबर",
      "दिसंबर",
    ];
    return `${String(day).padStart(2, "0")} ${hindiMonths[monthIdx] || ""} ${year}`;
  }

  return formatAllottedDateHuman(isoDate);
}

function buildOfflineCashDonorVisitEmail(params: {
  bookingId: string;
  customerName: string;
  degTypeLabel: string;
  quantity: number;
  expectedAmount: number;
  cashPaymentVisitDate: string;
  isShahiDeg: boolean;
  language: DonorEmailLang;
}): { subject: string; text: string; html: string } {
  const lang = params.language;
  const isUrdu = lang === "ur";
  const isHindi = lang === "hi";
  const safeName = escapeHtmlForEmail(params.customerName);

  if (isUrdu) {
    const subject = `مولائی گروہ فاؤنڈیشن — باضابطہ پی ڈی ایف دستاویز (${params.bookingId})`;
    const text = [
      `السلام علیکم و رحمۃ اللہ و برکاتہ، محترم ${params.customerName}،`,
      "",
      "مولائی گروہ فاؤنڈیشن کی جانب سے آپ کی باضابطہ پی ڈی ایف دستاویز اس ای میل کے ساتھ منسلک (Attached) ہے۔ براہِ کرم مکمل تفصیلات کے لیے منسلک پی ڈی ایف فائل ملاحظہ فرمائیں۔",
      "",
      "جزاک اللہ خیراً،",
      "مولائی گروہ فاؤنڈیشن، اجمیر شریف",
    ].join("\n");

    const html = `<!DOCTYPE html>
<html lang="ur" dir="rtl">
<head><meta charset="UTF-8" /></head>
<body dir="rtl" style="margin:0;padding:24px 12px;background:#f4efe4;font-family:'Jameel Noori Nastaleeq','Noto Nastaliq Urdu','Noto Naskh Arabic','Segoe UI',Tahoma,Arial,sans-serif;color:#1a1714;direction:rtl;text-align:right;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #d9c79e;overflow:hidden;">
    <div style="background:#14110a;padding:22px 24px;text-align:center;border-bottom:3px solid #d4af37;">
      <div style="font-family:'Noto Naskh Arabic','Noto Nastaliq Urdu',serif;font-size:22px;font-weight:bold;color:#d4af37;line-height:1.4;">مولائی گروہ فاؤنڈیشن</div>
      <div style="font-family:Arial,sans-serif;font-size:11px;color:#d6cbb3;margin-top:3px;letter-spacing:0.8px;" dir="ltr">MAULAI GROWH FOUNDATION &middot; AJMER SHARIF</div>
    </div>

    <div style="padding:28px 24px;direction:rtl;text-align:right;font-family:'Jameel Noori Nastaleeq','Noto Nastaliq Urdu','Noto Naskh Arabic','Segoe UI',Tahoma,Arial,sans-serif;">
      <p style="font-size:19px;line-height:2.05;margin:0 0 14px;color:#1a1714;">
        السلام علیکم و رحمۃ اللہ و برکاتہ، محترم <strong>${safeName}</strong>،
      </p>
      <p style="font-size:18px;line-height:2.1;color:#2b2722;margin:0 0 22px;">
        <strong>مولائی گروہ فاؤنڈیشن</strong> کی جانب سے آپ کی باضابطہ <strong>پی ڈی ایف دستاویز</strong> اس ای میل کے ساتھ منسلک (Attached) ہے۔ براہِ کرم مکمل تفصیلات کے لیے منسلک پی ڈی ایف فائل ملاحظہ فرمائیں۔
      </p>
      <p style="font-size:18px;line-height:2.05;color:#2b2722;margin:0;">
        جزاک اللہ خیراً،<br/>
        <strong style="font-family:'Noto Naskh Arabic','Noto Nastaliq Urdu',serif;font-size:16px;color:#9a7418;">مولائی گروہ فاؤنڈیشن، اجمیر شریف</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

    return { subject, text, html };
  }

  if (isHindi) {
    const subject = `मौलाई ग्रोह फ़ाउंडेशन — आधिकारिक पीडीएफ दस्तावेज़ (${params.bookingId})`;
    const text = [
      `अस्सलामु अलैकुम, आदरणीय ${params.customerName} जी,`,
      "",
      "मौलाई ग्रोह फ़ाउंडेशन की ओर से आपका आधिकारिक पीडीएफ दस्तावेज़ इस ईमेल के साथ संलग्न (Attached) है। कृपया संपूर्ण विवरण हेतु संलग्न पीडीएफ फ़ाइल देखें।",
      "",
      "जज़ाकअल्लाह ख़ैर,",
      "मौलाई ग्रोह फ़ाउंडेशन, अजमेर शरीफ़",
    ].join("\n");

    const html = `<!DOCTYPE html>
<html lang="hi">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f4efe4;font-family:'Noto Sans Devanagari','Segoe UI',Arial,sans-serif;color:#1a1714;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #d9c79e;overflow:hidden;">
    <div style="background:#14110a;padding:22px 24px;text-align:center;border-bottom:3px solid #d4af37;">
      <div style="font-size:21px;font-weight:bold;color:#d4af37;">मौलाई ग्रोह फ़ाउंडेशन</div>
      <div style="font-size:11px;color:#d6cbb3;margin-top:3px;letter-spacing:0.8px;">MAULAI GROWH FOUNDATION &middot; AJMER SHARIF</div>
    </div>

    <div style="padding:28px 24px;">
      <p style="font-size:15px;line-height:1.75;margin:0 0 14px;color:#1a1714;">
        अस्सलामु अलैकुम, आदरणीय <strong>${safeName}</strong> जी,
      </p>
      <p style="font-size:14.5px;line-height:1.8;color:#2b2722;margin:0 0 22px;">
        <strong>मौलाई ग्रोह फ़ाउंडेशन</strong> की ओर से आपका आधिकारिक <strong>पीडीएफ दस्तावेज़</strong> इस ईमेल के साथ संलग्न (Attached) है। कृपया संपूर्ण विवरण हेतु संलग्न पीडीएफ फ़ाइल देखें।
      </p>
      <p style="font-size:14.5px;line-height:1.75;color:#2b2722;margin:0;">
        जज़ाकअल्लाह ख़ैर,<br/>
        <strong style="color:#9a7418;">मौलाई ग्रोह फ़ाउंडेशन, अजमेर शरीफ़</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

    return { subject, text, html };
  }

  // Professional English Donor Email (PDF-only institutional notice)
  const subject = `Maulai Growh Foundation — Official PDF Document (${params.bookingId})`;
  const text = [
    `Assalamu Alaikum, Respected ${params.customerName},`,
    "",
    "Please find attached the official PDF document issued by Maulai Growh Foundation. Kindly open the attached PDF file for complete details.",
    "",
    "JazakAllah Khair,",
    "Maulai Growh Foundation, Ajmer Sharif",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f4efe4;font-family:Georgia,'Times New Roman',serif;color:#1a1714;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #d9c79e;overflow:hidden;">
    <div style="background:#14110a;padding:22px 24px;text-align:center;border-bottom:3px solid #d4af37;">
      <div style="font-size:20px;font-weight:bold;color:#d4af37;letter-spacing:1.2px;">MAULAI GROWH FOUNDATION</div>
      <div style="font-family:Arial,sans-serif;font-size:11px;color:#d6cbb3;margin-top:4px;letter-spacing:1px;text-transform:uppercase;">Ajmer Sharif &middot; Official Communication</div>
    </div>

    <div style="padding:28px 24px;font-family:Arial,sans-serif;">
      <p style="font-size:15px;margin:0 0 14px;color:#1a1714;">Assalamu Alaikum, Respected <strong>${safeName}</strong>,</p>
      <p style="font-size:14px;line-height:1.7;color:#2b2722;margin:0 0 22px;">
        Please find attached the official <strong>PDF document</strong> issued by <strong>Maulai Growh Foundation</strong>. Kindly open the attached PDF file for complete details.
      </p>
      <p style="font-size:14px;line-height:1.65;color:#2b2722;margin:0;">
        JazakAllah Khair,<br/>
        <strong style="color:#9a7418;">Maulai Growh Foundation, Ajmer Sharif</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

  return { subject, text, html };
}

function buildOfflineCashAdminAlertEmail(params: {
  bookingId: string;
  degTypeLabel: string;
  quantity: number;
  contributionMode: string;
  expectedAmount: number;
  cashPaymentVisitDate: string;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  city: string;
  country: string;
  occasion: string;
  preferredDegDate: string;
  duaNames: string;
  specialNotes: string;
  pan: string;
  require80G: boolean;
  donorLanguage: DonorEmailLang;
}): { subject: string; text: string; html: string } {
  const safeBookingId = escapeHtmlForEmail(params.bookingId);
  const subject = `Maulai Growh Foundation — Official Admin PDF (${params.bookingId})`;

  const text = [
    "Assalamu Alaikum Administrator,",
    "",
    `Please find attached the official PDF document from Maulai Growh Foundation (${params.bookingId}). Kindly open the attached PDF file to review complete booking and donor details.`,
    "",
    "Maulai Growh Foundation, Ajmer Sharif",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f4efe4;font-family:Georgia,'Times New Roman',serif;color:#1a1714;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #d9c79e;overflow:hidden;">
    <div style="background:#14110a;padding:22px 24px;text-align:center;border-bottom:3px solid #d4af37;">
      <div style="font-size:19px;font-weight:bold;color:#d4af37;letter-spacing:1.2px;">MAULAI GROWH FOUNDATION</div>
      <div style="font-family:Arial,sans-serif;font-size:11px;color:#d6cbb3;margin-top:4px;letter-spacing:0.9px;text-transform:uppercase;">Official Admin Notification</div>
    </div>

    <div style="padding:28px 24px;font-family:Arial,sans-serif;">
      <p style="font-size:15px;margin:0 0 14px;color:#1a1714;">Assalamu Alaikum Administrator,</p>
      <p style="font-size:14px;line-height:1.7;color:#2b2722;margin:0 0 22px;">
        Please find attached the official <strong>PDF document</strong> from <strong>Maulai Growh Foundation</strong> (<span style="font-family:monospace;font-weight:bold;">${safeBookingId}</span>). Kindly open the attached PDF file to review all booking and donor details.
      </p>
      <p style="font-size:14px;line-height:1.65;color:#2b2722;margin:0;">
        <strong style="color:#9a7418;">Maulai Growh Foundation, Ajmer Sharif</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

  return { subject, text, html };
}

async function sendAdminAlertEmail(params: {
  toEmail: string;
  subject: string;
  text: string;
  html?: string;
  attachments?: Array<{ filename: string; content: Buffer; contentType?: string }>;
}): Promise<{ sent: boolean; error?: string }> {
  const recipient = normalizeAdminEmail(params.toEmail);
  if (!isValidAdminEmail(recipient)) {
    return { sent: false, error: "Invalid recipient email." };
  }

  const smtpHost = cleanEnvVar("SMTP_HOST");
  const smtpUser = cleanEnvVar("SMTP_USER");
  const rawPass = cleanEnvVar("SMTP_PASS");
  const smtpPass = smtpHost.toLowerCase().includes("gmail")
    ? rawPass.replace(/\s+/g, "")
    : rawPass;

  if (smtpHost && smtpUser && smtpPass && !smtpUser.includes("fake_user")) {
    const smtpFrom =
      cleanEnvVar("SMTP_FROM") || `"Maulai Growh Foundation" <${smtpUser}>`;
    const smtpPort = Number(cleanEnvVar("SMTP_PORT") || 587);
    const smtpSecure =
      smtpPort === 465
        ? true
        : smtpPort === 587
        ? false
        : cleanEnvVar("SMTP_SECURE") === "true";

    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: { user: smtpUser, pass: smtpPass },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 20000,
      });
      await transporter.sendMail({
        from: smtpFrom,
        to: recipient,
        subject: params.subject,
        text: params.text,
        ...(params.html ? { html: params.html } : {}),
        ...(params.attachments && params.attachments.length > 0
          ? {
              attachments: params.attachments.map((att) => ({
                filename: att.filename,
                content: att.content,
                contentType: att.contentType || "application/pdf",
              })),
            }
          : {}),
      });
      return { sent: true };
    } catch (err: any) {
      const resendFallback = cleanEnvVar("RESEND_API_KEY");
      if (!resendFallback) {
        return { sent: false, error: String(err?.message || "SMTP error") };
      }
    }
  }

  const resendKey = cleanEnvVar("RESEND_API_KEY");
  const fromAddr =
    cleanEnvVar("SMTP_FROM") || '"Maulai Growh Foundation" <no-reply@maulaigrowhfoundation.com>';

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [recipient],
          subject: params.subject,
          text: params.text,
          ...(params.html ? { html: params.html } : {}),
          ...(params.attachments && params.attachments.length > 0
            ? {
                attachments: params.attachments.map((att) => ({
                  filename: att.filename,
                  content: att.content.toString("base64"),
                })),
              }
            : {}),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as any;
        return { sent: false, error: data?.message || `Resend HTTP ${res.status}` };
      }
      return { sent: true };
    } catch (err: any) {
      return { sent: false, error: String(err?.message || "Resend error") };
    }
  }

  return { sent: false, error: "Email delivery not configured." };
}

async function sendReceiptPdfEmail(params: {
  toEmail: string;
  subject: string;
  text: string;
  html: string;
  pdfBuffer: Buffer;
  filename: string;
}): Promise<{ sent: boolean; error?: string }> {
  const recipient = normalizeAdminEmail(params.toEmail);
  if (!isValidAdminEmail(recipient)) {
    return { sent: false, error: "Customer email address is missing or invalid." };
  }

  const smtpHost = cleanEnvVar("SMTP_HOST");
  const smtpUser = cleanEnvVar("SMTP_USER");
  const rawPass = cleanEnvVar("SMTP_PASS");
  const smtpPass = smtpHost.toLowerCase().includes("gmail")
    ? rawPass.replace(/\s+/g, "")
    : rawPass;

  if (smtpHost && smtpUser && smtpPass && !smtpUser.includes("fake_user")) {
    const smtpFrom =
      cleanEnvVar("SMTP_FROM") || `"Maulai Growh Foundation" <${smtpUser}>`;
    const smtpPort = Number(cleanEnvVar("SMTP_PORT") || 587);
    const smtpSecure =
      smtpPort === 465
        ? true
        : smtpPort === 587
        ? false
        : cleanEnvVar("SMTP_SECURE") === "true";

    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: { user: smtpUser, pass: smtpPass },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      });
      await transporter.sendMail({
        from: smtpFrom,
        to: recipient,
        subject: params.subject,
        text: params.text,
        html: params.html,
        attachments: [
          {
            filename: params.filename,
            content: params.pdfBuffer,
            contentType: "application/pdf",
          },
        ],
      });
      return { sent: true };
    } catch (err: any) {
      // Fall through to Resend if configured
      const resendKeyFallback = cleanEnvVar("RESEND_API_KEY");
      if (!resendKeyFallback) {
        return { sent: false, error: String(err?.message || "SMTP receipt email failed.") };
      }
    }
  }

  const resendKey = cleanEnvVar("RESEND_API_KEY");
  const fromAddr =
    cleanEnvVar("SMTP_FROM") || '"Maulai Growh Foundation" <no-reply@maulaigrowhfoundation.com>';

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [recipient],
          subject: params.subject,
          text: params.text,
          html: params.html,
          attachments: [
            {
              filename: params.filename,
              content: params.pdfBuffer.toString("base64"),
            },
          ],
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as any;
        return { sent: false, error: data?.message || `Resend HTTP ${res.status}` };
      }
      return { sent: true };
    } catch (err: any) {
      return { sent: false, error: String(err?.message || "Resend receipt email failed.") };
    }
  }

  return { sent: false, error: "Email delivery not configured on server." };
}

export function createShahiDegRouter(db: DatabaseSync) {
  // Initialize dedicated Shahi Deg tables in SQLite
  db.exec(`
    CREATE TABLE IF NOT EXISTS shahi_deg_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id TEXT UNIQUE NOT NULL,
      deg_type TEXT NOT NULL CHECK(deg_type IN ('bari', 'chhoti')),
      deg_title TEXT NOT NULL,
      contribution_mode TEXT NOT NULL DEFAULT 'full',
      amount REAL NOT NULL,
      customer_name TEXT NOT NULL,
      customer_mobile TEXT NOT NULL,
      customer_email TEXT DEFAULT '',
      city TEXT DEFAULT '',
      country TEXT DEFAULT '',
      occasion TEXT DEFAULT '',
      dua_names TEXT DEFAULT '',
      special_notes TEXT DEFAULT '',
      payment_method TEXT NOT NULL,
      payment_reference TEXT DEFAULT '',
      payment_status TEXT NOT NULL DEFAULT 'PAID',
      booking_timestamp TEXT NOT NULL,
      allotment_deadline TEXT NOT NULL,
      allotment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK(allotment_status IN ('PENDING', 'OVERDUE', 'ALLOTTED')),
      allotted_date TEXT DEFAULT NULL,
      allotted_at TEXT DEFAULT NULL,
      allotted_by TEXT DEFAULT NULL,
      whatsapp_status TEXT NOT NULL DEFAULT 'NOT_SENT',
      whatsapp_message_id TEXT DEFAULT '',
      whatsapp_attempts INTEGER NOT NULL DEFAULT 0,
      whatsapp_last_error TEXT DEFAULT '',
      whatsapp_sent_at TEXT DEFAULT NULL,
      whatsapp_next_retry_at TEXT DEFAULT NULL,
      reminder_sent_at TEXT DEFAULT NULL,
      overdue_escalated_at TEXT DEFAULT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_shahi_deg_unique_allotted_date
      ON shahi_deg_bookings(allotted_date)
      WHERE allotted_date IS NOT NULL;

    CREATE INDEX IF NOT EXISTS idx_shahi_deg_status_deadline
      ON shahi_deg_bookings(allotment_status, allotment_deadline);

    CREATE TABLE IF NOT EXISTS shahi_deg_audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id TEXT NOT NULL,
      action TEXT NOT NULL,
      actor TEXT NOT NULL,
      allotted_date TEXT DEFAULT '',
      details TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_shahi_deg_audit_booking
      ON shahi_deg_audit_log(booking_id, id DESC);

    CREATE TABLE IF NOT EXISTS shahi_deg_admin_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id TEXT NOT NULL,
      alert_type TEXT NOT NULL,
      recipient TEXT NOT NULL,
      channel TEXT NOT NULL DEFAULT 'DASHBOARD',
      status TEXT NOT NULL DEFAULT 'RECORDED',
      message TEXT NOT NULL,
      acknowledged INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS offline_cash_deg_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id TEXT UNIQUE NOT NULL,
      deg_type TEXT NOT NULL CHECK(deg_type IN ('bari', 'chhoti', 'nonveg')),
      deg_title TEXT NOT NULL,
      normal_diet TEXT DEFAULT '',
      dish_label TEXT DEFAULT '',
      size_label TEXT DEFAULT '',
      quantity INTEGER NOT NULL DEFAULT 1,
      contribution_mode TEXT NOT NULL DEFAULT 'full',
      expected_amount REAL NOT NULL,
      devotees INTEGER NOT NULL DEFAULT 0,
      customer_name TEXT NOT NULL,
      customer_mobile TEXT NOT NULL,
      customer_email TEXT DEFAULT '',
      city TEXT DEFAULT '',
      country TEXT DEFAULT '',
      occasion TEXT DEFAULT '',
      preferred_deg_date TEXT DEFAULT '',
      dua_names TEXT DEFAULT '',
      special_notes TEXT DEFAULT '',
      pan TEXT DEFAULT '',
      require_80g INTEGER NOT NULL DEFAULT 0,
      cash_payment_visit_date TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'OFFLINE_CASH',
      payment_status TEXT NOT NULL DEFAULT 'OFFLINE_PAYMENT_PENDING' CHECK(payment_status IN ('OFFLINE_PAYMENT_PENDING', 'PAID')),
      cash_verification_status TEXT NOT NULL DEFAULT 'PENDING' CHECK(cash_verification_status IN ('PENDING', 'VERIFIED')),
      cash_amount_received REAL DEFAULT NULL,
      cash_receipt_number TEXT DEFAULT NULL,
      cash_payment_datetime TEXT DEFAULT NULL,
      cash_verified_by TEXT DEFAULT NULL,
      cash_verified_at TEXT DEFAULT NULL,
      cash_verification_notes TEXT DEFAULT '',
      shahi_deg_booking_id TEXT DEFAULT NULL,
      whatsapp_booking_status TEXT NOT NULL DEFAULT 'NOT_SENT',
      whatsapp_booking_message_id TEXT DEFAULT '',
      whatsapp_booking_error TEXT DEFAULT '',
      whatsapp_paid_status TEXT NOT NULL DEFAULT 'NOT_SENT',
      whatsapp_paid_error TEXT DEFAULT '',
      email_receipt_status TEXT NOT NULL DEFAULT 'NOT_SENT',
      email_receipt_error TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_offline_cash_status
      ON offline_cash_deg_bookings(payment_status, cash_verification_status, id DESC);

    CREATE INDEX IF NOT EXISTS idx_offline_cash_visit_date
      ON offline_cash_deg_bookings(cash_payment_visit_date);

    CREATE TABLE IF NOT EXISTS langar_admin_revoked_sessions (
      token_hash TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL
    );
  `);

  // Safe idempotent column migrations for existing databases
  const ensureColumn = (tableName: string, columnName: string, columnDef: string) => {
    const cols = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
    if (!cols.some((c) => c.name === columnName)) {
      db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`);
    }
  };
  ensureColumn("offline_cash_deg_bookings", "cancelled_at", "TEXT DEFAULT NULL");
  ensureColumn("offline_cash_deg_bookings", "cancelled_by", "TEXT DEFAULT NULL");
  ensureColumn("offline_cash_deg_bookings", "cancellation_reason", "TEXT DEFAULT ''");
  ensureColumn("offline_cash_deg_bookings", "booking_language", "TEXT DEFAULT 'en'");
  ensureColumn("shahi_deg_bookings", "email_allotment_status", "TEXT DEFAULT 'NOT_SENT'");
  ensureColumn("shahi_deg_bookings", "email_allotment_sent_at", "TEXT DEFAULT NULL");
  ensureColumn("shahi_deg_bookings", "email_allotment_error", "TEXT DEFAULT ''");

  // Initialize Custom Deg Packages schema & service
  const customPackageService = createDegCustomPackageService(db);

  // Atomic persistent disk mirror for Shahi Deg & Offline Cash registry
  // (mirrors Hussaini Langar Admin persistence — survives restarts, code edits & SQLite resets)
  const ensureShahiDegUploadsDir = () => {
    fs.mkdirSync(SHAHI_DEG_UPLOADS_DIR, { recursive: true });
  };

  let lastKnownOnlineDegDashboardSig = "";

  const computeOnlineDegRowsForBackup = (): Array<Record<string, any>> => {
    try {
      return db
        .prepare(`
          SELECT * FROM donations
          WHERE LOWER(COALESCE(payment_method, '')) = 'offline_cash'
             OR LOWER(COALESCE(cause, '')) LIKE '%deg%'
             OR LOWER(COALESCE(cause, '')) LIKE '%niyaz%'
             OR UPPER(COALESCE(order_id, '')) LIKE 'MGF-DEG-%'
             OR UPPER(COALESCE(order_id, '')) LIKE 'MGF-CASH-%'
          ORDER BY id ASC
        `)
        .all() as Array<Record<string, any>>;
    } catch {
      return [];
    }
  };

  const persistShahiDegRegistrySnapshot = () => {
    try {
      ensureShahiDegUploadsDir();
      const shahiBookings = db
        .prepare("SELECT * FROM shahi_deg_bookings ORDER BY id ASC")
        .all() as Array<Record<string, any>>;
      const offlineCashBookings = db
        .prepare("SELECT * FROM offline_cash_deg_bookings ORDER BY id ASC")
        .all() as Array<Record<string, any>>;
      const degDonations = computeOnlineDegRowsForBackup();
      const alerts = db
        .prepare("SELECT * FROM shahi_deg_admin_alerts ORDER BY id ASC")
        .all() as Array<Record<string, any>>;
      const auditLogs = db
        .prepare("SELECT * FROM shahi_deg_audit_log ORDER BY id ASC")
        .all() as Array<Record<string, any>>;
      const customPackages = customPackageService.listAllRaw();

      const payload = JSON.stringify(
        {
          version: 3,
          updatedAt: new Date().toISOString(),
          shahiBookings,
          offlineCashBookings,
          degDonations,
          customPackages,
          alerts,
          auditLogs,
        },
        null,
        2
      );
      const tmpPath = `${SHAHI_DEG_BACKUP_FILE}.tmp`;
      fs.writeFileSync(tmpPath, payload, "utf-8");
      fs.renameSync(tmpPath, SHAHI_DEG_BACKUP_FILE);
    } catch (err) {
      console.error("[ShahiDegRegistryBackup] Could not write snapshot:", err);
    }
  };

  const restoreShahiDegBookingFromBackup = (row: Record<string, any>): boolean => {
    const bookingId = String(row.booking_id || row.bookingId || "").trim().slice(0, 64);
    const customerName = String(row.customer_name || row.customerName || "").trim().slice(0, 140);
    const degTypeRaw = String(row.deg_type || row.degType || "").trim().toLowerCase();
    if (!bookingId || !customerName || (degTypeRaw !== "bari" && degTypeRaw !== "chhoti")) {
      return false;
    }

    const already = db
      .prepare("SELECT id FROM shahi_deg_bookings WHERE UPPER(TRIM(booking_id)) = UPPER(TRIM(?)) LIMIT 1")
      .get(bookingId);
    if (already) return false;

    const contributionMode =
      String(row.contribution_mode || row.contributionMode || "full") === "partial"
        ? "partial"
        : "full";
    const amount = Math.max(0, Number(row.amount) || 0);
    const statusRaw = String(row.allotment_status || row.allotmentStatus || "PENDING").toUpperCase();
    let allotmentStatus: "PENDING" | "OVERDUE" | "ALLOTTED" =
      statusRaw === "ALLOTTED" || statusRaw === "OVERDUE" ? statusRaw : "PENDING";

    let allottedDate: string | null =
      String(row.allotted_date || row.allottedDate || "").trim() || null;
    if (allottedDate && !/^\d{4}-\d{2}-\d{2}$/.test(allottedDate)) {
      allottedDate = null;
    }
    if (allottedDate) {
      const conflict = db
        .prepare("SELECT id FROM shahi_deg_bookings WHERE allotted_date = ? LIMIT 1")
        .get(allottedDate);
      if (conflict) {
        allottedDate = null;
        if (allotmentStatus === "ALLOTTED") allotmentStatus = "PENDING";
      }
    }

    const nowIso = new Date().toISOString();
    const bookingTimestamp = String(row.booking_timestamp || row.bookingTimestamp || nowIso).trim() || nowIso;
    const allotmentDeadline =
      String(row.allotment_deadline || row.allotmentDeadline || "").trim() ||
      new Date(Date.now() + HOURS_24_MS).toISOString();

    db.prepare(`
      INSERT INTO shahi_deg_bookings (
        booking_id, deg_type, deg_title, contribution_mode, amount,
        customer_name, customer_mobile, customer_email, city, country,
        occasion, dua_names, special_notes,
        payment_method, payment_reference, payment_status,
        booking_timestamp, allotment_deadline, allotment_status,
        allotted_date, allotted_at, allotted_by,
        whatsapp_status, whatsapp_message_id, whatsapp_attempts,
        whatsapp_last_error, whatsapp_sent_at, whatsapp_next_retry_at,
        email_allotment_status, email_allotment_sent_at, email_allotment_error,
        reminder_sent_at, overdue_escalated_at, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, COALESCE(?, CURRENT_TIMESTAMP), COALESCE(?, CURRENT_TIMESTAMP)
      )
    `).run(
      bookingId,
      degTypeRaw,
      String(row.deg_title || row.degTitle || (degTypeRaw === "bari" ? "Bari Deg (Shahi Deg — 4,800 kg)" : "Chhoti Deg (Shahi Deg — 2,400 kg)")).trim().slice(0, 160),
      contributionMode,
      amount,
      customerName,
      String(row.customer_mobile || row.customerMobile || "").trim().slice(0, 40),
      String(row.customer_email || row.customerEmail || "").trim().slice(0, 160),
      String(row.city || "").trim().slice(0, 100),
      String(row.country || "").trim().slice(0, 100),
      String(row.occasion || "").trim().slice(0, 140),
      String(row.dua_names || row.duaNames || "").trim().slice(0, 500),
      String(row.special_notes || row.specialNotes || "").trim().slice(0, 500),
      String(row.payment_method || row.paymentMethod || "upi").trim().slice(0, 60),
      String(row.payment_reference || row.paymentReference || "").trim().slice(0, 100),
      String(row.payment_status || row.paymentStatus || "PAID").trim().slice(0, 40),
      bookingTimestamp,
      allotmentDeadline,
      allotmentStatus,
      allottedDate,
      row.allotted_at || row.allottedAt || null,
      row.allotted_by || row.allottedBy || null,
      String(row.whatsapp_status || row.whatsappStatus || "NOT_SENT").trim().slice(0, 40),
      String(row.whatsapp_message_id || row.whatsappMessageId || "").trim().slice(0, 120),
      Math.max(0, Math.round(Number(row.whatsapp_attempts ?? row.whatsappAttempts) || 0)),
      String(row.whatsapp_last_error || row.whatsappLastError || "").trim().slice(0, 300),
      row.whatsapp_sent_at || row.whatsappSentAt || null,
      row.whatsapp_next_retry_at || row.whatsappNextRetryAt || null,
      String(row.email_allotment_status || row.emailAllotmentStatus || "NOT_SENT").trim().slice(0, 40),
      row.email_allotment_sent_at || row.emailAllotmentSentAt || null,
      String(row.email_allotment_error || row.emailAllotmentError || "").trim().slice(0, 300),
      row.reminder_sent_at || row.reminderSentAt || null,
      row.overdue_escalated_at || row.overdueEscalatedAt || null,
      row.created_at || row.createdAt || null,
      row.updated_at || row.updatedAt || null
    );
    return true;
  };

  const restoreOfflineCashBookingFromBackup = (row: Record<string, any>): boolean => {
    const bookingId = String(row.booking_id || row.bookingId || "").trim().slice(0, 64);
    const customerName = String(row.customer_name || row.customerName || "").trim().slice(0, 140);
    const degTypeRaw = String(row.deg_type || row.degType || "").trim().toLowerCase();
    if (
      !bookingId ||
      !customerName ||
      (degTypeRaw !== "bari" && degTypeRaw !== "chhoti" && degTypeRaw !== "nonveg")
    ) {
      return false;
    }

    const already = db
      .prepare(
        "SELECT id FROM offline_cash_deg_bookings WHERE UPPER(TRIM(booking_id)) = UPPER(TRIM(?)) LIMIT 1"
      )
      .get(bookingId);
    if (already) return false;

    const rawCancelledAt = row.cancelled_at || row.cancelledAt || null;
    const rawPayStatus = String(row.payment_status || row.paymentStatus || "OFFLINE_PAYMENT_PENDING").toUpperCase();
    const rawVerStatus = String(
      row.cash_verification_status || row.cashVerificationStatus || "PENDING"
    ).toUpperCase();
    const isCancelled = Boolean(rawCancelledAt || row.isCancelled || rawPayStatus === "CANCELLED");
    const paymentStatus: "OFFLINE_PAYMENT_PENDING" | "PAID" =
      !isCancelled && rawPayStatus === "PAID" ? "PAID" : "OFFLINE_PAYMENT_PENDING";
    const cashVerificationStatus: "PENDING" | "VERIFIED" =
      !isCancelled && rawVerStatus === "VERIFIED" ? "VERIFIED" : "PENDING";
    const cancelledAt = isCancelled ? String(rawCancelledAt || new Date().toISOString()) : null;

    const visitDateRaw = String(
      row.cash_payment_visit_date || row.cashPaymentVisitDate || ""
    ).trim();
    const cashPaymentVisitDate = /^\d{4}-\d{2}-\d{2}$/.test(visitDateRaw)
      ? visitDateRaw
      : getTodayIsoIst();

    const quantity = Math.max(1, Math.min(50, Math.round(Number(row.quantity) || 1)));
    const expectedAmount = Math.max(0, Number(row.expected_amount ?? row.expectedAmount) || 0);
    const devotees = Math.max(0, Math.round(Number(row.devotees) || 0));
    const rawCashReceived = row.cash_amount_received ?? row.cashAmountReceived;
    const cashAmountReceived =
      rawCashReceived !== null && rawCashReceived !== undefined && Number.isFinite(Number(rawCashReceived))
        ? Number(rawCashReceived)
        : null;

    db.prepare(`
      INSERT INTO offline_cash_deg_bookings (
        booking_id, deg_type, deg_title, normal_diet, dish_label, size_label, quantity,
        contribution_mode, expected_amount, devotees,
        customer_name, customer_mobile, customer_email, city, country,
        occasion, preferred_deg_date, dua_names, special_notes, pan, require_80g,
        cash_payment_visit_date, payment_method, payment_status, cash_verification_status,
        cash_amount_received, cash_receipt_number, cash_payment_datetime,
        cash_verified_by, cash_verified_at, cash_verification_notes,
        shahi_deg_booking_id,
        whatsapp_booking_status, whatsapp_booking_message_id, whatsapp_booking_error,
        whatsapp_paid_status, whatsapp_paid_error,
        email_receipt_status, email_receipt_error,
        cancelled_at, cancelled_by, cancellation_reason, booking_language,
        created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?,
        ?, ?, ?,
        ?, ?,
        ?, ?,
        ?, ?, ?, ?,
        COALESCE(?, CURRENT_TIMESTAMP), COALESCE(?, CURRENT_TIMESTAMP)
      )
    `).run(
      bookingId,
      degTypeRaw,
      String(row.deg_title || row.degTitle || "Deg Booking").trim().slice(0, 160),
      String(row.normal_diet || row.normalDiet || "").trim().slice(0, 40),
      String(row.dish_label || row.dishLabel || "").trim().slice(0, 120),
      String(row.size_label || row.sizeLabel || "").trim().slice(0, 80),
      quantity,
      String(row.contribution_mode || row.contributionMode || "full") === "partial" ? "partial" : "full",
      expectedAmount,
      devotees,
      customerName,
      String(row.customer_mobile || row.customerMobile || "").trim().slice(0, 40),
      String(row.customer_email || row.customerEmail || "").trim().slice(0, 160),
      String(row.city || "").trim().slice(0, 100),
      String(row.country || "").trim().slice(0, 100),
      String(row.occasion || "").trim().slice(0, 140),
      String(row.preferred_deg_date || row.preferredDegDate || "").trim().slice(0, 60),
      String(row.dua_names || row.duaNames || "").trim().slice(0, 500),
      String(row.special_notes || row.specialNotes || "").trim().slice(0, 500),
      String(row.pan || "").trim().slice(0, 20),
      row.require_80g || row.require80G ? 1 : 0,
      cashPaymentVisitDate,
      String(row.payment_method || row.paymentMethod || "OFFLINE_CASH").trim().slice(0, 40),
      paymentStatus,
      cashVerificationStatus,
      cashAmountReceived,
      row.cash_receipt_number || row.cashReceiptNumber || null,
      row.cash_payment_datetime || row.cashPaymentDateTime || null,
      row.cash_verified_by || row.cashVerifiedBy || null,
      row.cash_verified_at || row.cashVerifiedAt || null,
      String(row.cash_verification_notes || row.cashVerificationNotes || "").trim().slice(0, 400),
      row.shahi_deg_booking_id || row.shahiDegBookingId || null,
      String(row.whatsapp_booking_status || row.whatsappBookingStatus || "NOT_SENT").trim().slice(0, 40),
      String(row.whatsapp_booking_message_id || row.whatsappBookingMessageId || "").trim().slice(0, 120),
      String(row.whatsapp_booking_error || row.whatsappBookingError || "").trim().slice(0, 300),
      String(row.whatsapp_paid_status || row.whatsappPaidStatus || "NOT_SENT").trim().slice(0, 40),
      String(row.whatsapp_paid_error || row.whatsappPaidError || "").trim().slice(0, 300),
      String(row.email_receipt_status || row.emailReceiptStatus || "NOT_SENT").trim().slice(0, 40),
      String(row.email_receipt_error || row.emailReceiptError || "").trim().slice(0, 300),
      cancelledAt,
      row.cancelled_by || row.cancelledBy || null,
      String(row.cancellation_reason || row.cancellationReason || "").trim().slice(0, 240),
      normalizeDonorEmailLang(row.booking_language || row.bookingLanguage),
      row.created_at || row.createdAt || null,
      row.updated_at || row.updatedAt || null
    );
    return true;
  };

  const restoreDegDonationFromBackup = (row: Record<string, any>): boolean => {
    const orderId = String(row.order_id || row.orderId || "").trim().slice(0, 120);
    const receiptNumber = String(row.receipt_number || row.receiptNumber || "").trim().slice(0, 120);
    const donorName = String(row.donor_name || row.donorName || "").trim().slice(0, 140);
    if ((!orderId && !receiptNumber) || !donorName) return false;

    if (orderId) {
      const dupOrder = db
        .prepare("SELECT id FROM donations WHERE order_id = ? LIMIT 1")
        .get(orderId);
      if (dupOrder) return false;
    }
    if (receiptNumber) {
      const dupReceipt = db
        .prepare("SELECT id FROM donations WHERE UPPER(TRIM(receipt_number)) = UPPER(TRIM(?)) LIMIT 1")
        .get(receiptNumber);
      if (dupReceipt) return false;
    }

    const amount = Math.max(0, Number(row.amount) || 0);
    const country = String(row.country || "India").trim().slice(0, 100) || "India";
    const donorType =
      String(row.donor_type || row.donorType || "").trim() ||
      (country.toLowerCase() !== "india" ? "international" : "indian");

    db.prepare(`
      INSERT INTO donations (
        order_id, payment_id, receipt_number, amount, currency,
        donor_name, donor_email, donor_mobile, donor_type, frequency,
        country, city, pan, require_80g, prayer_request,
        payment_method, utr_number, cause, status,
        receipt_status, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, COALESCE(?, CURRENT_TIMESTAMP), COALESCE(?, CURRENT_TIMESTAMP)
      )
    `).run(
      orderId || receiptNumber,
      String(row.payment_id || row.paymentId || "").trim().slice(0, 120),
      receiptNumber || null,
      amount,
      String(row.currency || "INR").trim().slice(0, 12),
      donorName,
      String(row.donor_email || row.donorEmail || "").trim().slice(0, 160),
      String(row.donor_mobile || row.donorMobile || "").trim().slice(0, 40),
      donorType.slice(0, 32),
      String(row.frequency || "once").trim().slice(0, 32),
      country,
      String(row.city || "").trim().slice(0, 100),
      String(row.pan || "").trim().slice(0, 20),
      row.require_80g || row.require80G ? 1 : 0,
      String(row.prayer_request || row.prayerRequest || "").trim().slice(0, 500),
      String(row.payment_method || row.paymentMethod || "online").trim().slice(0, 60),
      String(row.utr_number || row.utrNumber || "").trim().slice(0, 100),
      String(row.cause || "Deg Offering").trim().slice(0, 200),
      String(row.status || "SUCCESS").trim().slice(0, 40),
      String(row.receipt_status || row.receiptStatus || "").trim().slice(0, 40),
      row.created_at || row.createdAt || null,
      row.updated_at || row.updatedAt || null
    );
    return true;
  };

  const restoreAuditLogFromBackup = (row: Record<string, any>): boolean => {
    const bookingId = String(row.booking_id || row.bookingId || "").trim().slice(0, 64);
    const action = String(row.action || "").trim().slice(0, 80);
    const actor = String(row.actor || "SYSTEM").trim().slice(0, 140);
    const createdAt = row.created_at || row.createdAt || null;
    if (!bookingId || !action) return false;

    if (createdAt) {
      const dup = db
        .prepare(
          "SELECT id FROM shahi_deg_audit_log WHERE booking_id = ? AND action = ? AND created_at = ? LIMIT 1"
        )
        .get(bookingId, action, String(createdAt));
      if (dup) return false;
    }

    db.prepare(`
      INSERT INTO shahi_deg_audit_log (booking_id, action, actor, allotted_date, details, created_at)
      VALUES (?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP))
    `).run(
      bookingId,
      action,
      actor,
      String(row.allotted_date || row.allottedDate || "").trim().slice(0, 20),
      String(row.details || "").trim().slice(0, 400),
      createdAt ? String(createdAt) : null
    );
    return true;
  };

  const restoreAlertFromBackup = (row: Record<string, any>): boolean => {
    const bookingId = String(row.booking_id || row.bookingId || "").trim().slice(0, 64);
    const alertType = String(row.alert_type || row.alertType || "").trim().slice(0, 80);
    const channel = String(row.channel || "DASHBOARD").trim().slice(0, 40);
    const message = String(row.message || "").trim().slice(0, 500);
    const createdAt = row.created_at || row.createdAt || null;
    if (!bookingId || !alertType || !message) return false;

    if (createdAt) {
      const dup = db
        .prepare(
          "SELECT id FROM shahi_deg_admin_alerts WHERE booking_id = ? AND alert_type = ? AND channel = ? AND created_at = ? LIMIT 1"
        )
        .get(bookingId, alertType, channel, String(createdAt));
      if (dup) return false;
    }

    db.prepare(`
      INSERT INTO shahi_deg_admin_alerts (
        booking_id, alert_type, recipient, channel, status, message, acknowledged, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP))
    `).run(
      bookingId,
      alertType,
      String(row.recipient || "Foundation Admin").trim().slice(0, 140),
      channel,
      String(row.status || "RECORDED").trim().slice(0, 40),
      message,
      row.acknowledged ? 1 : 0,
      createdAt ? String(createdAt) : null
    );
    return true;
  };

  // Auto-reconcile from persistent disk snapshot on startup if SQLite lost data
  try {
    if (fs.existsSync(SHAHI_DEG_BACKUP_FILE)) {
      const raw = fs.readFileSync(SHAHI_DEG_BACKUP_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      let restoredShahi = 0;
      let restoredOffline = 0;
      let restoredDonations = 0;

      if (Array.isArray(parsed?.shahiBookings)) {
        for (const item of parsed.shahiBookings) {
          if (item && typeof item === "object" && restoreShahiDegBookingFromBackup(item)) {
            restoredShahi++;
          }
        }
      }
      if (Array.isArray(parsed?.offlineCashBookings)) {
        for (const item of parsed.offlineCashBookings) {
          if (item && typeof item === "object" && restoreOfflineCashBookingFromBackup(item)) {
            restoredOffline++;
          }
        }
      }
      if (Array.isArray(parsed?.degDonations)) {
        for (const item of parsed.degDonations) {
          if (item && typeof item === "object" && restoreDegDonationFromBackup(item)) {
            restoredDonations++;
          }
        }
      }
      let restoredCustomPackages = 0;
      if (Array.isArray(parsed?.customPackages)) {
        for (const item of parsed.customPackages) {
          if (item && typeof item === "object" && customPackageService.restoreFromBackup(item)) {
            restoredCustomPackages++;
          }
        }
      }
      const totalRestored = restoredShahi + restoredOffline + restoredDonations + restoredCustomPackages;
      if (totalRestored > 0) {
        if (Array.isArray(parsed?.alerts)) {
          for (const a of parsed.alerts) {
            if (a && typeof a === "object") restoreAlertFromBackup(a);
          }
        }
        if (Array.isArray(parsed?.auditLogs)) {
          for (const l of parsed.auditLogs) {
            if (l && typeof l === "object") restoreAuditLogFromBackup(l);
          }
        }
        console.log(
          `[ShahiDegRegistryBackup] Auto-restored ${restoredShahi} Shahi Deg, ${restoredOffline} Offline Cash, ${restoredDonations} Online Deg, and ${restoredCustomPackages} Custom Package record(s) from disk snapshot.`
        );
      }
      persistShahiDegRegistrySnapshot();
    } else {
      persistShahiDegRegistrySnapshot();
    }
  } catch (err) {
    console.error("[ShahiDegRegistryBackup] Startup restore warning:", err);
  }

  // Prepared statements (strictly parameterized)
  const stmtInsertOfflineCash = db.prepare(`
    INSERT INTO offline_cash_deg_bookings (
      booking_id, deg_type, deg_title, normal_diet, dish_label, size_label, quantity,
      contribution_mode, expected_amount, devotees,
      customer_name, customer_mobile, customer_email, city, country,
      occasion, preferred_deg_date, dua_names, special_notes, pan, require_80g,
      cash_payment_visit_date, booking_language, payment_method, payment_status, cash_verification_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'OFFLINE_CASH', 'OFFLINE_PAYMENT_PENDING', 'PENDING')
  `);
  const stmtGetOfflineCashByBookingId = db.prepare(
    "SELECT * FROM offline_cash_deg_bookings WHERE UPPER(TRIM(booking_id)) = UPPER(TRIM(?)) LIMIT 1"
  );
  const stmtGetAllOfflineCash = db.prepare(
    "SELECT * FROM offline_cash_deg_bookings ORDER BY id DESC"
  );
  const stmtUpdateOfflineCashBookingWhatsapp = db.prepare(`
    UPDATE offline_cash_deg_bookings
    SET whatsapp_booking_status = ?,
        whatsapp_booking_message_id = ?,
        whatsapp_booking_error = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ?
  `);
  const stmtUpdateOfflineCashVisitDate = db.prepare(`
    UPDATE offline_cash_deg_bookings
    SET cash_payment_visit_date = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ? AND payment_status = 'OFFLINE_PAYMENT_PENDING' AND cash_verification_status = 'PENDING' AND cancelled_at IS NULL
  `);
  const stmtCancelOfflineCash = db.prepare(`
    UPDATE offline_cash_deg_bookings
    SET cancelled_at = ?,
        cancelled_by = ?,
        cancellation_reason = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ? AND payment_status = 'OFFLINE_PAYMENT_PENDING' AND cash_verification_status = 'PENDING' AND cancelled_at IS NULL
  `);
  const stmtVerifyOfflineCash = db.prepare(`
    UPDATE offline_cash_deg_bookings
    SET payment_status = 'PAID',
        cash_verification_status = 'VERIFIED',
        cash_amount_received = ?,
        cash_receipt_number = ?,
        cash_payment_datetime = ?,
        cash_verified_by = ?,
        cash_verified_at = ?,
        cash_verification_notes = ?,
        shahi_deg_booking_id = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ? AND payment_status = 'OFFLINE_PAYMENT_PENDING' AND cash_verification_status = 'PENDING' AND cancelled_at IS NULL
  `);
  const stmtUpdateOfflineCashPostVerifyChannels = db.prepare(`
    UPDATE offline_cash_deg_bookings
    SET whatsapp_paid_status = ?,
        whatsapp_paid_error = ?,
        email_receipt_status = ?,
        email_receipt_error = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ?
  `);
  const stmtUpdateOfflineCashEmailReceiptOnly = db.prepare(`
    UPDATE offline_cash_deg_bookings
    SET email_receipt_status = ?,
        email_receipt_error = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ?
  `);
  const stmtUpdateShahiAllotmentEmail = db.prepare(`
    UPDATE shahi_deg_bookings
    SET email_allotment_status = ?,
        email_allotment_sent_at = ?,
        email_allotment_error = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ?
  `);
  const stmtGetOnlineDegDonations = db.prepare(`
    SELECT id, order_id, payment_id, receipt_number, amount, currency,
           donor_name, donor_email, donor_mobile, city, country,
           cause, payment_method, utr_number, status, receipt_status, created_at
    FROM donations
    WHERE LOWER(COALESCE(payment_method, '')) != 'offline_cash'
      AND (
        LOWER(COALESCE(cause, '')) LIKE '%deg%'
        OR LOWER(COALESCE(cause, '')) LIKE '%niyaz%'
        OR UPPER(COALESCE(order_id, '')) LIKE 'MGF-DEG-%'
      )
    ORDER BY id DESC
    LIMIT 150
  `);
  const stmtGetDonationByReceiptNumber = db.prepare(`
    SELECT id, order_id, payment_id, receipt_number, amount, currency,
           donor_name, donor_email, donor_mobile, city, country,
           cause, frequency, payment_method, utr_number, status, receipt_status, created_at
    FROM donations
    WHERE UPPER(TRIM(receipt_number)) = UPPER(TRIM(?))
    LIMIT 1
  `);
  const stmtAcknowledgeAllAlerts = db.prepare(
    "UPDATE shahi_deg_admin_alerts SET acknowledged = 1 WHERE acknowledged = 0"
  );
  const stmtCheckReceiptNumberInDonations = db.prepare(
    "SELECT id FROM donations WHERE UPPER(TRIM(receipt_number)) = UPPER(TRIM(?)) LIMIT 1"
  );
  const stmtCheckReceiptNumberInOfflineCash = db.prepare(
    "SELECT id FROM offline_cash_deg_bookings WHERE UPPER(TRIM(cash_receipt_number)) = UPPER(TRIM(?)) LIMIT 1"
  );
  const stmtInsertVerifiedCashDonation = db.prepare(`
    INSERT INTO donations (
      order_id, payment_id, receipt_number, amount, currency,
      donor_name, donor_email, donor_mobile, donor_type, frequency,
      country, city, pan, require_80g, prayer_request,
      payment_method, utr_number, cause, status,
      receipt_status, receipt_generated_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, 'INR', ?, ?, ?, ?, 'once', ?, ?, ?, ?, ?, 'offline_cash', ?, ?, 'SUCCESS', 'GENERATED', ?, ?, CURRENT_TIMESTAMP)
  `);
  const stmtUpdateDonationReceiptEmail = db.prepare(`
    UPDATE donations
    SET receipt_status = ?,
        receipt_email_sent_at = ?,
        receipt_email_attempts = COALESCE(receipt_email_attempts, 0) + 1,
        receipt_email_last_error = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE receipt_number = ?
  `);
  const stmtUpsertEmailNotification = db.prepare(`
    INSERT INTO email_notifications (
      receipt_number, recipient_role, status, attempts, error_message, last_attempt_at, sent_at, updated_at
    ) VALUES (?, 'donor', ?, 1, ?, CURRENT_TIMESTAMP, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(receipt_number, recipient_role) DO UPDATE SET
      status = excluded.status,
      attempts = email_notifications.attempts + 1,
      error_message = excluded.error_message,
      last_attempt_at = CURRENT_TIMESTAMP,
      sent_at = COALESCE(excluded.sent_at, email_notifications.sent_at),
      updated_at = CURRENT_TIMESTAMP
  `);
  const stmtInsertBooking = db.prepare(`
    INSERT INTO shahi_deg_bookings (
      booking_id, deg_type, deg_title, contribution_mode, amount,
      customer_name, customer_mobile, customer_email, city, country,
      occasion, dua_names, special_notes,
      payment_method, payment_reference, payment_status,
      booking_timestamp, allotment_deadline, allotment_status, whatsapp_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 'NOT_SENT')
  `);

  const stmtGetByBookingId = db.prepare(
    "SELECT * FROM shahi_deg_bookings WHERE UPPER(TRIM(booking_id)) = UPPER(TRIM(?)) LIMIT 1"
  );
  const stmtGetAllBookings = db.prepare(
    "SELECT * FROM shahi_deg_bookings ORDER BY id DESC"
  );
  const stmtGetAllottedDateConflict = db.prepare(
    "SELECT booking_id, deg_type, deg_title, customer_name, allotted_date FROM shahi_deg_bookings WHERE allotted_date = ? LIMIT 1"
  );
  const stmtGetAllBookedDates = db.prepare(
    "SELECT booking_id, deg_type, deg_title, customer_name, allotted_date, allotted_at FROM shahi_deg_bookings WHERE allotted_date IS NOT NULL ORDER BY allotted_date ASC"
  );
  const stmtSaveAllottedDate = db.prepare(`
    UPDATE shahi_deg_bookings
    SET allotted_date = ?,
        allotted_at = ?,
        allotted_by = ?,
        allotment_status = 'ALLOTTED',
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ? AND allotted_date IS NULL
  `);
  const stmtUpdateWhatsappState = db.prepare(`
    UPDATE shahi_deg_bookings
    SET whatsapp_status = ?,
        whatsapp_message_id = ?,
        whatsapp_attempts = ?,
        whatsapp_last_error = ?,
        whatsapp_sent_at = ?,
        whatsapp_next_retry_at = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ?
  `);
  const stmtMarkReminderSent = db.prepare(`
    UPDATE shahi_deg_bookings
    SET reminder_sent_at = ?, updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ? AND reminder_sent_at IS NULL
  `);
  const stmtMarkOverdueEscalated = db.prepare(`
    UPDATE shahi_deg_bookings
    SET allotment_status = 'OVERDUE',
        overdue_escalated_at = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ? AND allotment_status = 'PENDING'
  `);
  const stmtPendingForSweep = db.prepare(
    "SELECT * FROM shahi_deg_bookings WHERE allotment_status = 'PENDING'"
  );
  const stmtRetryQueueForSweep = db.prepare(
    "SELECT * FROM shahi_deg_bookings WHERE allotment_status = 'ALLOTTED' AND allotted_date IS NOT NULL AND whatsapp_status = 'RETRY_SCHEDULED' AND whatsapp_next_retry_at IS NOT NULL"
  );

  const stmtInsertAudit = db.prepare(`
    INSERT INTO shahi_deg_audit_log (booking_id, action, actor, allotted_date, details)
    VALUES (?, ?, ?, ?, ?)
  `);
  const stmtRecentAudit = db.prepare(
    "SELECT id, booking_id, action, actor, allotted_date, details, created_at FROM shahi_deg_audit_log ORDER BY id DESC LIMIT 120"
  );

  const stmtInsertAlert = db.prepare(`
    INSERT INTO shahi_deg_admin_alerts (booking_id, alert_type, recipient, channel, status, message)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const stmtRecentAlerts = db.prepare(
    "SELECT id, booking_id, alert_type, recipient, channel, status, message, acknowledged, created_at FROM shahi_deg_admin_alerts ORDER BY id DESC LIMIT 60"
  );
  const stmtAcknowledgeAlert = db.prepare(
    "UPDATE shahi_deg_admin_alerts SET acknowledged = 1 WHERE id = ?"
  );

  // Reuse existing Foundation Admin auth tables (langar_admin_config & langar_admin_sessions)
  const stmtGetAdminConfig = db.prepare(
    "SELECT id, role, admin_email, password_hash, password_salt FROM langar_admin_config WHERE id = 1"
  );
  const stmtInsertAdminConfig = db.prepare(`
    INSERT INTO langar_admin_config (
      id, role, admin_email, password_hash, password_salt, email_otp_enabled, recovery_codes_json, updated_at
    ) VALUES (1, ?, ?, ?, ?, 1, ?, CURRENT_TIMESTAMP)
  `);
  const stmtInsertSession = db.prepare(
    "INSERT INTO langar_admin_sessions (token_hash, role, expires_at) VALUES (?, ?, ?)"
  );
  const stmtFindSession = db.prepare(
    "SELECT token_hash, role, expires_at FROM langar_admin_sessions WHERE token_hash = ? LIMIT 1"
  );
  const stmtDeleteSession = db.prepare(
    "DELETE FROM langar_admin_sessions WHERE token_hash = ?"
  );
  const stmtCleanupExpiredSessions = db.prepare(
    "DELETE FROM langar_admin_sessions WHERE expires_at < ?"
  );
  const stmtRevokeSession = db.prepare(
    "INSERT OR REPLACE INTO langar_admin_revoked_sessions (token_hash, expires_at) VALUES (?, ?)"
  );
  const stmtIsSessionRevoked = db.prepare(
    "SELECT token_hash FROM langar_admin_revoked_sessions WHERE token_hash = ? LIMIT 1"
  );
  const stmtCleanupRevokedSessions = db.prepare(
    "DELETE FROM langar_admin_revoked_sessions WHERE expires_at < ?"
  );

  function logAudit(
    bookingId: string,
    action: string,
    actor: string,
    allottedDate = "",
    details = ""
  ) {
    try {
      stmtInsertAudit.run(
        bookingId,
        action,
        actor.slice(0, 140),
        allottedDate.slice(0, 20),
        details.slice(0, 400)
      );
    } catch {
      // Non-fatal audit insert failure
    }
  }

  function getEffectiveAdminEmail(): string {
    const fromEnv =
      normalizeAdminEmail(cleanEnvVar("SHAHI_DEG_ADMIN_EMAIL")) ||
      normalizeAdminEmail(cleanEnvVar("LANGAR_ADMIN_EMAIL")) ||
      normalizeAdminEmail(cleanEnvVar("SMTP_USER"));
    if (fromEnv && !fromEnv.includes("fake_user")) return fromEnv;
    const dbAdmin = stmtGetAdminConfig.get() as any;
    return normalizeAdminEmail(dbAdmin?.admin_email || "");
  }

  function getSeniorAdminEmail(): string {
    return (
      normalizeAdminEmail(cleanEnvVar("SENIOR_ADMIN_EMAIL")) || getEffectiveAdminEmail()
    );
  }

  function verifyAdminPassword(password: string): { valid: boolean; role: string } {
    const shahiPasscode = cleanEnvVar("SHAHI_DEG_ADMIN_PASSCODE");
    if (shahiPasscode) {
      return { valid: safeCompare(password, shahiPasscode), role: "SUPER_ADMIN" };
    }
    const langarPasscode = cleanEnvVar("LANGAR_ADMIN_PASSCODE");
    if (langarPasscode) {
      return { valid: safeCompare(password, langarPasscode), role: "SUPER_ADMIN" };
    }
    const dbAdmin = stmtGetAdminConfig.get() as any;
    if (!dbAdmin) return { valid: false, role: "SUPER_ADMIN" };
    const computed = hashPasswordScrypt(password, dbAdmin.password_salt);
    return {
      valid: safeCompare(computed.hash, dbAdmin.password_hash),
      role: dbAdmin.role || "SUPER_ADMIN",
    };
  }

  function issueAdminSession(role: string): string {
    const now = Date.now();
    stmtCleanupExpiredSessions.run(now);
    stmtCleanupRevokedSessions.run(now);
    const rawToken = signStatelessAdminToken("shahi", role, SESSION_TTL_MS);
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    stmtInsertSession.run(tokenHash, role, now + SESSION_TTL_MS);
    return rawToken;
  }

  function requireShahiDegAdmin(req: Request, res: Response, next: NextFunction) {
    const authHeader = String(req.headers.authorization || "");
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Authorised administrator sign-in required." });
    }
    const rawToken = authHeader.slice(7).trim();
    if (!rawToken || rawToken.length < 20) {
      return res.status(401).json({ error: "Invalid session token." });
    }
    const now = Date.now();
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    stmtCleanupExpiredSessions.run(now);
    stmtCleanupRevokedSessions.run(now);

    const revoked = stmtIsSessionRevoked.get(tokenHash) as { token_hash: string } | undefined;
    if (revoked) {
      return res.status(401).json({ error: "Admin session expired. Please sign in again." });
    }

    const signed = verifyStatelessAdminToken(rawToken, "shahi");
    if (signed) {
      (req as any).adminSession = {
        token_hash: tokenHash,
        role: signed.role,
        expires_at: signed.exp,
      };
      (req as any).adminEmail = getEffectiveAdminEmail() || "Foundation Admin";
      return next();
    }

    const session = stmtFindSession.get(tokenHash) as
      | { token_hash: string; role: string; expires_at: number }
      | undefined;

    if (!session || session.expires_at < now) {
      return res.status(401).json({ error: "Admin session expired. Please sign in again." });
    }
    (req as any).adminSession = session;
    (req as any).adminEmail = getEffectiveAdminEmail() || "Foundation Admin";
    return next();
  }

  async function dispatchBookingConfirmationWhatsapp(
    booking: ShahiDegBookingRow,
    actor: string,
    isRetry = false
  ): Promise<{
    status: ShahiDegBookingRow["whatsapp_status"];
    messageId: string;
    error: string;
  }> {
    // STRICT RULE: Never send confirmation WhatsApp until a date has been allotted and saved
    if (booking.allotment_status !== "ALLOTTED" || !booking.allotted_date) {
      return {
        status: "NOT_SENT",
        messageId: "",
        error: "Cannot send WhatsApp confirmation before a Shahi Deg date is allotted.",
      };
    }

    const attempts = Number(booking.whatsapp_attempts || 0) + 1;
    const messageBody = buildShahiDegWhatsappMessage(booking.booking_id, booking.allotted_date);

    const result = await sendWhatsappCloudMessage({
      toMobile: booking.customer_mobile,
      bodyText: messageBody,
      templateBookingId: booking.booking_id,
      templateAllottedDate: booking.allotted_date,
      useApprovedTemplate: Boolean(cleanEnvVar("WHATSAPP_TEMPLATE_NAME")),
    });

    if (result.sent) {
      const sentAt = new Date().toISOString();
      stmtUpdateWhatsappState.run(
        "SENT",
        result.messageId || "",
        attempts,
        "",
        sentAt,
        null,
        booking.booking_id
      );
      logAudit(
        booking.booking_id,
        isRetry ? "WHATSAPP_RETRIED_SENT" : "WHATSAPP_SENT",
        actor,
        booking.allotted_date,
        `WhatsApp confirmation delivered to ${booking.customer_mobile}${
          result.messageId ? ` (Message ID: ${result.messageId})` : ""
        }.`
      );
      return { status: "SENT", messageId: result.messageId || "", error: "" };
    }

    if (result.notConfigured) {
      stmtUpdateWhatsappState.run(
        "NOT_CONFIGURED",
        "",
        attempts,
        result.error || "WhatsApp Business Cloud API not configured.",
        null,
        null,
        booking.booking_id
      );
      logAudit(
        booking.booking_id,
        "WHATSAPP_NOT_CONFIGURED",
        actor,
        booking.allotted_date,
        result.error || "WhatsApp Cloud API secrets not configured."
      );
      return {
        status: "NOT_CONFIGURED",
        messageId: "",
        error: result.error || "WhatsApp Cloud API not configured.",
      };
    }

    const canAutoRetry = attempts < MAX_WHATSAPP_AUTO_ATTEMPTS;
    const delayMs =
      WHATSAPP_RETRY_DELAYS_MS[Math.min(attempts - 1, WHATSAPP_RETRY_DELAYS_MS.length - 1)];
    const nextRetryAt = canAutoRetry ? new Date(Date.now() + delayMs).toISOString() : null;
    const nextStatus = canAutoRetry ? "RETRY_SCHEDULED" : "FAILED";

    stmtUpdateWhatsappState.run(
      nextStatus,
      "",
      attempts,
      result.error || "WhatsApp delivery failed.",
      null,
      nextRetryAt,
      booking.booking_id
    );
    logAudit(
      booking.booking_id,
      canAutoRetry ? "WHATSAPP_RETRY_QUEUED" : "WHATSAPP_FAILED",
      actor,
      booking.allotted_date,
      `Attempt ${attempts} failed: ${result.error || "Unknown error"}${
        nextRetryAt ? ` | Next retry at ${nextRetryAt}` : ""
      }`
    );

    return {
      status: nextStatus,
      messageId: "",
      error: result.error || "WhatsApp delivery failed.",
    };
  }

  async function dispatchShahiDegAllotmentEmail(
    booking: ShahiDegBookingRow,
    actor: string,
    isResend = false
  ): Promise<{ status: "SENT" | "FAILED" | "NO_EMAIL" | "NOT_CONFIGURED"; error: string }> {
    if (booking.allotment_status !== "ALLOTTED" || !booking.allotted_date) {
      return {
        status: "FAILED",
        error: "Shahi Deg date has not been allotted yet.",
      };
    }
    const recipient = normalizeAdminEmail(booking.customer_email || "");
    if (!recipient || !isValidAdminEmail(recipient)) {
      stmtUpdateShahiAllotmentEmail.run("NO_EMAIL", null, "", booking.booking_id);
      return { status: "NO_EMAIL", error: "No valid customer email on file." };
    }
    if (!isAdminMailerConfigured()) {
      stmtUpdateShahiAllotmentEmail.run(
        "NOT_CONFIGURED",
        null,
        "Email delivery not configured on server.",
        booking.booking_id
      );
      return { status: "NOT_CONFIGURED", error: "Email delivery not configured on server." };
    }

    const humanDate = formatAllottedDateHuman(booking.allotted_date);
    const amountDisplay = `INR ${Math.round(Number(booking.amount || 0)).toLocaleString("en-IN")}`;
    const subject = `Confirmed Shahi Deg Date — ${humanDate} (${booking.booking_id}) | Maulai Growh Foundation`;
    const text = [
      `Assalamu Alaikum ${booking.customer_name},`,
      "",
      "Your Shahi Deg booking with Maulai Growh Foundation has been permanently allotted a confirmed date.",
      "",
      `Booking ID: ${booking.booking_id}`,
      `Shahi Deg Category: ${booking.deg_title}`,
      `Confirmed Shahi Deg Date: ${humanDate} (${booking.allotted_date})`,
      `Amount Paid: ${amountDisplay}`,
      `Payment Reference: ${booking.payment_reference || "Confirmed"}`,
      "",
      "Foundation Address:",
      OFFICIAL_FOUNDATION_ADDRESS,
      `Google Maps: ${OFFICIAL_FOUNDATION_MAPS_URL}`,
      "",
      "JazakAllah Khair for your sacred offering.",
      "Maulai Growh Foundation",
    ].join("\n");

    const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#0b0a08;font-family:Georgia,'Times New Roman',serif;color:#f5f0e6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#14110c;border:1px solid #c9a24b;">
    <tr>
      <td style="padding:26px 28px;border-bottom:1px solid #3c3119;text-align:center;">
        <div style="font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#d4af37;">Maulai Growh Foundation · Ajmer Sharif</div>
        <h1 style="margin:8px 0 0;font-size:22px;color:#ffffff;font-weight:700;">Shahi Deg Date Confirmed</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.65;color:#e7e0d3;">
        <p style="margin:0 0 14px;">Assalamu Alaikum <strong>${escapeHtmlForEmail(booking.customer_name)}</strong>,</p>
        <p style="margin:0 0 18px;">Your paid Shahi Deg booking has been permanently allotted a confirmed service date:</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="10" style="background:#0d0b08;border:1px solid #4a3b1c;margin-bottom:18px;font-size:13px;">
          <tr><td style="color:#b8ad99;width:44%;">Booking ID</td><td style="color:#d4af37;font-weight:700;font-family:monospace;">${escapeHtmlForEmail(booking.booking_id)}</td></tr>
          <tr><td style="color:#b8ad99;">Confirmed Shahi Deg Date</td><td style="color:#34d399;font-weight:700;font-size:15px;">${escapeHtmlForEmail(humanDate)}</td></tr>
          <tr><td style="color:#b8ad99;">Shahi Deg Category</td><td style="color:#ffffff;">${escapeHtmlForEmail(booking.deg_title)}</td></tr>
          <tr><td style="color:#b8ad99;">Amount Paid</td><td style="color:#ffffff;">${escapeHtmlForEmail(amountDisplay)}</td></tr>
          <tr><td style="color:#b8ad99;">Payment Reference</td><td style="color:#ffffff;font-family:monospace;">${escapeHtmlForEmail(booking.payment_reference || "Confirmed")}</td></tr>
        </table>
        <div style="padding:14px 16px;background:#0d0b08;border-left:3px solid #d4af37;margin-bottom:18px;font-size:13px;">
          <div style="color:#d4af37;font-weight:700;margin-bottom:4px;">Foundation Address</div>
          <div style="color:#e7e0d3;">${escapeHtmlForEmail(OFFICIAL_FOUNDATION_ADDRESS)}</div>
          <div style="margin-top:6px;"><a href="${escapeHtmlForEmail(OFFICIAL_FOUNDATION_MAPS_URL)}" style="color:#d4af37;text-decoration:underline;">Open in Google Maps</a></div>
        </div>
        <p style="margin:0;color:#b8ad99;font-size:13px;">JazakAllah Khair,<br/><strong style="color:#f5f0e6;">Maulai Growh Foundation</strong></p>
      </td>
    </tr>
  </table>
</body>
</html>`;

    const mailRes = await sendAdminAlertEmail({
      toEmail: recipient,
      subject,
      text,
      html,
    });

    if (mailRes.sent) {
      const sentAt = new Date().toISOString();
      stmtUpdateShahiAllotmentEmail.run("SENT", sentAt, "", booking.booking_id);
      logAudit(
        booking.booking_id,
        isResend ? "ALLOTMENT_EMAIL_RESENT" : "ALLOTMENT_EMAIL_SENT",
        actor,
        booking.allotted_date,
        `Confirmed Shahi Deg date email delivered to ${recipient}.`
      );
      return { status: "SENT", error: "" };
    }

    const errMsg = (mailRes.error || "Could not send Shahi Deg allotment email.").slice(0, 300);
    stmtUpdateShahiAllotmentEmail.run("FAILED", null, errMsg, booking.booking_id);
    logAudit(
      booking.booking_id,
      "ALLOTMENT_EMAIL_FAILED",
      actor,
      booking.allotted_date,
      `Failed sending allotment email to ${recipient}: ${errMsg}`
    );
    return { status: "FAILED", error: errMsg };
  }

  let sweepInProgress = false;

  let lastSweepAt: string | null = null;

  async function runDeadlineAndRetrySweep(): Promise<{
    remindersTriggered: number;
    overdueMarked: number;
    whatsappRetriesRun: number;
  }> {
    if (sweepInProgress) {
      return { remindersTriggered: 0, overdueMarked: 0, whatsappRetriesRun: 0 };
    }
    sweepInProgress = true;

    let remindersTriggered = 0;
    let overdueMarked = 0;
    let whatsappRetriesRun = 0;

    try {
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const reminderHoursBefore = Math.max(
        1,
        Math.min(23, Number(cleanEnvVar("SHAHI_DEG_REMINDER_HOURS_BEFORE") || 6))
      );
      const reminderThresholdMs = reminderHoursBefore * 60 * 60 * 1000;

      const pendingRows = stmtPendingForSweep.all() as unknown as ShahiDegBookingRow[];

      for (const row of pendingRows) {
        const deadlineMs = Date.parse(row.allotment_deadline);
        if (!Number.isFinite(deadlineMs)) continue;

        const remainingMs = deadlineMs - nowMs;

        // 1. Deadline expired -> Mark as "Date Allotment Overdue" & notify Senior Admin (NEVER cancel paid booking!)
        if (remainingMs <= 0) {
          const result = stmtMarkOverdueEscalated.run(nowIso, row.booking_id);
          if (Number(result.changes || 0) > 0) {
            overdueMarked += 1;
            const seniorEmail = getSeniorAdminEmail();
            const seniorWa = cleanEnvVar("SENIOR_ADMIN_WHATSAPP");
            const alertMessage = `OVERDUE: Shahi Deg booking ${row.booking_id} (${row.deg_title}, Customer: ${row.customer_name}, Mobile: ${row.customer_mobile}) passed its 24-hour date allotment deadline. Paid booking remains active — senior admin action required.`;

            logAudit(
              row.booking_id,
              "OVERDUE_MARKED",
              "SYSTEM",
              "",
              "24-hour deadline expired. Marked as Date Allotment Overdue. Paid booking preserved without cancellation."
            );

            stmtInsertAlert.run(
              row.booking_id,
              "OVERDUE_SENIOR_ESCALATION",
              seniorEmail || "Senior Admin",
              "DASHBOARD",
              "RECORDED",
              alertMessage
            );

            if (seniorEmail && isAdminMailerConfigured()) {
              const mailRes = await sendAdminAlertEmail({
                toEmail: seniorEmail,
                subject: `[OVERDUE] Shahi Deg Date Allotment Pending — ${row.booking_id}`,
                text: `${alertMessage}\n\nPlease sign in to the Shahi Deg Admin Dashboard (/shahi-deg-admin) immediately to allot a confirmed date.`,
              });
              stmtInsertAlert.run(
                row.booking_id,
                "OVERDUE_SENIOR_ESCALATION",
                seniorEmail,
                "EMAIL",
                mailRes.sent ? "SENT" : "FAILED",
                mailRes.sent ? alertMessage : `${alertMessage} (Email error: ${mailRes.error})`
              );
            }

            if (seniorWa && isWhatsappCloudConfigured()) {
              const waRes = await sendWhatsappCloudMessage({
                toMobile: seniorWa,
                bodyText: alertMessage,
              });
              stmtInsertAlert.run(
                row.booking_id,
                "OVERDUE_SENIOR_ESCALATION",
                seniorWa,
                "WHATSAPP",
                waRes.sent ? "SENT" : "FAILED",
                waRes.sent ? alertMessage : `${alertMessage} (WhatsApp error: ${waRes.error})`
              );
            }

            logAudit(
              row.booking_id,
              "SENIOR_ADMIN_ESCALATED",
              "SYSTEM",
              "",
              `Senior admin notified (${seniorEmail || "Dashboard Alert"}).`
            );
          }
          continue;
        }

        // 2. Pre-deadline Admin Reminder (within reminderThresholdMs before 24-hour deadline)
        if (remainingMs <= reminderThresholdMs && !row.reminder_sent_at) {
          const result = stmtMarkReminderSent.run(nowIso, row.booking_id);
          if (Number(result.changes || 0) > 0) {
            remindersTriggered += 1;
            const hoursLeft = Math.max(1, Math.ceil(remainingMs / (60 * 60 * 1000)));
            const adminEmail = getEffectiveAdminEmail();
            const adminWa = cleanEnvVar("SHAHI_DEG_ADMIN_WHATSAPP");
            const reminderMsg = `REMINDER: Shahi Deg booking ${row.booking_id} (${row.deg_title}, Customer: ${row.customer_name}) has approximately ${hoursLeft} hour(s) remaining before its 24-hour date allotment deadline.`;

            stmtInsertAlert.run(
              row.booking_id,
              "PRE_DEADLINE_REMINDER",
              adminEmail || "Foundation Admin",
              "DASHBOARD",
              "RECORDED",
              reminderMsg
            );

            if (adminEmail && isAdminMailerConfigured()) {
              const mailRes = await sendAdminAlertEmail({
                toEmail: adminEmail,
                subject: `[Reminder] Shahi Deg Date Allotment Due Soon — ${row.booking_id}`,
                text: `${reminderMsg}\n\nPlease open the Shahi Deg Admin Dashboard (/shahi-deg-admin) to allot an available date.`,
              });
              stmtInsertAlert.run(
                row.booking_id,
                "PRE_DEADLINE_REMINDER",
                adminEmail,
                "EMAIL",
                mailRes.sent ? "SENT" : "FAILED",
                mailRes.sent ? reminderMsg : `${reminderMsg} (Email error: ${mailRes.error})`
              );
            }

            if (adminWa && isWhatsappCloudConfigured()) {
              const waRes = await sendWhatsappCloudMessage({
                toMobile: adminWa,
                bodyText: reminderMsg,
              });
              stmtInsertAlert.run(
                row.booking_id,
                "PRE_DEADLINE_REMINDER",
                adminWa,
                "WHATSAPP",
                waRes.sent ? "SENT" : "FAILED",
                waRes.sent ? reminderMsg : `${reminderMsg} (WhatsApp error: ${waRes.error})`
              );
            }

            logAudit(
              row.booking_id,
              "ADMIN_REMINDER_TRIGGERED",
              "SYSTEM",
              "",
              `Pre-deadline admin reminder dispatched (~${hoursLeft}h remaining).`
            );
          }
        }
      }

      // 3. Automatic WhatsApp Retry Queue
      const retryRows = stmtRetryQueueForSweep.all() as unknown as ShahiDegBookingRow[];
      for (const row of retryRows) {
        if (!row.whatsapp_next_retry_at) continue;
        const retryAtMs = Date.parse(row.whatsapp_next_retry_at);
        if (!Number.isFinite(retryAtMs) || retryAtMs > nowMs) continue;
        if (Number(row.whatsapp_attempts || 0) >= MAX_WHATSAPP_AUTO_ATTEMPTS) continue;

        whatsappRetriesRun += 1;
        await dispatchBookingConfirmationWhatsapp(row, "SYSTEM_RETRY", true);
      }
      lastSweepAt = new Date().toISOString();
      if (remindersTriggered > 0 || overdueMarked > 0 || whatsappRetriesRun > 0) {
        persistShahiDegRegistrySnapshot();
      }
    } catch (err) {
      console.error("Shahi Deg deadline/retry sweep error:", err);
    } finally {
      sweepInProgress = false;
    }

    return { remindersTriggered, overdueMarked, whatsappRetriesRun };
  }

  // Trigger background sweeps only on persistent Node.js server (never hold open timers on serverless)
  if (!isServerlessRuntime()) {
    const startupSweepTimer = setTimeout(() => {
      void runDeadlineAndRetrySweep();
    }, 2000);
    if (typeof startupSweepTimer.unref === "function") {
      startupSweepTimer.unref();
    }

    const sweepInterval = setInterval(() => {
      void runDeadlineAndRetrySweep();
    }, 60 * 1000);
    if (typeof sweepInterval.unref === "function") {
      sweepInterval.unref();
    }
  }

  function formatBookingForAdmin(row: ShahiDegBookingRow) {
    const nowMs = Date.now();
    const deadlineMs = Date.parse(row.allotment_deadline);
    const remainingMs = Number.isFinite(deadlineMs) ? deadlineMs - nowMs : 0;
    return {
      id: row.id,
      bookingId: row.booking_id,
      degType: row.deg_type,
      degTitle: row.deg_title,
      contributionMode: row.contribution_mode,
      amount: Number(row.amount),
      customerName: row.customer_name,
      customerMobile: row.customer_mobile,
      customerEmail: row.customer_email,
      city: row.city,
      country: row.country,
      occasion: row.occasion,
      duaNames: row.dua_names,
      specialNotes: row.special_notes,
      paymentMethod: row.payment_method,
      paymentReference: row.payment_reference,
      paymentStatus: row.payment_status,
      bookingTimestamp: row.booking_timestamp,
      allotmentDeadline: row.allotment_deadline,
      remainingMs: row.allotment_status === "ALLOTTED" ? 0 : remainingMs,
      allotmentStatus: row.allotment_status,
      allottedDate: row.allotted_date,
      allottedDateFormatted: row.allotted_date
        ? formatAllottedDateHuman(row.allotted_date)
        : null,
      allottedAt: row.allotted_at,
      allottedBy: row.allotted_by,
      whatsappStatus: row.whatsapp_status,
      whatsappMessageId: row.whatsapp_message_id,
      whatsappAttempts: Number(row.whatsapp_attempts || 0),
      whatsappLastError: row.whatsapp_last_error,
      whatsappSentAt: row.whatsapp_sent_at,
      whatsappNextRetryAt: row.whatsapp_next_retry_at,
      emailAllotmentStatus: row.email_allotment_status || "NOT_SENT",
      emailAllotmentSentAt: row.email_allotment_sent_at || null,
      emailAllotmentError: row.email_allotment_error || "",
      reminderSentAt: row.reminder_sent_at,
      overdueEscalatedAt: row.overdue_escalated_at,
      customPackageCode: String(row.custom_package_code || ""),
      customPackageTitle: String(row.custom_package_title || ""),
      customPackageRatePerHead:
        row.custom_package_rate_per_head !== null && row.custom_package_rate_per_head !== undefined
          ? Number(row.custom_package_rate_per_head)
          : null,
      whatsappPreviewText: row.allotted_date
        ? buildShahiDegWhatsappMessage(row.booking_id, row.allotted_date)
        : null,
    };
  }

  function formatOfflineCashBookingForAdmin(row: OfflineCashDegBookingRow) {
    const degSummary =
      row.deg_type === "nonveg" && row.dish_label
        ? `${row.deg_title} (${row.dish_label}${row.size_label ? ` · ${row.size_label}` : ""})`
        : row.deg_title;
    const isCancelled = Boolean(row.cancelled_at);
    const isShahiDeg = row.deg_type === "bari" || row.deg_type === "chhoti";
    return {
      id: row.id,
      bookingId: row.booking_id,
      degType: row.deg_type,
      degTitle: row.deg_title,
      degDisplayLabel: degSummary,
      normalDiet: row.normal_diet,
      dishLabel: row.dish_label,
      sizeLabel: row.size_label,
      quantity: Number(row.quantity || 1),
      contributionMode: row.contribution_mode,
      expectedAmount: Number(row.expected_amount),
      devotees: Number(row.devotees || 0),
      customerName: row.customer_name,
      customerMobile: row.customer_mobile,
      customerEmail: row.customer_email,
      city: row.city,
      country: row.country,
      occasion: row.occasion,
      preferredDegDate: row.preferred_deg_date,
      duaNames: row.dua_names,
      specialNotes: row.special_notes,
      pan: row.pan,
      require80G: Number(row.require_80g) === 1,
      cashPaymentVisitDate: row.cash_payment_visit_date,
      cashPaymentVisitDateFormatted: formatAllottedDateHuman(row.cash_payment_visit_date),
      paymentMethod: row.payment_method,
      paymentStatus: isCancelled ? "CANCELLED" : row.payment_status,
      cashVerificationStatus: isCancelled ? "CANCELLED" : row.cash_verification_status,
      isCancelled,
      cancelledAt: row.cancelled_at || null,
      cancelledBy: row.cancelled_by || null,
      cancellationReason: row.cancellation_reason || "",
      bookingLanguage: row.booking_language || "en",
      cashAmountReceived:
        row.cash_amount_received !== null && row.cash_amount_received !== undefined
          ? Number(row.cash_amount_received)
          : null,
      cashReceiptNumber: row.cash_receipt_number,
      cashPaymentDateTime: row.cash_payment_datetime,
      cashVerifiedBy: row.cash_verified_by,
      cashVerifiedAt: row.cash_verified_at,
      cashVerificationNotes: row.cash_verification_notes || "",
      shahiDegBookingId: row.shahi_deg_booking_id,
      whatsappBookingStatus: row.whatsapp_booking_status,
      whatsappBookingMessageId: row.whatsapp_booking_message_id,
      whatsappBookingError: row.whatsapp_booking_error,
      whatsappPaidStatus: row.whatsapp_paid_status,
      whatsappPaidError: row.whatsapp_paid_error,
      emailReceiptStatus: row.email_receipt_status,
      emailReceiptError: row.email_receipt_error,
      foundationAddress: OFFICIAL_FOUNDATION_ADDRESS,
      foundationMapsUrl: OFFICIAL_FOUNDATION_MAPS_URL,
      whatsappBookingMessageText: buildOfflineCashBookingWhatsappMessage({
        bookingId: row.booking_id,
        degTypeLabel: degSummary,
        quantity: Number(row.quantity || 1),
        cashPaymentVisitDate: row.cash_payment_visit_date,
      }),
      whatsappPaidMessageText:
        row.payment_status === "PAID" && row.cash_receipt_number
          ? buildOfflineCashPaidWhatsappMessage({
              bookingId: row.booking_id,
              degTypeLabel: degSummary,
              quantity: Number(row.quantity || 1),
              amountReceived: Number(row.cash_amount_received || row.expected_amount),
              receiptNumber: row.cash_receipt_number,
              isShahiDeg,
            })
          : null,
      customPackageCode: String(row.custom_package_code || ""),
      customPackageTitle: String(row.custom_package_title || ""),
      customPackageRatePerHead:
        row.custom_package_rate_per_head !== null && row.custom_package_rate_per_head !== undefined
          ? Number(row.custom_package_rate_per_head)
          : null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  // Per-IP rate limiter for public offline cash bookings (20 requests / 15 min)
  const offlineCashRateMap = new Map<string, { count: number; resetAt: number }>();
  function checkOfflineCashRateLimit(ip: string): boolean {
    const now = Date.now();
    const existing = offlineCashRateMap.get(ip);
    if (!existing || existing.resetAt < now) {
      offlineCashRateMap.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
      return true;
    }
    if (existing.count >= 20) return false;
    existing.count += 1;
    return true;
  }

  const router = express.Router();
  router.use(express.json({ limit: "6mb" }));

  // =========================================================================
  // PUBLIC: Register Offline Cash Deg Booking (All Deg Types)
  // NEVER marks booking as PAID, NEVER generates final paid receipt,
  // NEVER starts 24-hour Shahi Deg allotment timer until staff verifies cash.
  // =========================================================================
  router.post("/offline-cash/bookings", async (req, res) => {
    try {
      const ip = getClientIp(req);
      if (!checkOfflineCashRateLimit(ip)) {
        return res.status(429).json({
          error: "Too many booking requests from this network. Please wait a few minutes and try again.",
        });
      }

      const body = req.body || {};
      const degTypeRaw = String(body.degType || "").trim().toLowerCase();
      if (degTypeRaw !== "bari" && degTypeRaw !== "chhoti" && degTypeRaw !== "nonveg") {
        return res.status(400).json({ error: "Please select a valid Deg category." });
      }
      const degType = degTypeRaw as "bari" | "chhoti" | "nonveg";

      const normalDietRaw = String(body.normalDiet || "").trim().toLowerCase();
      const normalDiet =
        degType === "nonveg" ? (normalDietRaw === "veg" ? "veg" : "nonveg") : "";
      const dishLabel = String(body.dishLabel || "").trim().slice(0, 120);
      const sizeLabel = String(body.sizeLabel || "").trim().slice(0, 80);

      const rawQty = Number(body.quantity ?? 1);
      const quantity = Number.isInteger(rawQty) ? rawQty : Math.floor(rawQty);
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > 50) {
        return res.status(400).json({ error: "Deg quantity must be between 1 and 50." });
      }

      const contributionMode =
        String(body.contributionMode || "full") === "partial" ? "partial" : "full";
      let expectedAmount = Number(body.amount);
      if (!Number.isFinite(expectedAmount) || expectedAmount < 100 || expectedAmount > 50000000) {
        return res.status(400).json({ error: "Please enter a valid Deg sponsorship amount." });
      }

      const devoteesRaw = Number(body.devotees || 0);
      let devotees =
        Number.isFinite(devoteesRaw) && devoteesRaw >= 0 ? Math.min(500000, Math.round(devoteesRaw)) : 0;

      // Server-authoritative Custom Package validation & pricing lock
      const rawCustomPackageCode = String(body.customPackageCode || "").trim();
      let appliedPackageCode = "";
      let appliedPackageTitle = "";
      let appliedPackageNote = "";
      let appliedPackageRatePerHead: number | null = null;
      let resolvedDegType = degType;
      let resolvedNormalDiet = normalDiet;
      let resolvedContributionMode = contributionMode;
      let resolvedQuantity = quantity;
      if (rawCustomPackageCode) {
        const pkgCheck = customPackageService.validateCode(rawCustomPackageCode);
        if ("error" in pkgCheck) {
          return res.status(400).json({
            error: pkgCheck.error || "Invalid special package code.",
            packageErrorCode: pkgCheck.errorCode,
          });
        }
        const pkg = pkgCheck.customPackage;
        appliedPackageCode = pkg.code;
        appliedPackageTitle = pkg.packageTitle;
        appliedPackageNote = pkg.packageNote || "";
        appliedPackageRatePerHead = pkg.effectiveRatePerHead;
        resolvedDegType =
          pkg.degCategory === "bari"
            ? "bari"
            : pkg.degCategory === "chhoti"
            ? "chhoti"
            : "nonveg";
        resolvedNormalDiet =
          pkg.degCategory === "normal_veg"
            ? "veg"
            : pkg.degCategory === "normal_nonveg"
            ? "nonveg"
            : "";
        resolvedContributionMode = "full";
        resolvedQuantity = 1;
        expectedAmount = pkg.totalAmount;
        devotees = pkg.devoteesCount;
      }

      const customerName = String(body.customerName || "").trim().slice(0, 140);
      const customerMobile = String(body.customerMobile || "").trim().slice(0, 40);
      const mobileDigits = customerMobile.replace(/\D/g, "");
      const customerEmail = String(body.customerEmail || "").trim().slice(0, 160);
      const city = String(body.city || "").trim().slice(0, 100);
      const country = String(body.country || "").trim().slice(0, 100);
      const occasion = String(body.occasion || "").trim().slice(0, 140);
      const preferredDegDate = String(body.preferredDegDate || "").trim().slice(0, 60);
      const duaNames = String(body.duaNames || "").trim().slice(0, 500);
      const specialNotes = String(body.specialNotes || "").trim().slice(0, 500);
      const pan = String(body.pan || "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 10);
      const require80G = Boolean(body.require80G) ? 1 : 0;

      if (customerName.length < 2) {
        return res.status(400).json({ error: "Full name is required." });
      }
      if (mobileDigits.length < 8 || mobileDigits.length > 15) {
        return res.status(400).json({ error: "Valid mobile / WhatsApp number is required." });
      }
      if (customerEmail && !isValidAdminEmail(customerEmail)) {
        return res.status(400).json({ error: "Please provide a valid email address." });
      }

      // STRICT VALIDATION: Required planned cash payment visit date (no past dates allowed)
      const cashPaymentVisitDate = String(body.cashPaymentVisitDate || "").trim();
      if (!isValidCalendarDateIso(cashPaymentVisitDate)) {
        return res.status(400).json({
          error:
            "Please select a valid date for 'Aap Foundation mein cash payment kis date ko karenge?' (YYYY-MM-DD).",
        });
      }
      const todayIsoIst = getTodayIsoIst();
      if (cashPaymentVisitDate < todayIsoIst) {
        return res.status(400).json({
          error:
            "Past dates are not allowed for the planned cash payment visit date. Please choose today or an upcoming date.",
        });
      }

      const defaultDegTitle =
        resolvedDegType === "bari"
          ? "Bari Deg (Shahi Deg — 4,800 kg)"
          : resolvedDegType === "chhoti"
          ? "Chhoti Deg (Shahi Deg — 2,400 kg)"
          : resolvedNormalDiet === "veg"
          ? "General Veg Deg (Pure Veg Langar)"
          : "General Non-Veg Deg (Halal Langar)";
      const degTitle = appliedPackageTitle
        ? `${appliedPackageTitle} (${defaultDegTitle})`.slice(0, 140)
        : String(body.degTitle || defaultDegTitle).trim().slice(0, 140) || defaultDegTitle;

      // Atomically consume usage slot right before inserting booking
      if (appliedPackageCode) {
        const redeemed = customPackageService.redeemCodeAtomic(appliedPackageCode);
        if (!redeemed) {
          return res.status(409).json({
            error: "This special package code was just exhausted or expired. Please remove it or try another code.",
            packageErrorCode: "EXHAUSTED",
          });
        }
      }

      let bookingId = generateOfflineCashBookingId(resolvedDegType);
      while (stmtGetOfflineCashByBookingId.get(bookingId) || stmtGetByBookingId.get(bookingId)) {
        bookingId = generateOfflineCashBookingId(resolvedDegType);
      }

      const bookingLang = normalizeDonorEmailLang(body.language);

      // Server strictly forces OFFLINE_PAYMENT_PENDING + PENDING (ignores any client status flags)
      stmtInsertOfflineCash.run(
        bookingId,
        resolvedDegType,
        degTitle,
        resolvedNormalDiet,
        dishLabel,
        sizeLabel,
        resolvedQuantity,
        resolvedContributionMode,
        expectedAmount,
        devotees,
        customerName,
        customerMobile,
        customerEmail,
        city,
        country,
        occasion,
        preferredDegDate,
        duaNames,
        specialNotes,
        pan,
        require80G,
        cashPaymentVisitDate,
        bookingLang
      );

      if (appliedPackageCode) {
        db.prepare(`
          UPDATE offline_cash_deg_bookings
          SET custom_package_code = ?, custom_package_title = ?, custom_package_rate_per_head = ?, custom_package_note = ?, custom_package_devotees = ?
          WHERE booking_id = ?
        `).run(
          appliedPackageCode,
          appliedPackageTitle,
          appliedPackageRatePerHead,
          appliedPackageNote,
          devotees,
          bookingId
        );
      }

      const degTypeLabelForMessage =
        !appliedPackageCode && resolvedDegType === "nonveg" && dishLabel
          ? `${degTitle} - ${dishLabel}${sizeLabel ? ` (${sizeLabel})` : ""}`
          : degTitle;

      const whatsappMessageText = buildOfflineCashBookingWhatsappMessage({
        bookingId,
        degTypeLabel: degTypeLabelForMessage,
        quantity: resolvedQuantity,
        cashPaymentVisitDate,
      });

      // Dispatch WhatsApp booking confirmation using existing WhatsApp Cloud API integration
      let whatsappStatus = "NOT_CONFIGURED";
      let whatsappMessageId = "";
      let whatsappError = "";
      const waResult = await sendWhatsappCloudMessage({
        toMobile: customerMobile,
        bodyText: whatsappMessageText,
      });
      if (waResult.sent) {
        whatsappStatus = "SENT";
        whatsappMessageId = waResult.messageId || "";
      } else if (waResult.notConfigured) {
        whatsappStatus = "NOT_CONFIGURED";
        whatsappError = waResult.error || "WhatsApp Cloud API not configured.";
      } else {
        whatsappStatus = "FAILED";
        whatsappError = waResult.error || "WhatsApp delivery failed.";
      }

      stmtUpdateOfflineCashBookingWhatsapp.run(
        whatsappStatus,
        whatsappMessageId,
        whatsappError,
        bookingId
      );

      // Dispatch BOTH emails in parallel:
      // 1) Donor Email: Kab aana hai (planned visit date) + Kaha aana hai (Foundation address & Maps link)
      // 2) Admin Email: Complete booking & donor details notification
      const adminEmail = getEffectiveAdminEmail();
      const alertSummary = `New Offline Cash Deg Booking ${bookingId} (${degTypeLabelForMessage}, Qty: ${quantity}, Expected INR ${Math.round(
        expectedAmount
      ).toLocaleString("en-IN")}) by ${customerName} (${customerMobile}${
        customerEmail ? `, ${customerEmail}` : ""
      }). Planned Cash Visit Date: ${formatAllottedDateHuman(
        cashPaymentVisitDate
      )} (${cashPaymentVisitDate}). Awaiting staff cash verification.`;

      stmtInsertAlert.run(
        bookingId,
        "NEW_OFFLINE_CASH_BOOKING",
        adminEmail || "Foundation Admin",
        "DASHBOARD",
        "RECORDED",
        alertSummary
      );

      let donorEmailStatus: "SENT" | "FAILED" | "NO_EMAIL" | "NOT_CONFIGURED" = customerEmail
        ? "NOT_CONFIGURED"
        : "NO_EMAIL";
      let donorEmailError = "";
      let donorPdfAttached = false;
      let adminEmailStatus: "SENT" | "FAILED" | "NOT_CONFIGURED" = "NOT_CONFIGURED";
      let adminEmailError = "";
      let adminPdfAttached = false;

      const mailerReady = isAdminMailerConfigured();

      const emailTasks: Array<Promise<void>> = [];

      const donorLanguage = normalizeDonorEmailLang(body.language);
      const safeFileBookingId = bookingId.replace(/[^A-Za-z0-9_-]/g, "");

      if (customerEmail && isValidAdminEmail(customerEmail)) {
        if (mailerReady) {
          const donorEmailPayload = buildOfflineCashDonorVisitEmail({
            bookingId,
            customerName,
            degTypeLabel: degTypeLabelForMessage,
            quantity: resolvedQuantity,
            expectedAmount,
            cashPaymentVisitDate,
            isShahiDeg: resolvedDegType === "bari" || resolvedDegType === "chhoti",
            language: donorLanguage,
          });
          emailTasks.push(
            (async () => {
              let attachments: Array<{ filename: string; content: Buffer; contentType?: string }> = [];
              try {
                const donorPdfBuffer = await generateOfflineCashDonorSlipPdf({
                  bookingId,
                  customerName,
                  degTypeLabel: appliedPackageCode ? defaultDegTitle : degTypeLabelForMessage,
                  quantity: resolvedQuantity,
                  expectedAmount,
                  cashPaymentVisitDate,
                  formattedVisitDate: formatVisitDateForLanguage(cashPaymentVisitDate, donorLanguage),
                  isShahiDeg: resolvedDegType === "bari" || resolvedDegType === "chhoti",
                  language: donorLanguage,
                  foundationAddress: OFFICIAL_FOUNDATION_ADDRESS,
                  foundationMapsUrl: OFFICIAL_FOUNDATION_MAPS_URL,
                  packageTitle: appliedPackageTitle || undefined,
                  packageCode: appliedPackageCode || undefined,
                  sponsorshipMode: resolvedContributionMode,
                  dishLabel: !appliedPackageCode ? dishLabel : undefined,
                  sizeLabel: !appliedPackageCode ? sizeLabel : undefined,
                  devoteesCount: devotees > 0 ? devotees : undefined,
                  ratePerHead: appliedPackageRatePerHead,
                  packageNote: appliedPackageNote || undefined,
                });
                attachments = [
                  {
                    filename: `Maulai-Growh-Foundation-Booking-Slip-${safeFileBookingId}.pdf`,
                    content: donorPdfBuffer,
                    contentType: "application/pdf",
                  },
                ];
                donorPdfAttached = true;
              } catch (pdfErr) {
                console.error("Offline cash donor PDF generation failed:", pdfErr);
              }

              const resMail = await sendAdminAlertEmail({
                toEmail: customerEmail,
                subject: donorEmailPayload.subject,
                text: donorEmailPayload.text,
                html: donorEmailPayload.html,
                attachments,
              });
              if (resMail.sent) {
                donorEmailStatus = "SENT";
              } else {
                donorEmailStatus = "FAILED";
                donorEmailError = resMail.error || "Could not send donor visit email.";
              }
            })()
          );
        } else {
          donorEmailStatus = "NOT_CONFIGURED";
        }
      }

      if (adminEmail && mailerReady) {
        const adminEmailPayload = buildOfflineCashAdminAlertEmail({
          bookingId,
          degTypeLabel: degTypeLabelForMessage,
          quantity: resolvedQuantity,
          contributionMode: resolvedContributionMode,
          expectedAmount,
          cashPaymentVisitDate,
          customerName,
          customerMobile,
          customerEmail,
          city,
          country,
          occasion,
          preferredDegDate,
          duaNames,
          specialNotes,
          pan,
          require80G: require80G === 1,
          donorLanguage,
        });
        emailTasks.push(
          (async () => {
            let attachments: Array<{ filename: string; content: Buffer; contentType?: string }> = [];
            try {
              const adminPdfBuffer = await generateOfflineCashAdminBriefPdf({
                bookingId,
                degTypeLabel: appliedPackageCode ? defaultDegTitle : degTypeLabelForMessage,
                quantity: resolvedQuantity,
                contributionMode: resolvedContributionMode,
                expectedAmount,
                cashPaymentVisitDate,
                formattedVisitDate: formatAllottedDateHuman(cashPaymentVisitDate),
                customerName,
                customerMobile,
                customerEmail,
                city,
                country,
                occasion,
                preferredDegDate,
                duaNames,
                specialNotes,
                pan,
                require80G: require80G === 1,
                donorLanguage,
                foundationAddress: OFFICIAL_FOUNDATION_ADDRESS,
                foundationMapsUrl: OFFICIAL_FOUNDATION_MAPS_URL,
                packageTitle: appliedPackageTitle || undefined,
                packageCode: appliedPackageCode || undefined,
                dishLabel: !appliedPackageCode ? dishLabel : undefined,
                sizeLabel: !appliedPackageCode ? sizeLabel : undefined,
                devoteesCount: devotees > 0 ? devotees : undefined,
                ratePerHead: appliedPackageRatePerHead,
                packageNote: appliedPackageNote || undefined,
              });
              attachments = [
                {
                  filename: `Maulai-Growh-Foundation-Admin-Booking-${safeFileBookingId}.pdf`,
                  content: adminPdfBuffer,
                  contentType: "application/pdf",
                },
              ];
              adminPdfAttached = true;
            } catch (pdfErr) {
              console.error("Offline cash admin PDF generation failed:", pdfErr);
            }

            const mailRes = await sendAdminAlertEmail({
              toEmail: adminEmail,
              subject: adminEmailPayload.subject,
              text: adminEmailPayload.text,
              html: adminEmailPayload.html,
              attachments,
            });
            if (mailRes.sent) {
              adminEmailStatus = "SENT";
            } else {
              adminEmailStatus = "FAILED";
              adminEmailError = mailRes.error || "Could not send admin alert email.";
            }
            stmtInsertAlert.run(
              bookingId,
              "NEW_OFFLINE_CASH_BOOKING",
              adminEmail,
              "EMAIL",
              mailRes.sent ? "SENT" : "FAILED",
              mailRes.sent
                ? `Offline cash booking alert email (${adminPdfAttached ? "with Admin Dossier PDF attached" : "without PDF"}) sent to ${adminEmail}.`
                : `Offline cash alert email failed: ${mailRes.error || "Unknown error"}`
            );
          })()
        );
      }

      if (emailTasks.length > 0) {
        await Promise.allSettled(emailTasks);
      }

      logAudit(
        bookingId,
        "OFFLINE_CASH_BOOKING_CREATED",
        "CUSTOMER",
        "",
        `Offline Cash Deg booking registered (${degTypeLabelForMessage}, Qty: ${quantity}, Expected: INR ${Math.round(
          expectedAmount
        ).toLocaleString("en-IN")}). Planned cash payment visit date: ${cashPaymentVisitDate}. Payment Status: OFFLINE_PAYMENT_PENDING. Donor Email: ${donorEmailStatus}${
          donorPdfAttached ? " [PDF]" : ""
        }${donorEmailError ? ` (${donorEmailError})` : ""}. Admin Email: ${adminEmailStatus}${
          adminPdfAttached ? " [PDF]" : ""
        }${adminEmailError ? ` (${adminEmailError})` : ""}. WhatsApp: ${whatsappStatus}.`
      );

      persistShahiDegRegistrySnapshot();

      return res.status(201).json({
        success: true,
        booking: {
          bookingId,
          degType,
          degTitle,
          degDisplayLabel: degTypeLabelForMessage,
          quantity,
          expectedAmount,
          cashPaymentVisitDate,
          cashPaymentVisitDateFormatted: formatAllottedDateHuman(cashPaymentVisitDate),
          paymentMethod: "OFFLINE_CASH",
          paymentStatus: "OFFLINE_PAYMENT_PENDING",
          cashVerificationStatus: "PENDING",
          foundationAddress: OFFICIAL_FOUNDATION_ADDRESS,
          foundationMapsUrl: OFFICIAL_FOUNDATION_MAPS_URL,
          whatsappStatus,
          whatsappMessageText,
          donorEmailStatus,
          donorPdfAttached,
          adminEmailStatus,
          adminPdfAttached,
          createdAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      console.error("Offline cash Deg booking creation error:", err);
      return res.status(500).json({ error: "Could not register offline cash Deg booking right now." });
    }
  });

  // =========================================================================
  // PUBLIC: Register confirmed Shahi Deg booking (EXCLUSIVELY bari | chhoti)
  // =========================================================================
  router.post("/bookings", (req, res) => {
    try {
      const body = req.body || {};
      const degType = String(body.degType || "").trim().toLowerCase();

      // STRICT RESTRICTION: Only Shahi Degs (bari | chhoti) allowed here
      if (degType !== "bari" && degType !== "chhoti") {
        return res.status(400).json({
          error:
            "This post-booking date allotment workflow applies exclusively to Shahi Deg bookings (Bari Deg & Chhoti Deg).",
        });
      }

      const customerName = String(body.customerName || "").trim().slice(0, 140);
      const customerMobile = String(body.customerMobile || "").trim().slice(0, 40);
      const mobileDigits = customerMobile.replace(/\D/g, "");
      const customerEmail = String(body.customerEmail || "").trim().slice(0, 160);
      const city = String(body.city || "").trim().slice(0, 100);
      const country = String(body.country || "").trim().slice(0, 100);
      const occasion = String(body.occasion || "").trim().slice(0, 140);
      const duaNames = String(body.duaNames || "").trim().slice(0, 500);
      const specialNotes = String(body.specialNotes || "").trim().slice(0, 500);
      const contributionMode =
        String(body.contributionMode || "full") === "partial" ? "partial" : "full";
      const amount = Number(body.amount);

      const rawMethod = String(body.paymentMethod || "").trim().toLowerCase();
      const paymentMethod =
        rawMethod === "bank_transfer" || rawMethod === "bank"
          ? "bank_transfer"
          : rawMethod === "razorpay"
          ? "razorpay"
          : "upi";
      const paymentReference = String(body.paymentReference || "")
        .trim()
        .toUpperCase()
        .slice(0, 100);

      if (customerName.length < 2) {
        return res.status(400).json({ error: "Customer name is required." });
      }
      if (mobileDigits.length < 8 || mobileDigits.length > 15) {
        return res.status(400).json({ error: "Valid registered mobile number is required." });
      }
      if (!Number.isFinite(amount) || amount < 1) {
        return res.status(400).json({ error: "Valid payment amount is required." });
      }
      if (paymentReference.length < 6) {
        return res.status(400).json({
          error: "Confirmed payment reference (UTR / Transaction ID) is required.",
        });
      }

      const degTitle =
        degType === "bari" ? "Bari Deg (Shahi Deg — 4,800 kg)" : "Chhoti Deg (Shahi Deg — 2,400 kg)";

      const requestedBookingId = String(body.bookingId || "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9-]/g, "")
        .slice(0, 48);

      let bookingId =
        requestedBookingId && requestedBookingId.startsWith("MGF-")
          ? requestedBookingId
          : generateShahiDegBookingId(degType);

      // Ensure bookingId uniqueness
      if (stmtGetByBookingId.get(bookingId)) {
        bookingId = generateShahiDegBookingId(degType);
      }

      const nowMs = Date.now();
      const bookingTimestamp = new Date(nowMs).toISOString();
      const allotmentDeadline = new Date(nowMs + HOURS_24_MS).toISOString();
      const paymentStatus = "PAID";

      stmtInsertBooking.run(
        bookingId,
        degType,
        degTitle,
        contributionMode,
        amount,
        customerName,
        customerMobile,
        customerEmail,
        city,
        country,
        occasion,
        duaNames,
        specialNotes,
        paymentMethod,
        paymentReference,
        paymentStatus,
        bookingTimestamp,
        allotmentDeadline
      );

      // Record applied custom package metadata on Shahi Deg booking (redemption already performed atomically during payment)
      const bookedPackageCode = String(body.customPackageCode || "").trim().toUpperCase().slice(0, 32);
      const bookedPackageTitle = String(body.customPackageTitle || "").trim().slice(0, 100);
      const bookedPackageRate =
        body.customPackageRatePerHead !== null &&
        body.customPackageRatePerHead !== undefined &&
        Number.isFinite(Number(body.customPackageRatePerHead))
          ? Number(body.customPackageRatePerHead)
          : null;
      if (bookedPackageCode) {
        db.prepare(`
          UPDATE shahi_deg_bookings
          SET custom_package_code = ?, custom_package_title = ?, custom_package_rate_per_head = ?
          WHERE booking_id = ?
        `).run(bookedPackageCode, bookedPackageTitle, bookedPackageRate, bookingId);
      }

      logAudit(
        bookingId,
        "BOOKING_CREATED",
        "CUSTOMER",
        "",
        `Shahi Deg (${degTitle}) paid booking confirmed (Ref: ${paymentReference}, Amount: INR ${amount}). 24-hour date allotment countdown started (Deadline: ${allotmentDeadline}).`
      );

      // Immediately notify Foundation Admin of the new paid Shahi Deg booking (non-blocking)
      const adminEmail = getEffectiveAdminEmail();
      const adminWa = cleanEnvVar("SHAHI_DEG_ADMIN_WHATSAPP");
      const formattedDeadline = new Date(allotmentDeadline).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      });
      const newBookingAlertText = [
        "Assalamu Alaikum,",
        "",
        "A new paid Shahi Deg booking has been confirmed on Maulai Growh Foundation and requires Date Allotment within 24 hours.",
        "",
        `Booking ID: ${bookingId}`,
        `Shahi Deg Category: ${degTitle}`,
        `Sponsorship Type: ${contributionMode === "full" ? "Full Deg Sponsorship" : "Shared / Partial Contribution"}`,
        `Amount Paid: INR ${amount.toLocaleString("en-IN")}`,
        `Payment Method: ${paymentMethod.toUpperCase()}`,
        `Payment Ref / UTR: ${paymentReference}`,
        `Customer Name: ${customerName}`,
        `Registered Mobile: ${customerMobile}`,
        `Email: ${customerEmail || "Not provided"}`,
        `Location: ${[city, country].filter(Boolean).join(", ") || "Not provided"}`,
        `Purpose / Niyyat: ${occasion || "Not specified"}`,
        `Dua / Fatiha Names: ${duaNames || "Not specified"}`,
        `24-Hour Date Allotment Deadline (IST): ${formattedDeadline}`,
        "",
        "Please open the Shahi Deg Admin Dashboard (/shahi-deg-admin) to check date availability and confirm the Shahi Deg date.",
      ].join("\n");

      stmtInsertAlert.run(
        bookingId,
        "NEW_SHAHI_DEG_BOOKING",
        adminEmail || "Foundation Admin",
        "DASHBOARD",
        "RECORDED",
        `New paid Shahi Deg booking ${bookingId} (${degTitle}, INR ${amount.toLocaleString(
          "en-IN"
        )}) from ${customerName} (${customerMobile}). Allot date within 24 hours.`
      );

      if (adminEmail && isAdminMailerConfigured()) {
        void sendAdminAlertEmail({
          toEmail: adminEmail,
          subject: `[New Shahi Deg Booking] ${bookingId} — ${customerName} (Allot Date Within 24h)`,
          text: newBookingAlertText,
        }).then((mailRes) => {
          stmtInsertAlert.run(
            bookingId,
            "NEW_SHAHI_DEG_BOOKING",
            adminEmail,
            "EMAIL",
            mailRes.sent ? "SENT" : "FAILED",
            mailRes.sent
              ? `Instant new-booking email notification sent to ${adminEmail}.`
              : `New-booking email failed: ${mailRes.error || "Unknown error"}`
          );
        });
      }

      if (adminWa && isWhatsappCloudConfigured()) {
        void sendWhatsappCloudMessage({
          toMobile: adminWa,
          bodyText: `New Shahi Deg Booking Confirmed!\nBooking ID: ${bookingId}\nDeg: ${degTitle}\nCustomer: ${customerName} (${customerMobile})\nAmount: INR ${amount.toLocaleString(
            "en-IN"
          )}\nUTR: ${paymentReference}\nPlease allot date within 24 hours on /shahi-deg-admin.`,
        }).then((waRes) => {
          stmtInsertAlert.run(
            bookingId,
            "NEW_SHAHI_DEG_BOOKING",
            adminWa,
            "WHATSAPP",
            waRes.sent ? "SENT" : "FAILED",
            waRes.sent
              ? `Instant new-booking WhatsApp alert sent to ${adminWa}.`
              : `New-booking WhatsApp alert failed: ${waRes.error || "Unknown error"}`
          );
        });
      }

      persistShahiDegRegistrySnapshot();

      return res.status(201).json({
        success: true,
        booking: {
          bookingId,
          degType,
          degTitle,
          paymentStatus,
          bookingTimestamp,
          allotmentDeadline,
          allotmentStatus: "PENDING",
          whatsappStatus: "NOT_SENT",
        },
      });
    } catch (err) {
      console.error("Shahi Deg booking creation error:", err);
      return res.status(500).json({ error: "Could not register Shahi Deg booking." });
    }
  });

  // =========================================================================
  // PUBLIC: Non-PII Booking Status Check (by Booking ID)
  // =========================================================================
  router.get("/bookings/:bookingId/status", async (req, res) => {
    try {
      await runDeadlineAndRetrySweep();
      const bookingId = String(req.params.bookingId || "").trim();
      if (bookingId.length < 6) {
        return res.status(400).json({ error: "Please enter a valid Shahi Deg Booking ID." });
      }
      const row = stmtGetByBookingId.get(bookingId) as unknown as ShahiDegBookingRow | undefined;
      if (row) {
        return res.json({
          found: true,
          booking: {
            bookingId: row.booking_id,
            degType: row.deg_type,
            degTitle: row.deg_title,
            paymentStatus: row.payment_status,
            bookingTimestamp: row.booking_timestamp,
            allotmentDeadline: row.allotment_deadline,
            allotmentStatus: row.allotment_status,
            allottedDate: row.allotted_date,
            allottedDateFormatted: row.allotted_date
              ? formatAllottedDateHuman(row.allotted_date)
              : null,
            whatsappStatus: row.whatsapp_status,
          },
        });
      }

      const offlineRow = stmtGetOfflineCashByBookingId.get(bookingId) as unknown as
        | OfflineCashDegBookingRow
        | undefined;
      if (offlineRow) {
        return res.json({
          found: true,
          booking: {
            bookingId: offlineRow.booking_id,
            degType: offlineRow.deg_type,
            degTitle: offlineRow.deg_title,
            quantity: Number(offlineRow.quantity || 1),
            paymentMethod: offlineRow.payment_method,
            paymentStatus: offlineRow.payment_status,
            cashVerificationStatus: offlineRow.cash_verification_status,
            cashPaymentVisitDate: offlineRow.cash_payment_visit_date,
            cashPaymentVisitDateFormatted: formatAllottedDateHuman(
              offlineRow.cash_payment_visit_date
            ),
            foundationAddress: OFFICIAL_FOUNDATION_ADDRESS,
            foundationMapsUrl: OFFICIAL_FOUNDATION_MAPS_URL,
            allotmentStatus: offlineRow.payment_status === "PAID" ? "PENDING" : "AWAITING_PAYMENT",
            allottedDate: null,
            allottedDateFormatted: null,
            whatsappStatus: offlineRow.whatsapp_booking_status,
          },
        });
      }

      return res.status(404).json({ error: "No Deg booking found for that Booking ID." });
    } catch (err) {
      console.error("Shahi Deg status lookup error:", err);
      return res.status(500).json({ error: "Could not verify booking status right now." });
    }
  });

  // =========================================================================
  // ADMIN AUTH: Status, First-Run Setup, Login, Logout
  // =========================================================================
  router.get("/admin/status", (_req, res) => {
    const envPasscode = Boolean(
      cleanEnvVar("SHAHI_DEG_ADMIN_PASSCODE") || cleanEnvVar("LANGAR_ADMIN_PASSCODE")
    );
    const dbAdmin = stmtGetAdminConfig.get() as any;
    const setupRequired = !envPasscode && !dbAdmin;

    return res.json({
      setupRequired,
      envConfigured: envPasscode,
      whatsappConfigured: isWhatsappCloudConfigured(),
      whatsappTemplateConfigured: Boolean(cleanEnvVar("WHATSAPP_TEMPLATE_NAME")),
      whatsappTemplateLang: cleanEnvVar("WHATSAPP_TEMPLATE_LANG") || "en",
      whatsappApiVersion: cleanEnvVar("WHATSAPP_API_VERSION") || "v21.0",
      mailerConfigured: isAdminMailerConfigured(),
      mailerProvider: getAdminMailerProvider(),
      adminEmailConfigured: Boolean(getEffectiveAdminEmail()),
      adminWhatsappConfigured: Boolean(cleanEnvVar("SHAHI_DEG_ADMIN_WHATSAPP")),
      seniorAdminEmailConfigured: Boolean(cleanEnvVar("SENIOR_ADMIN_EMAIL")),
      seniorAdminWhatsappConfigured: Boolean(cleanEnvVar("SENIOR_ADMIN_WHATSAPP")),
      seniorAdminConfigured: Boolean(
        cleanEnvVar("SENIOR_ADMIN_EMAIL") || cleanEnvVar("SENIOR_ADMIN_WHATSAPP") || getEffectiveAdminEmail()
      ),
      workerActive: true,
      lastSweepAt,
    });
  });

  router.post("/admin/setup", (req, res) => {
    try {
      const envPasscode =
        cleanEnvVar("SHAHI_DEG_ADMIN_PASSCODE") || cleanEnvVar("LANGAR_ADMIN_PASSCODE");
      if (envPasscode) {
        return res.status(403).json({
          error: "Administrator credentials are managed via server environment secrets.",
        });
      }
      const existing = stmtGetAdminConfig.get() as any;
      if (existing) {
        return res.status(409).json({
          error: "Administrator credentials are already initialised. Please sign in.",
        });
      }

      const email = normalizeAdminEmail(String(req.body?.email || ""));
      if (!isValidAdminEmail(email)) {
        return res.status(400).json({ error: "Please enter a valid administrator email address." });
      }

      const password = String(req.body?.password || "");
      const pwCheck = validateStrongPassword(password);
      if (!pwCheck.valid) {
        return res.status(400).json({ error: pwCheck.error });
      }

      const { hash, salt } = hashPasswordScrypt(password);
      const { hashedCodes } = generateRecoveryCodes(6);
      stmtInsertAdminConfig.run("SUPER_ADMIN", email, hash, salt, JSON.stringify(hashedCodes));

      const token = issueAdminSession("SUPER_ADMIN");
      logAudit("SYSTEM", "ADMIN_SETUP", email, "", "First-run administrator account initialised.");

      return res.status(201).json({
        success: true,
        token,
        role: "SUPER_ADMIN",
        adminEmail: email,
      });
    } catch (err) {
      console.error("Shahi Deg admin setup error:", err);
      return res.status(500).json({ error: "Could not complete administrator setup." });
    }
  });

  router.post("/admin/login", (req, res) => {
    try {
      const ip = getClientIp(req);
      const ipLock = checkAuthLockout(`shahi-admin-ip:${ip}`);
      if (ipLock.locked) {
        return res.status(429).json({
          error: `Too many failed attempts. Try again in ${Math.ceil(
            ipLock.retryAfterSeconds / 60
          )} minute(s).`,
        });
      }

      const inputEmail = normalizeAdminEmail(String(req.body?.email || ""));
      const password = String(req.body?.password || "");
      if (!inputEmail || !password) {
        return res.status(400).json({ error: "Enter both administrator email and password." });
      }

      const envPasscode =
        cleanEnvVar("SHAHI_DEG_ADMIN_PASSCODE") || cleanEnvVar("LANGAR_ADMIN_PASSCODE");
      const dbAdmin = stmtGetAdminConfig.get() as any;
      if (!envPasscode && !dbAdmin) {
        return res.status(400).json({
          setupRequired: true,
          error: "Administrator access has not been initialised yet. Complete first-run setup.",
        });
      }

      const expectedEmail = getEffectiveAdminEmail();
      const pwCheck = verifyAdminPassword(password);
      const emailMatches = expectedEmail ? safeCompare(inputEmail, expectedEmail) : isValidAdminEmail(inputEmail);

      if (!pwCheck.valid || !emailMatches) {
        const fail = recordAuthFailure(`shahi-admin-ip:${ip}`);
        return res.status(fail.locked ? 429 : 401).json({
          error: fail.locked
            ? "Too many failed attempts. Sign-in temporarily locked for 15 minutes."
            : "Invalid administrator email or password.",
        });
      }

      clearAuthFailures(`shahi-admin-ip:${ip}`);
      const token = issueAdminSession(pwCheck.role);

      return res.json({
        success: true,
        token,
        role: pwCheck.role,
        adminEmail: expectedEmail || inputEmail,
      });
    } catch (err) {
      console.error("Shahi Deg admin login error:", err);
      return res.status(500).json({ error: "Could not sign in right now." });
    }
  });

  router.post("/admin/logout", requireShahiDegAdmin, (req, res) => {
    const authHeader = String(req.headers.authorization || "");
    const rawToken = authHeader.slice(7).trim();
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = Number((req as any).adminSession?.expires_at || Date.now() + SESSION_TTL_MS);
    stmtDeleteSession.run(tokenHash);
    stmtRevokeSession.run(tokenHash, expiresAt);
    return res.json({ success: true });
  });

  // =========================================================================
  // ADMIN PROTECTED: Dashboard Data, Availability Check, Allot Date, Retries
  // =========================================================================
  router.get("/admin/dashboard", requireShahiDegAdmin, async (_req, res) => {
    try {
      await runDeadlineAndRetrySweep();

      const rows = stmtGetAllBookings.all() as unknown as ShahiDegBookingRow[];
      const bookings = rows.map(formatBookingForAdmin);
      const bookedDateRows = stmtGetAllBookedDates.all() as Array<{
        booking_id: string;
        deg_type: string;
        deg_title: string;
        customer_name: string;
        allotted_date: string;
        allotted_at: string;
      }>;

      const bookedDates: Record<
        string,
        { bookingId: string; degType: string; degTitle: string; customerName: string }
      > = {};
      for (const d of bookedDateRows) {
        if (d.allotted_date) {
          bookedDates[d.allotted_date] = {
            bookingId: d.booking_id,
            degType: d.deg_type,
            degTitle: d.deg_title,
            customerName: d.customer_name,
          };
        }
      }

      const alerts = stmtRecentAlerts.all() as any[];
      const auditLogs = stmtRecentAudit.all() as any[];
      const offlineCashRows = stmtGetAllOfflineCash.all() as unknown as OfflineCashDegBookingRow[];
      const offlineCashBookings = offlineCashRows.map(formatOfflineCashBookingForAdmin);
      const onlineDegRows = stmtGetOnlineDegDonations.all() as any[];
      const onlineDegDonations = onlineDegRows.map((d) => ({
        id: d.id,
        orderId: d.order_id || "",
        paymentId: d.payment_id || "",
        receiptNumber: d.receipt_number || "",
        amount: Number(d.amount || 0),
        currency: d.currency || "INR",
        donorName: d.donor_name || "",
        donorEmail: d.donor_email || "",
        donorMobile: d.donor_mobile || "",
        city: d.city || "",
        country: d.country || "",
        cause: d.cause || "",
        paymentMethod: d.payment_method || "",
        utrNumber: d.utr_number || "",
        status: d.status || "",
        receiptStatus: d.receipt_status || "",
        customPackageCode: String(d.custom_package_code || ""),
        customPackageTitle: String(d.custom_package_title || ""),
        customPackageRatePerHead:
          d.custom_package_rate_per_head !== null && d.custom_package_rate_per_head !== undefined
            ? Number(d.custom_package_rate_per_head)
            : null,
        createdAt: d.created_at || "",
      }));
      const customPackages = customPackageService.listAll();

      // Keep disk mirror synchronized if new online Deg donations were recorded via server.ts
      const currentOnlineSig = `${onlineDegRows.length}:${onlineDegRows[0]?.id ?? 0}:${onlineDegRows[0]?.status ?? ""}`;
      if (onlineDegRows.length > 0 && currentOnlineSig !== lastKnownOnlineDegDashboardSig) {
        lastKnownOnlineDegDashboardSig = currentOnlineSig;
        persistShahiDegRegistrySnapshot();
      }

      const stats = {
        totalBookings: bookings.length,
        pendingCount: bookings.filter((b) => b.allotmentStatus === "PENDING").length,
        overdueCount: bookings.filter((b) => b.allotmentStatus === "OVERDUE").length,
        allottedCount: bookings.filter((b) => b.allotmentStatus === "ALLOTTED").length,
        whatsappSentCount: bookings.filter((b) => b.whatsappStatus === "SENT").length,
        whatsappFailedCount: bookings.filter(
          (b) => b.whatsappStatus === "FAILED" || b.whatsappStatus === "RETRY_SCHEDULED"
        ).length,
        whatsappNotConfiguredCount: bookings.filter(
          (b) => b.whatsappStatus === "NOT_CONFIGURED"
        ).length,
        unacknowledgedAlerts: alerts.filter((a) => Number(a.acknowledged) === 0).length,
        offlineCashTotalCount: offlineCashBookings.length,
        offlineCashPendingCount: offlineCashBookings.filter(
          (b) => !b.isCancelled && b.paymentStatus === "OFFLINE_PAYMENT_PENDING"
        ).length,
        offlineCashVerifiedCount: offlineCashBookings.filter(
          (b) => !b.isCancelled && b.paymentStatus === "PAID" && b.cashVerificationStatus === "VERIFIED"
        ).length,
        offlineCashCancelledCount: offlineCashBookings.filter((b) => b.isCancelled).length,
        onlineDegDonationsCount: onlineDegDonations.length,
        activeCustomPackagesCount: customPackages.filter((c) => c.effectiveStatus === "ACTIVE").length,
        totalCustomPackagesCount: customPackages.length,
      };

      return res.json({
        serverTime: new Date().toISOString(),
        foundationAddress: OFFICIAL_FOUNDATION_ADDRESS,
        foundationMapsUrl: OFFICIAL_FOUNDATION_MAPS_URL,
        stats,
        bookings,
        offlineCashBookings,
        onlineDegDonations,
        customPackages,
        bookedDates,
        alerts: alerts.map((a) => ({
          id: a.id,
          bookingId: a.booking_id,
          alertType: a.alert_type,
          recipient: a.recipient,
          channel: a.channel,
          status: a.status,
          message: a.message,
          acknowledged: Number(a.acknowledged) === 1,
          createdAt: a.created_at,
        })),
        auditLogs: auditLogs.map((l) => ({
          id: l.id,
          bookingId: l.booking_id,
          action: l.action,
          actor: l.actor,
          allottedDate: l.allotted_date,
          details: l.details,
          createdAt: l.created_at,
        })),
        integrationStatus: {
          whatsappConfigured: isWhatsappCloudConfigured(),
          whatsappTemplateConfigured: Boolean(cleanEnvVar("WHATSAPP_TEMPLATE_NAME")),
          mailerConfigured: isAdminMailerConfigured(),
          mailerProvider: getAdminMailerProvider(),
          adminEmail: getEffectiveAdminEmail(),
          seniorAdminEmail: getSeniorAdminEmail(),
          seniorAdminWhatsappConfigured: Boolean(cleanEnvVar("SENIOR_ADMIN_WHATSAPP")),
        },
      });
    } catch (err) {
      console.error("Shahi Deg dashboard fetch error:", err);
      return res.status(500).json({ error: "Could not load Shahi Deg dashboard." });
    }
  });

  // =========================================================================
  // ADMIN PROTECTED: Update Planned Cash Payment Visit Date (with Audit Log)
  // =========================================================================
  router.patch(
    "/admin/offline-cash/:bookingId/visit-date",
    requireShahiDegAdmin,
    (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const newVisitDate = String(req.body?.cashPaymentVisitDate || "").trim();
        const note = String(req.body?.note || "").trim().slice(0, 240);
        const adminActor = String((req as any).adminEmail || "Foundation Admin");

        if (!isValidCalendarDateIso(newVisitDate)) {
          return res.status(400).json({
            error: "Please select a valid visit date (YYYY-MM-DD).",
          });
        }
        const todayIsoIst = getTodayIsoIst();
        if (newVisitDate < todayIsoIst) {
          return res.status(400).json({
            error: "Past dates are not allowed for the planned cash payment visit date.",
          });
        }

        const existing = stmtGetOfflineCashByBookingId.get(bookingId) as unknown as
          | OfflineCashDegBookingRow
          | undefined;
        if (!existing) {
          return res.status(404).json({ error: "Offline cash booking not found." });
        }
        if (existing.cancelled_at) {
          return res.status(409).json({
            error: "Cannot change planned visit date for a cancelled offline cash booking.",
          });
        }
        if (
          existing.payment_status === "PAID" ||
          existing.cash_verification_status === "VERIFIED"
        ) {
          return res.status(409).json({
            error: "Cannot change planned visit date after cash payment has already been verified.",
          });
        }

        const previousVisitDate = existing.cash_payment_visit_date;
        const updateRes = stmtUpdateOfflineCashVisitDate.run(newVisitDate, existing.booking_id);
        if (Number(updateRes.changes || 0) === 0) {
          return res.status(409).json({
            error: "Booking could not be updated because its payment status changed.",
          });
        }

        logAudit(
          existing.booking_id,
          "VISIT_DATE_UPDATED",
          adminActor,
          "",
          `Planned cash payment visit date updated from ${previousVisitDate} to ${newVisitDate}.${
            note ? ` Note: ${note}` : ""
          } (Not a Deg service or Shahi Deg allotment date.)`
        );

        const updated = stmtGetOfflineCashByBookingId.get(existing.booking_id) as unknown as OfflineCashDegBookingRow;
        persistShahiDegRegistrySnapshot();
        return res.json({
          success: true,
          booking: formatOfflineCashBookingForAdmin(updated),
        });
      } catch (err) {
        console.error("Offline cash visit date update error:", err);
        return res.status(500).json({ error: "Could not update planned cash visit date." });
      }
    }
  );

  // =========================================================================
  // ADMIN PROTECTED: Verify Offline Cash Payment Received
  // Marks PAID + VERIFIED, generates official PDF receipt + sends email/WhatsApp,
  // and for Shahi Degs starts the 24-hour Date Allotment timer NOW.
  // =========================================================================
  router.post(
    "/admin/offline-cash/:bookingId/verify",
    requireShahiDegAdmin,
    async (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const adminActor = String((req as any).adminEmail || "Foundation Admin");

        const existing = stmtGetOfflineCashByBookingId.get(bookingId) as unknown as
          | OfflineCashDegBookingRow
          | undefined;
        if (!existing) {
          return res.status(404).json({ error: "Offline cash booking not found." });
        }
        if (existing.cancelled_at) {
          return res.status(409).json({
            error: `Offline cash booking ${existing.booking_id} was cancelled and cannot be verified as paid.`,
          });
        }
        if (
          existing.payment_status === "PAID" ||
          existing.cash_verification_status === "VERIFIED"
        ) {
          return res.status(409).json({
            error: `Cash payment for booking ${existing.booking_id} has already been verified (Receipt: ${
              existing.cash_receipt_number || "N/A"
            }).`,
          });
        }

        const amountReceived = Number(req.body?.amountReceived);
        if (!Number.isFinite(amountReceived) || amountReceived <= 0 || amountReceived > 50000000) {
          return res.status(400).json({
            error: "Please enter a valid actual cash amount received.",
          });
        }

        const rawReceiptInput = String(req.body?.receiptNumber || "")
          .trim()
          .toUpperCase()
          .replace(/\s+/g, "");
        let receiptNumber = rawReceiptInput || generateOfficialCashReceiptNumber();
        if (!/^[A-Z0-9-]{4,48}$/.test(receiptNumber)) {
          return res.status(400).json({
            error:
              "Receipt number must be 4–48 characters using only letters, numbers, and hyphens.",
          });
        }

        // Prevent duplicate receipt numbers across donations & verified cash records
        if (
          stmtCheckReceiptNumberInDonations.get(receiptNumber) ||
          stmtCheckReceiptNumberInOfflineCash.get(receiptNumber)
        ) {
          if (!rawReceiptInput) {
            receiptNumber = generateOfficialCashReceiptNumber();
          } else {
            return res.status(409).json({
              error: `Receipt number ${receiptNumber} is already in use. Please enter a unique receipt number.`,
            });
          }
        }

        const rawPaymentDateTime = String(req.body?.paymentDateTime || "").trim();
        const parsedPayDate = rawPaymentDateTime ? new Date(rawPaymentDateTime) : new Date();
        if (Number.isNaN(parsedPayDate.getTime())) {
          return res.status(400).json({
            error: "Please provide a valid payment date and time.",
          });
        }
        const paymentDateTimeIso = parsedPayDate.toISOString();
        const notes = String(req.body?.notes || "").trim().slice(0, 400);

        const nowMs = Date.now();
        const verifiedAtIso = new Date(nowMs).toISOString();
        const isShahiDeg = existing.deg_type === "bari" || existing.deg_type === "chhoti";
        let shahiDegBookingId: string | null = null;
        let shahiAllotmentDeadline: string | null = null;

        // If Shahi Deg (Bari or Chhoti), start 24-hour Date Allotment timer ONLY NOW after cash is verified!
        // NEVER copy cash_payment_visit_date into allotted_date.
        if (isShahiDeg) {
          shahiDegBookingId = stmtGetByBookingId.get(existing.booking_id)
            ? generateShahiDegBookingId(existing.deg_type as "bari" | "chhoti")
            : existing.booking_id;
          shahiAllotmentDeadline = new Date(nowMs + HOURS_24_MS).toISOString();
        }

        const verifyRes = stmtVerifyOfflineCash.run(
          amountReceived,
          receiptNumber,
          paymentDateTimeIso,
          adminActor,
          verifiedAtIso,
          notes,
          shahiDegBookingId,
          existing.booking_id
        );
        if (Number(verifyRes.changes || 0) === 0) {
          return res.status(409).json({
            error: "This offline cash booking was already verified by another staff member.",
          });
        }

        // Insert into Shahi Deg 24-hour Date Allotment queue now that payment is PAID
        if (isShahiDeg && shahiDegBookingId && shahiAllotmentDeadline) {
          stmtInsertBooking.run(
            shahiDegBookingId,
            existing.deg_type,
            existing.deg_title,
            existing.contribution_mode,
            amountReceived,
            existing.customer_name,
            existing.customer_mobile,
            existing.customer_email,
            existing.city,
            existing.country,
            existing.occasion,
            existing.dua_names,
            existing.special_notes,
            "offline_cash",
            receiptNumber,
            "PAID",
            verifiedAtIso,
            shahiAllotmentDeadline
          );

          logAudit(
            shahiDegBookingId,
            "SHAHI_ALLOTMENT_TIMER_STARTED",
            adminActor,
            "",
            `Cash payment verified (Receipt: ${receiptNumber}). Shahi Deg 24-hour date allotment timer started (Deadline: ${shahiAllotmentDeadline}). Planned visit date (${existing.cash_payment_visit_date}) was NOT used as the Shahi Deg date.`
          );
        }

        // Record verified SUCCESS donation entry for official PDF receipt & public verification
        const degDisplayLabel =
          existing.deg_type === "nonveg" && existing.dish_label
            ? `${existing.deg_title} - ${existing.dish_label}${
                existing.size_label ? ` (${existing.size_label} x ${existing.quantity})` : ""
              }`
            : `${existing.deg_title} (Qty: ${existing.quantity})`;
        const donorType =
          existing.country && existing.country.toLowerCase() !== "india"
            ? "international"
            : "indian";

        try {
          stmtInsertVerifiedCashDonation.run(
            existing.booking_id,
            receiptNumber,
            receiptNumber,
            amountReceived,
            existing.customer_name,
            existing.customer_email || "",
            existing.customer_mobile,
            donorType,
            existing.country || "India",
            existing.city || "",
            existing.pan || "",
            Number(existing.require_80g) === 1 ? 1 : 0,
            existing.dua_names || existing.special_notes || "",
            receiptNumber,
            degDisplayLabel,
            verifiedAtIso,
            paymentDateTimeIso
          );
          if (existing.custom_package_code) {
            db.prepare(`
              UPDATE donations
              SET custom_package_code = ?, custom_package_title = ?, custom_package_rate_per_head = ?, custom_package_note = ?, custom_package_devotees = ?
              WHERE receipt_number = ?
            `).run(
              existing.custom_package_code,
              existing.custom_package_title || "",
              existing.custom_package_rate_per_head ?? null,
              existing.custom_package_note || "",
              existing.custom_package_devotees ?? existing.devotees ?? null,
              receiptNumber
            );
          }
        } catch (donErr) {
          console.error("Failed inserting verified offline cash record into donations:", donErr);
        }

        // Generate official PDF receipt & email to customer if email provided
        let emailReceiptStatus = "NO_EMAIL";
        let emailReceiptError = "";
        const offlinePackageDetails = buildPackageDetailsFromOfflineCashRow({
          ...existing,
          cash_amount_received: amountReceived,
        });
        if (existing.customer_email && isValidAdminEmail(existing.customer_email)) {
          try {
            const receiptInput = {
              receiptNumber,
              orderId: existing.booking_id,
              paymentId: receiptNumber,
              utrNumber: receiptNumber,
              amount: amountReceived,
              currency: "INR",
              cause: degDisplayLabel,
              frequency: "once",
              donorName: existing.customer_name,
              paymentMethod: "offline_cash",
              status: "SUCCESS",
              createdAt: paymentDateTimeIso,
              packageDetails: offlinePackageDetails,
            };
            const pdfBuffer = await generateOfficialReceiptPdf(receiptInput);
            const emailContent = buildDonationReceiptEmailContent(receiptInput);
            const mailRes = await sendReceiptPdfEmail({
              toEmail: existing.customer_email,
              subject: emailContent.subject,
              text: emailContent.text,
              html: emailContent.html,
              pdfBuffer,
              filename: emailContent.filename,
            });
            if (mailRes.sent) {
              emailReceiptStatus = "EMAIL_SENT";
              const sentAt = new Date().toISOString();
              try {
                stmtUpdateDonationReceiptEmail.run("EMAIL_SENT", sentAt, null, receiptNumber);
                stmtUpsertEmailNotification.run(receiptNumber, "SENT", null, sentAt);
              } catch {
                // Non-fatal
              }
            } else {
              emailReceiptStatus = "EMAIL_FAILED";
              emailReceiptError = mailRes.error || "Could not send PDF receipt email.";
              try {
                stmtUpdateDonationReceiptEmail.run(
                  "EMAIL_FAILED",
                  null,
                  emailReceiptError.slice(0, 300),
                  receiptNumber
                );
                stmtUpsertEmailNotification.run(
                  receiptNumber,
                  "FAILED",
                  emailReceiptError.slice(0, 300),
                  null
                );
              } catch {
                // Non-fatal
              }
            }
          } catch (pdfErr: any) {
            emailReceiptStatus = "EMAIL_FAILED";
            emailReceiptError = String(pdfErr?.message || "PDF receipt generation failed.");
          }
        }

        // Send WhatsApp paid confirmation via existing WhatsApp integration
        let whatsappPaidStatus = "NOT_CONFIGURED";
        let whatsappPaidError = "";
        const paidWaText = buildOfflineCashPaidWhatsappMessage({
          bookingId: existing.booking_id,
          degTypeLabel: degDisplayLabel,
          quantity: Number(existing.quantity || 1),
          amountReceived,
          receiptNumber,
          isShahiDeg,
        });
        const waPaidRes = await sendWhatsappCloudMessage({
          toMobile: existing.customer_mobile,
          bodyText: paidWaText,
        });
        if (waPaidRes.sent) {
          whatsappPaidStatus = "SENT";
        } else if (waPaidRes.notConfigured) {
          whatsappPaidStatus = "NOT_CONFIGURED";
          whatsappPaidError = waPaidRes.error || "WhatsApp Cloud API not configured.";
        } else {
          whatsappPaidStatus = "FAILED";
          whatsappPaidError = waPaidRes.error || "WhatsApp paid confirmation failed.";
        }

        stmtUpdateOfflineCashPostVerifyChannels.run(
          whatsappPaidStatus,
          whatsappPaidError.slice(0, 300),
          emailReceiptStatus,
          emailReceiptError.slice(0, 300),
          existing.booking_id
        );

        logAudit(
          existing.booking_id,
          "OFFLINE_CASH_VERIFIED",
          adminActor,
          "",
          `Offline cash payment verified & marked PAID. Amount received: INR ${Math.round(
            amountReceived
          ).toLocaleString(
            "en-IN"
          )}, Receipt: ${receiptNumber}, Payment Date/Time: ${paymentDateTimeIso}, PDF Email: ${emailReceiptStatus}, WhatsApp: ${whatsappPaidStatus}.${
            notes ? ` Notes: ${notes}` : ""
          }`
        );

        const refreshed = stmtGetOfflineCashByBookingId.get(
          existing.booking_id
        ) as unknown as OfflineCashDegBookingRow;

        persistShahiDegRegistrySnapshot();

        return res.json({
          success: true,
          booking: formatOfflineCashBookingForAdmin(refreshed),
          shahiAllotmentStarted: Boolean(isShahiDeg && shahiDegBookingId),
          shahiAllotmentDeadline,
          emailReceiptStatus,
          whatsappPaidStatus,
        });
      } catch (err) {
        console.error("Offline cash verification error:", err);
        return res.status(500).json({ error: "Could not verify offline cash payment right now." });
      }
    }
  );

  // =========================================================================
  // ADMIN PROTECTED: Download Official PDF Receipt (ONLY after PAID & VERIFIED)
  // =========================================================================
  router.get(
    "/admin/offline-cash/:bookingId/receipt-pdf",
    requireShahiDegAdmin,
    async (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const row = stmtGetOfflineCashByBookingId.get(bookingId) as unknown as
          | OfflineCashDegBookingRow
          | undefined;
        if (!row) {
          return res.status(404).json({ error: "Offline cash booking not found." });
        }
        if (
          row.payment_status !== "PAID" ||
          row.cash_verification_status !== "VERIFIED" ||
          !row.cash_receipt_number
        ) {
          return res.status(400).json({
            error: "Final paid PDF receipt cannot be generated until cash payment is verified.",
          });
        }

        const degDisplayLabel =
          row.deg_type === "nonveg" && row.dish_label
            ? `${row.deg_title} - ${row.dish_label}${
                row.size_label ? ` (${row.size_label} x ${row.quantity})` : ""
              }`
            : `${row.deg_title} (Qty: ${row.quantity})`;

        const pdfBuffer = await generateOfficialReceiptPdf({
          receiptNumber: row.cash_receipt_number,
          orderId: row.booking_id,
          paymentId: row.cash_receipt_number,
          utrNumber: row.cash_receipt_number,
          amount: Number(row.cash_amount_received || row.expected_amount),
          currency: "INR",
          cause: degDisplayLabel,
          frequency: "once",
          donorName: row.customer_name,
          paymentMethod: "offline_cash",
          status: "SUCCESS",
          createdAt: row.cash_payment_datetime || row.cash_verified_at || row.created_at,
          packageDetails: buildPackageDetailsFromOfflineCashRow(row),
        });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="Maulai-Growh-Foundation-Receipt-${row.cash_receipt_number}.pdf"`
        );
        res.setHeader("Cache-Control", "no-store");
        return res.send(pdfBuffer);
      } catch (err) {
        console.error("Offline cash PDF receipt download error:", err);
        return res.status(500).json({ error: "Could not generate PDF receipt right now." });
      }
    }
  );

  // =========================================================================
  // ADMIN PROTECTED: Cancel Pending Offline Cash Booking (Audit Logged)
  // =========================================================================
  router.post(
    "/admin/offline-cash/:bookingId/cancel",
    requireShahiDegAdmin,
    (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const reason = String(req.body?.reason || "").trim().slice(0, 240);
        const adminActor = String((req as any).adminEmail || "Foundation Admin");

        const existing = stmtGetOfflineCashByBookingId.get(bookingId) as unknown as
          | OfflineCashDegBookingRow
          | undefined;
        if (!existing) {
          return res.status(404).json({ error: "Offline cash booking not found." });
        }
        if (
          existing.payment_status === "PAID" ||
          existing.cash_verification_status === "VERIFIED"
        ) {
          return res.status(409).json({
            error: "Verified paid bookings cannot be cancelled.",
          });
        }
        if (existing.cancelled_at) {
          return res.status(409).json({
            error: `Booking ${existing.booking_id} is already cancelled.`,
          });
        }

        const cancelledAtIso = new Date().toISOString();
        const cancelRes = stmtCancelOfflineCash.run(
          cancelledAtIso,
          adminActor,
          reason || "Cancelled by Foundation staff",
          existing.booking_id
        );
        if (Number(cancelRes.changes || 0) === 0) {
          return res.status(409).json({
            error: "Booking could not be cancelled because its status changed.",
          });
        }

        if (existing.custom_package_code) {
          customPackageService.releaseCodeAtomic(existing.custom_package_code);
        }

        logAudit(
          existing.booking_id,
          "OFFLINE_CASH_CANCELLED",
          adminActor,
          "",
          `Pending offline cash booking cancelled.${reason ? ` Reason: ${reason}` : ""}${
            existing.custom_package_code
              ? ` Custom package ${existing.custom_package_code} usage restored.`
              : ""
          }`
        );

        const refreshed = stmtGetOfflineCashByBookingId.get(
          existing.booking_id
        ) as unknown as OfflineCashDegBookingRow;
        persistShahiDegRegistrySnapshot();
        return res.json({
          success: true,
          booking: formatOfflineCashBookingForAdmin(refreshed),
        });
      } catch (err) {
        console.error("Offline cash cancel error:", err);
        return res.status(500).json({ error: "Could not cancel offline cash booking." });
      }
    }
  );

  // =========================================================================
  // ADMIN PROTECTED: Resend Official Paid Receipt PDF Email for Verified Cash
  // =========================================================================
  router.post(
    "/admin/offline-cash/:bookingId/resend-receipt-email",
    requireShahiDegAdmin,
    async (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const adminActor = String((req as any).adminEmail || "Foundation Admin");

        const row = stmtGetOfflineCashByBookingId.get(bookingId) as unknown as
          | OfflineCashDegBookingRow
          | undefined;
        if (!row) {
          return res.status(404).json({ error: "Offline cash booking not found." });
        }
        if (
          row.payment_status !== "PAID" ||
          row.cash_verification_status !== "VERIFIED" ||
          !row.cash_receipt_number
        ) {
          return res.status(400).json({
            error: "Official paid receipt email can only be sent after cash payment is verified.",
          });
        }
        if (!row.customer_email || !isValidAdminEmail(row.customer_email)) {
          return res.status(400).json({
            error: "No valid customer email address is recorded on this booking.",
          });
        }

        const degDisplayLabel =
          row.deg_type === "nonveg" && row.dish_label
            ? `${row.deg_title} - ${row.dish_label}${
                row.size_label ? ` (${row.size_label} x ${row.quantity})` : ""
              }`
            : `${row.deg_title} (Qty: ${row.quantity})`;

        const receiptInput = {
          receiptNumber: row.cash_receipt_number,
          orderId: row.booking_id,
          paymentId: row.cash_receipt_number,
          utrNumber: row.cash_receipt_number,
          amount: Number(row.cash_amount_received || row.expected_amount),
          currency: "INR",
          cause: degDisplayLabel,
          frequency: "once",
          donorName: row.customer_name,
          paymentMethod: "offline_cash",
          status: "SUCCESS",
          createdAt: row.cash_payment_datetime || row.cash_verified_at || row.created_at,
          packageDetails: buildPackageDetailsFromOfflineCashRow(row),
        };

        const pdfBuffer = await generateOfficialReceiptPdf(receiptInput);
        const emailContent = buildDonationReceiptEmailContent(receiptInput);
        const mailRes = await sendReceiptPdfEmail({
          toEmail: row.customer_email,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
          pdfBuffer,
          filename: emailContent.filename,
        });

        if (mailRes.sent) {
          const sentAt = new Date().toISOString();
          stmtUpdateOfflineCashEmailReceiptOnly.run("EMAIL_SENT", "", row.booking_id);
          try {
            stmtUpdateDonationReceiptEmail.run("EMAIL_SENT", sentAt, null, row.cash_receipt_number);
            stmtUpsertEmailNotification.run(row.cash_receipt_number, "SENT", null, sentAt);
          } catch {
            // Non-fatal
          }
          logAudit(
            row.booking_id,
            "RECEIPT_EMAIL_RESENT",
            adminActor,
            "",
            `Official paid PDF receipt (${row.cash_receipt_number}) resent to ${row.customer_email}.`
          );
          const refreshed = stmtGetOfflineCashByBookingId.get(
            row.booking_id
          ) as unknown as OfflineCashDegBookingRow;
          persistShahiDegRegistrySnapshot();
          return res.json({
            success: true,
            emailReceiptStatus: "EMAIL_SENT",
            sentTo: row.customer_email,
            booking: formatOfflineCashBookingForAdmin(refreshed),
          });
        }

        const errText = (mailRes.error || "Could not resend official PDF receipt email.").slice(0, 300);
        stmtUpdateOfflineCashEmailReceiptOnly.run("EMAIL_FAILED", errText, row.booking_id);
        persistShahiDegRegistrySnapshot();
        return res.status(502).json({ error: errText });
      } catch (err) {
        console.error("Offline cash resend receipt email error:", err);
        return res.status(500).json({ error: "Could not resend PDF receipt email right now." });
      }
    }
  );

  // =========================================================================
  // ADMIN PROTECTED: Download Offline Cash Booking Registration Slip PDF
  // =========================================================================
  router.get(
    "/admin/offline-cash/:bookingId/booking-slip-pdf",
    requireShahiDegAdmin,
    async (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const row = stmtGetOfflineCashByBookingId.get(bookingId) as unknown as
          | OfflineCashDegBookingRow
          | undefined;
        if (!row) {
          return res.status(404).json({ error: "Offline cash booking not found." });
        }

        const requestedLang = normalizeDonorEmailLang(req.query.lang || row.booking_language || "en");
        const isCustomPkg = Boolean(String(row.custom_package_code || "").trim());
        const baseDegCatLabel =
          row.deg_type === "bari"
            ? "Bari Shahi Deg (4,800 kg)"
            : row.deg_type === "chhoti"
            ? "Chhoti Shahi Deg (2,400 kg)"
            : row.normal_diet === "veg"
            ? "General Veg Deg (Pure Veg Langar)"
            : "General Non-Veg Deg (Halal Langar)";
        const degDisplayLabel = isCustomPkg
          ? baseDegCatLabel
          : row.deg_type === "nonveg" && row.dish_label
          ? `${row.deg_title} - ${row.dish_label}${row.size_label ? ` (${row.size_label})` : ""}`
          : row.deg_title;

        const pdfBuffer = await generateOfflineCashDonorSlipPdf({
          bookingId: row.booking_id,
          customerName: row.customer_name,
          degTypeLabel: degDisplayLabel,
          quantity: Number(row.quantity || 1),
          expectedAmount: Number(row.expected_amount),
          cashPaymentVisitDate: row.cash_payment_visit_date,
          formattedVisitDate: formatVisitDateForLanguage(row.cash_payment_visit_date, requestedLang),
          isShahiDeg: row.deg_type === "bari" || row.deg_type === "chhoti",
          language: requestedLang,
          foundationAddress: OFFICIAL_FOUNDATION_ADDRESS,
          foundationMapsUrl: OFFICIAL_FOUNDATION_MAPS_URL,
          packageTitle: row.custom_package_title || undefined,
          packageCode: row.custom_package_code || undefined,
          sponsorshipMode: row.contribution_mode,
          dishLabel: !isCustomPkg ? row.dish_label || undefined : undefined,
          sizeLabel: !isCustomPkg ? row.size_label || undefined : undefined,
          devoteesCount: Number(row.custom_package_devotees || row.devotees || 0) || undefined,
          ratePerHead: row.custom_package_rate_per_head ?? null,
          packageNote: row.custom_package_note || undefined,
        });

        const safeId = row.booking_id.replace(/[^A-Za-z0-9_-]/g, "");
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="Maulai-Growh-Foundation-Booking-Slip-${safeId}.pdf"`
        );
        res.setHeader("Cache-Control", "no-store");
        return res.send(pdfBuffer);
      } catch (err) {
        console.error("Offline cash booking slip PDF error:", err);
        return res.status(500).json({ error: "Could not generate booking slip PDF right now." });
      }
    }
  );

  // =========================================================================
  // ADMIN PROTECTED: Download Official PDF Receipt for Online Deg Donation
  // =========================================================================
  router.get(
    "/admin/donations/:receiptNumber/receipt-pdf",
    requireShahiDegAdmin,
    async (req, res) => {
      try {
        const receiptNumber = String(req.params.receiptNumber || "").trim();
        if (receiptNumber.length < 4) {
          return res.status(400).json({ error: "Invalid receipt number." });
        }
        const row = stmtGetDonationByReceiptNumber.get(receiptNumber) as any;
        if (!row) {
          return res.status(404).json({ error: "Donation receipt not found." });
        }
        const statusUpper = String(row.status || "").toUpperCase();
        if (statusUpper !== "SUCCESS" && statusUpper !== "CONFIRMED") {
          return res.status(400).json({
            error: "Official PDF receipt is only available for confirmed/paid donations.",
          });
        }

        const pdfBuffer = await generateOfficialReceiptPdf({
          receiptNumber: row.receipt_number,
          orderId: row.order_id || row.receipt_number,
          paymentId: row.payment_id || row.utr_number || row.receipt_number,
          utrNumber: row.utr_number || row.payment_id || "",
          amount: Number(row.amount || 0),
          currency: row.currency || "INR",
          cause: row.cause || "Deg Offering",
          frequency: row.frequency || "once",
          donorName: row.donor_name || "Donor",
          paymentMethod: row.payment_method || "online",
          status: statusUpper,
          createdAt: row.created_at || new Date().toISOString(),
          packageDetails: extractPackageDetailsFromDonationRow(row),
        });

        const safeRec = String(row.receipt_number).replace(/[^A-Za-z0-9_-]/g, "");
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="Maulai-Growh-Foundation-Receipt-${safeRec}.pdf"`
        );
        res.setHeader("Cache-Control", "no-store");
        return res.send(pdfBuffer);
      } catch (err) {
        console.error("Online Deg donation PDF receipt error:", err);
        return res.status(500).json({ error: "Could not generate donation PDF receipt right now." });
      }
    }
  );

  router.get("/admin/check-date", requireShahiDegAdmin, (req, res) => {
    const dateStr = String(req.query.date || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return res.status(400).json({ error: "Invalid date format. Expected YYYY-MM-DD." });
    }
    const conflict = stmtGetAllottedDateConflict.get(dateStr) as any;
    if (conflict) {
      return res.json({
        available: false,
        conflict: {
          bookingId: conflict.booking_id,
          degTitle: conflict.deg_title,
          customerName: conflict.customer_name,
          allottedDate: conflict.allotted_date,
        },
      });
    }
    return res.json({ available: true });
  });

  // =========================================================================
  // ADMIN PROTECTED: Permanently Allot Shahi Deg Date + Trigger WhatsApp
  // =========================================================================
  router.post(
    "/admin/bookings/:bookingId/allot-date",
    requireShahiDegAdmin,
    async (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const allottedDate = String(req.body?.allottedDate || "").trim();
        const adminActor = String((req as any).adminEmail || "Foundation Admin");

        if (!/^\d{4}-\d{2}-\d{2}$/.test(allottedDate)) {
          return res.status(400).json({
            error: "Please select a valid Shahi Deg date (YYYY-MM-DD).",
          });
        }

        // Prevent selecting a past date (compare against today's IST date)
        const todayIso = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
        if (allottedDate < todayIso) {
          return res.status(400).json({
            error: "Cannot allot a past date. Please choose today or an upcoming date.",
          });
        }

        const booking = stmtGetByBookingId.get(bookingId) as unknown as ShahiDegBookingRow | undefined;
        if (!booking) {
          return res.status(404).json({ error: "Shahi Deg booking not found." });
        }

        if (booking.allotted_date) {
          return res.status(409).json({
            error: `Date ${booking.allotted_date} has already been permanently allotted for booking ${booking.booking_id}.`,
          });
        }

        // Double-booking prevention check against all existing Shahi Deg bookings
        const existingConflict = stmtGetAllottedDateConflict.get(allottedDate) as any;
        if (existingConflict) {
          return res.status(409).json({
            error: `Date ${formatAllottedDateHuman(
              allottedDate
            )} is already allotted to Shahi Deg booking ${existingConflict.booking_id} (${
              existingConflict.customer_name
            }). Please select a different available date.`,
          });
        }

        const allottedAtIso = new Date().toISOString();
        try {
          const updateRes = stmtSaveAllottedDate.run(
            allottedDate,
            allottedAtIso,
            adminActor,
            booking.booking_id
          );
          if (Number(updateRes.changes || 0) === 0) {
            return res.status(409).json({
              error: "This booking already has a confirmed date allotted.",
            });
          }
        } catch (dbErr: any) {
          if (String(dbErr?.message || "").includes("UNIQUE")) {
            return res.status(409).json({
              error: `Date ${formatAllottedDateHuman(
                allottedDate
              )} was just allotted to another Shahi Deg booking. Please choose another date.`,
            });
          }
          throw dbErr;
        }

        logAudit(
          booking.booking_id,
          "DATE_ALLOTTED",
          adminActor,
          allottedDate,
          `Confirmed Shahi Deg date ${formatAllottedDateHuman(
            allottedDate
          )} (${allottedDate}) permanently allotted against Booking ID ${booking.booking_id}.`
        );

        const updatedBooking = stmtGetByBookingId.get(booking.booking_id) as unknown as ShahiDegBookingRow;

        // Immediately trigger automatic WhatsApp & Customer Confirmation Email ONLY AFTER date is saved
        const waOutcome = await dispatchBookingConfirmationWhatsapp(
          updatedBooking,
          adminActor,
          false
        );
        const emailOutcome = await dispatchShahiDegAllotmentEmail(
          updatedBooking,
          adminActor,
          false
        );

        const finalBooking = stmtGetByBookingId.get(booking.booking_id) as unknown as ShahiDegBookingRow;
        persistShahiDegRegistrySnapshot();

        return res.json({
          success: true,
          booking: formatBookingForAdmin(finalBooking),
          whatsapp: waOutcome,
          customerEmail: emailOutcome,
        });
      } catch (err) {
        console.error("Shahi Deg date allotment error:", err);
        return res.status(500).json({ error: "Could not allot Shahi Deg date right now." });
      }
    }
  );

  // =========================================================================
  // ADMIN PROTECTED: Manual Retry WhatsApp Notification (only after date allotted)
  // =========================================================================
  router.post(
    "/admin/bookings/:bookingId/retry-whatsapp",
    requireShahiDegAdmin,
    async (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const adminActor = String((req as any).adminEmail || "Foundation Admin");

        const booking = stmtGetByBookingId.get(bookingId) as unknown as ShahiDegBookingRow | undefined;
        if (!booking) {
          return res.status(404).json({ error: "Shahi Deg booking not found." });
        }

        if (booking.allotment_status !== "ALLOTTED" || !booking.allotted_date) {
          return res.status(400).json({
            error:
              "WhatsApp confirmation can only be sent after an admin has allotted and confirmed a Shahi Deg date.",
          });
        }

        const waOutcome = await dispatchBookingConfirmationWhatsapp(booking, adminActor, true);
        const refreshed = stmtGetByBookingId.get(booking.booking_id) as unknown as ShahiDegBookingRow;
        persistShahiDegRegistrySnapshot();

        return res.json({
          success: waOutcome.status === "SENT",
          booking: formatBookingForAdmin(refreshed),
          whatsapp: waOutcome,
        });
      } catch (err) {
        console.error("Shahi Deg WhatsApp retry error:", err);
        return res.status(500).json({ error: "Could not retry WhatsApp delivery right now." });
      }
    }
  );

  // =========================================================================
  // ADMIN PROTECTED: Mark WhatsApp Manually Sent via WhatsApp Web (wa.me)
  // =========================================================================
  router.post(
    "/admin/bookings/:bookingId/mark-whatsapp-manual",
    requireShahiDegAdmin,
    (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const adminActor = String((req as any).adminEmail || "Foundation Admin");

        const booking = stmtGetByBookingId.get(bookingId) as unknown as ShahiDegBookingRow | undefined;
        if (!booking) {
          return res.status(404).json({ error: "Shahi Deg booking not found." });
        }
        if (booking.allotment_status !== "ALLOTTED" || !booking.allotted_date) {
          return res.status(400).json({
            error: "Cannot mark WhatsApp as sent before a Shahi Deg date is allotted.",
          });
        }

        const sentAt = new Date().toISOString();
        const attempts = Number(booking.whatsapp_attempts || 0) + 1;
        stmtUpdateWhatsappState.run(
          "SENT",
          "MANUAL_WHATSAPP_WEB",
          attempts,
          "",
          sentAt,
          null,
          booking.booking_id
        );
        logAudit(
          booking.booking_id,
          "WHATSAPP_MARKED_MANUAL_SENT",
          adminActor,
          booking.allotted_date,
          `Staff confirmed WhatsApp date notification sent manually to ${booking.customer_mobile} via WhatsApp Web.`
        );

        const refreshed = stmtGetByBookingId.get(booking.booking_id) as unknown as ShahiDegBookingRow;
        persistShahiDegRegistrySnapshot();
        return res.json({
          success: true,
          booking: formatBookingForAdmin(refreshed),
        });
      } catch (err) {
        console.error("Mark manual WhatsApp error:", err);
        return res.status(500).json({ error: "Could not update manual WhatsApp status." });
      }
    }
  );

  // =========================================================================
  // ADMIN PROTECTED: Resend Confirmed Shahi Deg Date Email to Customer
  // =========================================================================
  router.post(
    "/admin/bookings/:bookingId/resend-allotment-email",
    requireShahiDegAdmin,
    async (req, res) => {
      try {
        const bookingId = String(req.params.bookingId || "").trim();
        const adminActor = String((req as any).adminEmail || "Foundation Admin");

        const booking = stmtGetByBookingId.get(bookingId) as unknown as ShahiDegBookingRow | undefined;
        if (!booking) {
          return res.status(404).json({ error: "Shahi Deg booking not found." });
        }
        if (booking.allotment_status !== "ALLOTTED" || !booking.allotted_date) {
          return res.status(400).json({
            error: "Allotment email can only be sent after a Shahi Deg date is confirmed.",
          });
        }

        const outcome = await dispatchShahiDegAllotmentEmail(booking, adminActor, true);
        const refreshed = stmtGetByBookingId.get(booking.booking_id) as unknown as ShahiDegBookingRow;
        persistShahiDegRegistrySnapshot();
        if (outcome.status !== "SENT") {
          return res.status(outcome.status === "NO_EMAIL" ? 400 : 502).json({
            error: outcome.error || "Could not send confirmation email.",
            booking: formatBookingForAdmin(refreshed),
          });
        }
        return res.json({
          success: true,
          sentTo: booking.customer_email,
          booking: formatBookingForAdmin(refreshed),
        });
      } catch (err) {
        console.error("Resend Shahi Deg allotment email error:", err);
        return res.status(500).json({ error: "Could not resend Shahi Deg confirmation email." });
      }
    }
  );

  router.post("/admin/alerts/acknowledge-all", requireShahiDegAdmin, (req, res) => {
    const adminActor = String((req as any).adminEmail || "Foundation Admin");
    const result = stmtAcknowledgeAllAlerts.run();
    const updatedCount = Number(result.changes || 0);
    if (updatedCount > 0) {
      logAudit(
        "SYSTEM",
        "ALERTS_ACKNOWLEDGED_ALL",
        adminActor,
        "",
        `Marked ${updatedCount} unread alert(s) as acknowledged.`
      );
      persistShahiDegRegistrySnapshot();
    }
    return res.json({ success: true, acknowledgedCount: updatedCount });
  });

  router.post("/admin/alerts/:id/acknowledge", requireShahiDegAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "Invalid alert ID." });
    }
    stmtAcknowledgeAlert.run(id);
    persistShahiDegRegistrySnapshot();
    return res.json({ success: true });
  });

  // =========================================================================
  // ADMIN PROTECTED: Restore missing Deg registry records from browser/admin
  // backup snapshot without duplicating or overwriting existing records
  // =========================================================================
  router.post("/admin/restore-backup", requireShahiDegAdmin, (req, res) => {
    try {
      const adminActor = String((req as any).adminEmail || "Foundation Admin");
      const shahiList = Array.isArray(req.body?.bookings) ? req.body.bookings.slice(0, 500) : [];
      const offlineList = Array.isArray(req.body?.offlineCashBookings)
        ? req.body.offlineCashBookings.slice(0, 500)
        : [];
      const onlineList = Array.isArray(req.body?.onlineDegDonations)
        ? req.body.onlineDegDonations.slice(0, 500)
        : [];
      const customPackageList = Array.isArray(req.body?.customPackages)
        ? req.body.customPackages.slice(0, 300)
        : [];
      const alertsList = Array.isArray(req.body?.alerts) ? req.body.alerts.slice(0, 200) : [];
      const auditList = Array.isArray(req.body?.auditLogs) ? req.body.auditLogs.slice(0, 300) : [];

      let restoredBookings = 0;
      let restoredOfflineCash = 0;
      let restoredOnlineDonations = 0;
      let restoredCustomPackages = 0;

      for (const item of shahiList) {
        if (item && typeof item === "object" && restoreShahiDegBookingFromBackup(item)) {
          restoredBookings++;
        }
      }
      for (const item of offlineList) {
        if (item && typeof item === "object" && restoreOfflineCashBookingFromBackup(item)) {
          restoredOfflineCash++;
        }
      }
      for (const item of onlineList) {
        if (item && typeof item === "object" && restoreDegDonationFromBackup(item)) {
          restoredOnlineDonations++;
        }
      }
      for (const item of customPackageList) {
        if (item && typeof item === "object" && customPackageService.restoreFromBackup(item)) {
          restoredCustomPackages++;
        }
      }

      const restoredCount =
        restoredBookings + restoredOfflineCash + restoredOnlineDonations + restoredCustomPackages;
      if (restoredCount > 0) {
        for (const a of alertsList) {
          if (a && typeof a === "object") restoreAlertFromBackup(a);
        }
        for (const l of auditList) {
          if (l && typeof l === "object") restoreAuditLogFromBackup(l);
        }
        logAudit(
          "SYSTEM",
          "REGISTRY_BACKUP_RESTORED",
          adminActor,
          "",
          `Auto-restored ${restoredBookings} Shahi Deg, ${restoredOfflineCash} Offline Cash, ${restoredOnlineDonations} Online Deg, and ${restoredCustomPackages} Custom Package record(s) from saved dashboard backup.`
        );
        persistShahiDegRegistrySnapshot();
      }

      return res.json({
        success: true,
        restoredCount,
        restoredBookings,
        restoredOfflineCash,
        restoredOnlineDonations,
        restoredCustomPackages,
      });
    } catch (err) {
      console.error("Shahi Deg admin restore-backup error:", err);
      return res.status(500).json({ error: "Could not restore Deg registry backup records." });
    }
  });

  // =========================================================================
  // PUBLIC (RATE-LIMITED): Unlock / Validate Special Custom Package Code
  // =========================================================================
  const customPkgValidateRateMap = new Map<string, { count: number; resetAt: number }>();
  router.post("/custom-packages/validate", (req, res) => {
    try {
      const ip = getClientIp(req);
      const now = Date.now();
      const entry = customPkgValidateRateMap.get(ip);
      if (!entry || now >= entry.resetAt) {
        customPkgValidateRateMap.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
      } else if (entry.count >= 40) {
        return res.status(429).json({
          valid: false,
          error: "Too many package code attempts. Please wait a few minutes.",
        });
      } else {
        entry.count += 1;
      }

      const body = req.body || {};
      const result = customPackageService.validateCode(String(body.code || ""));
      return res.status(result.valid ? 200 : 400).json(result);
    } catch (err) {
      console.error("Custom package validate error:", err);
      return res.status(500).json({ valid: false, error: "Could not verify package code." });
    }
  });

  // =========================================================================
  // ADMIN PROTECTED: Manage Custom Deg Packages & Invite Codes
  // =========================================================================
  router.get("/admin/custom-packages", requireShahiDegAdmin, (_req, res) => {
    try {
      return res.json({ success: true, customPackages: customPackageService.listAll() });
    } catch (err) {
      console.error("List custom packages error:", err);
      return res.status(500).json({ error: "Could not load custom packages." });
    }
  });

  router.post("/admin/custom-packages", requireShahiDegAdmin, (req, res) => {
    try {
      const adminActor = String((req as any).adminEmail || "Foundation Admin");
      const created = customPackageService.createPackage(req.body || {}, adminActor);
      if ("error" in created) {
        return res.status(created.status).json({ error: created.error });
      }
      const pkg = created.customPackage;
      logAudit(
        "PACKAGE",
        "CUSTOM_PACKAGE_CREATED",
        adminActor,
        "",
        `Created custom package ${pkg.code} — "${pkg.packageTitle}" (${pkg.degCategory}, ${pkg.devoteesCount} devotees, INR ${pkg.totalAmount}, ₹${pkg.effectiveRatePerHead}/head).`
      );
      persistShahiDegRegistrySnapshot();
      return res.status(201).json({ success: true, customPackage: pkg });
    } catch (err) {
      console.error("Create custom package error:", err);
      return res.status(500).json({ error: "Could not create custom package." });
    }
  });

  router.patch("/admin/custom-packages/:id", requireShahiDegAdmin, (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: "Invalid custom package ID." });
      }
      const adminActor = String((req as any).adminEmail || "Foundation Admin");
      const updated = customPackageService.updatePackage(id, req.body || {});
      if ("error" in updated) {
        return res.status(updated.status).json({ error: updated.error });
      }
      const pkg = updated.customPackage;
      logAudit(
        "PACKAGE",
        "CUSTOM_PACKAGE_UPDATED",
        adminActor,
        "",
        `Updated custom package ${pkg.code} — "${pkg.packageTitle}" (Active: ${
          pkg.isActive ? "Yes" : "Paused"
        }, INR ${pkg.totalAmount}).`
      );
      persistShahiDegRegistrySnapshot();
      return res.json({ success: true, customPackage: pkg });
    } catch (err) {
      console.error("Update custom package error:", err);
      return res.status(500).json({ error: "Could not update custom package." });
    }
  });

  router.delete("/admin/custom-packages/:id", requireShahiDegAdmin, (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: "Invalid custom package ID." });
      }
      const adminActor = String((req as any).adminEmail || "Foundation Admin");
      const deleted = customPackageService.deletePackage(id);
      if (!deleted.ok) {
        return res.status(404).json({ error: "Custom package not found." });
      }
      logAudit(
        "PACKAGE",
        "CUSTOM_PACKAGE_DELETED",
        adminActor,
        "",
        `Deleted custom package ${deleted.deletedCode || `#${id}`}.`
      );
      persistShahiDegRegistrySnapshot();
      return res.json({ success: true });
    } catch (err) {
      console.error("Delete custom package error:", err);
      return res.status(500).json({ error: "Could not delete custom package." });
    }
  });

  router.post("/admin/run-sweep", requireShahiDegAdmin, async (_req, res) => {
    const result = await runDeadlineAndRetrySweep();
    return res.json({ success: true, ...result });
  });

  router.post("/admin/test-email", requireShahiDegAdmin, async (_req, res) => {
    try {
      const adminEmail = getEffectiveAdminEmail();
      if (!adminEmail) {
        return res.status(400).json({ error: "No admin email is configured." });
      }
      if (!isAdminMailerConfigured()) {
        const missing: string[] = [];
        if (!cleanEnvVar("SMTP_HOST")) missing.push("SMTP_HOST");
        if (!cleanEnvVar("SMTP_USER")) missing.push("SMTP_USER");
        if (!cleanEnvVar("SMTP_PASS")) missing.push("SMTP_PASS");
        return res.status(503).json({
          error: `Email delivery is not configured on the server yet. Missing Secrets: ${missing.join(
            ", "
          )}. Add them in AI Studio Settings → Secrets (and restart/refresh).`,
          missingSecrets: missing,
        });
      }
      const result = await sendAdminAlertEmail({
        toEmail: adminEmail,
        subject: "[Verified] Maulai Growh Foundation — Deg Booking Email Alerts Active",
        text: [
          "Assalamu Alaikum,",
          "",
          "This is a confirmation test email from Maulai Growh Foundation.",
          "Your instant Deg Booking alerts, 24-hour Shahi Deg reminders, and overdue escalations are now active for this email address.",
        ].join("\n"),
      });
      if (!result.sent) {
        return res.status(502).json({ error: result.error || "Failed to send test email." });
      }
      return res.json({
        success: true,
        recipient: adminEmail,
        sentTo: adminEmail,
        provider: getAdminMailerProvider(),
      });
    } catch (err: any) {
      console.error("Shahi Deg test email error:", err);
      return res.status(500).json({
        error: String(err?.message || "Unexpected server error while sending test email."),
      });
    }
  });

  return router;
}
