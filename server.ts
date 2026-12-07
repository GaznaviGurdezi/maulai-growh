import "dotenv/config";
import fs from "fs";
import express from "express";
import http from "http";
import path from "path";
import Razorpay from "razorpay";
import crypto from "crypto";
import { DatabaseSync } from "node:sqlite";
import dns from "node:dns/promises";
import nodemailer from "nodemailer";
import {
  parseCombinedMobile,
  sanitizePrayerRequest,
  validateEmailAddress,
  validateFullName,
  validateLocationText,
  validateMobileNumber,
  validatePanNumber,
  validateUtrReference,
} from "./src/utils/donationValidation";
import { createLangarPortalRouter } from "./server/langarPortalRoutes";
import { createShahiDegRouter } from "./server/shahiDegRoutes";
import { createDegCustomPackageService } from "./server/degCustomPackageService";
import {
  buildDonationReceiptEmailContent,
  extractPackageDetailsFromDonationRow,
  generateOfficialReceiptPdf,
} from "./server/receiptPdf";
import {
  injectSeoIntoHtml,
  normalizePathname,
  ROUTE_SEO_MAP,
} from "./src/seo/seoConfig";

// Initialize SQLite database with immediate direct-flush persistence (DELETE journal + FULL sync)
// Avoids uncheckpointed WAL/SHM loss across server restarts, code edits, or container snapshots
const db = new DatabaseSync("donations.db");
try {
  db.exec("PRAGMA wal_checkpoint(TRUNCATE);");
} catch {
  // Ignore if database is not currently in WAL mode
}
db.exec("PRAGMA journal_mode = DELETE; PRAGMA synchronous = FULL; PRAGMA busy_timeout = 5000;");
db.exec(`
  CREATE TABLE IF NOT EXISTS donations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT UNIQUE,
    payment_id TEXT,
    receipt_number TEXT UNIQUE,
    amount REAL,
    currency TEXT,
    donor_name TEXT,
    donor_email TEXT,
    donor_mobile TEXT,
    donor_type TEXT,
    frequency TEXT,
    country TEXT,
    city TEXT,
    pan TEXT,
    require_80g INTEGER DEFAULT 0,
    prayer_request TEXT,
    payment_method TEXT,
    utr_number TEXT,
    cause TEXT,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Safely migrate older donations.db tables that may lack newer columns
const existingColumns = new Set(
  (db.prepare("PRAGMA table_info(donations)").all() as Array<{ name: string }>).map((c) => c.name)
);
const requiredColumns: Array<[string, string]> = [
  ["receipt_number", "TEXT"],
  ["donor_type", "TEXT"],
  ["frequency", "TEXT"],
  ["country", "TEXT"],
  ["city", "TEXT"],
  ["pan", "TEXT"],
  ["require_80g", "INTEGER DEFAULT 0"],
  ["prayer_request", "TEXT"],
  ["payment_method", "TEXT"],
  ["utr_number", "TEXT"],
  ["subscription_id", "TEXT"],
  ["mandate_consent", "INTEGER DEFAULT 0"],
  ["refund_id", "TEXT"],
  ["refunded_at", "DATETIME"],
  ["receipt_status", "TEXT"],
  ["receipt_generated_at", "DATETIME"],
  ["receipt_email_sent_at", "DATETIME"],
  ["receipt_email_attempts", "INTEGER DEFAULT 0"],
  ["receipt_email_last_error", "TEXT"],
  ["updated_at", "DATETIME"]
];
for (const [colName, colType] of requiredColumns) {
  if (!existingColumns.has(colName)) {
    db.exec(`ALTER TABLE donations ADD COLUMN ${colName} ${colType}`);
  }
}
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_donations_receipt_number ON donations(receipt_number)");
db.exec("CREATE INDEX IF NOT EXISTS idx_donations_payment_id ON donations(payment_id)");
db.exec("CREATE INDEX IF NOT EXISTS idx_donations_utr_number ON donations(utr_number)");

db.exec(`
  CREATE TABLE IF NOT EXISTS webhook_events (
    event_id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    order_id TEXT,
    payment_id TEXT,
    status TEXT DEFAULT 'PROCESSED',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS email_notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    receipt_number TEXT NOT NULL,
    recipient_role TEXT NOT NULL,
    status TEXT NOT NULL,
    attempts INTEGER DEFAULT 1,
    error_message TEXT,
    last_attempt_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    sent_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(receipt_number, recipient_role)
  );

  CREATE TABLE IF NOT EXISTS recurring_subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subscription_id TEXT UNIQUE NOT NULL,
    order_id TEXT,
    receipt_number TEXT,
    donor_name TEXT,
    donor_email TEXT,
    donor_mobile TEXT,
    amount REAL NOT NULL,
    currency TEXT DEFAULT 'INR',
    cause TEXT,
    consent_accepted INTEGER DEFAULT 1,
    status TEXT DEFAULT 'CREATED',
    cancel_token TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Non-destructive migration for existing email_notifications tables
const existingEmailCols = new Set(
  (db.prepare("PRAGMA table_info(email_notifications)").all() as Array<{ name: string }>).map(
    (c) => c.name
  )
);
if (!existingEmailCols.has("last_attempt_at")) {
  db.exec("ALTER TABLE email_notifications ADD COLUMN last_attempt_at DATETIME");
}
if (!existingEmailCols.has("sent_at")) {
  db.exec("ALTER TABLE email_notifications ADD COLUMN sent_at DATETIME");
}

const degCustomPackageService = createDegCustomPackageService(db);
const stmtUpdateDonationCustomPackage = db.prepare(
  "UPDATE donations SET custom_package_code = ?, custom_package_title = ?, custom_package_rate_per_head = ?, custom_package_note = ?, custom_package_devotees = ? WHERE order_id = ?"
);

function resolveServerCustomPackage(body: any) {
  const rawCode = String(body?.customPackageCode || "").trim();
  if (!rawCode) {
    return { applied: false as const };
  }
  const check = degCustomPackageService.validateCode(rawCode);
  if ("error" in check) {
    return {
      applied: false as const,
      error: check.error || "Invalid special package code.",
      packageErrorCode: check.errorCode,
    };
  }
  const pkg = check.customPackage;
  return {
    applied: true as const,
    code: pkg.code,
    packageTitle: pkg.packageTitle,
    packageNote: pkg.packageNote || "",
    effectiveRatePerHead: pkg.effectiveRatePerHead,
    totalAmount: pkg.totalAmount,
    devoteesCount: pkg.devoteesCount,
  };
}

const FOUNDATION_PAYMENT_CONFIG = {
  upi: {
    id: "syedgggurdezi@okicici",
    payeeName: "Shah Sufi Syed Gous Gaznavi Gurdezi"
  },
  bank: {
    accountHolder: "SYED GHOUS GHAZNAVI GURDEZI",
    bankName: "ICICI BANK",
    accountType: "Savings Account",
    accountNumber: "768401500538",
    ifsc: "ICIC0007684"
  },
  whatsapp: "919680872049"
};

function generateReceiptNumber(prefix = "MGF") {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  const cleanPrefix =
    prefix === "MGF-DEG" ? "MGF-DEG" : prefix === "MGF-HL" ? "MGF-HL" : "MGF";
  return `${cleanPrefix}-${y}${m}${d}-${rand}`;
}

function normalizeLookupRef(value: string) {
  return String(value || "")
    .trim()
    .replace(/^#+/, "")
    .replace(/\s+/g, "")
    .toUpperCase();
}

async function verifyEmailDomainHasMailServer(email: string): Promise<{ valid: boolean; reason?: string }> {
  const domain = String(email || "").trim().toLowerCase().split("@")[1];
  if (!domain) return { valid: false, reason: "invalid_email" };

  const timeoutPromise = new Promise<"TIMEOUT">((resolve) =>
    setTimeout(() => resolve("TIMEOUT"), 2500)
  );

  try {
    const result = await Promise.race([
      (async () => {
        try {
          const mx = await dns.resolveMx(domain);
          if (Array.isArray(mx) && mx.length > 0 && mx.some((r) => r.exchange)) {
            return "OK" as const;
          }
        } catch (err: any) {
          if (err?.code === "ENOTFOUND") return "NO_DOMAIN" as const;
        }
        // Fallback: some small domains accept mail via A record
        try {
          const a = await dns.resolve4(domain);
          if (Array.isArray(a) && a.length > 0) return "OK" as const;
        } catch (err: any) {
          if (err?.code === "ENOTFOUND" || err?.code === "ENODATA") return "NO_DOMAIN" as const;
        }
        return "NO_DOMAIN" as const;
      })(),
      timeoutPromise,
    ]);

    if (result === "NO_DOMAIN") {
      return { valid: false, reason: "domain_not_found" };
    }
    return { valid: true };
  } catch {
    return { valid: true };
  }
}

async function validateDonorServerSide(payload: {
  donorName: string;
  donorEmail: string;
  countryCode?: string;
  mobileNumber?: string;
  donorMobile?: string;
  donorType?: string;
  country: string;
  city: string;
  pan?: string;
  require80G?: boolean;
}) {
  const fieldErrors: Record<string, string> = {};

  const nameErr = validateFullName(payload.donorName);
  if (nameErr) {
    fieldErrors.fullName =
      nameErr === "required"
        ? "Full name is required."
        : "Please enter a valid full name (at least 2 letters).";
  }

  const emailCheck = validateEmailAddress(payload.donorEmail);
  if (emailCheck.errorCode) {
    if (emailCheck.errorCode === "required") {
      fieldErrors.email = "Email address is required.";
    } else if (emailCheck.errorCode === "typo_domain" && emailCheck.suggestion) {
      fieldErrors.email = `Invalid email domain. Did you mean ${emailCheck.suggestion}?`;
    } else if (emailCheck.errorCode === "disposable_email") {
      fieldErrors.email = "Disposable or temporary email addresses are not accepted. Please use a real email.";
    } else {
      fieldErrors.email = "Please enter a valid email address (e.g. name@gmail.com).";
    }
  } else {
    const mxCheck = await verifyEmailDomainHasMailServer(payload.donorEmail);
    if (!mxCheck.valid) {
      fieldErrors.email = "This email domain cannot receive emails. Please check for typos or use a valid email address.";
    }
  }

  const parsedPhone =
    payload.countryCode && payload.mobileNumber !== undefined
      ? { countryCode: payload.countryCode, digits: payload.mobileNumber }
      : parseCombinedMobile(payload.donorMobile || "");

  const mobileCheck = validateMobileNumber(parsedPhone.countryCode, parsedPhone.digits);
  if (mobileCheck.errorCode) {
    if (mobileCheck.errorCode === "required") {
      fieldErrors.mobile = "Mobile number is required.";
    } else if (mobileCheck.errorCode === "non_digits") {
      fieldErrors.mobile = "Mobile number must contain digits only.";
    } else if (mobileCheck.errorCode === "fake_mobile_pattern") {
      fieldErrors.mobile = "Please enter a real, active mobile number (repeated or sequential test numbers are not allowed).";
    } else if (mobileCheck.errorCode === "invalid_indian_mobile") {
      fieldErrors.mobile = "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.";
    } else {
      fieldErrors.mobile = `Please enter a valid mobile number for ${parsedPhone.countryCode}.`;
    }
  }

  const countryErr = validateLocationText(payload.country);
  if (countryErr) {
    fieldErrors.country = "Please enter a valid country name.";
  }

  const cityErr = validateLocationText(payload.city);
  if (cityErr) {
    fieldErrors.city = "Please enter a valid city name.";
  }

  const panErr = validatePanNumber(payload.pan || "", false);
  if (panErr === "invalid_pan") {
    fieldErrors.pan = "Invalid PAN format. Expected 10 characters like ABCDE1234F.";
  }

  const firstError = Object.values(fieldErrors)[0] || "";
  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    error: firstError,
    normalizedMobile: `${parsedPhone.countryCode}${mobileCheck.digits}`,
  };
}

const insertDonation = db.prepare(`
  INSERT INTO donations (
    order_id, payment_id, receipt_number, amount, currency,
    donor_name, donor_email, donor_mobile, donor_type, frequency,
    country, city, pan, require_80g, prayer_request,
    payment_method, utr_number, cause, status
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const updateDonationSuccess = db.prepare(
  "UPDATE donations SET status = ?, payment_id = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?"
);

const markDonationPaidByOrderId = db.prepare(
  "UPDATE donations SET status = 'SUCCESS', receipt_status = COALESCE(NULLIF(receipt_status, ''), 'PAYMENT_VERIFIED'), payment_id = ?, utr_number = COALESCE(NULLIF(?, ''), utr_number), updated_at = CURRENT_TIMESTAMP WHERE order_id = ? AND status != 'SUCCESS'"
);

const markDonationPaidByReceiptNo = db.prepare(
  "UPDATE donations SET status = 'SUCCESS', receipt_status = COALESCE(NULLIF(receipt_status, ''), 'PAYMENT_VERIFIED'), utr_number = COALESCE(NULLIF(?, ''), utr_number), payment_id = COALESCE(NULLIF(?, ''), payment_id), updated_at = CURRENT_TIMESTAMP WHERE UPPER(TRIM(receipt_number)) = UPPER(TRIM(?)) AND status != 'SUCCESS'"
);

const findByPaymentId = db.prepare(
  "SELECT id, order_id, receipt_number FROM donations WHERE payment_id = ? AND status = 'SUCCESS' LIMIT 1"
);

const findByPaymentIdOtherOrder = db.prepare(
  "SELECT id, order_id, receipt_number FROM donations WHERE payment_id = ? AND order_id != ? AND status = 'SUCCESS' LIMIT 1"
);

const updateDonationFailed = db.prepare(
  "UPDATE donations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ? AND status != 'SUCCESS'"
);

const markDonationRefunded = db.prepare(
  "UPDATE donations SET status = 'REFUNDED', refund_id = COALESCE(NULLIF(?, ''), refund_id), refunded_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE (order_id = ? OR payment_id = ?) AND status = 'SUCCESS'"
);

const getDonationByOrderId = db.prepare(
  "SELECT * FROM donations WHERE order_id = ?"
);

const getDonationByReceiptNumber = db.prepare(
  "SELECT * FROM donations WHERE UPPER(TRIM(receipt_number)) = UPPER(TRIM(?)) LIMIT 1"
);

const updateReceiptLifecycle = db.prepare(`
  UPDATE donations
  SET
    receipt_status = ?,
    receipt_generated_at = CASE WHEN ? = 1 THEN COALESCE(receipt_generated_at, CURRENT_TIMESTAMP) ELSE receipt_generated_at END,
    receipt_email_sent_at = CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE receipt_email_sent_at END,
    receipt_email_attempts = CASE WHEN ? = 1 THEN COALESCE(receipt_email_attempts, 0) + 1 ELSE COALESCE(receipt_email_attempts, 0) END,
    receipt_email_last_error = ?,
    updated_at = CURRENT_TIMESTAMP
  WHERE UPPER(TRIM(receipt_number)) = UPPER(TRIM(?))
`);

const getWebhookEventById = db.prepare(
  "SELECT event_id, status FROM webhook_events WHERE event_id = ?"
);

const insertWebhookEvent = db.prepare(
  "INSERT OR IGNORE INTO webhook_events (event_id, event_type, order_id, payment_id, status) VALUES (?, ?, ?, ?, ?)"
);

const upsertEmailNotification = db.prepare(`
  INSERT INTO email_notifications (receipt_number, recipient_role, status, attempts, error_message, last_attempt_at, sent_at, updated_at)
  VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CASE WHEN ? = 'EMAIL_SENT' OR ? = 'SENT' THEN CURRENT_TIMESTAMP ELSE NULL END, CURRENT_TIMESTAMP)
  ON CONFLICT(receipt_number, recipient_role) DO UPDATE SET
    status = excluded.status,
    attempts = email_notifications.attempts + 1,
    error_message = excluded.error_message,
    last_attempt_at = CURRENT_TIMESTAMP,
    sent_at = CASE WHEN excluded.status = 'EMAIL_SENT' OR excluded.status = 'SENT' THEN CURRENT_TIMESTAMP ELSE email_notifications.sent_at END,
    updated_at = CURRENT_TIMESTAMP
`);

const getEmailNotificationRow = db.prepare(
  "SELECT status, attempts, error_message, last_attempt_at, sent_at FROM email_notifications WHERE receipt_number = ? AND recipient_role = ?"
);

const QR_STATUS_EPHEMERAL_SECRET = crypto.randomBytes(32).toString("hex");
function getQrStatusTokenSecret() {
  return (process.env.RAZORPAY_KEY_SECRET || "").trim() || QR_STATUS_EPHEMERAL_SECRET;
}

function signQrStatusToken(qrId: string, receiptNumber: string) {
  return crypto
    .createHmac("sha256", getQrStatusTokenSecret())
    .update(`qr-status:${qrId}:${receiptNumber}`)
    .digest("hex");
}

function verifyQrStatusToken(qrId: string, receiptNumber: string, token: string) {
  if (!token || !qrId || !receiptNumber) return false;
  const expected = signQrStatusToken(qrId, receiptNumber);
  const a = Buffer.from(String(token));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function signReceiptAccessToken(receiptNumber: string, orderId: string) {
  return crypto
    .createHmac("sha256", getQrStatusTokenSecret())
    .update(`receipt-access:${receiptNumber}:${orderId}`)
    .digest("hex");
}

function verifyReceiptAccessToken(receiptNumber: string, orderId: string, token: string) {
  if (!token || !receiptNumber || !orderId) return false;
  const expected = signReceiptAccessToken(receiptNumber, orderId);
  const a = Buffer.from(String(token).trim());
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

let cachedQrAddonKey = "";
let cachedQrAddonSupported: boolean | null = null;

const findByUtr = db.prepare(
  "SELECT id, receipt_number, status FROM donations WHERE (UPPER(TRIM(utr_number)) = UPPER(TRIM(?)) OR UPPER(TRIM(payment_id)) = UPPER(TRIM(?))) AND status != 'FAILED' LIMIT 1"
);

const findReceiptByRef = db.prepare(`
  SELECT
    receipt_number, order_id, payment_id, utr_number, amount, currency,
    donor_name, donor_type, frequency, country, city, require_80g,
    payment_method, cause, status, receipt_status, created_at
  FROM donations
  WHERE (
    REPLACE(UPPER(TRIM(COALESCE(receipt_number, ''))), ' ', '') = ?
    OR REPLACE(UPPER(TRIM(COALESCE(order_id, ''))), ' ', '') = ?
    OR REPLACE(UPPER(TRIM(COALESCE(payment_id, ''))), ' ', '') = ?
    OR REPLACE(UPPER(TRIM(COALESCE(utr_number, ''))), ' ', '') = ?
  )
  AND COALESCE(status, '') != 'PENDING'
  ORDER BY id DESC
  LIMIT 1
`);

function formatDonationResponse(row: any, options?: { includeReceiptToken?: boolean }) {
  if (!row) return null;
  const receiptNumber = String(row.receipt_number || row.order_id || "");
  const orderId = String(row.order_id || "");
  const isVerified = String(row.status || "") === "SUCCESS";
  return {
    receiptNumber,
    orderId,
    paymentId: row.payment_id || row.utr_number || row.order_id,
    utrNumber: row.utr_number || "",
    amount: Number(row.amount),
    currency: row.currency || "INR",
    cause: row.cause || "Where Needed Most",
    donorType: row.donor_type || "indian",
    frequency: row.frequency || "once",
    donorName: row.donor_name || "",
    donorEmail: row.donor_email || "",
    donorMobile: row.donor_mobile || "",
    country: row.country || "",
    city: row.city || "",
    pan: row.pan || "",
    require80G: Boolean(row.require_80g),
    paymentMethod: row.payment_method || "upi",
    status: row.status || "PENDING_VERIFICATION",
    receiptStatus:
      row.receipt_status || (isVerified ? "PAYMENT_VERIFIED" : "PENDING_VERIFICATION"),
    receiptEmailSentAt: row.receipt_email_sent_at || null,
    receiptEmailAttempts: Number(row.receipt_email_attempts || 0),
    receiptEmailError: row.receipt_email_last_error || null,
    customPackageCode: String(row.custom_package_code || ""),
    customPackageTitle: String(row.custom_package_title || ""),
    customPackageRatePerHead:
      row.custom_package_rate_per_head !== null && row.custom_package_rate_per_head !== undefined
        ? Number(row.custom_package_rate_per_head)
        : null,
    ...(options?.includeReceiptToken && isVerified && receiptNumber && orderId
      ? { receiptAccessToken: signReceiptAccessToken(receiptNumber, orderId) }
      : {}),
    createdAt: row.created_at || new Date().toISOString()
  };
}

// Optional SMTP transporter (and optional Resend API fallback) when configured in environment variables
const cleanSecret = (val: string | undefined) =>
  String(val || "").trim().replace(/^['"]|['"]$/g, "");

const smtpHost = cleanSecret(process.env.SMTP_HOST);
const smtpUser = cleanSecret(process.env.SMTP_USER);
const rawSmtpPass = cleanSecret(process.env.SMTP_PASS);
const smtpPass = smtpHost.toLowerCase().includes("gmail")
  ? rawSmtpPass.replace(/\s+/g, "")
  : rawSmtpPass;

const smtpConfigured = Boolean(
  smtpHost &&
  smtpUser &&
  smtpPass &&
  !smtpUser.includes("fake_user")
);

const resendApiKey = cleanSecret(process.env.RESEND_API_KEY);
const resendConfigured = Boolean(resendApiKey && resendApiKey.startsWith("re_"));

const smtpPort = Number(cleanSecret(process.env.SMTP_PORT) || 587);
const smtpSecure =
  smtpPort === 465
    ? true
    : smtpPort === 587
    ? false
    : cleanSecret(process.env.SMTP_SECURE) === "true";

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000
    })
  : null;

function getDefaultFromAddress() {
  return (
    cleanSecret(process.env.SMTP_FROM) ||
    (smtpUser ? `"Maulai Growh Foundation" <${smtpUser}>` : '"Maulai Growh Foundation" <donations@maulaigrowh.org>')
  );
}

function getAdminNotificationEmail() {
  return (
    String(process.env.DONATION_ADMIN_EMAIL || "").trim() ||
    String(process.env.SHAHI_DEG_ADMIN_EMAIL || "").trim() ||
    String(process.env.LANGAR_ADMIN_EMAIL || "").trim() ||
    (smtpUser && !smtpUser.includes("fake_user") ? smtpUser : "")
  );
}

const activeDonorReceiptJobs = new Set<string>();

interface ReceiptDispatchResult {
  dispatched: boolean;
  receiptStatus: string;
  skippedReason?: string;
  error?: string;
}

async function dispatchVerifiedDonationReceiptEmail(
  row: any,
  options?: { attempt?: number; forceResend?: boolean }
): Promise<ReceiptDispatchResult> {
  const attempt = options?.attempt ?? 1;
  const forceResend = Boolean(options?.forceResend);
  if (!row) {
    return { dispatched: false, receiptStatus: "INVALID", skippedReason: "missing_record" };
  }

  // Strict security guard: NEVER issue or email a paid receipt unless payment is server-verified
  if (String(row.status || "") !== "SUCCESS") {
    return {
      dispatched: false,
      receiptStatus: String(row.receipt_status || "PENDING_VERIFICATION"),
      skippedReason: "payment_not_verified",
    };
  }

  const recNo = String(row.receipt_number || "").trim();
  if (!recNo) {
    return { dispatched: false, receiptStatus: "INVALID", skippedReason: "missing_receipt_number" };
  }

  // Prevent concurrent duplicate jobs for the same receipt
  if (activeDonorReceiptJobs.has(recNo)) {
    return {
      dispatched: false,
      receiptStatus: "EMAIL_PENDING",
      skippedReason: "already_in_flight",
    };
  }

  // Database-backed idempotency guard (prevents duplicate emails on webhook retries/refreshes)
  if (!forceResend) {
    try {
      const prev = getEmailNotificationRow.get(recNo, "donor") as
        | { status?: string; last_attempt_at?: string }
        | undefined;
      if (prev?.status === "EMAIL_SENT" || prev?.status === "SENT") {
        return {
          dispatched: false,
          receiptStatus: "EMAIL_SENT",
          skippedReason: "already_sent",
        };
      }
      if (attempt === 1 && prev?.status === "EMAIL_PENDING" && prev.last_attempt_at) {
        const lastMs = new Date(`${prev.last_attempt_at.replace(" ", "T")}Z`).getTime();
        if (Number.isFinite(lastMs) && Date.now() - lastMs < 60_000) {
          return {
            dispatched: false,
            receiptStatus: "EMAIL_PENDING",
            skippedReason: "pending_lock_active",
          };
        }
      }
    } catch {}
  }

  activeDonorReceiptJobs.add(recNo);
  try {
    updateReceiptLifecycle.run("PAYMENT_VERIFIED", 0, 0, 0, null, recNo);

    // 1. Generate authentic PDF receipt buffer
    const packageDetails = extractPackageDetailsFromDonationRow(row);
    let pdfBuffer: Buffer;
    try {
      pdfBuffer = await generateOfficialReceiptPdf({
        receiptNumber: recNo,
        orderId: row.order_id,
        paymentId: row.payment_id,
        utrNumber: row.utr_number,
        amount: Number(row.amount || 0),
        currency: row.currency || "INR",
        cause: row.cause || "Where Needed Most",
        frequency: row.frequency || "once",
        donorName: row.donor_name || "Donor",
        paymentMethod: row.payment_method || "upi",
        status: row.status,
        createdAt: row.created_at,
        packageDetails,
      });
      updateReceiptLifecycle.run("RECEIPT_GENERATED", 1, 0, 0, null, recNo);
    } catch (pdfErr: any) {
      const msg = `PDF generation failed: ${String(pdfErr?.message || "unknown error")}`.slice(0, 240);
      updateReceiptLifecycle.run("EMAIL_FAILED", 0, 0, 1, msg, recNo);
      try {
        upsertEmailNotification.run(recNo, "donor", "EMAIL_FAILED", attempt, msg, "EMAIL_FAILED", "EMAIL_FAILED");
      } catch {}
      return { dispatched: false, receiptStatus: "EMAIL_FAILED", error: msg };
    }

    const donorEmail = String(row.donor_email || "").trim();
    if (!donorEmail) {
      const msg = "No registered donor email address on record.";
      updateReceiptLifecycle.run("EMAIL_FAILED", 0, 0, 1, msg, recNo);
      try {
        upsertEmailNotification.run(recNo, "donor", "EMAIL_FAILED", attempt, msg, "EMAIL_FAILED", "EMAIL_FAILED");
      } catch {}
      return { dispatched: false, receiptStatus: "EMAIL_FAILED", error: msg };
    }

    if (!transporter && !resendConfigured) {
      const msg = "Email delivery service (SMTP or Resend) is not configured on the server.";
      updateReceiptLifecycle.run("EMAIL_FAILED", 0, 0, 1, msg, recNo);
      try {
        upsertEmailNotification.run(recNo, "donor", "EMAIL_FAILED", attempt, msg, "EMAIL_FAILED", "EMAIL_FAILED");
      } catch {}
      return { dispatched: false, receiptStatus: "EMAIL_FAILED", error: msg };
    }

    // 2. Mark EMAIL_PENDING and build email + PDF attachment
    updateReceiptLifecycle.run("EMAIL_PENDING", 0, 0, 0, null, recNo);
    try {
      upsertEmailNotification.run(recNo, "donor", "EMAIL_PENDING", attempt, null, "EMAIL_PENDING", "EMAIL_PENDING");
    } catch {}

    const emailContent = buildDonationReceiptEmailContent({
      receiptNumber: recNo,
      orderId: row.order_id,
      paymentId: row.payment_id,
      utrNumber: row.utr_number,
      amount: Number(row.amount || 0),
      currency: row.currency || "INR",
      cause: row.cause || "Where Needed Most",
      frequency: row.frequency || "once",
      donorName: row.donor_name || "Donor",
      paymentMethod: row.payment_method || "upi",
      status: row.status,
      createdAt: row.created_at,
      packageDetails,
    });

    try {
      if (transporter) {
        await transporter.sendMail({
          from: getDefaultFromAddress(),
          to: donorEmail,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
          attachments: [
            {
              filename: emailContent.filename,
              content: pdfBuffer,
              contentType: "application/pdf",
            },
          ],
        });
      } else {
        const resendFrom =
          cleanSecret(process.env.SMTP_FROM) || "Maulai Growh Foundation <onboarding@resend.dev>";
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [donorEmail],
            subject: emailContent.subject,
            text: emailContent.text,
            html: emailContent.html,
            attachments: [
              {
                filename: emailContent.filename,
                content: pdfBuffer.toString("base64"),
              },
            ],
          }),
        });
        if (!resendRes.ok) {
          const errText = await resendRes.text().catch(() => "");
          throw new Error(`Resend API error (${resendRes.status}): ${errText.slice(0, 140)}`);
        }
      }

      updateReceiptLifecycle.run("EMAIL_SENT", 0, 1, 1, null, recNo);
      try {
        upsertEmailNotification.run(recNo, "donor", "EMAIL_SENT", attempt, null, "EMAIL_SENT", "EMAIL_SENT");
      } catch {}
      return { dispatched: true, receiptStatus: "EMAIL_SENT" };
    } catch (smtpErr: any) {
      const errMsg = String(smtpErr?.message || "SMTP delivery failed").slice(0, 240);
      updateReceiptLifecycle.run("EMAIL_FAILED", 0, 0, 1, errMsg, recNo);
      try {
        upsertEmailNotification.run(recNo, "donor", "EMAIL_FAILED", attempt, errMsg, "EMAIL_FAILED", "EMAIL_FAILED");
      } catch {}

      // Safe bounded exponential backoff retry (up to 3 total attempts) without creating a duplicate receipt
      if (!forceResend && attempt < 3) {
        const delayMs = attempt === 1 ? 4000 : 12000;
        setTimeout(() => {
          const latestRow = getDonationByReceiptNumber.get(recNo) as any;
          if (latestRow && latestRow.status === "SUCCESS") {
            void dispatchVerifiedDonationReceiptEmail(latestRow, { attempt: attempt + 1 });
          }
        }, delayMs);
      }

      return { dispatched: false, receiptStatus: "EMAIL_FAILED", error: errMsg };
    }
  } finally {
    activeDonorReceiptJobs.delete(recNo);
  }
}

function sendReceiptEmailIfConfigured(row: any) {
  void dispatchVerifiedDonationReceiptEmail(row, { attempt: 1, forceResend: false });
}

function sendAdminDonationAlertIfConfigured(row: any, attempt = 1) {
  const adminEmail = getAdminNotificationEmail();
  if (!row) return;
  const recNo = String(row.receipt_number || row.order_id || "").trim();
  if (!recNo) return;

  if (!transporter || !adminEmail) {
    try {
      upsertEmailNotification.run(
        recNo,
        "admin",
        "SKIPPED_UNCONFIGURED",
        attempt,
        null,
        "SKIPPED_UNCONFIGURED",
        "SKIPPED_UNCONFIGURED"
      );
    } catch {}
    return;
  }

  try {
    const prev = getEmailNotificationRow.get(recNo, "admin") as { status?: string } | undefined;
    if (prev?.status === "SENT" || prev?.status === "EMAIL_SENT") return;
  } catch {}

  const causeStr = String(row.cause || "");
  const isPaidShahiDeg =
    /bari\s+deg|chhoti\s+deg|shahi\s+deg/i.test(causeStr) &&
    String(row.payment_method || "") !== "desk_reservation";
  if (isPaidShahiDeg) return;

  const txnRef = row.payment_id || row.utr_number || row.order_id;
  const mailOptions = {
    from: getDefaultFromAddress(),
    to: adminEmail,
    subject: `[New Booking / Donation] ${recNo} — ${row.donor_name} (${row.currency || "INR"} ${row.amount})`,
    text: [
      "Assalamu Alaikum,",
      "",
      "A new Deg Booking / Donation has been submitted on Maulai Growh Foundation:",
      "",
      `Receipt / Booking Ref: ${recNo}`,
      `Cause / Deg: ${causeStr || "General Donation"}`,
      `Amount: ${row.currency || "INR"} ${Number(row.amount || 0).toLocaleString("en-IN")}`,
      `Payment Method: ${row.payment_method || "upi"}`,
      `Transaction / UTR ID: ${txnRef}`,
      `Status: ${row.status || "RECORDED"}`,
      `Donor / Sponsor Name: ${row.donor_name || ""}`,
      `Mobile: ${row.donor_mobile || ""}`,
      `Email: ${row.donor_email || ""}`,
      `Location: ${[row.city, row.country].filter(Boolean).join(", ")}`,
      row.prayer_request ? `Details / Prayer Note: ${sanitizePrayerRequest(row.prayer_request)}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  };
  transporter.sendMail(mailOptions, (error) => {
    if (error) {
      try {
        upsertEmailNotification.run(
          recNo,
          "admin",
          "FAILED",
          attempt,
          String(error?.message || "SMTP error").slice(0, 240),
          "FAILED",
          "FAILED"
        );
      } catch {}
      if (attempt < 2) {
        setTimeout(() => sendAdminDonationAlertIfConfigured(row, attempt + 1), 3000);
      }
    } else {
      try {
        upsertEmailNotification.run(recNo, "admin", "SENT", attempt, null, "SENT", "SENT");
      } catch {}
    }
  });
}

function createRateLimiter(maxRequests: number, windowMs: number, errorMessage: string) {
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const now = Date.now();
    const forwarded = String(req.get("x-forwarded-for") || "").split(",")[0].trim();
    const ip = forwarded || req.ip || "local";
    const entry = buckets.get(ip);
    if (!entry || now >= entry.resetAt) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (entry.count >= maxRequests) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ error: errorMessage });
    }
    entry.count += 1;
    if (buckets.size > 5000) {
      for (const [k, v] of buckets.entries()) {
        if (now >= v.resetAt) buckets.delete(k);
      }
    }
    return next();
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Harden HTTP response headers for search engine & trust scanners (iframe-safe)
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }
    const forwardedProto = String(req.get("x-forwarded-proto") || "").split(",")[0].trim().toLowerCase();
    if (req.secure || forwardedProto === "https") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });

  const validateLimiter = createRateLimiter(30, 60 * 1000, "Too many validation attempts. Please wait a minute.");
  const submitDirectLimiter = createRateLimiter(10, 60 * 1000, "Too many submission attempts. Please wait a minute.");
  const verifyReceiptLimiter = createRateLimiter(20, 60 * 1000, "Too many receipt lookup attempts. Please wait a minute.");
  const orderCreateLimiter = createRateLimiter(25, 60 * 1000, "Too many payment session requests. Please wait a minute.");

  app.post("/api/razorpay/webhook", express.raw({ type: "application/json" }), (req, res) => {
    try {
      const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
      if (!webhookSecret) {
        return res.status(503).json({ error: "Webhook secret not configured" });
      }
      const signature = String(req.get("x-razorpay-signature") || "").trim();
      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from("");
      if (!signature || rawBody.length === 0) {
        return res.status(400).json({ error: "Missing signature or payload" });
      }
      const expectedSig = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");
      const sigBuf = Buffer.from(signature);
      const expBuf = Buffer.from(expectedSig);
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return res.status(400).json({ error: "Invalid webhook signature" });
      }

      const event = JSON.parse(rawBody.toString("utf8"));
      const eventName = String(event?.event || "");
      const headerEventId = String(req.get("x-razorpay-event-id") || "").trim();
      const eventId =
        headerEventId ||
        crypto.createHash("sha256").update(rawBody).digest("hex");

      const existingEvent = getWebhookEventById.get(eventId) as { event_id?: string } | undefined;
      if (existingEvent?.event_id) {
        return res.json({ status: "ok", duplicate: true });
      }

      const qrEntity = event?.payload?.qr_code?.entity;
      const payEntity = event?.payload?.payment?.entity;
      const refundEntity = event?.payload?.refund?.entity;
      const subEntity = event?.payload?.subscription?.entity;

      const targetOrderId = String(qrEntity?.id || payEntity?.order_id || "").trim();
      const paymentId = String(payEntity?.id || refundEntity?.payment_id || "").trim();

      insertWebhookEvent.run(eventId, eventName || "unknown", targetOrderId || null, paymentId || null, "PROCESSED");

      if (eventName === "qr_code.credited" || eventName === "payment.captured") {
        const utr = String(
          payEntity?.acquirer_data?.rrn ||
            payEntity?.acquirer_data?.upi_transaction_id ||
            paymentId
        ).trim();
        const paidPaise = Number(payEntity?.amount || 0);
        const payStatus = String(payEntity?.status || "").toLowerCase();

        if (targetOrderId && paymentId && (payStatus === "captured" || payStatus === "authorized" || eventName === "qr_code.credited")) {
          const conflictingOrder = findByPaymentIdOtherOrder.get(paymentId, targetOrderId) as any;
          if (!conflictingOrder) {
            const existing = getDonationByOrderId.get(targetOrderId) as any;
            const expectedPaise = existing ? Math.round(Number(existing.amount || 0) * 100) : 0;
            if (existing && existing.status !== "REFUNDED" && (!paidPaise || paidPaise >= expectedPaise)) {
              const upd = markDonationPaidByOrderId.run(paymentId, utr, targetOrderId);
              if (Number(upd.changes) > 0) {
                const updated = getDonationByOrderId.get(targetOrderId) as any;
                if (updated?.custom_package_code) {
                  degCustomPackageService.redeemCodeAtomic(String(updated.custom_package_code));
                }
                sendReceiptEmailIfConfigured(updated);
                sendAdminDonationAlertIfConfigured(updated);
              }
            }
          }
        }
      } else if (eventName === "payment.failed") {
        if (targetOrderId) {
          updateDonationFailed.run("FAILED", targetOrderId);
        }
      } else if (
        eventName === "refund.created" ||
        eventName === "refund.processed" ||
        eventName === "payment.refunded"
      ) {
        const refundId = String(refundEntity?.id || "").trim();
        if (targetOrderId || paymentId) {
          markDonationRefunded.run(refundId, targetOrderId || "", paymentId || "");
        }
      } else if (
        eventName === "subscription.activated" ||
        eventName === "subscription.charged" ||
        eventName === "subscription.cancelled" ||
        eventName === "subscription.halted"
      ) {
        const subId = String(subEntity?.id || "").trim();
        if (subId) {
          const nextSubStatus =
            eventName === "subscription.cancelled"
              ? "CANCELLED"
              : eventName === "subscription.halted"
              ? "HALTED"
              : "ACTIVE";
          db.prepare(
            "UPDATE recurring_subscriptions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE subscription_id = ?"
          ).run(nextSubStatus, subId);

          // Issue an individual verified receipt & PDF email for each captured recurring installment
          if (eventName === "subscription.charged" && paymentId) {
            const payStatus = String(payEntity?.status || "").toLowerCase();
            if (payStatus === "captured" || payStatus === "authorized" || !payStatus) {
              const alreadyCredited = findByPaymentId.get(paymentId) as any;
              if (!alreadyCredited) {
                const subRow = db
                  .prepare("SELECT * FROM recurring_subscriptions WHERE subscription_id = ? LIMIT 1")
                  .get(subId) as any;
                const installmentOrderId = String(
                  payEntity?.order_id || `${subId}_${paymentId}`
                ).trim();
                const existingOrder = getDonationByOrderId.get(installmentOrderId) as any;
                const utr = String(
                  payEntity?.acquirer_data?.rrn ||
                    payEntity?.acquirer_data?.upi_transaction_id ||
                    paymentId
                ).trim();

                if (existingOrder) {
                  const upd = markDonationPaidByOrderId.run(paymentId, utr, installmentOrderId);
                  if (Number(upd.changes) > 0) {
                    const updated = getDonationByOrderId.get(installmentOrderId) as any;
                    sendReceiptEmailIfConfigured(updated);
                    sendAdminDonationAlertIfConfigured(updated);
                  }
                } else if (subRow) {
                  const paidAmount =
                    Number(payEntity?.amount || 0) > 0
                      ? Number(payEntity.amount) / 100
                      : Number(subRow.amount || 0);
                  const installmentReceiptNo = generateReceiptNumber("MGF");
                  insertDonation.run(
                    installmentOrderId,
                    paymentId,
                    installmentReceiptNo,
                    paidAmount,
                    String(payEntity?.currency || subRow.currency || "INR").toUpperCase(),
                    String(subRow.donor_name || "Monthly Donor"),
                    String(subRow.donor_email || ""),
                    String(subRow.donor_mobile || ""),
                    "indian",
                    "monthly",
                    "",
                    "",
                    "",
                    0,
                    "",
                    "razorpay_subscription",
                    utr,
                    String(subRow.cause || "Where Needed Most"),
                    "SUCCESS"
                  );
                  db.prepare(
                    "UPDATE donations SET subscription_id = ?, receipt_status = 'PAYMENT_VERIFIED' WHERE order_id = ?"
                  ).run(subId, installmentOrderId);
                  const savedInstallment = getDonationByOrderId.get(installmentOrderId) as any;
                  sendReceiptEmailIfConfigured(savedInstallment);
                  sendAdminDonationAlertIfConfigured(savedInstallment);
                }
              }
            }
          }
        }
      }

      return res.json({ status: "ok" });
    } catch (error) {
      console.error("Razorpay webhook error:", error);
      return res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  app.use("/api/langar-portal", createLangarPortalRouter(db));
  app.use("/api/shahi-deg", createShahiDegRouter(db));
  app.use(express.json({ limit: "256kb" }));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/donations/config", (req, res) => {
    const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || "").trim();
    const razorpayEnabled = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
    const recurringPlanConfigured = Boolean((process.env.RAZORPAY_MONTHLY_PLAN_ID || "").trim() && razorpayEnabled);
    const internationalEnabled = process.env.RAZORPAY_INTERNATIONAL_ENABLED === "true";
    const webhookConfigured = Boolean(cleanSecret(process.env.RAZORPAY_WEBHOOK_SECRET));
    const adminPasscodeConfigured = Boolean(
      cleanSecret(process.env.LANGAR_ADMIN_PASSCODE) || cleanSecret(process.env.SHAHI_DEG_ADMIN_PASSCODE)
    );
    res.json({
      razorpayEnabled,
      razorpayMode: keyId.startsWith("rzp_live_") ? "live" : keyId.startsWith("rzp_test_") ? "test" : "unconfigured",
      autoQrEnabled: razorpayEnabled,
      qrAddonActive: cachedQrAddonSupported === true,
      recurringPlanConfigured,
      internationalEnabled,
      emailReceiptEnabled: smtpConfigured || resendConfigured,
      smtpConfigured,
      resendConfigured,
      webhookConfigured,
      adminPasscodeConfigured,
      razorpayKeyId: keyId,
      ...FOUNDATION_PAYMENT_CONFIG
    });
  });

  // Read-only SMTP handshake verification (no secrets returned, no emails sent)
  app.get("/api/donations/email-health", verifyReceiptLimiter, async (req, res) => {
    const configuredPasscodes = [
      String(process.env.LANGAR_ADMIN_PASSCODE || "").trim(),
      String(process.env.SHAHI_DEG_ADMIN_PASSCODE || "").trim(),
    ].filter(Boolean);
    const providedPasscode = String(req.get("x-admin-passcode") || "").trim();
    const isAdminAuthorized =
      Boolean(providedPasscode) &&
      configuredPasscodes.some((expected) => {
        const a = Buffer.from(providedPasscode);
        const b = Buffer.from(expected);
        return a.length === b.length && crypto.timingSafeEqual(a, b);
      });

    if (!isAdminAuthorized) {
      return res.status(403).json({ error: "Authorized admin access required." });
    }

    const provider = smtpConfigured ? "SMTP" : resendConfigured ? "Resend" : "None";
    if (!transporter) {
      return res.json({
        configured: resendConfigured,
        provider,
        smtpVerified: false,
        smtpFromSet: Boolean(cleanSecret(process.env.SMTP_FROM)),
        adminEmailSet: Boolean(getAdminNotificationEmail()),
      });
    }
    try {
      await transporter.verify();
      return res.json({
        configured: true,
        provider,
        smtpVerified: true,
        smtpFromSet: Boolean(cleanSecret(process.env.SMTP_FROM)),
        adminEmailSet: Boolean(getAdminNotificationEmail()),
      });
    } catch (err: any) {
      return res.status(502).json({
        configured: true,
        provider,
        smtpVerified: false,
        smtpFromSet: Boolean(cleanSecret(process.env.SMTP_FROM)),
        adminEmailSet: Boolean(getAdminNotificationEmail()),
        error: String(err?.code || err?.responseCode || err?.message || "SMTP handshake failed").slice(0, 160),
      });
    }
  });

  app.post("/api/donations/validate-donor", validateLimiter, async (req, res) => {
    try {
      const {
        donorName = "",
        donorEmail = "",
        countryCode = "+91",
        mobile = "",
        donorMobile = "",
        donorType = "indian",
        country = "",
        city = "",
        pan = "",
        require80G = false,
      } = req.body || {};

      const validation = await validateDonorServerSide({
        donorName,
        donorEmail,
        countryCode,
        mobileNumber: mobile,
        donorMobile,
        donorType,
        country,
        city,
        pan,
        require80G,
      });

      if (!validation.valid) {
        return res.status(400).json({
          valid: false,
          error: validation.error,
          fieldErrors: validation.fieldErrors,
        });
      }

      return res.json({ valid: true });
    } catch (error) {
      console.error("Donor validation error:", error);
      return res.status(500).json({ valid: false, error: "Could not validate details." });
    }
  });

  app.post("/api/donations/submit-direct", submitDirectLimiter, async (req, res) => {
    try {
      const {
        amount,
        currency = "INR",
        donorName,
        donorEmail,
        donorMobile,
        countryCode,
        mobile,
        donorType = "indian",
        frequency = "once",
        country,
        city,
        pan = "",
        require80G = false,
        prayerRequest = "",
        cause = "Where Needed Most",
        paymentMethod = "upi",
        utrNumber,
        receiptPrefix = "MGF"
      } = req.body || {};

      let numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount < 1 || numericAmount > 10000000) {
        return res.status(400).json({ error: "Please enter a valid donation amount of at least ₹1." });
      }

      const pkgResolved = resolveServerCustomPackage(req.body);
      if ("error" in pkgResolved && pkgResolved.error) {
        return res.status(400).json({
          error: pkgResolved.error,
          packageErrorCode: pkgResolved.packageErrorCode,
        });
      }
      if (pkgResolved.applied) {
        numericAmount = pkgResolved.totalAmount;
      }

      const validation = await validateDonorServerSide({
        donorName: String(donorName || ""),
        donorEmail: String(donorEmail || ""),
        countryCode,
        mobileNumber: mobile,
        donorMobile: String(donorMobile || ""),
        donorType: String(donorType),
        country: String(country || ""),
        city: String(city || ""),
        pan: String(pan || ""),
        require80G: Boolean(require80G),
      });

      if (!validation.valid) {
        return res.status(400).json({ error: validation.error, fieldErrors: validation.fieldErrors });
      }

      const rawMethod = String(paymentMethod || "upi").trim().toLowerCase();
      const cleanMethod =
        rawMethod === "bank" || rawMethod === "bank_transfer"
          ? "bank_transfer"
          : rawMethod === "desk_reservation"
          ? "desk_reservation"
          : "upi";

      const cleanPan = String(pan || "").trim().toUpperCase();
      const cleanPrayer = sanitizePrayerRequest(prayerRequest);

      let cleanUtr = "";
      if (cleanMethod === "desk_reservation") {
        cleanUtr = `DESK-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
      } else {
        const utrCheck = validateUtrReference(String(utrNumber || ""));
        if (!utrCheck.valid) {
          return res.status(400).json({
            error:
              utrCheck.reason === "fake_pattern"
                ? "Please enter a genuine bank/UPI UTR reference number (test or repeated numbers are not accepted)."
                : "Please enter a valid Transaction ID / UTR Reference (6–36 alphanumeric characters) for verification."
          });
        }
        cleanUtr = utrCheck.normalized;

        const existingUtr = findByUtr.get(cleanUtr, cleanUtr) as any;
        if (existingUtr) {
          return res.status(409).json({
            error: `This Transaction / UTR reference is already recorded under receipt ${existingUtr.receipt_number}.`
          });
        }
      }

      const orderId = `MGF-ORD-${Date.now()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
      const receiptNumber = generateReceiptNumber(String(receiptPrefix || "MGF"));
      // Never mark unverified manual UTR submissions as CONFIRMED or SUCCESS
      const recordStatus =
        cleanMethod === "desk_reservation"
          ? "BOOKING_RESERVED"
          : "PENDING_VERIFICATION";

      if (pkgResolved.applied) {
        const redeemed = degCustomPackageService.redeemCodeAtomic(pkgResolved.code);
        if (!redeemed) {
          return res.status(409).json({
            error: "This special package code was just exhausted or expired. Please remove it or try another code.",
            packageErrorCode: "EXHAUSTED",
          });
        }
      }

      insertDonation.run(
        orderId,
        cleanUtr,
        receiptNumber,
        numericAmount,
        String(currency || "INR").toUpperCase(),
        String(donorName).trim(),
        String(donorEmail).trim(),
        validation.normalizedMobile || String(donorMobile || "").trim(),
        String(donorType),
        String(frequency),
        String(country).trim(),
        String(city).trim(),
        cleanPan,
        require80G ? 1 : 0,
        cleanPrayer,
        cleanMethod,
        cleanUtr,
        String(cause),
        recordStatus
      );

      if (pkgResolved.applied) {
        stmtUpdateDonationCustomPackage.run(
          pkgResolved.code,
          pkgResolved.packageTitle,
          pkgResolved.effectiveRatePerHead,
          pkgResolved.packageNote,
          pkgResolved.devoteesCount,
          orderId
        );
      }

      const saved = getDonationByOrderId.get(orderId) as any;
      // Never send a confirmed paid PDF receipt for an unverified manual UTR submission.
      // Official receipt email is sent only after authorized verification confirms payment.
      sendAdminDonationAlertIfConfigured(saved);

      return res.status(201).json({
        success: true,
        donation: formatDonationResponse(saved)
      });
    } catch (error) {
      console.error("Direct donation submission error:", error);
      return res.status(500).json({ error: "Failed to record donation. Please try again." });
    }
  });

  const handleVerifyReceipt = (rawRef: string, res: express.Response) => {
    try {
      const normalized = normalizeLookupRef(rawRef);
      if (!normalized || normalized.length < 4 || normalized.length > 64) {
        return res.status(400).json({ error: "Please enter a valid Receipt Number or Transaction ID." });
      }
      const row = findReceiptByRef.get(normalized, normalized, normalized, normalized) as any;
      if (!row) {
        return res.status(404).json({ error: "No verified or recorded donation found for that Receipt or Transaction ID." });
      }
      const formatted = formatDonationResponse(row)!;
      // Do not expose personal email/mobile/PAN/prayer_request in public receipt verification lookup
      return res.json({
        found: true,
        receipt: {
          receiptNumber: formatted.receiptNumber,
          orderId: formatted.orderId,
          paymentId: formatted.paymentId,
          utrNumber: formatted.utrNumber,
          amount: formatted.amount,
          currency: formatted.currency,
          cause: formatted.cause,
          frequency: formatted.frequency,
          donorName: formatted.donorName,
          city: formatted.city,
          country: formatted.country,
          paymentMethod: formatted.paymentMethod,
          require80G: formatted.require80G,
          status: formatted.status,
          createdAt: formatted.createdAt
        }
      });
    } catch (error) {
      console.error("Receipt lookup error:", error);
      return res.status(500).json({ error: "Unable to verify receipt right now." });
    }
  };

  app.get("/api/donations/verify-receipt", verifyReceiptLimiter, (req, res) => {
    handleVerifyReceipt(String(req.query.ref || ""), res);
  });

  app.get("/api/donations/verify-receipt/:ref", verifyReceiptLimiter, (req, res) => {
    handleVerifyReceipt(String(req.params.ref || ""), res);
  });

  const receiptActionLimiter = createRateLimiter(
    15,
    10 * 60 * 1000,
    "Too many receipt requests. Please wait a few minutes and try again."
  );

  // Authenticated server-side PDF receipt download (verified payments only)
  app.get("/api/donations/receipt-pdf/:receiptNumber", receiptActionLimiter, async (req, res) => {
    try {
      const receiptNumber = String(req.params.receiptNumber || "").trim();
      const token = String(req.query.token || req.get("x-receipt-token") || "").trim();
      if (!receiptNumber || !token) {
        return res.status(401).json({ error: "Receipt authorization token is required." });
      }
      const row = getDonationByReceiptNumber.get(receiptNumber) as any;
      if (!row || !verifyReceiptAccessToken(String(row.receipt_number), String(row.order_id), token)) {
        return res.status(403).json({ error: "Unauthorized receipt access." });
      }
      if (row.status !== "SUCCESS") {
        return res.status(409).json({
          error: "Official PDF receipt is only issued after payment has been verified."
        });
      }

      const pdfBuffer = await generateOfficialReceiptPdf({
        receiptNumber: String(row.receipt_number),
        orderId: row.order_id,
        paymentId: row.payment_id,
        utrNumber: row.utr_number,
        amount: Number(row.amount || 0),
        currency: row.currency || "INR",
        cause: row.cause || "Where Needed Most",
        frequency: row.frequency || "once",
        donorName: row.donor_name || "Donor",
        paymentMethod: row.payment_method || "upi",
        status: row.status,
        createdAt: row.created_at,
        packageDetails: extractPackageDetailsFromDonationRow(row),
      });

      const safeFilename = `Maulai-Growh-Foundation-Receipt-${String(row.receipt_number).replace(/[^A-Za-z0-9_-]/g, "")}.pdf`;
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${safeFilename}"`);
      res.setHeader("Cache-Control", "no-store");
      return res.send(pdfBuffer);
    } catch (error) {
      console.error("Receipt PDF download error:", error);
      return res.status(500).json({ error: "Unable to generate PDF receipt right now." });
    }
  });

  // Check automatic PDF receipt email status (verified token required)
  app.get("/api/donations/receipt-email-status/:receiptNumber", verifyReceiptLimiter, (req, res) => {
    try {
      const receiptNumber = String(req.params.receiptNumber || "").trim();
      const token = String(req.query.token || req.get("x-receipt-token") || "").trim();
      if (!receiptNumber || !token) {
        return res.status(401).json({ error: "Receipt authorization token is required." });
      }
      const row = getDonationByReceiptNumber.get(receiptNumber) as any;
      if (!row || !verifyReceiptAccessToken(String(row.receipt_number), String(row.order_id), token)) {
        return res.status(403).json({ error: "Unauthorized receipt status request." });
      }
      return res.json({
        receiptNumber: row.receipt_number,
        status: row.status,
        receiptStatus: row.receipt_status || (row.status === "SUCCESS" ? "PAYMENT_VERIFIED" : "PENDING_VERIFICATION"),
        emailSentAt: row.receipt_email_sent_at || null,
        emailAttempts: Number(row.receipt_email_attempts || 0),
        emailError: row.receipt_email_last_error || null,
        smtpConfigured,
      });
    } catch (error) {
      console.error("Receipt email status error:", error);
      return res.status(500).json({ error: "Unable to fetch email status." });
    }
  });

  // Safe idempotent PDF receipt resend (reuses the exact same receipt number)
  app.post("/api/donations/resend-receipt", receiptActionLimiter, async (req, res) => {
    try {
      const receiptNumber = String(req.body?.receiptNumber || "").trim();
      const token = String(req.body?.token || req.get("x-receipt-token") || "").trim();
      if (!receiptNumber || !token) {
        return res.status(401).json({ error: "Receipt authorization token is required." });
      }
      const row = getDonationByReceiptNumber.get(receiptNumber) as any;
      if (!row || !verifyReceiptAccessToken(String(row.receipt_number), String(row.order_id), token)) {
        return res.status(403).json({ error: "Unauthorized receipt resend request." });
      }
      if (row.status !== "SUCCESS") {
        return res.status(409).json({
          error: "Official PDF receipts can only be sent once payment is verified."
        });
      }

      const result = await dispatchVerifiedDonationReceiptEmail(row, {
        attempt: Number(row.receipt_email_attempts || 0) + 1,
        forceResend: true,
      });
      const updated = getDonationByReceiptNumber.get(receiptNumber) as any;

      return res.status(result.dispatched ? 200 : 502).json({
        success: result.dispatched,
        receiptNumber: updated.receipt_number,
        receiptStatus: updated.receipt_status || result.receiptStatus,
        emailSentAt: updated.receipt_email_sent_at || null,
        emailAttempts: Number(updated.receipt_email_attempts || 0),
        error: result.error || null,
      });
    } catch (error) {
      console.error("Receipt resend error:", error);
      return res.status(500).json({ error: "Unable to resend receipt right now." });
    }
  });

  // Authorized Admin verification for pending bank transfer / static UPI UTR records
  app.post("/api/donations/admin/verify-pending", receiptActionLimiter, async (req, res) => {
    try {
      const configuredPasscodes = [
        String(process.env.LANGAR_ADMIN_PASSCODE || "").trim(),
        String(process.env.SHAHI_DEG_ADMIN_PASSCODE || "").trim(),
      ].filter(Boolean);

      if (configuredPasscodes.length === 0) {
        return res.status(503).json({ error: "Admin verification passcode is not configured on the server." });
      }

      const providedPasscode = String(req.get("x-admin-passcode") || req.body?.adminPasscode || "").trim();
      const authorized =
        Boolean(providedPasscode) &&
        configuredPasscodes.some((expected) => {
          const a = Buffer.from(providedPasscode);
          const b = Buffer.from(expected);
          return a.length === b.length && crypto.timingSafeEqual(a, b);
        });

      if (!authorized) {
        return res.status(403).json({ error: "Unauthorized admin verification request." });
      }

      const receiptNumber = String(req.body?.receiptNumber || "").trim();
      const verifiedUtr = String(req.body?.utrNumber || "").trim().toUpperCase();
      if (!receiptNumber) {
        return res.status(400).json({ error: "Receipt number is required." });
      }

      const row = getDonationByReceiptNumber.get(receiptNumber) as any;
      if (!row) {
        return res.status(404).json({ error: "Donation record not found." });
      }
      if (row.status === "REFUNDED" || row.status === "FAILED") {
        return res.status(409).json({ error: `Cannot verify a ${row.status} donation.` });
      }

      const upd = markDonationPaidByReceiptNo.run(verifiedUtr, verifiedUtr, receiptNumber);
      const updatedRow = getDonationByReceiptNumber.get(receiptNumber) as any;
      const emailResult = await dispatchVerifiedDonationReceiptEmail(updatedRow, {
        attempt: 1,
        forceResend: false,
      });
      const finalRow = getDonationByReceiptNumber.get(receiptNumber) as any;

      return res.json({
        success: true,
        alreadyVerified: Number(upd.changes) === 0,
        donation: formatDonationResponse(finalRow, { includeReceiptToken: true }),
        emailDispatch: emailResult,
      });
    } catch (error) {
      console.error("Admin verify-pending error:", error);
      return res.status(500).json({ error: "Failed to verify pending donation." });
    }
  });

  app.post("/api/razorpay/create-order", orderCreateLimiter, async (req, res) => {
    try {
      const {
        amount,
        currency = "INR",
        donorName,
        donorEmail,
        donorMobile,
        countryCode,
        mobile,
        donorType = "indian",
        frequency = "once",
        mandateConsent = false,
        country = "",
        city = "",
        pan = "",
        require80G = false,
        prayerRequest = "",
        paymentMethod = "razorpay",
        cause = "Where Needed Most",
        receiptPrefix = "MGF"
      } = req.body || {};

      let numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount < 1 || numericAmount > 10000000) {
        return res.status(400).json({ error: "Please enter a valid donation amount." });
      }

      const pkgResolved = resolveServerCustomPackage(req.body);
      if ("error" in pkgResolved && pkgResolved.error) {
        return res.status(400).json({
          error: pkgResolved.error,
          packageErrorCode: pkgResolved.packageErrorCode,
        });
      }
      if (pkgResolved.applied) {
        numericAmount = pkgResolved.totalAmount;
      }

      const validation = await validateDonorServerSide({
        donorName: String(donorName || ""),
        donorEmail: String(donorEmail || ""),
        countryCode,
        mobileNumber: mobile,
        donorMobile: String(donorMobile || ""),
        donorType: String(donorType),
        country: String(country || ""),
        city: String(city || ""),
        pan: String(pan || ""),
        require80G: Boolean(require80G),
      });

      if (!validation.valid) {
        return res.status(400).json({ error: validation.error, fieldErrors: validation.fieldErrors });
      }

      const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || "").trim();
      const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
      if (!keyId || !keySecret) {
        return res.status(503).json({
          code: "MISSING_SECRET",
          error: "Online card/netbanking gateway is not configured. Please use UPI QR or Direct Bank Transfer."
        });
      }

      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

      const receiptNumber = generateReceiptNumber(String(receiptPrefix || "MGF"));
      const cleanCurrency = String(currency || "INR").trim().toUpperCase();
      const cleanPrayer = sanitizePrayerRequest(prayerRequest);
      const options = {
        amount: Math.round(numericAmount * 100),
        currency: cleanCurrency,
        receipt: receiptNumber,
      };

      const order = await razorpay.orders.create(options);

      try {
        insertDonation.run(
          order.id,
          null,
          receiptNumber,
          numericAmount,
          cleanCurrency,
          String(donorName || "").trim(),
          String(donorEmail || "").trim(),
          validation.normalizedMobile || String(donorMobile || "").trim(),
          String(donorType),
          String(frequency),
          String(country).trim(),
          String(city).trim(),
          String(pan || "").trim().toUpperCase(),
          require80G ? 1 : 0,
          cleanPrayer,
          String(paymentMethod || "razorpay"),
          null,
          String(cause),
          "PENDING"
        );
        if (frequency === "monthly" && mandateConsent) {
          db.prepare("UPDATE donations SET mandate_consent = 1 WHERE order_id = ?").run(order.id);
        }
        if (pkgResolved.applied) {
          stmtUpdateDonationCustomPackage.run(
            pkgResolved.code,
            pkgResolved.packageTitle,
            pkgResolved.effectiveRatePerHead,
            pkgResolved.packageNote,
            pkgResolved.devoteesCount,
            order.id
          );
        }
      } catch (err) {
        console.error("Database error:", err);
      }

      const statusToken = signQrStatusToken(order.id, receiptNumber);
      const closeBy = Math.floor(Date.now() / 1000) + 20 * 60;
      res.json({ ...order, receiptNumber, statusToken, closeBy });
    } catch (error: any) {
      console.error("Razorpay order creation error:", error);
      const rzpMessage =
        error?.error?.description ||
        error?.error?.reason ||
        (typeof error?.message === "string" ? error.message : "") ||
        "Failed to create payment order.";
      res.status(500).json({ error: rzpMessage });
    }
  });

  app.post("/api/razorpay/verify", orderCreateLimiter, (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

      const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
      if (!keySecret) {
        return res.status(500).json({ error: "Razorpay secret not configured" });
      }
      const orderId = String(razorpay_order_id || "").trim();
      const paymentId = String(razorpay_payment_id || "").trim();
      const signature = String(razorpay_signature || "").trim();
      if (!orderId || !paymentId || !signature) {
        return res.status(400).json({ success: false, message: "Missing payment verification parameters" });
      }

      const sign = `${orderId}|${paymentId}`;
      const expectedSign = crypto
        .createHmac("sha256", keySecret)
        .update(sign)
        .digest("hex");

      const sigBuf = Buffer.from(signature);
      const expectedBuf = Buffer.from(expectedSign);
      const isMatch = sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);

      if (!isMatch) {
        try {
          updateDonationFailed.run("FAILED", orderId);
        } catch {}
        return res.status(400).json({ success: false, message: "Invalid signature" });
      }

      // Prevent payment_id reuse across different orders
      const conflictingOrder = findByPaymentIdOtherOrder.get(paymentId, orderId) as any;
      if (conflictingOrder) {
        return res.status(409).json({
          success: false,
          message: "This payment transaction has already been credited to another order."
        });
      }

      const existingRow = getDonationByOrderId.get(orderId) as any;
      if (!existingRow) {
        return res.status(404).json({
          success: false,
          message: "Order record not found on server."
        });
      }

      if (existingRow.status === "REFUNDED") {
        return res.status(409).json({
          success: false,
          message: "This payment order has been refunded."
        });
      }

      const upd = markDonationPaidByOrderId.run(paymentId, paymentId, orderId);
      const row = getDonationByOrderId.get(orderId) as any;

      if (Number(upd.changes) > 0) {
        if (row?.custom_package_code) {
          degCustomPackageService.redeemCodeAtomic(String(row.custom_package_code));
        }
        sendReceiptEmailIfConfigured(row);
        sendAdminDonationAlertIfConfigured(row);
      }

      return res.json({
        success: true,
        idempotent: Number(upd.changes) === 0,
        message: "Payment verified successfully",
        donation: formatDonationResponse(row, { includeReceiptToken: true })
      });
    } catch (error) {
      console.error("Payment verification error:", error);
      return res.status(500).json({ success: false, message: "Verification failed" });
    }
  });

  app.get("/api/razorpay/key", (req, res) => {
    res.json({ key: (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || "").trim() });
  });

  app.post("/api/razorpay/create-qr", orderCreateLimiter, async (req, res) => {
    try {
      const {
        amount,
        currency = "INR",
        donorName,
        donorEmail,
        donorMobile,
        countryCode,
        mobile,
        donorType = "indian",
        frequency = "once",
        mandateConsent = false,
        country = "",
        city = "",
        pan = "",
        require80G = false,
        prayerRequest = "",
        paymentMethod = "upi",
        cause = "Where Needed Most",
        receiptPrefix = "MGF"
      } = req.body || {};

      let numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount < 1 || numericAmount > 10000000) {
        return res.status(400).json({ error: "Please enter a valid donation amount." });
      }

      const pkgResolved = resolveServerCustomPackage(req.body);
      if ("error" in pkgResolved && pkgResolved.error) {
        return res.status(400).json({
          error: pkgResolved.error,
          packageErrorCode: pkgResolved.packageErrorCode,
        });
      }
      if (pkgResolved.applied) {
        numericAmount = pkgResolved.totalAmount;
      }

      const validation = await validateDonorServerSide({
        donorName: String(donorName || ""),
        donorEmail: String(donorEmail || ""),
        countryCode,
        mobileNumber: mobile,
        donorMobile: String(donorMobile || ""),
        donorType: String(donorType),
        country: String(country || ""),
        city: String(city || ""),
        pan: String(pan || ""),
        require80G: Boolean(require80G),
      });

      if (!validation.valid) {
        return res.status(400).json({ error: validation.error, fieldErrors: validation.fieldErrors });
      }

      const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
      const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
      if (!keyId || !keySecret) {
        return res.status(200).json({
          success: false,
          code: "RAZORPAY_NOT_CONFIGURED",
          error: "Automatic QR verification requires Razorpay API keys."
        });
      }

      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

      const receiptNumber = generateReceiptNumber(String(receiptPrefix || "MGF"));
      const closeBy = Math.floor(Date.now() / 1000) + 20 * 60;
      const amountInPaise = Math.round(numericAmount * 100);
      const safeMethod = paymentMethod === "bank_transfer" ? "bank_transfer" : "upi";
      const cleanPrayer = sanitizePrayerRequest(prayerRequest);

      let trackingId = "";
      let qrImageUrl = "";

      if (!(cachedQrAddonKey === keyId && cachedQrAddonSupported === false)) {
        try {
          const qr = await razorpay.qrCode.create({
            type: "upi_qr",
            name: "Maulai Growh Foundation",
            usage: "single_use",
            fixed_amount: true,
            payment_amount: amountInPaise,
            description: `${String(cause || "Donation").slice(0, 180)} (${receiptNumber})`,
            close_by: closeBy,
            notes: {
              receipt_number: receiptNumber,
              cause: String(cause || "Where Needed Most").slice(0, 200),
              donor_name: String(donorName || "").trim().slice(0, 120),
              frequency: String(frequency || "once").slice(0, 30)
            }
          });
          cachedQrAddonKey = keyId;
          cachedQrAddonSupported = true;
          trackingId = qr.id;
          qrImageUrl = qr.image_url || "";
        } catch {
          cachedQrAddonKey = keyId;
          cachedQrAddonSupported = false;
        }
      }

      if (!trackingId) {
        const order = await razorpay.orders.create({
          amount: amountInPaise,
          currency: String(currency || "INR").toUpperCase(),
          receipt: receiptNumber,
          notes: {
            receipt_number: receiptNumber,
            cause: String(cause || "Where Needed Most").slice(0, 200),
            donor_name: String(donorName || "").trim().slice(0, 120),
            frequency: String(frequency || "once").slice(0, 30)
          }
        });
        trackingId = order.id;
      }

      insertDonation.run(
        trackingId,
        null,
        receiptNumber,
        numericAmount,
        String(currency || "INR").toUpperCase(),
        String(donorName || "").trim(),
        String(donorEmail || "").trim(),
        validation.normalizedMobile || String(donorMobile || "").trim(),
        String(donorType),
        String(frequency),
        String(country || "").trim(),
        String(city || "").trim(),
        String(pan || "").trim().toUpperCase(),
        require80G ? 1 : 0,
        cleanPrayer,
        safeMethod,
        null,
        String(cause),
        "PENDING"
      );

      if (pkgResolved.applied) {
        stmtUpdateDonationCustomPackage.run(
          pkgResolved.code,
          pkgResolved.packageTitle,
          pkgResolved.effectiveRatePerHead,
          pkgResolved.packageNote,
          pkgResolved.devoteesCount,
          trackingId
        );
      }

      if (frequency === "monthly" && mandateConsent) {
        db.prepare("UPDATE donations SET mandate_consent = 1 WHERE order_id = ?").run(trackingId);
      }

      const statusToken = signQrStatusToken(trackingId, receiptNumber);
      const qrMode = trackingId.startsWith("qr_") ? "razorpay_dynamic_qr" : "order_backed_static_qr";
      return res.status(201).json({
        success: true,
        qrId: trackingId,
        qrMode,
        imageUrl: qrImageUrl,
        closeBy,
        receiptNumber,
        amount: numericAmount,
        statusToken
      });
    } catch (error: any) {
      const rzpMessage =
        error?.error?.description ||
        error?.error?.reason ||
        (typeof error?.message === "string" ? error.message : "") ||
        "Could not initialize UPI QR session.";
      return res.status(200).json({
        success: false,
        code: "QR_CREATE_FAILED",
        error: rzpMessage
      });
    }
  });

  app.get("/api/razorpay/qr-status/:qrId", async (req, res) => {
    try {
      const qrId = String(req.params.qrId || "").trim();
      const token = String(req.get("x-qr-token") || "").trim();
      if (!/^(qr|order)_[A-Za-z0-9]{6,40}$/.test(qrId)) {
        return res.status(400).json({ error: "Invalid QR identifier." });
      }

      const row = getDonationByOrderId.get(qrId) as any;
      if (!row || !verifyQrStatusToken(qrId, String(row.receipt_number || ""), token)) {
        return res.status(403).json({ error: "Unauthorized QR status request." });
      }

      if (row.status === "SUCCESS") {
        return res.json({
          paid: true,
          status: "SUCCESS",
          donation: formatDonationResponse(row, { includeReceiptToken: true })
        });
      }

      if (row.status === "FAILED" || row.status === "REFUNDED") {
        return res.json({
          paid: false,
          qrStatus: "closed",
          closeReason: row.status.toLowerCase()
        });
      }

      const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
      const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
      if (!keyId || !keySecret) {
        return res.status(503).json({ error: "Razorpay credentials not configured." });
      }

      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const expectedPaise = Math.round(Number(row.amount || 0) * 100);

      if (qrId.startsWith("qr_")) {
        const qr = await razorpay.qrCode.fetch(qrId);
        const hasReceivedPayment =
          Number(qr.payments_count_received || 0) > 0 ||
          qr.close_reason === "paid" ||
          Number(qr.payments_amount_received || 0) >= expectedPaise;

        if (hasReceivedPayment) {
          const paymentsResp = await razorpay.qrCode.fetchAllPayments(qrId, { count: 5 });
          const items = Array.isArray(paymentsResp?.items) ? paymentsResp.items : [];
          const matchedPayment = items.find((p: any) => {
            const st = String(p?.status || "").toLowerCase();
            const pId = String(p?.id || "");
            if (!pId || (st !== "captured" && st !== "authorized")) return false;
            if (Number(p?.amount || 0) < expectedPaise) return false;
            return !findByPaymentIdOtherOrder.get(pId, qrId);
          }) as any;

          if (matchedPayment) {
            const paymentId = String(matchedPayment.id || qrId);
            const utr = String(
              matchedPayment?.acquirer_data?.rrn ||
                matchedPayment?.acquirer_data?.upi_transaction_id ||
                paymentId
            ).trim();

            const upd = markDonationPaidByOrderId.run(paymentId, utr, qrId);
            const updatedRow = getDonationByOrderId.get(qrId) as any;
            if (Number(upd.changes) > 0) {
              if (updatedRow?.custom_package_code) {
                degCustomPackageService.redeemCodeAtomic(String(updatedRow.custom_package_code));
              }
              sendReceiptEmailIfConfigured(updatedRow);
              sendAdminDonationAlertIfConfigured(updatedRow);
            }

            return res.json({
              paid: true,
              status: "SUCCESS",
              donation: formatDonationResponse(updatedRow, { includeReceiptToken: true })
            });
          }
        }

        return res.json({
          paid: false,
          qrStatus: qr.status,
          closeReason: qr.close_reason || null,
          closeBy: qr.close_by || null
        });
      }

      // Order-backed session: strictly match payments attached to this specific Razorpay order ID
      const orderPayments = await razorpay.orders.fetchPayments(qrId);
      const orderItems = Array.isArray(orderPayments?.items) ? orderPayments.items : [];
      const matchedPayment = orderItems.find((p: any) => {
        const st = String(p?.status || "").toLowerCase();
        const pId = String(p?.id || "");
        if (!pId || (st !== "captured" && st !== "authorized")) return false;
        if (Number(p?.amount || 0) < expectedPaise) return false;
        return !findByPaymentIdOtherOrder.get(pId, qrId);
      }) as any;

      if (matchedPayment) {
        const paymentId = String(matchedPayment.id || qrId);
        const utr = String(
          matchedPayment?.acquirer_data?.rrn ||
            matchedPayment?.acquirer_data?.upi_transaction_id ||
            paymentId
        ).trim();

        const upd = markDonationPaidByOrderId.run(paymentId, utr, qrId);
        const updatedRow = getDonationByOrderId.get(qrId) as any;
        if (Number(upd.changes) > 0) {
          if (updatedRow?.custom_package_code) {
            degCustomPackageService.redeemCodeAtomic(String(updatedRow.custom_package_code));
          }
          sendReceiptEmailIfConfigured(updatedRow);
          sendAdminDonationAlertIfConfigured(updatedRow);
        }

        return res.json({
          paid: true,
          status: "SUCCESS",
          donation: formatDonationResponse(updatedRow, { includeReceiptToken: true })
        });
      }

      return res.json({
        paid: false,
        qrStatus: "active",
        closeReason: null
      });
    } catch {
      return res.json({ paid: false, qrStatus: "active" });
    }
  });

  app.post("/api/razorpay/close-qr/:qrId", async (req, res) => {
    try {
      const qrId = String(req.params.qrId || "").trim();
      const token = String(req.get("x-qr-token") || "").trim();
      if (!/^(qr|order)_[A-Za-z0-9]{6,40}$/.test(qrId)) {
        return res.status(400).json({ error: "Invalid QR identifier." });
      }
      const row = getDonationByOrderId.get(qrId) as any;
      if (!row || !verifyQrStatusToken(qrId, String(row.receipt_number || ""), token)) {
        return res.status(403).json({ error: "Unauthorized." });
      }
      if (row.status === "SUCCESS") {
        return res.json({ closed: false, alreadyPaid: true });
      }
      if (qrId.startsWith("qr_")) {
        const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
        const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
        if (keyId && keySecret) {
          const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
          try {
            await razorpay.qrCode.close(qrId);
          } catch {
            // Ignore if already closed
          }
        }
      }
      return res.json({ closed: true });
    } catch {
      return res.json({ closed: false });
    }
  });

  // Serve favicon.ico, robots.txt, and sitemap.xml with explicit MIME types and crawl-friendly headers
  const publicDir = path.join(process.cwd(), "public");
  app.get("/favicon.ico", (_req, res) => {
    const faviconPath = path.join(publicDir, "favicon.ico");
    if (fs.existsSync(faviconPath)) {
      res.setHeader("Content-Type", "image/x-icon");
      res.setHeader("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400");
      return res.sendFile(faviconPath);
    }
    return res.status(404).end();
  });

  app.get("/robots.txt", (_req, res) => {
    const robotsPath = path.join(publicDir, "robots.txt");
    if (fs.existsSync(robotsPath)) {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=3600");
      return res.sendFile(robotsPath);
    }
    return res.status(404).end();
  });

  app.get("/sitemap.xml", (_req, res) => {
    const sitemapPath = path.join(publicDir, "sitemap.xml");
    if (fs.existsSync(sitemapPath)) {
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=3600");
      return res.sendFile(sitemapPath);
    }
    return res.status(404).end();
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== "production") {
    const viteReady = (async () => {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer },
        },
        appType: "spa",
      });
      return vite.middlewares;
    })();

    viteReady.catch((err) => {
      console.error("Failed to initialize Vite dev middleware:", err);
    });

    app.use(async (req, res, next) => {
      try {
        const middlewares = await viteReady;
        middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    const indexHtmlPath = path.join(distPath, "index.html");
    const notFoundHtmlPath = path.join(distPath, "404.html");

    app.use(
      "/assets",
      express.static(path.join(distPath, "assets"), {
        maxAge: "1y",
        immutable: true,
      })
    );

    app.use(
      express.static(distPath, {
        index: false,
        maxAge: "7d",
      })
    );

    app.get("*", (req, res) => {
      const normalized = normalizePathname(req.path);
      const isKnownRoute = Boolean(ROUTE_SEO_MAP[normalized]);

      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");

      if (
        (normalized === "/shahi-deg-admin" || normalized === "/hussaini-langar-admin") &&
        fs.existsSync(indexHtmlPath)
      ) {
        res.setHeader("X-Robots-Tag", "noindex, nofollow");
        const html = injectSeoIntoHtml(fs.readFileSync(indexHtmlPath, "utf-8"), normalized);
        return res.status(200).send(html);
      }

      if (isKnownRoute) {
        const routeFilePath =
          normalized === "/"
            ? indexHtmlPath
            : path.join(distPath, `${normalized.slice(1)}.html`);
        if (fs.existsSync(routeFilePath)) {
          return res.status(200).sendFile(routeFilePath);
        }
        if (fs.existsSync(indexHtmlPath)) {
          const html = injectSeoIntoHtml(fs.readFileSync(indexHtmlPath, "utf-8"), req.path);
          return res.status(200).send(html);
        }
      }

      if (fs.existsSync(notFoundHtmlPath)) {
        return res.status(404).sendFile(notFoundHtmlPath);
      }
      if (fs.existsSync(indexHtmlPath)) {
        const html = injectSeoIntoHtml(fs.readFileSync(indexHtmlPath, "utf-8"), "/404");
        return res.status(404).send(html);
      }
      return res.status(404).send("Not Found");
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  const gracefulShutdown = () => {
    try {
      db.close();
    } catch {
      // Already closed
    }
    process.exit(0);
  };
  process.once("SIGTERM", gracefulShutdown);
  process.once("SIGINT", gracefulShutdown);
}

startServer();
