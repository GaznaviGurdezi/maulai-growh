import express, { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import type { DatabaseSync } from "node:sqlite";
import QRCode from "qrcode";
import {
  buildOtpAuthUri,
  checkAuthLockout,
  cleanEnvVar,
  clearAuthFailures,
  consumeRecoveryCode,
  generateNumericOtp,
  generateRecoveryCodes,
  generateTotpSecret,
  getAdminMailerProvider,
  hashOtpValue,
  isAdminMailerConfigured,
  isValidAdminEmail,
  maskEmail,
  normalizeAdminEmail,
  recordAuthFailure,
  safeCompare,
  sendAdminOtpEmail,
  validateStrongPassword,
  verifyTotpCode,
} from "./langarAdminSecurity";
import {
  buildLangarAdminSubmissionEmail,
  buildLangarSponsorConfirmationEmail,
  buildLangarVerifiedReceiptEmail,
  deriveAccuratePaymentStatusLabel,
  generateLangarAdminDossierPdf,
  generateLangarSponsorshipPdf,
  generateLangarVerifiedReceiptPdf,
} from "./langarSponsorshipPdf";
import {
  getWritableUploadsDir,
  signStatelessAdminToken,
  verifyStatelessAdminToken,
} from "./runtimePaths";

const OFFICIAL_FOUNDATION_ADDRESS =
  "Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, India";
const OFFICIAL_FOUNDATION_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Hotel+Khwaja+Mahal,+Langar+Khana+Street,+Ajmer,+Rajasthan+305001";

const FUNDRAISING_TARGET_INR = 1500000; // ₹15,00,000
const VERIFIED_FUNDS_MIN_PAID_INR = 5000; // Minimum ₹5,000 verified paid donation to unlock live Verified Funds
const DONOR_ACCESS_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_CHALLENGE_ATTEMPTS = 5;
const MAX_PROOF_BYTES = 3 * 1024 * 1024; // 3 MB

const UPLOADS_ROOT = getWritableUploadsDir("langar-proofs");
const PDFS_ROOT = getWritableUploadsDir("langar-pdfs");
const REGISTRY_BACKUP_FILE = getWritableUploadsDir("langar-registry-backup.json");
const EPHEMERAL_PDF_TOKEN_KEY = crypto.randomBytes(32).toString("hex");

const ALLOWED_PROOF_MIMES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

const CONTINGENCY_CATEGORY_CODE = "emergency_contingency_reserve";

const DEFAULT_BUDGET_CATEGORIES = [
  {
    code: "nahari_food_procurement",
    label: "Nahari & Food Procurement",
    description:
      "Bulk procurement of prime ingredients, spices, ghee & essentials for 30 degs of Nahari serving 10,000 guests.",
    estimated_amount: 600000,
    actual_spent: 0,
    sort_order: 1,
  },
  {
    code: "deg_kitchen_arrangements",
    label: "Deg & Kitchen Arrangements",
    description:
      "30 large degs, master bawarchis, fuel, cooking setup & complete kitchen operations at the Langar venue.",
    estimated_amount: 125000,
    actual_spent: 0,
    sort_order: 2,
  },
  {
    code: "tandoor_tandoori_roti",
    label: "Tandoor & Tandoori Roti",
    description:
      "On-site tandoor setup directly at the Langar venue, flour, fuel & continuous fresh Tandoori Roti preparation.",
    estimated_amount: 100000,
    actual_spent: 0,
    sort_order: 3,
  },
  {
    code: "plates_katoriyan_dastarkhawan",
    label: "Plates, Bowls & Dining Spread",
    description:
      "Floor dining spreads, plates & bowls for dignified seated serving across 10,000 guests.",
    estimated_amount: 100000,
    actual_spent: 0,
    sort_order: 4,
  },
  {
    code: "bisleri_cold_drinks_tissues",
    label: "Bisleri, Cold Drinks & Tissues",
    description:
      "Chilled Bisleri water bottles, cold drinks & tissue packs served alongside the Hussaini Langar.",
    estimated_amount: 150000,
    actual_spent: 0,
    sort_order: 5,
  },
  {
    code: "tent_lighting_electricity",
    label: "Tent, Lighting & Electricity",
    description:
      "Marquee tenting, shaded seated dining area, venue lighting & uninterrupted electricity/generator supply.",
    estimated_amount: 150000,
    actual_spent: 0,
    sort_order: 6,
  },
  {
    code: "serving_staff_20",
    label: "Serving Staff – 50 Persons",
    description:
      "Dedicated 50-person serving team managing seated dining layout and respectful plate & bowl service.",
    estimated_amount: 75000,
    actual_spent: 0,
    sort_order: 7,
  },
  {
    code: "transport_security_safai",
    label: "Transport, Security & Cleaning",
    description:
      "Supply transport, venue security arrangements & continuous cleaning and waste clearance.",
    estimated_amount: 100000,
    actual_spent: 0,
    sort_order: 8,
  },
  {
    code: "printing_signage",
    label: "Printing & Signage",
    description:
      "Langar venue banners, directional boards & informational event signage.",
    estimated_amount: 25000,
    actual_spent: 0,
    sort_order: 9,
  },
  {
    code: "emergency_contingency_reserve",
    label: "Emergency / Contingency Reserve",
    description:
      "Reserved strictly for unforeseen real venue or supply contingencies during the Langar.",
    estimated_amount: 75000,
    actual_spent: 0,
    sort_order: 10,
  },
];

function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_ROOT)) {
    fs.mkdirSync(UPLOADS_ROOT, { recursive: true });
  }
  if (!fs.existsSync(PDFS_ROOT)) {
    fs.mkdirSync(PDFS_ROOT, { recursive: true });
  }
}

function getLangarPdfTokenSecret(): string {
  return (
    cleanEnvVar("LANGAR_ADMIN_PASSCODE") ||
    cleanEnvVar("RAZORPAY_KEY_SECRET") ||
    EPHEMERAL_PDF_TOKEN_KEY
  );
}

function signLangarPdfToken(referenceNumber: string): string {
  return crypto
    .createHmac("sha256", getLangarPdfTokenSecret())
    .update(`langar-pdf:${String(referenceNumber || "").trim().toUpperCase()}`)
    .digest("hex");
}

function verifyLangarPdfToken(referenceNumber: string, token: string): boolean {
  const cleanToken = String(token || "").trim();
  if (!cleanToken || cleanToken.length !== 64) return false;
  const expected = signLangarPdfToken(referenceNumber);
  return safeCompare(cleanToken, expected);
}

function generateLangarReference(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `MGF-HL-${y}${m}${d}-${rand}`;
}

function hashPasswordScrypt(password: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash: derived, salt };
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  // Prevent CSV formula injection in Excel/Sheets
  const guarded = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${guarded.replace(/"/g, '""')}"`;
}

function cleanEnv(key: string): string {
  return cleanEnvVar(key);
}

function getClientIp(req: Request): string {
  const fwd = String(req.headers["x-forwarded-for"] || "")
    .split(",")[0]
    .trim();
  const raw = fwd || req.socket?.remoteAddress || "unknown";
  return raw.slice(0, 64);
}

type LangarEmailLang = "en" | "ur" | "hi";

function normalizeLangarEmailLang(raw: unknown): LangarEmailLang {
  const val = String(raw || "").trim().toLowerCase();
  if (val === "ur" || val === "urdu") return "ur";
  if (val === "hi" || val === "hindi") return "hi";
  return "en";
}

async function sendLangarMailerEmail(params: {
  toEmail: string;
  subject: string;
  text: string;
  html: string;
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

    const mailOptions = {
      from: smtpFrom,
      to: recipient,
      subject: params.subject,
      text: params.text,
      html: params.html,
      ...(params.attachments && params.attachments.length > 0
        ? {
            attachments: params.attachments.map((att) => ({
              filename: att.filename,
              content: att.content,
              contentType: att.contentType || "application/pdf",
            })),
          }
        : {}),
    };

    let lastSmtpError = "";
    for (let attempt = 1; attempt <= 2; attempt++) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: { user: smtpUser, pass: smtpPass },
        connectionTimeout: 12000,
        greetingTimeout: 12000,
        socketTimeout: 30000,
      });
      try {
        await transporter.sendMail(mailOptions);
        transporter.close();
        return { sent: true };
      } catch (err: any) {
        transporter.close();
        const code = String(err?.code || "");
        lastSmtpError = String(err?.message || "SMTP error").slice(0, 280);
        console.error(
          `[LangarMailer] SMTP attempt ${attempt}/2 failed for ${recipient} (${code || "ERR"}):`,
          lastSmtpError
        );
        const isTransient = /ECONNRESET|ETIMEDOUT|ESOCKET|EPIPE|EAI_AGAIN|ENOTFOUND|421/i.test(
          `${code} ${lastSmtpError}`
        );
        if (attempt === 1 && isTransient) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }
        break;
      }
    }

    const resendFallback = cleanEnvVar("RESEND_API_KEY");
    if (!resendFallback || !resendFallback.startsWith("re_")) {
      return { sent: false, error: lastSmtpError || "SMTP delivery failed." };
    }
  }

  const resendKey = cleanEnvVar("RESEND_API_KEY");
  const fromAddr =
    cleanEnvVar("SMTP_FROM") || '"Maulai Growh Foundation" <no-reply@maulaigrowhfoundation.com>';

  if (resendKey && resendKey.startsWith("re_")) {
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
        const msg = String(data?.message || `Resend HTTP ${res.status}`).slice(0, 280);
        console.error(`[LangarMailer] Resend failed for ${recipient}:`, msg);
        return { sent: false, error: msg };
      }
      return { sent: true };
    } catch (err: any) {
      const msg = String(err?.message || "Resend error").slice(0, 280);
      console.error(`[LangarMailer] Resend exception for ${recipient}:`, msg);
      return { sent: false, error: msg };
    }
  }

  return { sent: false, error: "Email delivery not configured on server." };
}

export function createLangarPortalRouter(db: DatabaseSync) {
  ensureUploadsDir();

  db.exec(`
    CREATE TABLE IF NOT EXISTS langar_sponsorships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_number TEXT UNIQUE NOT NULL,
      sponsor_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT DEFAULT '',
      city TEXT NOT NULL,
      country TEXT NOT NULL,
      address TEXT DEFAULT '',
      category_id TEXT DEFAULT 'special',
      category_label TEXT DEFAULT 'Special Contribution',
      committed_amount REAL NOT NULL,
      received_amount REAL DEFAULT 0,
      contribution_type TEXT DEFAULT 'Full Sponsorship',
      special_message TEXT DEFAULT '',
      declared_payment_status TEXT DEFAULT 'Pending',
      verification_status TEXT DEFAULT 'PENDING',
      payment_method TEXT DEFAULT 'UPI',
      utr_number TEXT DEFAULT '',
      proof_filename TEXT DEFAULT '',
      proof_mime TEXT DEFAULT '',
      consent_declaration INTEGER DEFAULT 1,
      consent_privacy INTEGER DEFAULT 1,
      consent_recognition INTEGER DEFAULT 0,
      consent_show_amount INTEGER DEFAULT 0,
      is_anonymous INTEGER DEFAULT 0,
      admin_notes TEXT DEFAULT '',
      verified_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS langar_budget_items (
      code TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      description TEXT DEFAULT '',
      estimated_amount REAL DEFAULT 0,
      actual_spent REAL DEFAULT 0,
      sort_order INTEGER DEFAULT 0,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS langar_admin_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      role TEXT DEFAULT 'SUPER_ADMIN',
      admin_email TEXT DEFAULT '',
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      totp_secret TEXT DEFAULT '',
      totp_enabled INTEGER DEFAULT 0,
      totp_last_step INTEGER DEFAULT 0,
      pending_totp_secret TEXT DEFAULT '',
      email_otp_enabled INTEGER DEFAULT 1,
      recovery_codes_json TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS langar_admin_sessions (
      token_hash TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS langar_admin_otp_challenges (
      challenge_id TEXT PRIMARY KEY,
      admin_email TEXT NOT NULL,
      role TEXT NOT NULL,
      otp_hash TEXT DEFAULT '',
      otp_salt TEXT DEFAULT '',
      expires_at INTEGER NOT NULL,
      resend_after INTEGER DEFAULT 0,
      attempts INTEGER DEFAULT 0,
      email_sent INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS langar_admin_login_audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      email TEXT DEFAULT '',
      ip_address TEXT DEFAULT '',
      user_agent TEXT DEFAULT '',
      details TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS langar_admin_revoked_sessions (
      token_hash TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL
    );
  `);

  // Safely migrate older langar_admin_config tables lacking MFA columns
  const adminCols = new Set(
    (db.prepare("PRAGMA table_info(langar_admin_config)").all() as Array<{ name: string }>).map(
      (c) => c.name
    )
  );
  const requiredAdminCols: Array<[string, string]> = [
    ["admin_email", "TEXT DEFAULT ''"],
    ["totp_secret", "TEXT DEFAULT ''"],
    ["totp_enabled", "INTEGER DEFAULT 0"],
    ["totp_last_step", "INTEGER DEFAULT 0"],
    ["pending_totp_secret", "TEXT DEFAULT ''"],
    ["email_otp_enabled", "INTEGER DEFAULT 1"],
    ["recovery_codes_json", "TEXT DEFAULT '[]'"],
    ["updated_at", "DATETIME"],
  ];
  for (const [col, def] of requiredAdminCols) {
    if (!adminCols.has(col)) {
      db.exec(`ALTER TABLE langar_admin_config ADD COLUMN ${col} ${def}`);
    }
  }

  // Safely migrate langar_sponsorships for PDF, idempotency, and email delivery tracking columns
  const sponsorCols = new Set(
    (db.prepare("PRAGMA table_info(langar_sponsorships)").all() as Array<{ name: string }>).map(
      (c) => c.name
    )
  );
  const requiredSponsorCols: Array<[string, string]> = [
    ["booking_language", "TEXT DEFAULT 'en'"],
    ["cash_payment_visit_date", "TEXT DEFAULT ''"],
    ["occasion", "TEXT DEFAULT ''"],
    ["dua_names", "TEXT DEFAULT ''"],
    ["pan", "TEXT DEFAULT ''"],
    ["require_80g", "INTEGER DEFAULT 0"],
    ["idempotency_key", "TEXT DEFAULT ''"],
    ["pdf_filename", "TEXT DEFAULT ''"],
    ["pdf_status", "TEXT DEFAULT 'PENDING'"],
    ["pdf_error", "TEXT DEFAULT ''"],
    ["pdf_generated_at", "TEXT DEFAULT NULL"],
    ["sponsor_email_status", "TEXT DEFAULT 'NOT_SENT'"],
    ["sponsor_email_error", "TEXT DEFAULT ''"],
    ["sponsor_email_sent_at", "TEXT DEFAULT NULL"],
    ["admin_email_status", "TEXT DEFAULT 'NOT_SENT'"],
    ["admin_email_error", "TEXT DEFAULT ''"],
    ["admin_email_sent_at", "TEXT DEFAULT NULL"],
    ["email_receipt_status", "TEXT DEFAULT 'NOT_SENT'"],
    ["email_receipt_error", "TEXT DEFAULT ''"],
    ["email_receipt_sent_at", "TEXT DEFAULT NULL"],
  ];
  for (const [col, def] of requiredSponsorCols) {
    if (!sponsorCols.has(col)) {
      db.exec(`ALTER TABLE langar_sponsorships ADD COLUMN ${col} ${def}`);
    }
  }

  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_langar_sponsorships_idempotency
      ON langar_sponsorships(idempotency_key)
      WHERE idempotency_key != '';

    CREATE TABLE IF NOT EXISTS langar_email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_number TEXT NOT NULL,
      recipient_role TEXT NOT NULL,
      recipient_email TEXT DEFAULT '',
      status TEXT NOT NULL,
      pdf_attached INTEGER DEFAULT 0,
      error_message TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_langar_email_logs_ref
      ON langar_email_logs(reference_number);

    CREATE TABLE IF NOT EXISTS langar_budget_expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_code TEXT NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      expense_date TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_langar_budget_expenses_cat
      ON langar_budget_expenses(category_code, expense_date DESC, id DESC);
  `);

  // Safely seed & migrate official 10-category ₹15,00,000 budget structure (preserving valid edits & zero fabricated spend)
  const officialCategoryCodes = DEFAULT_BUDGET_CATEGORIES.map((c) => c.code);
  const officialCodeSet = new Set(officialCategoryCodes);
  const upsertOfficialBudget = db.prepare(`
    INSERT INTO langar_budget_items (code, label, description, estimated_amount, actual_spent, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(code) DO UPDATE SET
      label = excluded.label,
      description = excluded.description,
      sort_order = excluded.sort_order
  `);
  for (const item of DEFAULT_BUDGET_CATEGORIES) {
    upsertOfficialBudget.run(
      item.code,
      item.label,
      item.description,
      item.estimated_amount,
      item.actual_spent,
      item.sort_order
    );
  }
  // Remove obsolete legacy category codes outside the official 10 categories
  const allCurrentBudgetCodes = (
    db.prepare("SELECT code FROM langar_budget_items").all() as Array<{ code: string }>
  ).map((r) => r.code);
  const deleteObsoleteBudget = db.prepare("DELETE FROM langar_budget_items WHERE code = ?");
  for (const code of allCurrentBudgetCodes) {
    if (!officialCodeSet.has(code)) {
      deleteObsoleteBudget.run(code);
    }
  }
  // Enforce exact ₹15,00,000 sum invariant across the 10 categories on startup
  const currentEstTotal = Math.round(
    (
      db.prepare("SELECT COALESCE(SUM(estimated_amount), 0) as s FROM langar_budget_items").get() as {
        s: number;
      }
    ).s
  );
  if (currentEstTotal !== FUNDRAISING_TARGET_INR) {
    const resetEst = db.prepare(
      "UPDATE langar_budget_items SET estimated_amount = ?, updated_at = CURRENT_TIMESTAMP WHERE code = ?"
    );
    for (const item of DEFAULT_BUDGET_CATEGORIES) {
      resetEst.run(item.estimated_amount, item.code);
    }
  }

  // Atomic persistent disk mirror for Hussaini Langar registry (survives container restarts & SQLite resets)
  const persistLangarRegistrySnapshot = () => {
    try {
      ensureUploadsDir();
      const sponsorships = db
        .prepare("SELECT * FROM langar_sponsorships ORDER BY id ASC")
        .all() as Array<Record<string, any>>;
      const emailLogs = db
        .prepare("SELECT * FROM langar_email_logs ORDER BY id ASC")
        .all() as Array<Record<string, any>>;
      const budgetItems = db
        .prepare("SELECT * FROM langar_budget_items ORDER BY sort_order ASC")
        .all() as Array<Record<string, any>>;
      const budgetExpenses = db
        .prepare("SELECT * FROM langar_budget_expenses ORDER BY id ASC")
        .all() as Array<Record<string, any>>;

      const payload = JSON.stringify(
        {
          version: 2,
          updatedAt: new Date().toISOString(),
          sponsorships,
          emailLogs,
          budgetItems,
          budgetExpenses,
        },
        null,
        2
      );
      const tmpPath = `${REGISTRY_BACKUP_FILE}.tmp`;
      fs.writeFileSync(tmpPath, payload, "utf-8");
      fs.renameSync(tmpPath, REGISTRY_BACKUP_FILE);
    } catch (err) {
      console.error("[LangarRegistryBackup] Could not write snapshot:", err);
    }
  };

  const restoreSponsorRowFromBackup = (row: Record<string, any>): boolean => {
    const refNo = String(row.reference_number || row.referenceNumber || "").trim();
    const name = String(row.sponsor_name || row.sponsorName || "").trim();
    if (!refNo || !name) return false;

    const already = db
      .prepare("SELECT id FROM langar_sponsorships WHERE reference_number = ? LIMIT 1")
      .get(refNo);
    if (already) return false;

    const committed = Math.max(0, Number(row.committed_amount ?? row.committedAmount) || 0);
    const received = Math.max(0, Number(row.received_amount ?? row.receivedAmount) || 0);
    const statusRaw = String(row.verification_status || row.verificationStatus || "PENDING").toUpperCase();
    const verificationStatus = ["PENDING", "PARTIAL", "VERIFIED", "REJECTED"].includes(statusRaw)
      ? statusRaw
      : "PENDING";

    const idempotencyKey = String(row.idempotency_key || row.idempotencyKey || "").trim();
    let safeIdempotency = idempotencyKey;
    if (safeIdempotency) {
      const dupKey = db
        .prepare("SELECT id FROM langar_sponsorships WHERE idempotency_key = ? LIMIT 1")
        .get(safeIdempotency);
      if (dupKey) safeIdempotency = "";
    }

    db.prepare(`
      INSERT INTO langar_sponsorships (
        reference_number, sponsor_name, mobile, email, city, country, address,
        category_id, category_label, committed_amount, received_amount,
        contribution_type, special_message, declared_payment_status,
        verification_status, payment_method, utr_number, proof_filename, proof_mime,
        consent_declaration, consent_privacy, consent_recognition,
        consent_show_amount, is_anonymous, admin_notes, verified_at, created_at, updated_at,
        booking_language, cash_payment_visit_date, occasion, dua_names, pan, require_80g,
        idempotency_key, pdf_filename, pdf_status, pdf_error, pdf_generated_at,
        sponsor_email_status, sponsor_email_error, sponsor_email_sent_at,
        admin_email_status, admin_email_error, admin_email_sent_at,
        email_receipt_status, email_receipt_error, email_receipt_sent_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP), COALESCE(?, CURRENT_TIMESTAMP),
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?
      )
    `).run(
      refNo,
      name,
      String(row.mobile || "").trim(),
      String(row.email || "").trim().toLowerCase(),
      String(row.city || "Ajmer").trim() || "Ajmer",
      String(row.country || "India").trim() || "India",
      String(row.address || "").trim(),
      String(row.category_id || row.categoryId || "special").trim(),
      String(row.category_label || row.categoryLabel || "Special Contribution").trim(),
      committed,
      received,
      String(row.contribution_type || row.contributionType || "Sponsorship").trim(),
      String(row.special_message || row.specialMessage || "").trim(),
      String(row.declared_payment_status || row.declaredPaymentStatus || "Pending").trim(),
      verificationStatus,
      String(row.payment_method || row.paymentMethod || "UPI").trim(),
      String(row.utr_number || row.utrNumber || "").trim(),
      String(row.proof_filename || row.proofFilename || "").trim(),
      String(row.proof_mime || row.proofMime || "").trim(),
      Number(row.consent_declaration ?? 1) ? 1 : 0,
      Number(row.consent_privacy ?? 1) ? 1 : 0,
      Number(row.consent_recognition ?? 0) ? 1 : 0,
      Number(row.consent_show_amount ?? 0) ? 1 : 0,
      row.is_anonymous || row.isAnonymous ? 1 : 0,
      String(row.admin_notes || row.adminNotes || "").trim(),
      row.verified_at || row.verifiedAt || null,
      row.created_at || row.createdAt || null,
      row.updated_at || row.updatedAt || null,
      normalizeLangarEmailLang(row.booking_language || row.bookingLanguage),
      String(row.cash_payment_visit_date || row.cashPaymentVisitDate || "").trim(),
      String(row.occasion || "").trim(),
      String(row.dua_names || row.duaNames || "").trim(),
      String(row.pan || "").trim(),
      Number(row.require_80g ?? 0) ? 1 : 0,
      safeIdempotency,
      String(row.pdf_filename || row.pdfFilename || "").trim(),
      String(row.pdf_status || row.pdfStatus || "PENDING").trim(),
      String(row.pdf_error || row.pdfError || "").trim(),
      row.pdf_generated_at || row.pdfGeneratedAt || null,
      String(row.sponsor_email_status || row.sponsorEmailStatus || "NOT_SENT").trim(),
      String(row.sponsor_email_error || row.sponsorEmailError || "").trim(),
      row.sponsor_email_sent_at || row.sponsorEmailSentAt || null,
      String(row.admin_email_status || row.adminEmailStatus || "NOT_SENT").trim(),
      String(row.admin_email_error || row.adminEmailError || "").trim(),
      row.admin_email_sent_at || row.adminEmailSentAt || null,
      String(row.email_receipt_status || row.emailReceiptStatus || "NOT_SENT").trim(),
      String(row.email_receipt_error || row.emailReceiptError || "").trim(),
      row.email_receipt_sent_at || row.emailReceiptSentAt || null
    );
    return true;
  };

  // Auto-reconcile from persistent disk snapshot on startup if SQLite lost uncheckpointed data
  try {
    if (fs.existsSync(REGISTRY_BACKUP_FILE)) {
      const raw = fs.readFileSync(REGISTRY_BACKUP_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      let restoredSponsors = 0;
      if (Array.isArray(parsed?.sponsorships)) {
        for (const item of parsed.sponsorships) {
          if (restoreSponsorRowFromBackup(item)) {
            restoredSponsors++;
          }
        }
      }
      if (Array.isArray(parsed?.emailLogs) && restoredSponsors > 0) {
        const existingLogCount = (
          db.prepare("SELECT COUNT(*) as cnt FROM langar_email_logs").get() as { cnt: number }
        ).cnt;
        if (existingLogCount === 0) {
          const insertLog = db.prepare(`
            INSERT INTO langar_email_logs (
              reference_number, recipient_role, recipient_email, status, pdf_attached, error_message, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP))
          `);
          for (const log of parsed.emailLogs) {
            insertLog.run(
              String(log.reference_number || ""),
              String(log.recipient_role || "SPONSOR"),
              String(log.recipient_email || ""),
              String(log.status || "NOT_SENT"),
              Number(log.pdf_attached) ? 1 : 0,
              String(log.error_message || ""),
              log.created_at || null
            );
          }
        }
      }
      if (Array.isArray(parsed?.budgetItems)) {
        const validOfficialBackupItems = parsed.budgetItems.filter(
          (b: any) => b?.code && officialCodeSet.has(String(b.code))
        );
        const backupEstSum = Math.round(
          validOfficialBackupItems.reduce(
            (sum: number, b: any) => sum + Math.max(0, Number(b.estimated_amount) || 0),
            0
          )
        );
        const hasAnySpent = (
          db.prepare("SELECT COALESCE(SUM(actual_spent), 0) as s FROM langar_budget_items").get() as {
            s: number;
          }
        ).s;
        if (
          validOfficialBackupItems.length === DEFAULT_BUDGET_CATEGORIES.length &&
          backupEstSum === FUNDRAISING_TARGET_INR &&
          hasAnySpent === 0
        ) {
          const upd = db.prepare(`
            UPDATE langar_budget_items
            SET estimated_amount = ?, actual_spent = ?, updated_at = COALESCE(?, CURRENT_TIMESTAMP)
            WHERE code = ?
          `);
          for (const b of validOfficialBackupItems) {
            upd.run(
              Math.max(0, Number(b.estimated_amount) || 0),
              Math.max(0, Number(b.actual_spent) || 0),
              b.updated_at || null,
              String(b.code)
            );
          }
        }
      }
      if (Array.isArray(parsed?.budgetExpenses) && parsed.budgetExpenses.length > 0) {
        const existingExpenseCount = (
          db.prepare("SELECT COUNT(*) as cnt FROM langar_budget_expenses").get() as { cnt: number }
        ).cnt;
        if (existingExpenseCount === 0) {
          const insExp = db.prepare(`
            INSERT INTO langar_budget_expenses (
              category_code, description, amount, expense_date, created_at, updated_at
            ) VALUES (?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP), COALESCE(?, CURRENT_TIMESTAMP))
          `);
          const affectedCats = new Set<string>();
          for (const exp of parsed.budgetExpenses) {
            const catCode = String(exp?.category_code || "");
            const desc = String(exp?.description || "").trim();
            const amt = Number(exp?.amount) || 0;
            const dt = String(exp?.expense_date || "").trim();
            if (officialCodeSet.has(catCode) && desc && amt > 0 && /^\d{4}-\d{2}-\d{2}$/.test(dt)) {
              insExp.run(catCode, desc, amt, dt, exp.created_at || null, exp.updated_at || null);
              affectedCats.add(catCode);
            }
          }
          const sumCatStmt = db.prepare(
            "SELECT COALESCE(SUM(amount), 0) as s FROM langar_budget_expenses WHERE category_code = ?"
          );
          const syncCatStmt = db.prepare(
            "UPDATE langar_budget_items SET actual_spent = ?, updated_at = CURRENT_TIMESTAMP WHERE code = ?"
          );
          for (const catCode of affectedCats) {
            const total = (sumCatStmt.get(catCode) as { s: number }).s;
            syncCatStmt.run(Math.max(0, Number(total) || 0), catCode);
          }
        }
      }
      if (restoredSponsors > 0) {
        console.log(`[LangarRegistryBackup] Auto-restored ${restoredSponsors} sponsorship record(s) from disk snapshot.`);
      }
      if (
        Number(parsed?.version) < 2 ||
        !Array.isArray(parsed?.budgetItems) ||
        parsed.budgetItems.length !== DEFAULT_BUDGET_CATEGORIES.length
      ) {
        persistLangarRegistrySnapshot();
      }
    } else {
      persistLangarRegistrySnapshot();
    }
  } catch (err) {
    console.error("[LangarRegistryBackup] Startup restore warning:", err);
  }

  const router = express.Router();
  router.use(express.json({ limit: "6mb" }));

  // Prepared statements
  const stmtInsertSponsor = db.prepare(`
    INSERT INTO langar_sponsorships (
      reference_number, sponsor_name, mobile, email, city, country, address,
      category_id, category_label, committed_amount, received_amount,
      contribution_type, special_message, declared_payment_status,
      verification_status, payment_method, utr_number, proof_filename, proof_mime,
      consent_declaration, consent_privacy, consent_recognition,
      consent_show_amount, is_anonymous,
      booking_language, cash_payment_visit_date, occasion, dua_names, pan, require_80g,
      idempotency_key
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const stmtFindByIdempotencyKey = db.prepare(
    "SELECT * FROM langar_sponsorships WHERE idempotency_key = ? LIMIT 1"
  );

  const stmtFindRecentDuplicate = db.prepare(`
    SELECT * FROM langar_sponsorships
    WHERE LOWER(TRIM(sponsor_name)) = LOWER(TRIM(?))
      AND TRIM(mobile) = TRIM(?)
      AND committed_amount = ?
      AND payment_method = ?
      AND UPPER(TRIM(utr_number)) = UPPER(TRIM(?))
      AND created_at >= datetime('now', '-2 minutes')
    ORDER BY id DESC
    LIMIT 1
  `);

  const stmtUpdateSponsorPdfStatus = db.prepare(`
    UPDATE langar_sponsorships
    SET pdf_filename = ?,
        pdf_status = ?,
        pdf_error = ?,
        pdf_generated_at = CASE WHEN ? = 'GENERATED' THEN CURRENT_TIMESTAMP ELSE pdf_generated_at END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const stmtUpdateSponsorConfirmationEmailStatus = db.prepare(`
    UPDATE langar_sponsorships
    SET sponsor_email_status = ?,
        sponsor_email_error = ?,
        sponsor_email_sent_at = CASE WHEN ? = 'SENT' THEN CURRENT_TIMESTAMP ELSE sponsor_email_sent_at END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const stmtUpdateAdminNotificationEmailStatus = db.prepare(`
    UPDATE langar_sponsorships
    SET admin_email_status = ?,
        admin_email_error = ?,
        admin_email_sent_at = CASE WHEN ? = 'SENT' THEN CURRENT_TIMESTAMP ELSE admin_email_sent_at END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const stmtInsertEmailLog = db.prepare(`
    INSERT INTO langar_email_logs (
      reference_number, recipient_role, recipient_email, status, pdf_attached, error_message
    ) VALUES (?, ?, ?, ?, ?, ?)
  `);

  const stmtUpdateSponsorEmailStatus = db.prepare(`
    UPDATE langar_sponsorships
    SET email_receipt_status = ?,
        email_receipt_error = ?,
        email_receipt_sent_at = CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE email_receipt_sent_at END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const stmtGetByRef = db.prepare(
    "SELECT * FROM langar_sponsorships WHERE UPPER(TRIM(reference_number)) = UPPER(TRIM(?)) LIMIT 1"
  );
  const stmtGetById = db.prepare("SELECT * FROM langar_sponsorships WHERE id = ? LIMIT 1");
  const stmtAllSponsors = db.prepare(
    "SELECT * FROM langar_sponsorships ORDER BY id DESC"
  );
  const stmtRecentEmailLogs = db.prepare(`
    SELECT id, reference_number, recipient_role, recipient_email, status, pdf_attached, error_message, created_at
    FROM langar_email_logs
    ORDER BY id DESC
    LIMIT 100
  `);
  const stmtDeleteSponsorById = db.prepare(
    "DELETE FROM langar_sponsorships WHERE id = ?"
  );
  const stmtDeleteEmailLogsByRef = db.prepare(
    "DELETE FROM langar_email_logs WHERE reference_number = ?"
  );
  const stmtBudgetItems = db.prepare(
    "SELECT code, label, description, estimated_amount, actual_spent, sort_order, updated_at FROM langar_budget_items ORDER BY sort_order ASC"
  );
  const stmtUpdateBudget = db.prepare(`
    UPDATE langar_budget_items
    SET estimated_amount = ?, actual_spent = ?, updated_at = CURRENT_TIMESTAMP
    WHERE code = ?
  `);
  const stmtUpdateBudgetSpentOnly = db.prepare(`
    UPDATE langar_budget_items
    SET actual_spent = ?, updated_at = CURRENT_TIMESTAMP
    WHERE code = ?
  `);
  const stmtAllBudgetExpenses = db.prepare(`
    SELECT id, category_code, description, amount, expense_date, created_at, updated_at
    FROM langar_budget_expenses
    ORDER BY expense_date DESC, id DESC
  `);
  const stmtGetBudgetExpenseById = db.prepare(`
    SELECT id, category_code, description, amount, expense_date, created_at, updated_at
    FROM langar_budget_expenses
    WHERE id = ?
    LIMIT 1
  `);
  const stmtSumCategoryExpenses = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total
    FROM langar_budget_expenses
    WHERE category_code = ?
  `);
  const stmtInsertBudgetExpense = db.prepare(`
    INSERT INTO langar_budget_expenses (category_code, description, amount, expense_date)
    VALUES (?, ?, ?, ?)
  `);
  const stmtUpdateBudgetExpense = db.prepare(`
    UPDATE langar_budget_expenses
    SET description = ?, amount = ?, expense_date = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  const stmtDeleteBudgetExpense = db.prepare(`
    DELETE FROM langar_budget_expenses
    WHERE id = ?
  `);

  function syncCategoryActualSpentFromExpenses(categoryCode: string): number {
    const row = stmtSumCategoryExpenses.get(categoryCode) as { total: number } | undefined;
    const nextSpent = Math.max(0, Number(row?.total) || 0);
    stmtUpdateBudgetSpentOnly.run(nextSpent, categoryCode);
    return nextSpent;
  }
  const stmtGetAdminConfig = db.prepare(`
    SELECT id, role, admin_email, password_hash, password_salt,
           totp_secret, totp_enabled, totp_last_step, pending_totp_secret,
           email_otp_enabled, recovery_codes_json, updated_at
    FROM langar_admin_config
    WHERE id = 1
  `);
  const stmtInsertAdminConfig = db.prepare(`
    INSERT INTO langar_admin_config (
      id, role, admin_email, password_hash, password_salt, email_otp_enabled, recovery_codes_json, updated_at
    ) VALUES (1, ?, ?, ?, ?, 1, ?, CURRENT_TIMESTAMP)
  `);
  const stmtUpdateAdminEmailSettings = db.prepare(`
    UPDATE langar_admin_config
    SET admin_email = ?, email_otp_enabled = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `);
  const stmtUpdateAdminPassword = db.prepare(`
    UPDATE langar_admin_config
    SET password_hash = ?, password_salt = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `);
  const stmtSetPendingTotp = db.prepare(`
    UPDATE langar_admin_config
    SET pending_totp_secret = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `);
  const stmtEnableTotp = db.prepare(`
    UPDATE langar_admin_config
    SET totp_secret = ?, totp_enabled = 1, totp_last_step = ?, pending_totp_secret = '', updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `);
  const stmtUpdateTotpLastStep = db.prepare(`
    UPDATE langar_admin_config
    SET totp_last_step = ?
    WHERE id = 1
  `);
  const stmtDisableTotp = db.prepare(`
    UPDATE langar_admin_config
    SET totp_secret = '', totp_enabled = 0, totp_last_step = 0, pending_totp_secret = '', updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `);
  const stmtUpdateRecoveryCodes = db.prepare(`
    UPDATE langar_admin_config
    SET recovery_codes_json = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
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
  const stmtDeleteOtherSessions = db.prepare(
    "DELETE FROM langar_admin_sessions WHERE token_hash != ?"
  );
  const stmtDeleteAllSessions = db.prepare("DELETE FROM langar_admin_sessions");
  const stmtCountActiveSessions = db.prepare(
    "SELECT COUNT(*) as cnt FROM langar_admin_sessions WHERE expires_at > ?"
  );
  const stmtCleanupExpiredSessions = db.prepare(
    "DELETE FROM langar_admin_sessions WHERE expires_at < ?"
  );
  const stmtInsertOtpChallenge = db.prepare(`
    INSERT INTO langar_admin_otp_challenges (
      challenge_id, admin_email, role, otp_hash, otp_salt, expires_at, resend_after, attempts, email_sent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
  `);
  const stmtGetOtpChallenge = db.prepare(
    "SELECT * FROM langar_admin_otp_challenges WHERE challenge_id = ? LIMIT 1"
  );
  const stmtIncrementOtpAttempts = db.prepare(
    "UPDATE langar_admin_otp_challenges SET attempts = attempts + 1 WHERE challenge_id = ?"
  );
  const stmtRefreshOtpChallenge = db.prepare(`
    UPDATE langar_admin_otp_challenges
    SET otp_hash = ?, otp_salt = ?, expires_at = ?, resend_after = ?, attempts = 0, email_sent = 1
    WHERE challenge_id = ?
  `);
  const stmtDeleteOtpChallenge = db.prepare(
    "DELETE FROM langar_admin_otp_challenges WHERE challenge_id = ?"
  );
  const stmtCleanupExpiredChallenges = db.prepare(
    "DELETE FROM langar_admin_otp_challenges WHERE expires_at < ?"
  );
  const stmtInsertAuditLog = db.prepare(`
    INSERT INTO langar_admin_login_audit (event_type, email, ip_address, user_agent, details)
    VALUES (?, ?, ?, ?, ?)
  `);
  const stmtRecentAuditLogs = db.prepare(`
    SELECT id, event_type, email, ip_address, details, created_at
    FROM langar_admin_login_audit
    ORDER BY id DESC
    LIMIT 25
  `);

  function recordAuditEvent(req: Request, eventType: string, email: string, details: string) {
    try {
      const ip = getClientIp(req);
      const ua = String(req.headers["user-agent"] || "").slice(0, 180);
      stmtInsertAuditLog.run(eventType, normalizeAdminEmail(email), ip, ua, details.slice(0, 300));
    } catch {
      // Non-fatal audit write failure
    }
  }

  function countRecoveryCodes(jsonText?: string): number {
    try {
      const parsed = JSON.parse(jsonText || "[]");
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  }

  function ensureAdminConfigRowForEnv(): any {
    let row = stmtGetAdminConfig.get() as any;
    if (!row) {
      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      // Unusable random hash placeholder because LANGAR_ADMIN_PASSCODE env var takes precedence
      const dummy = hashPasswordScrypt(crypto.randomBytes(32).toString("hex"));
      stmtInsertAdminConfig.run("SUPER_ADMIN", envEmail, dummy.hash, dummy.salt, "[]");
      row = stmtGetAdminConfig.get() as any;
    }
    return row;
  }

  function verifyCurrentAdminPassword(password: string): { valid: boolean; role: string } {
    const envPasscode = cleanEnv("LANGAR_ADMIN_PASSCODE");
    if (envPasscode) {
      return { valid: safeCompare(password, envPasscode), role: "SUPER_ADMIN" };
    }
    const dbAdmin = stmtGetAdminConfig.get() as any;
    if (!dbAdmin) return { valid: false, role: "SUPER_ADMIN" };
    const computed = hashPasswordScrypt(password, dbAdmin.password_salt);
    return {
      valid: safeCompare(computed.hash, dbAdmin.password_hash),
      role: dbAdmin.role || "SUPER_ADMIN",
    };
  }

  function getEffectiveLangarAdminEmail(): string {
    const fromEnv =
      normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL")) ||
      normalizeAdminEmail(cleanEnv("DONATION_ADMIN_EMAIL")) ||
      normalizeAdminEmail(cleanEnv("SHAHI_DEG_ADMIN_EMAIL")) ||
      normalizeAdminEmail(cleanEnv("SMTP_USER"));
    if (fromEnv && !fromEnv.includes("fake_user") && isValidAdminEmail(fromEnv)) {
      return fromEnv;
    }
    const dbAdmin = stmtGetAdminConfig.get() as any;
    return normalizeAdminEmail(dbAdmin?.admin_email || "");
  }

  function logLangarEmailAttempt(params: {
    referenceNumber: string;
    recipientRole: "SPONSOR_CONFIRMATION" | "ADMIN_NOTIFICATION" | "VERIFIED_RECEIPT";
    recipientEmail: string;
    status: string;
    pdfAttached: boolean;
    errorMessage?: string;
  }) {
    try {
      stmtInsertEmailLog.run(
        params.referenceNumber,
        params.recipientRole,
        params.recipientEmail || "",
        params.status,
        params.pdfAttached ? 1 : 0,
        String(params.errorMessage || "").slice(0, 300)
      );
    } catch {
      // Non-fatal log write failure
    }
  }

  function buildPdfInputFromSponsorRow(row: any) {
    return {
      referenceNumber: String(row.reference_number || ""),
      submittedAt: row.created_at || new Date().toISOString(),
      sponsorName: String(row.sponsor_name || "Valued Sponsor"),
      mobile: String(row.mobile || ""),
      email: String(row.email || ""),
      city: String(row.city || ""),
      country: String(row.country || ""),
      address: String(row.address || ""),
      categoryLabel: String(row.category_label || "Special Contribution"),
      committedAmount: Number(row.committed_amount) || 0,
      receivedAmount: Number(row.received_amount) || 0,
      verificationStatus: String(row.verification_status || "PENDING"),
      declaredPaymentStatus: String(row.declared_payment_status || "Pending"),
      paymentMethod: String(row.payment_method || ""),
      utrNumber: String(row.utr_number || ""),
      occasion: String(row.occasion || ""),
      duaNames: String(row.dua_names || ""),
      specialMessage: String(row.special_message || ""),
      cashPaymentVisitDate: String(row.cash_payment_visit_date || ""),
      language: normalizeLangarEmailLang(row.booking_language),
      contactPhone: cleanEnv("LANGAR_CONTACT_PHONE") || "+91 9680872049",
      contactEmail: cleanEnv("LANGAR_CONTACT_EMAIL") || "syedgggurdezi@gmail.com",
      foundationAddress: OFFICIAL_FOUNDATION_ADDRESS,
      foundationMapsUrl: OFFICIAL_FOUNDATION_MAPS_URL,
    };
  }

  async function generateAndStoreLangarPdf(row: any): Promise<{
    ok: boolean;
    buffer?: Buffer;
    filename: string;
    error?: string;
  }> {
    const safeRef = String(row.reference_number || "MGF-HL").replace(/[^A-Za-z0-9_-]/g, "");
    const safeFile = `langar-ack-${safeRef}.pdf`;
    try {
      const pdfBuffer = await generateLangarSponsorshipPdf(buildPdfInputFromSponsorRow(row));
      const targetPath = path.resolve(PDFS_ROOT, safeFile);
      if (targetPath.startsWith(PDFS_ROOT + path.sep)) {
        fs.writeFileSync(targetPath, pdfBuffer);
      }
      stmtUpdateSponsorPdfStatus.run(safeFile, "GENERATED", "", "GENERATED", row.id);
      return { ok: true, buffer: pdfBuffer, filename: safeFile };
    } catch (err: any) {
      const errMsg = String(err?.message || "PDF generation failed.").slice(0, 280);
      console.error("Hussaini Langar PDF generation error:", err);
      stmtUpdateSponsorPdfStatus.run("", "FAILED", errMsg, "FAILED", row.id);
      return { ok: false, filename: "", error: errMsg };
    }
  }

  async function sendSponsorConfirmationEmailWithPdf(
    row: any,
    pdfBuffer?: Buffer
  ): Promise<{
    status: "SENT" | "FAILED" | "NO_EMAIL" | "NOT_CONFIGURED";
    pdfAttached: boolean;
    error: string;
  }> {
    const sponsorEmail = String(row.email || "").trim();
    const refNo = String(row.reference_number || "");
    if (!sponsorEmail || !isValidAdminEmail(sponsorEmail)) {
      stmtUpdateSponsorConfirmationEmailStatus.run("NO_EMAIL", "", "NO_EMAIL", row.id);
      logLangarEmailAttempt({
        referenceNumber: refNo,
        recipientRole: "SPONSOR_CONFIRMATION",
        recipientEmail: sponsorEmail,
        status: "NO_EMAIL",
        pdfAttached: false,
      });
      return { status: "NO_EMAIL", pdfAttached: false, error: "" };
    }
    if (!isAdminMailerConfigured()) {
      const msg = "Email delivery not configured on server (SMTP / Resend secrets required).";
      stmtUpdateSponsorConfirmationEmailStatus.run("NOT_CONFIGURED", msg, "NOT_CONFIGURED", row.id);
      logLangarEmailAttempt({
        referenceNumber: refNo,
        recipientRole: "SPONSOR_CONFIRMATION",
        recipientEmail: sponsorEmail,
        status: "NOT_CONFIGURED",
        pdfAttached: false,
        errorMessage: msg,
      });
      return { status: "NOT_CONFIGURED", pdfAttached: false, error: msg };
    }

    const safeRef = refNo.replace(/[^A-Za-z0-9_-]/g, "");
    const pdfAttached = Boolean(pdfBuffer && pdfBuffer.length > 0);
    const emailPayload = buildLangarSponsorConfirmationEmail({
      referenceNumber: refNo,
      sponsorName: String(row.sponsor_name || "Valued Sponsor"),
      categoryLabel: String(row.category_label || "Special Contribution"),
      committedAmount: Number(row.committed_amount) || 0,
      receivedAmount: Number(row.received_amount) || 0,
      verificationStatus: String(row.verification_status || "PENDING"),
      paymentMethod: String(row.payment_method || ""),
      utrNumber: String(row.utr_number || ""),
      cashPaymentVisitDate: String(row.cash_payment_visit_date || ""),
      language: normalizeLangarEmailLang(row.booking_language),
      pdfAttached,
      contactPhone: cleanEnv("LANGAR_CONTACT_PHONE") || "+91 9680872049",
      contactEmail: cleanEnv("LANGAR_CONTACT_EMAIL") || "syedgggurdezi@gmail.com",
      foundationAddress: OFFICIAL_FOUNDATION_ADDRESS,
      foundationMapsUrl: OFFICIAL_FOUNDATION_MAPS_URL,
    });

    const mailRes = await sendLangarMailerEmail({
      toEmail: sponsorEmail,
      subject: emailPayload.subject,
      text: emailPayload.text,
      html: emailPayload.html,
      attachments: pdfAttached
        ? [
            {
              filename: `Maulai-Growh-Foundation-Hussaini-Langar-${safeRef}.pdf`,
              content: pdfBuffer!,
              contentType: "application/pdf",
            },
          ]
        : [],
    });

    const finalStatus = mailRes.sent ? "SENT" : "FAILED";
    const errMsg = mailRes.sent ? "" : String(mailRes.error || "Sponsor email delivery failed.").slice(0, 280);
    stmtUpdateSponsorConfirmationEmailStatus.run(finalStatus, errMsg, finalStatus, row.id);
    logLangarEmailAttempt({
      referenceNumber: refNo,
      recipientRole: "SPONSOR_CONFIRMATION",
      recipientEmail: sponsorEmail,
      status: finalStatus,
      pdfAttached,
      errorMessage: errMsg,
    });
    return { status: finalStatus, pdfAttached, error: errMsg };
  }

  async function sendAdminNotificationEmailWithPdf(
    row: any,
    pdfBuffer?: Buffer
  ): Promise<{
    status: "SENT" | "FAILED" | "NOT_CONFIGURED";
    error: string;
  }> {
    const adminEmail = getEffectiveLangarAdminEmail();
    const refNo = String(row.reference_number || "");
    if (!adminEmail || !isAdminMailerConfigured()) {
      const msg = !adminEmail
        ? "Administrative email address is not configured."
        : "Email delivery not configured on server (SMTP / Resend secrets required).";
      stmtUpdateAdminNotificationEmailStatus.run("NOT_CONFIGURED", msg, "NOT_CONFIGURED", row.id);
      logLangarEmailAttempt({
        referenceNumber: refNo,
        recipientRole: "ADMIN_NOTIFICATION",
        recipientEmail: adminEmail,
        status: "NOT_CONFIGURED",
        pdfAttached: false,
        errorMessage: msg,
      });
      return { status: "NOT_CONFIGURED", error: msg };
    }

    const safeRef = refNo.replace(/[^A-Za-z0-9_-]/g, "");
    let adminDossierBuffer: Buffer | null = null;
    try {
      adminDossierBuffer = await generateLangarAdminDossierPdf(buildPdfInputFromSponsorRow(row));
    } catch (dossierErr) {
      console.error("Hussaini Langar Admin Dossier PDF generation error:", dossierErr);
      adminDossierBuffer = null;
    }

    const attachments: Array<{ filename: string; content: Buffer; contentType?: string }> = [];
    if (adminDossierBuffer && adminDossierBuffer.length > 0) {
      attachments.push({
        filename: `Maulai-Growh-Hussaini-Langar-Admin-Dossier-${safeRef}.pdf`,
        content: adminDossierBuffer,
        contentType: "application/pdf",
      });
    }
    if (pdfBuffer && pdfBuffer.length > 0) {
      attachments.push({
        filename: `Maulai-Growh-Foundation-Hussaini-Langar-${safeRef}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      });
    }
    const pdfAttached = attachments.length > 0;
    const adminPayload = buildLangarAdminSubmissionEmail({
      referenceNumber: refNo,
      submittedAt: row.created_at || new Date().toISOString(),
      sponsorName: String(row.sponsor_name || ""),
      mobile: String(row.mobile || ""),
      email: String(row.email || ""),
      city: String(row.city || ""),
      country: String(row.country || ""),
      address: String(row.address || ""),
      categoryLabel: String(row.category_label || "Special Contribution"),
      committedAmount: Number(row.committed_amount) || 0,
      receivedAmount: Number(row.received_amount) || 0,
      verificationStatus: String(row.verification_status || "PENDING"),
      declaredPaymentStatus: String(row.declared_payment_status || "Pending"),
      paymentMethod: String(row.payment_method || ""),
      utrNumber: String(row.utr_number || ""),
      occasion: String(row.occasion || ""),
      duaNames: String(row.dua_names || ""),
      specialMessage: String(row.special_message || ""),
      cashPaymentVisitDate: String(row.cash_payment_visit_date || ""),
      pdfAttached,
    });

    const mailRes = await sendLangarMailerEmail({
      toEmail: adminEmail,
      subject: adminPayload.subject,
      text: adminPayload.text,
      html: adminPayload.html,
      attachments,
    });

    const finalStatus = mailRes.sent ? "SENT" : "FAILED";
    const errMsg = mailRes.sent ? "" : String(mailRes.error || "Admin email delivery failed.").slice(0, 280);
    stmtUpdateAdminNotificationEmailStatus.run(finalStatus, errMsg, finalStatus, row.id);
    logLangarEmailAttempt({
      referenceNumber: refNo,
      recipientRole: "ADMIN_NOTIFICATION",
      recipientEmail: adminEmail,
      status: finalStatus,
      pdfAttached,
      errorMessage: errMsg,
    });
    return { status: finalStatus, error: errMsg };
  }

  async function dispatchVerifiedLangarPdfReceiptEmail(sponsorRow: any): Promise<{
    emailReceiptStatus: string;
    emailReceiptError: string;
  }> {
    const sponsorEmail = String(sponsorRow.email || "").trim();
    const refNo = String(sponsorRow.reference_number || "");
    if (!sponsorEmail || !isValidAdminEmail(sponsorEmail)) {
      stmtUpdateSponsorEmailStatus.run("NO_EMAIL", "", 0, sponsorRow.id);
      logLangarEmailAttempt({
        referenceNumber: refNo,
        recipientRole: "VERIFIED_RECEIPT",
        recipientEmail: sponsorEmail,
        status: "NO_EMAIL",
        pdfAttached: false,
      });
      return { emailReceiptStatus: "NO_EMAIL", emailReceiptError: "" };
    }
    if (!isAdminMailerConfigured()) {
      const msg = "Email delivery not configured on server.";
      stmtUpdateSponsorEmailStatus.run("EMAIL_FAILED", msg, 0, sponsorRow.id);
      logLangarEmailAttempt({
        referenceNumber: refNo,
        recipientRole: "VERIFIED_RECEIPT",
        recipientEmail: sponsorEmail,
        status: "NOT_CONFIGURED",
        pdfAttached: false,
        errorMessage: msg,
      });
      return { emailReceiptStatus: "EMAIL_FAILED", emailReceiptError: msg };
    }

    try {
      const pdfInput = buildPdfInputFromSponsorRow(sponsorRow);
      const pdfBuffer = await generateLangarVerifiedReceiptPdf({
        ...pdfInput,
        submittedAt: sponsorRow.verified_at || sponsorRow.created_at || new Date().toISOString(),
      });
      const emailContent = buildLangarVerifiedReceiptEmail({
        referenceNumber: refNo,
        sponsorName: String(sponsorRow.sponsor_name || ""),
        language: normalizeLangarEmailLang(sponsorRow.booking_language),
      });
      const mailRes = await sendLangarMailerEmail({
        toEmail: sponsorEmail,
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
      if (mailRes.sent) {
        stmtUpdateSponsorEmailStatus.run("EMAIL_SENT", "", 1, sponsorRow.id);
        logLangarEmailAttempt({
          referenceNumber: refNo,
          recipientRole: "VERIFIED_RECEIPT",
          recipientEmail: sponsorEmail,
          status: "SENT",
          pdfAttached: true,
        });
        return { emailReceiptStatus: "EMAIL_SENT", emailReceiptError: "" };
      }
      const errMsg = (mailRes.error || "Could not send PDF receipt email.").slice(0, 280);
      stmtUpdateSponsorEmailStatus.run("EMAIL_FAILED", errMsg, 0, sponsorRow.id);
      logLangarEmailAttempt({
        referenceNumber: refNo,
        recipientRole: "VERIFIED_RECEIPT",
        recipientEmail: sponsorEmail,
        status: "FAILED",
        pdfAttached: true,
        errorMessage: errMsg,
      });
      return { emailReceiptStatus: "EMAIL_FAILED", emailReceiptError: errMsg };
    } catch (err: any) {
      const errMsg = String(err?.message || "PDF receipt generation failed.").slice(0, 280);
      console.error("[LangarMailer] Verified receipt generation/dispatch failed:", err);
      stmtUpdateSponsorEmailStatus.run("EMAIL_FAILED", errMsg, 0, sponsorRow.id);
      logLangarEmailAttempt({
        referenceNumber: refNo,
        recipientRole: "VERIFIED_RECEIPT",
        recipientEmail: sponsorEmail,
        status: "FAILED",
        pdfAttached: false,
        errorMessage: errMsg,
      });
      return { emailReceiptStatus: "EMAIL_FAILED", emailReceiptError: errMsg };
    }
  }

  const stmtRevokeSession = db.prepare(
    "INSERT OR REPLACE INTO langar_admin_revoked_sessions (token_hash, expires_at) VALUES (?, ?)"
  );
  const stmtIsSessionRevoked = db.prepare(
    "SELECT token_hash FROM langar_admin_revoked_sessions WHERE token_hash = ? LIMIT 1"
  );
  const stmtCleanupRevokedSessions = db.prepare(
    "DELETE FROM langar_admin_revoked_sessions WHERE expires_at < ?"
  );

  function issueAdminSession(role: string): string {
    const now = Date.now();
    stmtCleanupExpiredSessions.run(now);
    stmtCleanupRevokedSessions.run(now);
    const rawToken = signStatelessAdminToken("langar", role, SESSION_TTL_MS);
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    stmtInsertSession.run(tokenHash, role, now + SESSION_TTL_MS);
    return rawToken;
  }
  const stmtUpdateSponsorAdmin = db.prepare(`
    UPDATE langar_sponsorships
    SET verification_status = ?,
        received_amount = ?,
        admin_notes = ?,
        cash_payment_visit_date = ?,
        utr_number = ?,
        payment_method = ?,
        email = ?,
        verified_at = CASE WHEN ? IN ('VERIFIED', 'PARTIAL') THEN CURRENT_TIMESTAMP ELSE verified_at END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  function computeFinancialStats() {
    const rows = stmtAllSponsors.all() as any[];
    let totalCommitted = 0;
    let totalReceived = 0;
    let pendingCommitments = 0;
    let partialPaymentsTotal = 0;
    let totalSponsors = 0;
    let verifiedCount = 0;
    let pendingCount = 0;
    let partialCount = 0;

    for (const r of rows) {
      const status = String(r.verification_status || "PENDING").toUpperCase();
      if (status === "REJECTED") continue;

      const committed = Number(r.committed_amount) || 0;
      const received = Number(r.received_amount) || 0;
      totalSponsors += 1;
      totalCommitted += committed;

      if (status === "VERIFIED") {
        verifiedCount += 1;
        totalReceived += received;
      } else if (status === "PARTIAL") {
        partialCount += 1;
        totalReceived += received;
        partialPaymentsTotal += received;
        pendingCommitments += Math.max(0, committed - received);
      } else {
        pendingCount += 1;
        pendingCommitments += committed;
      }
    }

    const remainingTarget = Math.max(0, FUNDRAISING_TARGET_INR - totalReceived);
    const progressPercent = Math.min(
      100,
      Number(((totalReceived / FUNDRAISING_TARGET_INR) * 100).toFixed(2))
    );

    const budgetRows = stmtBudgetItems.all() as any[];
    const allExpenseRows = stmtAllBudgetExpenses.all() as any[];
    const expensesByCategory = new Map<string, Array<Record<string, any>>>();
    for (const exp of allExpenseRows) {
      const code = String(exp.category_code || "");
      if (!expensesByCategory.has(code)) {
        expensesByCategory.set(code, []);
      }
      expensesByCategory.get(code)!.push({
        id: Number(exp.id),
        categoryCode: code,
        description: String(exp.description || ""),
        amount: Number(exp.amount) || 0,
        expenseDate: String(exp.expense_date || ""),
        createdAt: exp.created_at,
        updatedAt: exp.updated_at,
      });
    }

    const estimatedProjectBudget = budgetRows.reduce(
      (sum, item) => sum + (Number(item.estimated_amount) || 0),
      0
    );
    const totalUtilised = budgetRows.reduce(
      (sum, item) => sum + (Number(item.actual_spent) || 0),
      0
    );
    const remainingBalance = totalReceived - totalUtilised;
    const budgetUtilisationPercent =
      estimatedProjectBudget > 0
        ? Number(((totalUtilised / estimatedProjectBudget) * 100).toFixed(2))
        : 0;

    let overrunCategoryCount = 0;
    const categories = budgetRows.map((b) => {
      const estimatedAmount = Number(b.estimated_amount) || 0;
      const actualSpent = Number(b.actual_spent) || 0;
      const isOverrun = actualSpent > estimatedAmount;
      if (isOverrun) overrunCategoryCount += 1;
      const progressPercent =
        estimatedAmount > 0
          ? Number(((actualSpent / estimatedAmount) * 100).toFixed(1))
          : actualSpent > 0
          ? 100
          : 0;
      const categoryExpenses = expensesByCategory.get(String(b.code)) || [];
      return {
        code: b.code,
        label: b.label,
        description: b.description,
        estimatedAmount,
        actualSpent,
        progressPercent,
        isOverrun,
        overrunAmount: Math.max(0, actualSpent - estimatedAmount),
        updatedAt: b.updated_at,
        expenses: categoryExpenses,
      };
    });

    return {
      targetAmount: FUNDRAISING_TARGET_INR,
      totalCommitted,
      totalReceived,
      pendingCommitments,
      partialPaymentsTotal,
      remainingTarget,
      progressPercent,
      totalSponsors,
      verifiedCount,
      partialCount,
      pendingCount,
      transparency: {
        estimatedProjectBudget,
        totalCollected: totalReceived,
        totalUtilised,
        remainingBalance,
        budgetUtilisationPercent,
        hasDeficit: remainingBalance < 0,
        overrunCategoryCount,
        categories,
      },
    };
  }

  function requireLangarAdmin(req: Request, res: Response, next: NextFunction) {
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

    const signed = verifyStatelessAdminToken(rawToken, "langar");
    if (signed) {
      (req as any).adminSession = {
        token_hash: tokenHash,
        role: signed.role,
        expires_at: signed.exp,
      };
      return next();
    }

    const session = stmtFindSession.get(tokenHash) as
      | { token_hash: string; role: string; expires_at: number }
      | undefined;

    if (!session || session.expires_at < now) {
      return res.status(401).json({ error: "Admin session expired. Please sign in again." });
    }
    (req as any).adminSession = session;
    return next();
  }

  // PUBLIC: Official payment configuration (uses env vars; shows clear placeholders until Foundation supplies details)
  router.get("/config", (_req, res) => {
    const upiId = cleanEnv("LANGAR_UPI_ID");
    const upiPayeeName = cleanEnv("LANGAR_UPI_PAYEE_NAME") || "Maulai Growh Foundation";
    const bankAccountHolder = cleanEnv("LANGAR_BANK_ACCOUNT_HOLDER");
    const bankName = cleanEnv("LANGAR_BANK_NAME");
    const bankAccountType = cleanEnv("LANGAR_BANK_ACCOUNT_TYPE");
    const bankAccountNumber = cleanEnv("LANGAR_BANK_ACCOUNT_NUMBER");
    const bankIfsc = cleanEnv("LANGAR_BANK_IFSC");
    const bankBranch = cleanEnv("LANGAR_BANK_BRANCH");
    const razorpayKeyId = cleanEnv("RAZORPAY_KEY_ID") || cleanEnv("VITE_RAZORPAY_KEY_ID");

    return res.json({
      targetAmount: FUNDRAISING_TARGET_INR,
      upi: {
        configured: Boolean(upiId),
        id: upiId,
        payeeName: upiPayeeName,
      },
      bank: {
        configured: Boolean(bankAccountHolder && bankAccountNumber && bankIfsc),
        accountHolder: bankAccountHolder,
        bankName,
        accountType: bankAccountType,
        accountNumber: bankAccountNumber,
        ifsc: bankIfsc,
        branch: bankBranch,
      },
      gateway: {
        configured: Boolean(razorpayKeyId && cleanEnv("RAZORPAY_KEY_SECRET")),
      },
      contact: {
        phone: cleanEnv("LANGAR_CONTACT_PHONE") || "+91 9680872049",
        email: cleanEnv("LANGAR_CONTACT_EMAIL") || "syedgggurdezi@gmail.com",
      },
    });
  });

  // Verified Funds Access Control: ₹5,000+ Paid Donors (and Admin Dashboard) only
  const donorAccessRateMap = new Map<string, { count: number; resetAt: number }>();

  function normalizePhoneDigits(val: string): string {
    const digits = String(val || "").replace(/\D/g, "");
    return digits.length >= 10 ? digits.slice(-10) : digits;
  }

  function signVerifiedDonorAccessToken(identifier: string, donorName: string): string {
    const payloadObj = {
      id: identifier.trim(),
      name: donorName.trim().slice(0, 80),
      exp: Date.now() + DONOR_ACCESS_TOKEN_TTL_MS,
    };
    const payloadB64 = Buffer.from(JSON.stringify(payloadObj), "utf-8").toString("base64url");
    const sig = crypto
      .createHmac("sha256", getLangarPdfTokenSecret())
      .update(`langar-donor-access:${payloadB64}`)
      .digest("base64url");
    return `${payloadB64}.${sig}`;
  }

  function parseVerifiedDonorAccessToken(
    token: string
  ): { identifier: string; donorName: string } | null {
    const raw = String(token || "").trim();
    const dotIdx = raw.indexOf(".");
    if (dotIdx <= 0 || dotIdx === raw.length - 1) return null;
    const payloadB64 = raw.slice(0, dotIdx);
    const sig = raw.slice(dotIdx + 1);
    const expectedSig = crypto
      .createHmac("sha256", getLangarPdfTokenSecret())
      .update(`langar-donor-access:${payloadB64}`)
      .digest("base64url");
    if (!safeCompare(sig, expectedSig)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf-8"));
      if (!parsed || typeof parsed.id !== "string" || typeof parsed.exp !== "number") return null;
      if (parsed.exp < Date.now()) return null;
      return {
        identifier: parsed.id.trim(),
        donorName: String(parsed.name || "").trim(),
      };
    } catch {
      return null;
    }
  }

  function evaluateDonorPaidEligibility(rawIdentifier: string): {
    eligible: boolean;
    matchedAny: boolean;
    hasPendingOnly: boolean;
    verifiedPaidTotal: number;
    donorName: string;
    canonicalIdentifier: string;
  } {
    const trimmed = String(rawIdentifier || "").trim();
    if (trimmed.length < 4) {
      return {
        eligible: false,
        matchedAny: false,
        hasPendingOnly: false,
        verifiedPaidTotal: 0,
        donorName: "",
        canonicalIdentifier: "",
      };
    }

    const lower = trimmed.toLowerCase();
    const upper = trimmed.toUpperCase();
    const isEmail = lower.includes("@");
    const digits10 = normalizePhoneDigits(trimmed);
    const isPhone = !isEmail && digits10.length === 10 && !/[a-zA-Z]/.test(trimmed);

    let verifiedPaidTotal = 0;
    let matchedAny = false;
    let donorName = "";
    let canonicalIdentifier = trimmed;

    // 1. Check Hussaini Langar Sponsorships table
    const langarRows = stmtAllSponsors.all() as any[];
    for (const r of langarRows) {
      const refMatch = String(r.reference_number || "").trim().toUpperCase() === upper;
      const emailMatch = isEmail && String(r.email || "").trim().toLowerCase() === lower;
      const phoneMatch = isPhone && normalizePhoneDigits(String(r.mobile || "")) === digits10;
      if (!refMatch && !emailMatch && !phoneMatch) continue;

      matchedAny = true;
      if (!donorName && r.sponsor_name) donorName = String(r.sponsor_name).trim();
      const status = String(r.verification_status || "PENDING").toUpperCase();
      if (status === "VERIFIED") {
        verifiedPaidTotal += Math.max(0, Number(r.received_amount) || 0);
      }
      if (refMatch) canonicalIdentifier = String(r.reference_number).trim();
    }

    // 2. Check General Donations table (paid/confirmed donations >= ₹5,000 also qualify)
    try {
      const donationRows = db
        .prepare(
          "SELECT receipt_number, amount, donor_name, donor_email, donor_mobile, status FROM donations"
        )
        .all() as any[];
      const paidStatuses = new Set(["CONFIRMED", "PAID", "CAPTURED", "VERIFIED", "SUCCESS"]);
      for (const d of donationRows) {
        const refMatch = String(d.receipt_number || "").trim().toUpperCase() === upper;
        const emailMatch = isEmail && String(d.donor_email || "").trim().toLowerCase() === lower;
        const phoneMatch = isPhone && normalizePhoneDigits(String(d.donor_mobile || "")) === digits10;
        if (!refMatch && !emailMatch && !phoneMatch) continue;

        matchedAny = true;
        if (!donorName && d.donor_name) donorName = String(d.donor_name).trim();
        const st = String(d.status || "").trim().toUpperCase();
        if (paidStatuses.has(st)) {
          verifiedPaidTotal += Math.max(0, Number(d.amount) || 0);
        }
        if (refMatch) canonicalIdentifier = String(d.receipt_number).trim();
      }
    } catch {
      // Donations table may not exist in standalone contexts
    }

    const eligible = verifiedPaidTotal >= VERIFIED_FUNDS_MIN_PAID_INR;
    return {
      eligible,
      matchedAny,
      hasPendingOnly: matchedAny && verifiedPaidTotal === 0,
      verifiedPaidTotal,
      donorName: donorName || "Valued Donor",
      canonicalIdentifier,
    };
  }

  function hasValidAdminBearer(req: Request): boolean {
    const authHeader = String(req.headers.authorization || "");
    if (!authHeader.startsWith("Bearer ")) return false;
    const rawToken = authHeader.slice(7).trim();
    if (!rawToken || rawToken.length < 20) return false;
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    stmtCleanupExpiredSessions.run(Date.now());
    const session = stmtFindSession.get(tokenHash) as { expires_at: number } | undefined;
    return Boolean(session && session.expires_at >= Date.now());
  }

  function buildPublicSummaryResponse(
    unlocked: boolean,
    donorMeta?: { donorName?: string; verifiedTotal?: number }
  ) {
    const stats = computeFinancialStats();
    const rows = stmtAllSponsors.all() as any[];

    const recognitionWall = rows
      .filter((r) => {
        const status = String(r.verification_status || "PENDING").toUpperCase();
        return status !== "REJECTED" && Number(r.consent_recognition) === 1;
      })
      .map((r) => ({
        id: r.id,
        referenceNumber: r.reference_number,
        displayName: Number(r.is_anonymous) === 1 ? "Anonymous Sponsor" : r.sponsor_name,
        isAnonymous: Number(r.is_anonymous) === 1,
        categoryId: r.category_id,
        categoryLabel: r.category_label,
        city: Number(r.is_anonymous) === 1 ? "" : r.city,
        country: Number(r.is_anonymous) === 1 ? "" : r.country,
        amount:
          Number(r.consent_show_amount) === 1
            ? Number(r.verification_status === "VERIFIED" ? r.received_amount : r.committed_amount)
            : null,
        verificationStatus: r.verification_status,
        createdAt: r.created_at,
      }));

    if (!unlocked) {
      return {
        verifiedFundsUnlocked: false,
        minPaidDonationForAccess: VERIFIED_FUNDS_MIN_PAID_INR,
        targetAmount: stats.targetAmount,
        totalCommitted: 0,
        totalReceived: 0,
        pendingCommitments: 0,
        partialPaymentsTotal: 0,
        remainingTarget: stats.targetAmount,
        progressPercent: 0,
        totalSponsors: 0,
        verifiedCount: 0,
        partialCount: 0,
        pendingCount: 0,
        transparency: {
          estimatedProjectBudget: stats.transparency.estimatedProjectBudget,
          totalCollected: null,
          totalUtilised: null,
          remainingBalance: null,
          budgetUtilisationPercent: null,
          hasDeficit: false,
          overrunCategoryCount: 0,
          categories: stats.transparency.categories.map((c) => ({
            code: c.code,
            label: c.label,
            description: c.description,
            estimatedAmount: c.estimatedAmount,
            actualSpent: null,
            progressPercent: null,
            isOverrun: false,
            overrunAmount: 0,
            expenses: [],
          })),
        },
        recognitionWall,
      };
    }

    return {
      verifiedFundsUnlocked: true,
      minPaidDonationForAccess: VERIFIED_FUNDS_MIN_PAID_INR,
      donorAccessName: donorMeta?.donorName || "",
      donorVerifiedTotal: donorMeta?.verifiedTotal ?? 0,
      ...stats,
      recognitionWall,
    };
  }

  // PUBLIC: Verify ₹5,000+ Paid Donor to unlock Live Verified Funds visibility
  router.post("/verify-donor-access", (req, res) => {
    try {
      const ip = String(req.headers["x-forwarded-for"] || req.ip || "unknown")
        .split(",")[0]
        .trim();
      const now = Date.now();
      const rate = donorAccessRateMap.get(ip);
      if (rate && rate.resetAt > now) {
        if (rate.count >= 20) {
          return res.status(429).json({
            unlocked: false,
            error: "Too many verification attempts. Please wait a few minutes and try again.",
          });
        }
        rate.count += 1;
      } else {
        donorAccessRateMap.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
      }

      const identifier = String(req.body?.identifier || "").trim().slice(0, 120);
      if (identifier.length < 4) {
        return res.status(400).json({
          unlocked: false,
          error: "Please enter your Reference ID, Receipt No., Mobile Number, or Email.",
        });
      }

      const check = evaluateDonorPaidEligibility(identifier);
      if (check.eligible) {
        const donorAccessToken = signVerifiedDonorAccessToken(
          check.canonicalIdentifier,
          check.donorName
        );
        return res.json({
          unlocked: true,
          donorAccessToken,
          donorName: check.donorName,
          verifiedTotal: check.verifiedPaidTotal,
          minRequired: VERIFIED_FUNDS_MIN_PAID_INR,
          summary: buildPublicSummaryResponse(true, {
            donorName: check.donorName,
            verifiedTotal: check.verifiedPaidTotal,
          }),
        });
      }

      if (check.hasPendingOnly) {
        return res.status(403).json({
          unlocked: false,
          reason: "PAYMENT_PENDING",
          verifiedTotal: 0,
          minRequired: VERIFIED_FUNDS_MIN_PAID_INR,
          error:
            "Your registration was found, but payment verification is still pending. Verified Funds unlock once ₹5,000+ is verified as Paid.",
        });
      }

      if (check.verifiedPaidTotal > 0 && check.verifiedPaidTotal < VERIFIED_FUNDS_MIN_PAID_INR) {
        const shortfall = VERIFIED_FUNDS_MIN_PAID_INR - check.verifiedPaidTotal;
        return res.status(403).json({
          unlocked: false,
          reason: "BELOW_THRESHOLD",
          verifiedTotal: check.verifiedPaidTotal,
          minRequired: VERIFIED_FUNDS_MIN_PAID_INR,
          shortfall,
          error: `Your verified paid contribution is ₹${check.verifiedPaidTotal.toLocaleString("en-IN")}. Live Verified Funds unlock at ₹5,000+ paid (₹${shortfall.toLocaleString("en-IN")} more needed).`,
        });
      }

      return res.status(404).json({
        unlocked: false,
        reason: "NOT_FOUND",
        verifiedTotal: 0,
        minRequired: VERIFIED_FUNDS_MIN_PAID_INR,
        error:
          "No verified paid donation of ₹5,000 or more was found for this Reference ID, Mobile, or Email.",
      });
    } catch (err) {
      console.error("Verify donor access error:", err);
      return res.status(500).json({
        unlocked: false,
        error: "Unable to verify donor access right now.",
      });
    }
  });

  // PUBLIC: Live fundraising progress (Verified Funds figures gated to ₹5,000+ Paid Donors & Admins)
  router.get("/summary", (req, res) => {
    try {
      let unlocked = false;
      let donorMeta: { donorName?: string; verifiedTotal?: number } | undefined;

      if (hasValidAdminBearer(req)) {
        unlocked = true;
        donorMeta = { donorName: "Foundation Administrator", verifiedTotal: VERIFIED_FUNDS_MIN_PAID_INR };
      } else {
        const tokenHeader = String(req.headers["x-langar-donor-token"] || "").trim();
        if (tokenHeader) {
          const parsed = parseVerifiedDonorAccessToken(tokenHeader);
          if (parsed) {
            const liveCheck = evaluateDonorPaidEligibility(parsed.identifier);
            if (liveCheck.eligible) {
              unlocked = true;
              donorMeta = {
                donorName: liveCheck.donorName || parsed.donorName,
                verifiedTotal: liveCheck.verifiedPaidTotal,
              };
            }
          }
        }
      }

      return res.json(buildPublicSummaryResponse(unlocked, donorMeta));
    } catch (err) {
      console.error("Langar summary error:", err);
      return res.status(500).json({ error: "Could not load fundraising summary." });
    }
  });

  // PUBLIC: Submit Official Sponsorship Registration (Automated DB + PDF + Sponsor & Admin Emails + Duplicate Prevention)
  router.post("/sponsors", async (req, res) => {
    try {
      const body = req.body || {};

      const sponsorName = String(body.sponsorName || "").trim();
      const mobile = String(body.mobile || "").trim();
      const email = String(body.email || "").trim();
      const city = String(body.city || "").trim();
      const country = String(body.country || "").trim();
      const address = String(body.address || "").trim().slice(0, 400);

      const categoryId = String(body.categoryId || "special").trim().slice(0, 60);
      const categoryLabel = String(body.categoryLabel || "Special Contribution")
        .trim()
        .slice(0, 100);
      const committedAmount = Number(body.committedAmount);
      const contributionType = String(body.contributionType || "Esal-e-Sawab / Memorial Offering")
        .trim()
        .slice(0, 80);
      const specialMessage = String(body.specialMessage || "").trim().slice(0, 600);
      const bookingLanguage = normalizeLangarEmailLang(body.language);
      const rawVisitDate = String(body.cashPaymentVisitDate || "").trim().slice(0, 20);
      const cashPaymentVisitDate = /^\d{4}-\d{2}-\d{2}$/.test(rawVisitDate) ? rawVisitDate : "";
      const occasion = String(body.occasion || "10 Muharram (Ashura) / Hussaini Niyaz")
        .trim()
        .slice(0, 160);
      const duaNames = String(body.duaNames || "").trim().slice(0, 400);
      const pan = String(body.pan || "").trim().toUpperCase().slice(0, 20);
      const require80G = Boolean(body.require80G);
      const idempotencyKey = String(body.idempotencyKey || "")
        .trim()
        .replace(/[^A-Za-z0-9_-]/g, "")
        .slice(0, 80);

      const allowedDeclaredStatuses = new Set(["Paid", "Partially Paid", "Pending"]);
      const declaredPaymentStatus = allowedDeclaredStatuses.has(String(body.paymentStatus))
        ? String(body.paymentStatus)
        : "Pending";

      const allowedMethods = new Set(["UPI", "Bank Transfer", "Online Gateway", "Offline Cash", "Other"]);
      const paymentMethod = allowedMethods.has(String(body.paymentMethod))
        ? String(body.paymentMethod)
        : "UPI";

      const utrNumber = String(body.utrNumber || "").trim().toUpperCase().slice(0, 80);
      const verifiedReceiptNumber = String(body.verifiedReceiptNumber || "").trim().slice(0, 80);
      const verifiedPaymentId = String(body.verifiedPaymentId || "").trim().slice(0, 80);

      const consentDeclaration = Boolean(body.consentDeclaration);
      const consentPrivacy = Boolean(body.consentPrivacy);
      const consentRecognition = Boolean(body.consentRecognition);
      const consentShowAmount = Boolean(body.consentShowAmount);
      const isAnonymous = Boolean(body.isAnonymous);

      // Server-side validation
      const fieldErrors: Record<string, string> = {};
      if (sponsorName.length < 2 || sponsorName.length > 120) {
        fieldErrors.sponsorName = "Please enter a valid Sponsor or Organisation name.";
      }
      const mobileDigits = mobile.replace(/\D/g, "");
      if (mobileDigits.length < 7 || mobileDigits.length > 15) {
        fieldErrors.mobile = "Please enter a valid mobile number (7–15 digits).";
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        fieldErrors.email = "Please enter a valid email address or leave it blank.";
      }
      if (city.length < 2 || city.length > 80) {
        fieldErrors.city = "Please enter your city.";
      }
      if (country.length < 2 || country.length > 80) {
        fieldErrors.country = "Please enter your country.";
      }
      if (!Number.isFinite(committedAmount) || committedAmount < 1 || committedAmount > 100000000) {
        fieldErrors.committedAmount = "Please enter a valid contribution amount (minimum ₹1).";
      }
      if (declaredPaymentStatus !== "Pending" && utrNumber && !/^[A-Z0-9/_ -]{4,80}$/.test(utrNumber)) {
        fieldErrors.utrNumber = "Please enter a valid Transaction / UTR reference number.";
      }
      if (!consentDeclaration) {
        fieldErrors.consentDeclaration = "Please confirm your declared sponsorship commitment.";
      }
      if (!consentPrivacy) {
        fieldErrors.consentPrivacy = "Please accept the privacy and data-use consent.";
      }

      if (Object.keys(fieldErrors).length > 0) {
        return res.status(400).json({
          error: Object.values(fieldErrors)[0],
          fieldErrors,
        });
      }

      // Duplicate submission prevention (idempotency key + 2-minute exact-match guard)
      const existingDuplicate =
        (idempotencyKey ? (stmtFindByIdempotencyKey.get(idempotencyKey) as any) : null) ||
        (stmtFindRecentDuplicate.get(
          sponsorName,
          mobile,
          committedAmount,
          paymentMethod,
          utrNumber
        ) as any);

      if (existingDuplicate) {
        const dupCommitted = Number(existingDuplicate.committed_amount) || 0;
        const dupReceived = Number(existingDuplicate.received_amount) || 0;
        const dupPending = Math.max(0, dupCommitted - dupReceived);
        return res.status(200).json({
          success: true,
          duplicatePrevented: true,
          pdfStatus: existingDuplicate.pdf_status || "GENERATED",
          pdfFilename: existingDuplicate.pdf_filename || "",
          pdfAccessToken: signLangarPdfToken(existingDuplicate.reference_number),
          donorEmailStatus: existingDuplicate.sponsor_email_status || "NOT_SENT",
          donorPdfAttached: existingDuplicate.pdf_status === "GENERATED",
          adminEmailStatus: existingDuplicate.admin_email_status || "NOT_SENT",
          acknowledgement: {
            referenceNumber: existingDuplicate.reference_number,
            sponsorName: existingDuplicate.sponsor_name,
            categoryId: existingDuplicate.category_id,
            categoryLabel: existingDuplicate.category_label,
            committedAmount: dupCommitted,
            receivedAmount: dupReceived,
            pendingAmount: dupPending,
            paymentStatusLabel: deriveAccuratePaymentStatusLabel(
              existingDuplicate.verification_status,
              dupReceived,
              dupCommitted
            ),
            contributionType: existingDuplicate.contribution_type,
            declaredPaymentStatus: existingDuplicate.declared_payment_status,
            verificationStatus: existingDuplicate.verification_status,
            paymentMethod: existingDuplicate.payment_method,
            utrNumber: existingDuplicate.utr_number,
            city: existingDuplicate.city,
            country: existingDuplicate.country,
            hasProof: Boolean(existingDuplicate.proof_filename),
            createdAt: existingDuplicate.created_at,
          },
        });
      }

      // Optional Payment Proof Upload (strict mime & size check + confined filename)
      let savedProofFilename = "";
      let savedProofMime = "";
      if (body.proofFile && typeof body.proofFile === "object") {
        const mime = String(body.proofFile.mimeType || "").toLowerCase();
        const dataBase64 = String(body.proofFile.dataBase64 || "");
        const ext = ALLOWED_PROOF_MIMES[mime];
        if (!ext) {
          return res.status(400).json({
            error: "Payment proof must be a PNG, JPG, WebP image, or PDF document.",
          });
        }
        const cleanedBase64 = dataBase64.replace(/^data:[^;]+;base64,/, "");
        const buffer = Buffer.from(cleanedBase64, "base64");
        if (buffer.length === 0 || buffer.length > MAX_PROOF_BYTES) {
          return res.status(400).json({
            error: "Payment proof file size must be under 3 MB.",
          });
        }
        const safeName = `proof-${Date.now()}-${crypto.randomBytes(12).toString("hex")}${ext}`;
        const targetPath = path.resolve(UPLOADS_ROOT, safeName);
        if (!targetPath.startsWith(UPLOADS_ROOT + path.sep)) {
          return res.status(400).json({ error: "Invalid file path." });
        }
        fs.writeFileSync(targetPath, buffer);
        savedProofFilename = safeName;
        savedProofMime = mime;
      }

      // IMPORTANT: Never auto-verify funds as received without server-verified gateway record or Admin verification!
      let finalVerificationStatus = "PENDING";
      let finalReceivedAmount = 0;
      let finalDeclaredStatus = declaredPaymentStatus;
      let finalUtr = utrNumber;

      if (verifiedReceiptNumber && verifiedPaymentId) {
        try {
          const verifiedDonation = db
            .prepare(
              `SELECT status, amount, payment_id FROM donations WHERE receipt_number = ? AND payment_id = ? AND status = 'SUCCESS'`
            )
            .get(verifiedReceiptNumber, verifiedPaymentId) as
            | { status: string; amount: number; payment_id: string }
            | undefined;

          if (verifiedDonation && Number(verifiedDonation.amount) > 0) {
            const alreadyLinked = db
              .prepare(`SELECT id FROM langar_sponsorships WHERE utr_number = ?`)
              .get(verifiedPaymentId.toUpperCase()) as { id: number } | undefined;

            if (!alreadyLinked) {
              finalVerificationStatus = "VERIFIED";
              finalReceivedAmount = Number(verifiedDonation.amount);
              finalDeclaredStatus = "Paid";
              finalUtr = verifiedPaymentId.toUpperCase();
            }
          }
        } catch {
          // Fallback safely to PENDING if donations table lookup fails
        }
      }

      const referenceNumber = generateLangarReference();

      stmtInsertSponsor.run(
        referenceNumber,
        sponsorName,
        mobile,
        email,
        city,
        country,
        address,
        categoryId,
        categoryLabel,
        committedAmount,
        finalReceivedAmount,
        contributionType,
        specialMessage,
        finalDeclaredStatus,
        finalVerificationStatus,
        paymentMethod,
        finalUtr,
        savedProofFilename,
        savedProofMime,
        consentDeclaration ? 1 : 0,
        consentPrivacy ? 1 : 0,
        consentRecognition ? 1 : 0,
        consentShowAmount ? 1 : 0,
        isAnonymous ? 1 : 0,
        bookingLanguage,
        cashPaymentVisitDate,
        occasion,
        duaNames,
        pan,
        require80G ? 1 : 0,
        idempotencyKey
      );

      if (finalVerificationStatus === "VERIFIED") {
        db.prepare(
          `UPDATE langar_sponsorships SET verified_at = CURRENT_TIMESTAMP WHERE reference_number = ?`
        ).run(referenceNumber);
      }

      const saved = stmtGetByRef.get(referenceNumber) as any;

      // Step 1: Generate & store Official Sponsorship & Contribution Acknowledgement PDF
      const pdfResult = await generateAndStoreLangarPdf(saved);

      // Step 2: Send Sponsor Confirmation Email + Administrative Notification Email in parallel (both with PDF attached)
      const [sponsorMailResult, adminMailResult] = await Promise.all([
        sendSponsorConfirmationEmailWithPdf(saved, pdfResult.buffer),
        sendAdminNotificationEmailWithPdf(saved, pdfResult.buffer),
      ]);

      persistLangarRegistrySnapshot();

      const savedCommitted = Number(saved.committed_amount) || 0;
      const savedReceived = Number(saved.received_amount) || 0;
      const savedPending = Math.max(0, savedCommitted - savedReceived);
      const donorAccessToken =
        String(saved.verification_status || "").toUpperCase() === "VERIFIED" &&
        savedReceived >= VERIFIED_FUNDS_MIN_PAID_INR
          ? signVerifiedDonorAccessToken(saved.reference_number, saved.sponsor_name)
          : undefined;

      return res.status(201).json({
        success: true,
        duplicatePrevented: false,
        donorAccessToken,
        pdfStatus: pdfResult.ok ? "GENERATED" : "FAILED",
        pdfError: pdfResult.error || "",
        pdfFilename: pdfResult.filename,
        pdfAccessToken: signLangarPdfToken(saved.reference_number),
        donorEmailStatus: sponsorMailResult.status,
        donorEmailError: sponsorMailResult.error,
        donorPdfAttached: sponsorMailResult.pdfAttached,
        adminEmailStatus: adminMailResult.status,
        adminEmailError: adminMailResult.error,
        acknowledgement: {
          referenceNumber: saved.reference_number,
          sponsorName: saved.sponsor_name,
          categoryId: saved.category_id,
          categoryLabel: saved.category_label,
          committedAmount: savedCommitted,
          receivedAmount: savedReceived,
          pendingAmount: savedPending,
          paymentStatusLabel: deriveAccuratePaymentStatusLabel(
            saved.verification_status,
            savedReceived,
            savedCommitted
          ),
          contributionType: saved.contribution_type,
          declaredPaymentStatus: saved.declared_payment_status,
          verificationStatus: saved.verification_status,
          paymentMethod: saved.payment_method,
          utrNumber: saved.utr_number,
          city: saved.city,
          country: saved.country,
          hasProof: Boolean(saved.proof_filename),
          createdAt: saved.created_at,
        },
      });
    } catch (err) {
      console.error("Langar sponsor submit error:", err);
      return res.status(500).json({ error: "Could not submit sponsorship registration." });
    }
  });

  // TOKEN-AUTHENTICATED SPONSOR DOWNLOAD: Official Sponsorship & Contribution Acknowledgement PDF
  router.get("/sponsorship-pdf/:ref", async (req, res) => {
    try {
      const ref = String(req.params.ref || "").trim();
      const token = String(req.query.token || "").trim();
      if (!ref || !verifyLangarPdfToken(ref, token)) {
        return res.status(403).json({ error: "Invalid or expired PDF download token." });
      }
      const row = stmtGetByRef.get(ref) as any;
      if (!row) {
        return res.status(404).json({ error: "Sponsorship record not found." });
      }
      const safeRef = String(row.reference_number).replace(/[^A-Za-z0-9_-]/g, "");
      const pdfBuffer = await generateLangarSponsorshipPdf(buildPdfInputFromSponsorRow(row));
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="Maulai-Growh-Foundation-Hussaini-Langar-${safeRef}.pdf"`
      );
      return res.send(pdfBuffer);
    } catch (err) {
      console.error("Langar sponsorship PDF download error:", err);
      return res.status(500).json({ error: "Could not generate sponsorship PDF." });
    }
  });

  // PUBLIC: Lookup official acknowledgement by reference number (no PII exposed)
  router.get("/receipt/:ref", (req, res) => {
    try {
      const ref = String(req.params.ref || "").trim();
      if (ref.length < 4) {
        return res.status(400).json({ error: "Please enter a valid reference number." });
      }
      const row = stmtGetByRef.get(ref) as any;
      if (!row) {
        return res.status(404).json({ error: "No Hussaini Langar sponsorship found for that reference." });
      }
      const committed = Number(row.committed_amount) || 0;
      const received = Number(row.received_amount) || 0;
      return res.json({
        found: true,
        acknowledgement: {
          referenceNumber: row.reference_number,
          sponsorName: Number(row.is_anonymous) === 1 ? "Anonymous Sponsor" : row.sponsor_name,
          categoryLabel: row.category_label,
          committedAmount: committed,
          receivedAmount: received,
          pendingAmount: Math.max(0, committed - received),
          paymentStatusLabel: deriveAccuratePaymentStatusLabel(
            row.verification_status,
            received,
            committed
          ),
          declaredPaymentStatus: row.declared_payment_status,
          verificationStatus: row.verification_status,
          paymentMethod: row.payment_method,
          city: Number(row.is_anonymous) === 1 ? "" : row.city,
          country: Number(row.is_anonymous) === 1 ? "" : row.country,
          createdAt: row.created_at,
        },
      });
    } catch (err) {
      console.error("Langar receipt lookup error:", err);
      return res.status(500).json({ error: "Unable to verify reference right now." });
    }
  });

  // ADMIN AUTH: Check setup state, Email Mailer availability, and active 2FA protections (no sensitive email leaked)
  router.get("/admin/status", (_req, res) => {
    const envPasscode = cleanEnv("LANGAR_ADMIN_PASSCODE");
    const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
    const dbAdmin = stmtGetAdminConfig.get() as any;
    const envConfigured = Boolean(envPasscode);
    const envEmailConfigured = Boolean(envEmail);
    const setupRequired = !envConfigured && !envEmailConfigured && !dbAdmin;
    const effectiveEmail = envEmail || normalizeAdminEmail(dbAdmin?.admin_email || "");
    const needsEmailBinding = !setupRequired && !effectiveEmail;
    const mailerConfigured = isAdminMailerConfigured();
    const mailerProvider = getAdminMailerProvider();
    const totpEnabled = Boolean(dbAdmin && Number(dbAdmin.totp_enabled) === 1 && dbAdmin.totp_secret);
    const emailOtpEnabled = dbAdmin ? Number(dbAdmin.email_otp_enabled ?? 1) === 1 : true;

    return res.json({
      envConfigured,
      envEmailConfigured,
      setupRequired,
      needsEmailBinding,
      smtpConfigured: mailerConfigured,
      mailerConfigured,
      mailerProvider,
      totpEnabled,
      emailOtpEnabled,
      twoFactorActive: Boolean((emailOtpEnabled && mailerConfigured && effectiveEmail) || totpEnabled),
    });
  });

  // ADMIN AUTH: One-time first-run setup (Email + Strong Password + Single-Use Recovery Codes)
  router.post("/admin/setup", (req, res) => {
    try {
      const envPasscode = cleanEnv("LANGAR_ADMIN_PASSCODE");
      if (envPasscode) {
        return res.status(403).json({
          error: "Administrator credentials are already managed via server environment secrets.",
        });
      }
      const existing = stmtGetAdminConfig.get() as any;
      if (existing) {
        return res.status(409).json({
          error: "Administrator credentials have already been claimed. Please sign in.",
        });
      }

      const email = normalizeAdminEmail(String(req.body?.email || ""));
      if (!isValidAdminEmail(email)) {
        return res.status(400).json({
          error: "Please enter a valid authorised administrator email address.",
        });
      }

      const password = String(req.body?.password || "");
      const pwCheck = validateStrongPassword(password);
      if (!pwCheck.valid) {
        return res.status(400).json({ error: pwCheck.error });
      }

      const { hash, salt } = hashPasswordScrypt(password);
      const { plaintextCodes, hashedCodes } = generateRecoveryCodes(6);
      stmtInsertAdminConfig.run("SUPER_ADMIN", email, hash, salt, JSON.stringify(hashedCodes));

      const rawToken = issueAdminSession("SUPER_ADMIN");
      recordAuditEvent(req, "ADMIN_SETUP", email, "First-run administrator account initialised with recovery codes.");

      return res.status(201).json({
        success: true,
        token: rawToken,
        role: "SUPER_ADMIN",
        adminEmail: email,
        recoveryCodes: plaintextCodes,
        smtpConfigured: isAdminMailerConfigured(),
        mailerConfigured: isAdminMailerConfigured(),
        mailerProvider: getAdminMailerProvider(),
      });
    } catch (err) {
      console.error("Admin setup error:", err);
      return res.status(500).json({ error: "Could not complete administrator setup." });
    }
  });

  // ADMIN AUTH (DIRECT EMAIL OTP): Disabled — Password + 2FA is strictly required
  router.post("/admin/login/request-email-otp", (req, res) => {
    const inputEmail = normalizeAdminEmail(String(req.body?.email || ""));
    recordAuditEvent(
      req,
      "PASSWORDLESS_OTP_BLOCKED",
      inputEmail,
      "Blocked passwordless Email OTP sign-in attempt; Password + 2FA is required."
    );
    return res.status(403).json({
      error:
        "Passwordless Email OTP sign-in is disabled. Please sign in with your authorised email, password, and 2FA verification.",
    });
  });

  // ADMIN AUTH STEP 1: Verify Authorised Admin Email + Password (with brute-force lockout & 2FA OTP dispatch)
  router.post("/admin/login", async (req, res) => {
    try {
      const ip = getClientIp(req);
      const inputEmail = normalizeAdminEmail(String(req.body?.email || ""));
      const password = String(req.body?.password || "");

      const ipLock = checkAuthLockout(`login-ip:${ip}`);
      if (ipLock.locked) {
        return res.status(429).json({
          error: `Too many failed sign-in attempts. Please wait ${Math.ceil(ipLock.retryAfterSeconds / 60)} minute(s) before trying again.`,
          retryAfterSeconds: ipLock.retryAfterSeconds,
        });
      }

      if (!inputEmail || !password) {
        return res.status(400).json({
          error: "Please enter both your authorised administrator email and password.",
        });
      }

      const pairLockKey = `login-pair:${ip}:${inputEmail}`;
      const pairLock = checkAuthLockout(pairLockKey);
      if (pairLock.locked) {
        return res.status(429).json({
          error: `Account sign-in temporarily locked due to repeated failed attempts. Try again in ${Math.ceil(pairLock.retryAfterSeconds / 60)} minute(s).`,
          retryAfterSeconds: pairLock.retryAfterSeconds,
        });
      }

      const envPasscode = cleanEnv("LANGAR_ADMIN_PASSCODE");
      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      let dbAdmin = stmtGetAdminConfig.get() as any;

      if (!envPasscode && !dbAdmin) {
        return res.status(400).json({
          error: "Administrator access has not been initialised yet. Complete first-run setup.",
        });
      }

      const pwResult = verifyCurrentAdminPassword(password);
      const expectedEmail = envEmail || normalizeAdminEmail(dbAdmin?.admin_email || "");

      let emailMatches = false;
      let boundLegacyEmail = false;

      if (expectedEmail) {
        emailMatches = safeCompare(inputEmail, expectedEmail);
      } else if (pwResult.valid && isValidAdminEmail(inputEmail)) {
        // Legacy password-only admin binding their email on first upgraded sign-in
        dbAdmin = ensureAdminConfigRowForEnv();
        stmtUpdateAdminEmailSettings.run(inputEmail, 1);
        dbAdmin = stmtGetAdminConfig.get() as any;
        emailMatches = true;
        boundLegacyEmail = true;
      }

      if (!pwResult.valid || !emailMatches) {
        const failIp = recordAuthFailure(`login-ip:${ip}`);
        const failPair = recordAuthFailure(pairLockKey);
        const lockedNow = failIp.locked || failPair.locked;
        recordAuditEvent(
          req,
          lockedNow ? "LOGIN_LOCKOUT" : "LOGIN_FAILED",
          inputEmail,
          lockedNow ? "Temporarily locked after 5 failed attempts." : "Invalid email or password."
        );
        return res.status(lockedNow ? 429 : 401).json({
          error: lockedNow
            ? "Too many failed attempts. Sign-in is temporarily locked for 15 minutes."
            : "Invalid administrator email or password.",
          attemptsRemaining: Math.min(failIp.attemptsRemaining, failPair.attemptsRemaining),
        });
      }

      clearAuthFailures(`login-ip:${ip}`);
      clearAuthFailures(pairLockKey);

      const verifiedEmail = expectedEmail || inputEmail;
      if (boundLegacyEmail) {
        recordAuditEvent(req, "EMAIL_BOUND", verifiedEmail, "Authorised admin email bound to account.");
      }

      const mailerConfigured = isAdminMailerConfigured();
      const emailOtpEnabled = dbAdmin ? Number(dbAdmin.email_otp_enabled ?? 1) === 1 : true;
      const totpEnabled = Boolean(
        dbAdmin && Number(dbAdmin.totp_enabled) === 1 && dbAdmin.totp_secret
      );
      const recoveryCount = countRecoveryCodes(dbAdmin?.recovery_codes_json);

      const shouldSendEmailOtp = Boolean(emailOtpEnabled && mailerConfigured && verifiedEmail);
      const requiresTwoFactor = shouldSendEmailOtp || totpEnabled;

      if (requiresTwoFactor) {
        stmtCleanupExpiredChallenges.run(Date.now());
        const challengeId = crypto.randomBytes(24).toString("hex");
        const expiresAt = Date.now() + OTP_TTL_MS;
        let otpHash = "";
        let otpSalt = "";
        let emailSent = false;
        let smtpDeliveryError = "";

        if (shouldSendEmailOtp) {
          const otpCode = generateNumericOtp();
          const hashed = hashOtpValue(otpCode);
          otpHash = hashed.hash;
          otpSalt = hashed.salt;

          const sendResult = await sendAdminOtpEmail({
            toEmail: verifiedEmail,
            otpCode,
            ipAddress: ip,
            purpose: "login",
          });

          if (sendResult.sent) {
            emailSent = true;
            recordAuditEvent(
              req,
              "OTP_SENT",
              verifiedEmail,
              `6-digit Email OTP dispatched via ${getAdminMailerProvider()}.`
            );
          } else {
            smtpDeliveryError = sendResult.error || "Email delivery failed.";
            recordAuditEvent(req, "OTP_EMAIL_ERROR", verifiedEmail, smtpDeliveryError);
            // If no alternative second factor (TOTP or recovery code) exists, inform admin clearly
            if (!totpEnabled && recoveryCount === 0) {
              return res.status(502).json({
                error:
                  "Password verified, but the 6-digit Email OTP could not be delivered. Please verify your SMTP or Resend settings.",
              });
            }
          }
        }

        const resendAfter = emailSent ? Date.now() + OTP_RESEND_COOLDOWN_MS : 0;
        stmtInsertOtpChallenge.run(
          challengeId,
          verifiedEmail,
          pwResult.role,
          otpHash,
          otpSalt,
          expiresAt,
          resendAfter,
          emailSent ? 1 : 0
        );

        return res.json({
          success: true,
          requiresOtp: true,
          challengeId,
          maskedEmail: maskEmail(verifiedEmail),
          methods: {
            emailOtp: emailSent,
            totp: totpEnabled,
            recoveryCode: recoveryCount > 0,
          },
          expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
          resendCooldownSeconds: emailSent ? Math.floor(OTP_RESEND_COOLDOWN_MS / 1000) : 0,
          smtpDeliveryError: smtpDeliveryError || undefined,
        });
      }

      // If neither SMTP nor TOTP is configured yet (initial preview setup), issue session and recommend enabling 2FA
      const rawToken = issueAdminSession(pwResult.role);
      recordAuditEvent(
        req,
        "LOGIN_SUCCESS",
        verifiedEmail,
        "Signed in with email & password (2FA pending SMTP/Authenticator setup)."
      );

      return res.json({
        success: true,
        requiresOtp: false,
        token: rawToken,
        role: pwResult.role,
        adminEmail: verifiedEmail,
        twoFactorRecommended: true,
      });
    } catch (err) {
      console.error("Admin login error:", err);
      return res.status(500).json({ error: "Authentication failed." });
    }
  });

  // ADMIN AUTH STEP 2: Verify 6-Digit Email OTP, Authenticator TOTP Code, or Single-Use Recovery Code
  router.post("/admin/login/verify-otp", (req, res) => {
    try {
      const ip = getClientIp(req);
      const otpLockKey = `otp-ip:${ip}`;
      const otpLock = checkAuthLockout(otpLockKey);
      if (otpLock.locked) {
        return res.status(429).json({
          error: `Too many invalid verification attempts. Please wait ${Math.ceil(otpLock.retryAfterSeconds / 60)} minute(s).`,
          retryAfterSeconds: otpLock.retryAfterSeconds,
        });
      }

      const challengeId = String(req.body?.challengeId || "").trim();
      const code = String(req.body?.code || "").trim();
      const method = String(req.body?.method || "email").trim().toLowerCase();

      if (!challengeId || !code) {
        return res.status(400).json({ error: "Please enter your verification code." });
      }

      stmtCleanupExpiredChallenges.run(Date.now());
      const challenge = stmtGetOtpChallenge.get(challengeId) as any;
      if (!challenge || Number(challenge.expires_at) < Date.now()) {
        return res.status(401).json({
          error: "Verification session expired. Please sign in again to request a fresh code.",
          expired: true,
        });
      }

      if (Number(challenge.attempts) >= MAX_OTP_CHALLENGE_ATTEMPTS) {
        stmtDeleteOtpChallenge.run(challengeId);
        return res.status(401).json({
          error: "Maximum verification attempts reached. Please sign in again.",
          expired: true,
        });
      }

      const dbAdmin = stmtGetAdminConfig.get() as any;
      let verified = false;
      let verifiedVia = "EMAIL_OTP";
      let remainingRecoveryCodes: number | undefined;

      if (method === "email") {
        const cleanDigits = code.replace(/\s+/g, "");
        if (
          Number(challenge.email_sent) === 1 &&
          challenge.otp_hash &&
          challenge.otp_salt &&
          /^\d{6}$/.test(cleanDigits)
        ) {
          const candidateHash = hashOtpValue(cleanDigits, challenge.otp_salt).hash;
          verified = safeCompare(candidateHash, challenge.otp_hash);
          verifiedVia = "EMAIL_OTP";
        }
      } else if (method === "totp") {
        if (dbAdmin && Number(dbAdmin.totp_enabled) === 1 && dbAdmin.totp_secret) {
          const totpResult = verifyTotpCode(
            dbAdmin.totp_secret,
            code,
            Number(dbAdmin.totp_last_step || 0)
          );
          if (totpResult.valid && totpResult.step) {
            stmtUpdateTotpLastStep.run(totpResult.step);
            verified = true;
            verifiedVia = "AUTHENTICATOR_TOTP";
          }
        }
      } else if (method === "recovery") {
        if (dbAdmin && dbAdmin.recovery_codes_json) {
          const consumed = consumeRecoveryCode(dbAdmin.recovery_codes_json, code);
          if (consumed.valid) {
            stmtUpdateRecoveryCodes.run(consumed.updatedJson);
            verified = true;
            verifiedVia = "RECOVERY_CODE";
            remainingRecoveryCodes = consumed.remainingCount;
          }
        }
      } else {
        return res.status(400).json({ error: "Unsupported verification method." });
      }

      if (!verified) {
        stmtIncrementOtpAttempts.run(challengeId);
        const failRes = recordAuthFailure(otpLockKey);
        const updatedAttempts = Number(challenge.attempts) + 1;
        const exhausted = updatedAttempts >= MAX_OTP_CHALLENGE_ATTEMPTS;
        if (exhausted) {
          stmtDeleteOtpChallenge.run(challengeId);
        }
        recordAuditEvent(
          req,
          "OTP_FAILED",
          challenge.admin_email,
          `Invalid ${method.toUpperCase()} verification code (attempt ${updatedAttempts}/${MAX_OTP_CHALLENGE_ATTEMPTS}).`
        );
        return res.status(failRes.locked ? 429 : 401).json({
          error: exhausted
            ? "Too many invalid codes. This verification challenge has been cancelled — please sign in again."
            : "Invalid verification code. Please check the code and try again.",
          expired: exhausted,
          attemptsRemaining: Math.max(0, MAX_OTP_CHALLENGE_ATTEMPTS - updatedAttempts),
        });
      }

      // Success — consume single-use challenge and issue memory-only Bearer session token
      stmtDeleteOtpChallenge.run(challengeId);
      clearAuthFailures(otpLockKey);
      const rawToken = issueAdminSession(challenge.role || "SUPER_ADMIN");
      recordAuditEvent(
        req,
        "LOGIN_SUCCESS",
        challenge.admin_email,
        `2-Step verification passed via ${verifiedVia}.`
      );

      return res.json({
        success: true,
        token: rawToken,
        role: challenge.role || "SUPER_ADMIN",
        adminEmail: challenge.admin_email,
        verifiedVia,
        remainingRecoveryCodes,
      });
    } catch (err) {
      console.error("Admin OTP verify error:", err);
      return res.status(500).json({ error: "Could not verify code right now." });
    }
  });

  // ADMIN AUTH STEP 2: Resend Email OTP with server-enforced 60-second cooldown
  router.post("/admin/login/resend-otp", async (req, res) => {
    try {
      const ip = getClientIp(req);
      const challengeId = String(req.body?.challengeId || "").trim();
      if (!challengeId) {
        return res.status(400).json({ error: "Missing verification challenge." });
      }

      stmtCleanupExpiredChallenges.run(Date.now());
      const challenge = stmtGetOtpChallenge.get(challengeId) as any;
      if (!challenge || Number(challenge.expires_at) < Date.now()) {
        return res.status(401).json({
          error: "Verification session expired. Please sign in again.",
          expired: true,
        });
      }

      const now = Date.now();
      if (Number(challenge.resend_after) > now) {
        const waitSec = Math.ceil((Number(challenge.resend_after) - now) / 1000);
        return res.status(429).json({
          error: `Please wait ${waitSec} second(s) before requesting a new code.`,
          retryAfterSeconds: waitSec,
        });
      }

      if (!isAdminMailerConfigured()) {
        return res.status(503).json({
          error: "Email OTP delivery is not configured on the server.",
        });
      }

      const freshOtp = generateNumericOtp();
      const hashed = hashOtpValue(freshOtp);
      const sendResult = await sendAdminOtpEmail({
        toEmail: challenge.admin_email,
        otpCode: freshOtp,
        ipAddress: ip,
        purpose: "login",
      });

      if (!sendResult.sent) {
        return res.status(502).json({
          error: sendResult.error || "Failed to resend Email OTP.",
        });
      }

      stmtRefreshOtpChallenge.run(
        hashed.hash,
        hashed.salt,
        now + OTP_TTL_MS,
        now + OTP_RESEND_COOLDOWN_MS,
        challengeId
      );
      recordAuditEvent(req, "OTP_RESENT", challenge.admin_email, "Fresh 6-digit Email OTP dispatched.");

      return res.json({
        success: true,
        maskedEmail: maskEmail(challenge.admin_email),
        expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
        resendCooldownSeconds: Math.floor(OTP_RESEND_COOLDOWN_MS / 1000),
      });
    } catch (err) {
      console.error("Admin OTP resend error:", err);
      return res.status(500).json({ error: "Could not resend verification code." });
    }
  });

  // ADMIN AUTH: Logout
  router.post("/admin/logout", requireLangarAdmin, (req, res) => {
    const session = (req as any).adminSession;
    if (session?.token_hash) {
      stmtDeleteSession.run(session.token_hash);
      stmtRevokeSession.run(
        session.token_hash,
        Number(session.expires_at || Date.now() + SESSION_TTL_MS)
      );
    }
    return res.json({ success: true });
  });

  // PROTECTED ADMIN: Security & 2FA Settings Overview + Recent Audit Log
  router.get("/admin/security", requireLangarAdmin, (_req, res) => {
    try {
      stmtCleanupExpiredSessions.run(Date.now());
      const envPasscodeActive = Boolean(cleanEnv("LANGAR_ADMIN_PASSCODE"));
      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      const dbAdmin = stmtGetAdminConfig.get() as any;
      const effectiveEmail = envEmail || normalizeAdminEmail(dbAdmin?.admin_email || "");
      const activeSessionsCount =
        (stmtCountActiveSessions.get(Date.now()) as { cnt: number } | undefined)?.cnt || 0;
      const auditLogs = stmtRecentAuditLogs.all() as any[];

      return res.json({
        adminEmail: effectiveEmail,
        envPasscodeActive,
        envEmailActive: Boolean(envEmail),
        smtpConfigured: isAdminMailerConfigured(),
        mailerConfigured: isAdminMailerConfigured(),
        mailerProvider: getAdminMailerProvider(),
        emailOtpEnabled: dbAdmin ? Number(dbAdmin.email_otp_enabled ?? 1) === 1 : true,
        totpEnabled: Boolean(dbAdmin && Number(dbAdmin.totp_enabled) === 1 && dbAdmin.totp_secret),
        recoveryCodesCount: countRecoveryCodes(dbAdmin?.recovery_codes_json),
        activeSessionsCount,
        auditLogs: auditLogs.map((l) => ({
          id: l.id,
          eventType: l.event_type,
          email: l.email,
          ipAddress: l.ip_address,
          details: l.details,
          createdAt: l.created_at,
        })),
      });
    } catch (err) {
      console.error("Admin security load error:", err);
      return res.status(500).json({ error: "Could not load security settings." });
    }
  });

  // PROTECTED ADMIN: Update Authorised Admin Email & Email OTP Preference (requires password)
  router.put("/admin/security/email", requireLangarAdmin, (req, res) => {
    try {
      const currentPassword = String(req.body?.currentPassword || "");
      if (!verifyCurrentAdminPassword(currentPassword).valid) {
        return res.status(401).json({ error: "Current administrator password is incorrect." });
      }

      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      const dbAdmin = ensureAdminConfigRowForEnv();
      const requestedEmail = normalizeAdminEmail(String(req.body?.email || dbAdmin.admin_email || ""));
      const targetEmail = envEmail || requestedEmail;

      if (!isValidAdminEmail(targetEmail)) {
        return res.status(400).json({ error: "Please enter a valid administrator email address." });
      }

      const emailOtpEnabled = Boolean(req.body?.emailOtpEnabled) ? 1 : 0;
      stmtUpdateAdminEmailSettings.run(targetEmail, emailOtpEnabled);
      recordAuditEvent(
        req,
        "EMAIL_SETTINGS_UPDATED",
        targetEmail,
        `Email OTP ${emailOtpEnabled ? "enabled" : "disabled"}.`
      );

      return res.json({
        success: true,
        adminEmail: targetEmail,
        emailOtpEnabled: Boolean(emailOtpEnabled),
      });
    } catch (err) {
      console.error("Admin email update error:", err);
      return res.status(500).json({ error: "Could not update email verification settings." });
    }
  });

  // PROTECTED ADMIN: Send Test Verification Email via SMTP
  router.post("/admin/security/test-otp-email", requireLangarAdmin, async (req, res) => {
    try {
      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      const dbAdmin = stmtGetAdminConfig.get() as any;
      const targetEmail = envEmail || normalizeAdminEmail(dbAdmin?.admin_email || "");

      if (!isValidAdminEmail(targetEmail)) {
        return res.status(400).json({
          error: "Please save an authorised administrator email address first.",
        });
      }
      if (!isAdminMailerConfigured()) {
        return res.status(400).json({
          error:
            "Email delivery secrets (SMTP_HOST, SMTP_USER, SMTP_PASS or RESEND_API_KEY) are not configured yet in Settings → Secrets.",
        });
      }

      const result = await sendAdminOtpEmail({
        toEmail: targetEmail,
        otpCode: "000000",
        ipAddress: getClientIp(req),
        purpose: "test",
      });

      if (!result.sent) {
        return res.status(502).json({ error: result.error || "Could not send test email." });
      }

      recordAuditEvent(
        req,
        "TEST_EMAIL_SENT",
        targetEmail,
        `Verification test email delivered via ${getAdminMailerProvider()}.`
      );
      return res.json({
        success: true,
        message: `Test security email delivered to ${maskEmail(targetEmail)}.`,
      });
    } catch (err) {
      console.error("Admin test email error:", err);
      return res.status(500).json({ error: "Failed to send test email." });
    }
  });

  // PROTECTED ADMIN: Initialise Authenticator App (TOTP) with 100% locally generated QR Code
  router.post("/admin/security/totp/init", requireLangarAdmin, async (_req, res) => {
    try {
      const dbAdmin = ensureAdminConfigRowForEnv();
      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      const accountLabel =
        envEmail || normalizeAdminEmail(dbAdmin.admin_email || "") || "admin@maulaigrowhfoundation.org";

      const secret = generateTotpSecret();
      stmtSetPendingTotp.run(secret);

      const otpAuthUri = buildOtpAuthUri(accountLabel, secret);
      const qrDataUrl = await QRCode.toDataURL(otpAuthUri, {
        width: 220,
        margin: 2,
        color: { dark: "#14110a", light: "#ffffff" },
      });

      return res.json({
        success: true,
        manualKey: secret,
        qrDataUrl,
        accountLabel,
      });
    } catch (err) {
      console.error("Admin TOTP init error:", err);
      return res.status(500).json({ error: "Could not initialise Authenticator App setup." });
    }
  });

  // PROTECTED ADMIN: Confirm 6-Digit Authenticator App Code to Activate TOTP 2FA
  router.post("/admin/security/totp/confirm", requireLangarAdmin, (req, res) => {
    try {
      const code = String(req.body?.code || "").trim();
      const dbAdmin = stmtGetAdminConfig.get() as any;
      if (!dbAdmin?.pending_totp_secret) {
        return res.status(400).json({
          error: "No pending Authenticator App setup found. Start setup again.",
        });
      }

      const check = verifyTotpCode(dbAdmin.pending_totp_secret, code, 0);
      if (!check.valid || !check.step) {
        return res.status(400).json({
          error: "Invalid 6-digit Authenticator code. Please check your app clock and try again.",
        });
      }

      stmtEnableTotp.run(dbAdmin.pending_totp_secret, check.step);

      // Auto-generate recovery codes if none exist yet so admin always has a backup
      let newRecoveryCodes: string[] | undefined;
      if (countRecoveryCodes(dbAdmin.recovery_codes_json) === 0) {
        const generated = generateRecoveryCodes(6);
        stmtUpdateRecoveryCodes.run(JSON.stringify(generated.hashedCodes));
        newRecoveryCodes = generated.plaintextCodes;
      }

      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      recordAuditEvent(
        req,
        "TOTP_ENABLED",
        envEmail || dbAdmin.admin_email || "",
        "Authenticator App (6-digit TOTP) 2FA activated."
      );

      return res.json({
        success: true,
        totpEnabled: true,
        recoveryCodes: newRecoveryCodes,
      });
    } catch (err) {
      console.error("Admin TOTP confirm error:", err);
      return res.status(500).json({ error: "Could not activate Authenticator App 2FA." });
    }
  });

  // PROTECTED ADMIN: Disable Authenticator App (requires current password)
  router.post("/admin/security/totp/disable", requireLangarAdmin, (req, res) => {
    try {
      const currentPassword = String(req.body?.currentPassword || "");
      if (!verifyCurrentAdminPassword(currentPassword).valid) {
        return res.status(401).json({ error: "Current administrator password is incorrect." });
      }
      const dbAdmin = ensureAdminConfigRowForEnv();
      stmtDisableTotp.run();
      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      recordAuditEvent(
        req,
        "TOTP_DISABLED",
        envEmail || dbAdmin.admin_email || "",
        "Authenticator App 2FA disabled by administrator."
      );
      return res.json({ success: true, totpEnabled: false });
    } catch (err) {
      console.error("Admin TOTP disable error:", err);
      return res.status(500).json({ error: "Could not disable Authenticator App 2FA." });
    }
  });

  // PROTECTED ADMIN: Regenerate 6 Single-Use Emergency Recovery Codes (requires current password)
  router.post("/admin/security/recovery-codes/regenerate", requireLangarAdmin, (req, res) => {
    try {
      const currentPassword = String(req.body?.currentPassword || "");
      if (!verifyCurrentAdminPassword(currentPassword).valid) {
        return res.status(401).json({ error: "Current administrator password is incorrect." });
      }
      const dbAdmin = ensureAdminConfigRowForEnv();
      const { plaintextCodes, hashedCodes } = generateRecoveryCodes(6);
      stmtUpdateRecoveryCodes.run(JSON.stringify(hashedCodes));
      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      recordAuditEvent(
        req,
        "RECOVERY_CODES_REGENERATED",
        envEmail || dbAdmin.admin_email || "",
        "6 new single-use emergency recovery codes generated."
      );
      return res.json({
        success: true,
        recoveryCodes: plaintextCodes,
      });
    } catch (err) {
      console.error("Admin recovery codes error:", err);
      return res.status(500).json({ error: "Could not regenerate recovery codes." });
    }
  });

  // PROTECTED ADMIN: Change Administrator Password (requires current password + strong policy)
  router.put("/admin/security/password", requireLangarAdmin, (req, res) => {
    try {
      if (cleanEnv("LANGAR_ADMIN_PASSCODE")) {
        return res.status(400).json({
          error:
            "Password is managed by the server environment secret LANGAR_ADMIN_PASSCODE. Update it in Settings → Secrets.",
        });
      }
      const currentPassword = String(req.body?.currentPassword || "");
      const newPassword = String(req.body?.newPassword || "");

      if (!verifyCurrentAdminPassword(currentPassword).valid) {
        return res.status(401).json({ error: "Current administrator password is incorrect." });
      }
      const pwCheck = validateStrongPassword(newPassword);
      if (!pwCheck.valid) {
        return res.status(400).json({ error: pwCheck.error });
      }

      const { hash, salt } = hashPasswordScrypt(newPassword);
      stmtUpdateAdminPassword.run(hash, salt);

      // Revoke all other active sessions on password change
      const session = (req as any).adminSession;
      if (session?.token_hash) {
        stmtDeleteOtherSessions.run(session.token_hash);
      }

      const dbAdmin = stmtGetAdminConfig.get() as any;
      recordAuditEvent(
        req,
        "PASSWORD_CHANGED",
        dbAdmin?.admin_email || "",
        "Administrator password changed; all other sessions revoked."
      );

      return res.json({
        success: true,
        message: "Administrator password updated and all other active sessions signed out.",
      });
    } catch (err) {
      console.error("Admin password update error:", err);
      return res.status(500).json({ error: "Could not update administrator password." });
    }
  });

  // PROTECTED ADMIN: Sign Out All Devices (revoke all active admin sessions)
  router.post("/admin/security/revoke-all-sessions", requireLangarAdmin, (req, res) => {
    try {
      const dbAdmin = stmtGetAdminConfig.get() as any;
      const envEmail = normalizeAdminEmail(cleanEnv("LANGAR_ADMIN_EMAIL"));
      stmtDeleteAllSessions.run();
      recordAuditEvent(
        req,
        "ALL_SESSIONS_REVOKED",
        envEmail || dbAdmin?.admin_email || "",
        "Administrator revoked all active sessions across devices."
      );
      return res.json({ success: true });
    } catch (err) {
      console.error("Admin revoke sessions error:", err);
      return res.status(500).json({ error: "Could not revoke active sessions." });
    }
  });

  // PROTECTED ADMIN: Full dashboard overview, sponsor records, offline cash metrics & real email audit logs
  router.get("/admin/overview", requireLangarAdmin, (_req, res) => {
    try {
      const stats = computeFinancialStats();
      const rawSponsors = stmtAllSponsors.all() as any[];
      let offlineCashCount = 0;
      let offlineCashPendingCount = 0;
      let offlineCashVerifiedCount = 0;

      const sponsors = rawSponsors.map((r) => {
        const committedAmount = Number(r.committed_amount) || 0;
        const receivedAmount = Number(r.received_amount) || 0;
        const pendingAmount = Math.max(0, committedAmount - receivedAmount);
        const methodLower = String(r.payment_method || "").toLowerCase();
        const statusUpper = String(r.verification_status || "PENDING").toUpperCase();
        if (methodLower.includes("cash")) {
          offlineCashCount += 1;
          if (statusUpper === "VERIFIED") offlineCashVerifiedCount += 1;
          else if (statusUpper !== "REJECTED") offlineCashPendingCount += 1;
        }
        return {
          id: r.id,
          referenceNumber: r.reference_number,
          sponsorName: r.sponsor_name,
          mobile: r.mobile,
          email: r.email,
          city: r.city,
          country: r.country,
          address: r.address,
          categoryId: r.category_id,
          categoryLabel: r.category_label,
          committedAmount,
          receivedAmount,
          pendingAmount,
          paymentStatusLabel: deriveAccuratePaymentStatusLabel(
            r.verification_status,
            receivedAmount,
            committedAmount
          ),
          contributionType: r.contribution_type,
          specialMessage: r.special_message,
          occasion: r.occasion || "",
          duaNames: r.dua_names || "",
          cashPaymentVisitDate: r.cash_payment_visit_date || "",
          bookingLanguage: normalizeLangarEmailLang(r.booking_language),
          declaredPaymentStatus: r.declared_payment_status,
          verificationStatus: r.verification_status,
          paymentMethod: r.payment_method,
          utrNumber: r.utr_number,
          proofFilename: r.proof_filename,
          proofMime: r.proof_mime,
          consentRecognition: Number(r.consent_recognition) === 1,
          consentShowAmount: Number(r.consent_show_amount) === 1,
          isAnonymous: Number(r.is_anonymous) === 1,
          adminNotes: r.admin_notes || "",
          pdfStatus: r.pdf_status || "PENDING",
          pdfError: r.pdf_error || "",
          pdfFilename: r.pdf_filename || "",
          sponsorEmailStatus: r.sponsor_email_status || "NOT_SENT",
          sponsorEmailError: r.sponsor_email_error || "",
          sponsorEmailSentAt: r.sponsor_email_sent_at || null,
          adminEmailStatus: r.admin_email_status || "NOT_SENT",
          adminEmailError: r.admin_email_error || "",
          adminEmailSentAt: r.admin_email_sent_at || null,
          emailReceiptStatus: r.email_receipt_status || "NOT_SENT",
          emailReceiptError: r.email_receipt_error || "",
          emailReceiptSentAt: r.email_receipt_sent_at || null,
          verifiedAt: r.verified_at,
          createdAt: r.created_at,
        };
      });

      const emailLogs = (stmtRecentEmailLogs.all() as any[]).map((l) => ({
        id: l.id,
        referenceNumber: l.reference_number,
        recipientRole: l.recipient_role,
        recipientEmail: l.recipient_email,
        status: l.status,
        pdfAttached: Number(l.pdf_attached) === 1,
        errorMessage: l.error_message || "",
        createdAt: l.created_at,
      }));

      return res.json({
        ...stats,
        serverTime: new Date().toISOString(),
        offlineCashCount,
        offlineCashPendingCount,
        offlineCashVerifiedCount,
        sponsors,
        emailLogs,
      });
    } catch (err) {
      console.error("Admin overview error:", err);
      return res.status(500).json({ error: "Failed to load admin overview." });
    }
  });

  // PROTECTED ADMIN: Create a Walk-In / Manual Sponsorship directly from Admin Dashboard
  router.post("/admin/sponsors", requireLangarAdmin, async (req, res) => {
    try {
      const b = req.body || {};
      const sponsorName = String(b.sponsorName || "").trim().slice(0, 120);
      const mobile = String(b.mobile || "").trim().slice(0, 40);
      const email = String(b.email || "").trim().toLowerCase().slice(0, 120);
      const city = String(b.city || "Ajmer").trim().slice(0, 80) || "Ajmer";
      const country = String(b.country || "India").trim().slice(0, 80) || "India";
      const address = String(b.address || "").trim().slice(0, 220);
      const categoryId = String(b.categoryId || "special").trim().slice(0, 60);
      const categoryLabel = String(b.categoryLabel || "Special Contribution").trim().slice(0, 100);
      const committedAmount = Math.round(Number(b.committedAmount) || 0);
      const paymentMethod = String(b.paymentMethod || "Offline Cash").trim().slice(0, 60);
      const utrNumber = String(b.utrNumber || "").trim().slice(0, 80);
      const occasion = String(b.occasion || "10 Muharram (Ashura)").trim().slice(0, 120);
      const duaNames = String(b.duaNames || "").trim().slice(0, 200);
      const specialMessage = String(b.specialMessage || "").trim().slice(0, 300);
      const adminNotes = String(b.adminNotes || "Recorded via Foundation Admin Console").trim().slice(0, 500);
      const bookingLanguage = normalizeLangarEmailLang(b.language);
      const rawVisitDate = String(b.cashPaymentVisitDate || "").trim();
      const cashPaymentVisitDate = /^\d{4}-\d{2}-\d{2}$/.test(rawVisitDate) ? rawVisitDate : "";
      const sendEmail = b.sendEmail !== false;

      if (sponsorName.length < 2) {
        return res.status(400).json({ error: "Sponsor full name is required (at least 2 characters)." });
      }
      if (mobile.replace(/\D/g, "").length < 7) {
        return res.status(400).json({ error: "A valid mobile number is required." });
      }
      if (email && !isValidAdminEmail(email)) {
        return res.status(400).json({ error: "Please enter a valid email address or leave it blank." });
      }
      if (!Number.isFinite(committedAmount) || committedAmount < 1 || committedAmount > 100000000) {
        return res.status(400).json({ error: "Committed amount must be between ₹1 and ₹10,00,00,000." });
      }

      const allowedStatuses = new Set(["PENDING", "PARTIAL", "VERIFIED"]);
      const verificationStatus = allowedStatuses.has(String(b.verificationStatus || "PENDING").toUpperCase())
        ? String(b.verificationStatus || "PENDING").toUpperCase()
        : "PENDING";

      let receivedAmount = Math.round(Number(b.receivedAmount) || 0);
      if (verificationStatus === "VERIFIED") {
        receivedAmount = receivedAmount > 0 ? receivedAmount : committedAmount;
      } else if (verificationStatus === "PENDING") {
        receivedAmount = 0;
      } else {
        receivedAmount = Math.max(0, Math.min(committedAmount, receivedAmount));
      }

      const declaredPaymentStatus =
        verificationStatus === "VERIFIED"
          ? "Paid"
          : verificationStatus === "PARTIAL"
          ? "Partially Paid"
          : "Pending";

      const referenceNumber = generateLangarReference();
      const idempotencyKey = `admin-manual-${referenceNumber}-${crypto.randomBytes(4).toString("hex")}`;

      const insertRes = stmtInsertSponsor.run(
        referenceNumber,
        sponsorName,
        mobile,
        email,
        city,
        country,
        address,
        categoryId,
        categoryLabel,
        committedAmount,
        receivedAmount,
        "Sponsorship",
        specialMessage,
        declaredPaymentStatus,
        verificationStatus,
        paymentMethod,
        utrNumber,
        "",
        "",
        1,
        1,
        1,
        1,
        0,
        bookingLanguage,
        cashPaymentVisitDate,
        occasion,
        duaNames,
        "",
        0,
        idempotencyKey
      );

      const newId = Number(insertRes.lastInsertRowid);
      if (adminNotes) {
        stmtUpdateSponsorAdmin.run(
          verificationStatus,
          receivedAmount,
          adminNotes,
          cashPaymentVisitDate,
          utrNumber,
          paymentMethod,
          email,
          verificationStatus,
          newId
        );
      }

      const row = stmtGetById.get(newId) as any;
      const pdfResult = await generateAndStoreLangarPdf(row);

      let sponsorEmailStatus = "NOT_SENT";
      let emailReceiptStatus = "NOT_SENT";
      if (sendEmail && email) {
        const confirmOutcome = await sendSponsorConfirmationEmailWithPdf(row, pdfResult.buffer);
        sponsorEmailStatus = confirmOutcome.status;
        if (verificationStatus === "VERIFIED") {
          const receiptOutcome = await dispatchVerifiedLangarPdfReceiptEmail(row);
          emailReceiptStatus = receiptOutcome.emailReceiptStatus;
        }
      }

      recordAuditEvent(
        req,
        "ADMIN_MANUAL_ENTRY",
        email || mobile,
        `Manual sponsorship ${referenceNumber} added (${verificationStatus}, ₹${committedAmount}).`
      );

      persistLangarRegistrySnapshot();

      return res.status(201).json({
        success: true,
        referenceNumber,
        id: newId,
        pdfStatus: pdfResult.ok ? "GENERATED" : "FAILED",
        sponsorEmailStatus,
        emailReceiptStatus,
        stats: computeFinancialStats(),
      });
    } catch (err) {
      console.error("Admin manual sponsor creation error:", err);
      return res.status(500).json({ error: "Could not save manual sponsorship record." });
    }
  });

  // PROTECTED ADMIN: Verify or update a sponsor record (refreshes Sponsorship PDF + auto-emails Verified Receipt PDF on VERIFIED)
  router.patch("/admin/sponsors/:id", requireLangarAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid sponsor ID." });
      }
      const existing = stmtGetById.get(id) as any;
      if (!existing) {
        return res.status(404).json({ error: "Sponsor record not found." });
      }

      const allowedStatuses = new Set(["PENDING", "PARTIAL", "VERIFIED", "REJECTED"]);
      const nextStatus = String(req.body?.verificationStatus || existing.verification_status).toUpperCase();
      if (!allowedStatuses.has(nextStatus)) {
        return res.status(400).json({ error: "Invalid verification status." });
      }

      let nextReceived = Number(req.body?.receivedAmount);
      if (!Number.isFinite(nextReceived) || nextReceived < 0) {
        nextReceived =
          nextStatus === "VERIFIED"
            ? Number(existing.committed_amount)
            : nextStatus === "PENDING" || nextStatus === "REJECTED"
            ? 0
            : Number(existing.received_amount) || 0;
      }
      if (nextStatus === "PENDING" || nextStatus === "REJECTED") {
        nextReceived = 0;
      }

      const adminNotes = String(req.body?.adminNotes ?? existing.admin_notes ?? "")
        .trim()
        .slice(0, 500);

      const rawVisitDate =
        req.body?.cashPaymentVisitDate !== undefined
          ? String(req.body.cashPaymentVisitDate || "").trim()
          : String(existing.cash_payment_visit_date || "").trim();
      const nextVisitDate = /^\d{4}-\d{2}-\d{2}$/.test(rawVisitDate) ? rawVisitDate : "";

      const nextUtr =
        req.body?.utrNumber !== undefined
          ? String(req.body.utrNumber || "").trim().slice(0, 80)
          : String(existing.utr_number || "");

      const nextMethod =
        req.body?.paymentMethod !== undefined && String(req.body.paymentMethod).trim()
          ? String(req.body.paymentMethod).trim().slice(0, 60)
          : String(existing.payment_method || "");

      const nextEmail =
        req.body?.email !== undefined
          ? String(req.body.email || "").trim().toLowerCase().slice(0, 120)
          : String(existing.email || "").trim();
      if (nextEmail && !isValidAdminEmail(nextEmail)) {
        return res.status(400).json({ error: "Please enter a valid sponsor email address or leave it blank." });
      }

      stmtUpdateSponsorAdmin.run(
        nextStatus,
        nextReceived,
        adminNotes,
        nextVisitDate,
        nextUtr,
        nextMethod,
        nextEmail,
        nextStatus,
        id
      );

      let updated = stmtGetById.get(id) as any;
      // Keep stored Sponsorship Acknowledgement PDF synchronized with updated verified amounts/status/visit date
      await generateAndStoreLangarPdf(updated);

      let emailReceiptStatus = String(updated.email_receipt_status || "NOT_SENT");
      let emailReceiptError = String(updated.email_receipt_error || "");

      // Auto-email Official Verified PDF Receipt when newly marked VERIFIED (identical to Deg Form)
      if (
        nextStatus === "VERIFIED" &&
        (String(existing.verification_status || "").toUpperCase() !== "VERIFIED" ||
          emailReceiptStatus !== "EMAIL_SENT")
      ) {
        const mailOutcome = await dispatchVerifiedLangarPdfReceiptEmail(updated);
        emailReceiptStatus = mailOutcome.emailReceiptStatus;
        emailReceiptError = mailOutcome.emailReceiptError;
        updated = stmtGetById.get(id) as any;
      }

      recordAuditEvent(
        req,
        "SPONSOR_UPDATED",
        String(updated.email || updated.reference_number),
        `Updated ${updated.reference_number} → ${nextStatus} (Received ₹${nextReceived}).`
      );

      persistLangarRegistrySnapshot();

      const committed = Number(updated.committed_amount) || 0;
      const received = Number(updated.received_amount) || 0;

      return res.json({
        success: true,
        emailReceiptStatus,
        emailReceiptError,
        sponsor: {
          id: updated.id,
          referenceNumber: updated.reference_number,
          email: updated.email || "",
          verificationStatus: updated.verification_status,
          committedAmount: committed,
          receivedAmount: received,
          pendingAmount: Math.max(0, committed - received),
          cashPaymentVisitDate: updated.cash_payment_visit_date || "",
          utrNumber: updated.utr_number || "",
          paymentMethod: updated.payment_method || "",
          adminNotes: updated.admin_notes || "",
          emailReceiptStatus: updated.email_receipt_status || emailReceiptStatus,
          emailReceiptError: updated.email_receipt_error || emailReceiptError,
          verifiedAt: updated.verified_at,
        },
        stats: computeFinancialStats(),
      });
    } catch (err) {
      console.error("Admin sponsor update error:", err);
      return res.status(500).json({ error: "Could not update sponsor record." });
    }
  });

  // PROTECTED ADMIN: Delete a sponsorship record (for duplicates / cancelled test records) with strict file confinement
  router.delete("/admin/sponsors/:id", requireLangarAdmin, (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid sponsor ID." });
      }
      const existing = stmtGetById.get(id) as any;
      if (!existing) {
        return res.status(404).json({ error: "Sponsor record not found." });
      }
      const refNo = String(existing.reference_number || "");

      stmtDeleteEmailLogsByRef.run(refNo);
      stmtDeleteSponsorById.run(id);

      // Safely delete confined PDF and payment proof files if present
      if (existing.pdf_filename) {
        const pdfBase = path.basename(String(existing.pdf_filename));
        const pdfResolved = path.resolve(PDFS_ROOT, pdfBase);
        if (pdfResolved.startsWith(PDFS_ROOT + path.sep) && fs.existsSync(pdfResolved)) {
          try {
            fs.unlinkSync(pdfResolved);
          } catch {
            // Non-fatal file unlink error
          }
        }
      }
      if (existing.proof_filename) {
        const proofBase = path.basename(String(existing.proof_filename));
        const proofResolved = path.resolve(UPLOADS_ROOT, proofBase);
        if (proofResolved.startsWith(UPLOADS_ROOT + path.sep) && fs.existsSync(proofResolved)) {
          try {
            fs.unlinkSync(proofResolved);
          } catch {
            // Non-fatal file unlink error
          }
        }
      }

      recordAuditEvent(
        req,
        "SPONSOR_DELETED",
        String(existing.email || refNo),
        `Deleted record ${refNo} (${existing.sponsor_name}, ₹${existing.committed_amount}).`
      );

      persistLangarRegistrySnapshot();

      return res.json({
        success: true,
        deletedId: id,
        referenceNumber: refNo,
        stats: computeFinancialStats(),
      });
    } catch (err) {
      console.error("Admin sponsor delete error:", err);
      return res.status(500).json({ error: "Could not delete sponsor record." });
    }
  });

  // PROTECTED ADMIN: Download Official Sponsorship & Contribution Acknowledgement PDF
  router.get("/admin/sponsors/:id/pdf", requireLangarAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid sponsor ID." });
      }
      const row = stmtGetById.get(id) as any;
      if (!row) {
        return res.status(404).json({ error: "Sponsor record not found." });
      }
      const pdfResult = await generateAndStoreLangarPdf(row);
      if (!pdfResult.ok || !pdfResult.buffer) {
        return res.status(500).json({ error: pdfResult.error || "Could not generate sponsorship PDF." });
      }
      const safeRef = String(row.reference_number).replace(/[^A-Za-z0-9_-]/g, "");
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="Maulai-Growh-Foundation-Hussaini-Langar-${safeRef}.pdf"`
      );
      return res.send(pdfResult.buffer);
    } catch (err) {
      console.error("Admin download langar PDF error:", err);
      return res.status(500).json({ error: "Unable to download sponsorship PDF." });
    }
  });

  // PROTECTED ADMIN: Download Executive Admin Dossier PDF (Hussaini Crimson Red)
  router.get("/admin/sponsors/:id/admin-dossier-pdf", requireLangarAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid sponsor ID." });
      }
      const row = stmtGetById.get(id) as any;
      if (!row) {
        return res.status(404).json({ error: "Sponsor record not found." });
      }
      const pdfBuffer = await generateLangarAdminDossierPdf(buildPdfInputFromSponsorRow(row));
      const safeRef = String(row.reference_number).replace(/[^A-Za-z0-9_-]/g, "");
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="Maulai-Growh-Hussaini-Langar-Admin-Dossier-${safeRef}.pdf"`
      );
      return res.send(pdfBuffer);
    } catch (err) {
      console.error("Admin download dossier PDF error:", err);
      return res.status(500).json({ error: "Unable to generate Admin Dossier PDF." });
    }
  });

  // PROTECTED ADMIN: Download Official Verified Payment Receipt PDF (strictly VERIFIED only, Hussaini Crimson Red Trilingual)
  router.get("/admin/sponsors/:id/verified-receipt-pdf", requireLangarAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid sponsor ID." });
      }
      const row = stmtGetById.get(id) as any;
      if (!row) {
        return res.status(404).json({ error: "Sponsor record not found." });
      }
      if (String(row.verification_status || "").toUpperCase() !== "VERIFIED") {
        return res.status(400).json({
          error: "Official paid receipt PDF is only available after payment is marked VERIFIED.",
        });
      }
      const refNo = String(row.reference_number);
      const pdfBuffer = await generateLangarVerifiedReceiptPdf({
        ...buildPdfInputFromSponsorRow(row),
        submittedAt: row.verified_at || row.created_at || new Date().toISOString(),
      });
      const safeRef = refNo.replace(/[^A-Za-z0-9_-]/g, "");
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="Maulai-Growh-Foundation-Hussaini-Langar-Paid-Receipt-${safeRef}.pdf"`
      );
      return res.send(pdfBuffer);
    } catch (err) {
      console.error("Admin download verified receipt PDF error:", err);
      return res.status(500).json({ error: "Unable to generate verified receipt PDF." });
    }
  });

  // PROTECTED ADMIN: Resend Sponsorship Registration Confirmation Email + Sponsorship PDF
  router.post("/admin/sponsors/:id/resend-confirmation", requireLangarAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid sponsor ID." });
      }
      const existing = stmtGetById.get(id) as any;
      if (!existing) {
        return res.status(404).json({ error: "Sponsor record not found." });
      }
      const sponsorEmail = String(existing.email || "").trim();
      if (!sponsorEmail || !isValidAdminEmail(sponsorEmail)) {
        return res.status(400).json({ error: "No valid sponsor email address is recorded for this entry." });
      }

      const pdfResult = await generateAndStoreLangarPdf(existing);
      const mailOutcome = await sendSponsorConfirmationEmailWithPdf(existing, pdfResult.buffer);
      persistLangarRegistrySnapshot();
      if (mailOutcome.status !== "SENT") {
        return res.status(502).json({
          success: false,
          error: mailOutcome.error || "Could not send sponsorship confirmation email.",
          sponsorEmailStatus: mailOutcome.status,
        });
      }

      recordAuditEvent(
        req,
        "CONFIRMATION_EMAIL_RESENT",
        sponsorEmail,
        `Resent Hussaini Langar confirmation email & PDF for ${existing.reference_number}.`
      );

      return res.json({
        success: true,
        sponsorEmailStatus: "SENT",
        sentTo: sponsorEmail,
        sentAt: new Date().toISOString(),
        pdfAttached: mailOutcome.pdfAttached,
        message: `Sponsorship Confirmation Email & Hussaini Red PDF sent to ${sponsorEmail}.`,
      });
    } catch (err) {
      console.error("Admin resend langar confirmation error:", err);
      return res.status(500).json({ error: "Unable to resend confirmation email." });
    }
  });

  // PROTECTED ADMIN: Resend Official Verified PDF Receipt Email (VERIFIED only, Hussaini Crimson Red Trilingual)
  router.post("/admin/sponsors/:id/resend-receipt", requireLangarAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid sponsor ID." });
      }
      const existing = stmtGetById.get(id) as any;
      if (!existing) {
        return res.status(404).json({ error: "Sponsor record not found." });
      }
      if (String(existing.verification_status || "").toUpperCase() !== "VERIFIED") {
        return res.status(400).json({
          error: "Official verified PDF receipt can only be emailed after payment is marked VERIFIED.",
        });
      }
      const sponsorEmail = String(existing.email || "").trim();
      if (!sponsorEmail || !isValidAdminEmail(sponsorEmail)) {
        return res.status(400).json({ error: "No valid sponsor email address is recorded for this entry." });
      }

      const mailOutcome = await dispatchVerifiedLangarPdfReceiptEmail(existing);
      persistLangarRegistrySnapshot();
      if (mailOutcome.emailReceiptStatus !== "EMAIL_SENT") {
        return res.status(502).json({
          success: false,
          error: mailOutcome.emailReceiptError || "Could not send official PDF receipt email.",
          emailReceiptStatus: mailOutcome.emailReceiptStatus,
        });
      }

      recordAuditEvent(
        req,
        "RECEIPT_EMAIL_RESENT",
        sponsorEmail,
        `Resent Hussaini Langar Verified Paid Receipt PDF for ${existing.reference_number}.`
      );

      return res.json({
        success: true,
        emailReceiptStatus: "EMAIL_SENT",
        sentTo: sponsorEmail,
        sentAt: new Date().toISOString(),
        message: `Official Verified Paid Receipt PDF emailed to ${sponsorEmail}.`,
      });
    } catch (err) {
      console.error("Admin resend langar receipt error:", err);
      return res.status(500).json({ error: "Unable to resend official receipt email." });
    }
  });

  // PROTECTED ADMIN: View uploaded payment proof (strictly confined inside uploads directory)
  router.get("/admin/proof/:filename", requireLangarAdmin, (req, res) => {
    const filename = path.basename(String(req.params.filename || ""));
    if (!filename || !/^proof-[a-zA-Z0-9-]+\.(png|jpg|webp|pdf)$/.test(filename)) {
      return res.status(400).json({ error: "Invalid proof filename." });
    }
    const resolved = path.resolve(UPLOADS_ROOT, filename);
    if (!resolved.startsWith(UPLOADS_ROOT + path.sep) || !fs.existsSync(resolved)) {
      return res.status(404).json({ error: "Payment proof not found." });
    }
    return res.sendFile(resolved);
  });

  // PROTECTED ADMIN: Download CSV/Excel report
  router.get("/admin/export.csv", requireLangarAdmin, (_req, res) => {
    const rows = stmtAllSponsors.all() as any[];
    const headers = [
      "Registration ID",
      "Submission Date",
      "Sponsor / Organisation",
      "Mobile",
      "Email",
      "City",
      "Country",
      "Address",
      "Category",
      "Committed (INR)",
      "Verified Received (INR)",
      "Pending Balance (INR)",
      "Payment Status",
      "Declared Status",
      "Verification Status",
      "Payment Method",
      "UTR / Ref",
      "PDF Status",
      "Sponsor Email Status",
      "Admin Email Status",
      "Verified Receipt Email",
      "Admin Notes",
    ];
    const lines = [headers.map(sanitizeCsvCell).join(",")];
    for (const r of rows) {
      const committed = Number(r.committed_amount) || 0;
      const received = Number(r.received_amount) || 0;
      const pending = Math.max(0, committed - received);
      lines.push(
        [
          r.reference_number,
          r.created_at,
          r.sponsor_name,
          r.mobile,
          r.email,
          r.city,
          r.country,
          r.address || "",
          r.category_label,
          committed,
          received,
          pending,
          deriveAccuratePaymentStatusLabel(r.verification_status, received, committed),
          r.declared_payment_status,
          r.verification_status,
          r.payment_method,
          r.utr_number,
          r.pdf_status || "PENDING",
          r.sponsor_email_status || "NOT_SENT",
          r.admin_email_status || "NOT_SENT",
          r.email_receipt_status || "NOT_SENT",
          r.admin_notes || "",
        ]
          .map(sanitizeCsvCell)
          .join(",")
      );
    }

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="hussaini-langar-report-${new Date().toISOString().slice(0, 10)}.csv"`
    );
    return res.send("\uFEFF" + lines.join("\n"));
  });

  // PROTECTED ADMIN: Update Fund Transparency budget & actual utilisation figures
  router.put("/admin/budget", requireLangarAdmin, (req, res) => {
    try {
      const items = Array.isArray(req.body?.categories) ? req.body.categories : [];
      const allowDeficitOverride = Boolean(req.body?.allowDeficitOverride);
      if (items.length !== DEFAULT_BUDGET_CATEGORIES.length) {
        return res.status(400).json({
          error: `All ${DEFAULT_BUDGET_CATEGORIES.length} official budget categories must be submitted together.`,
        });
      }

      const seenCodes = new Set<string>();
      const normalizedItems: Array<{ code: string; estimatedAmount: number; actualSpent: number }> = [];
      let totalEstimated = 0;
      let totalActualSpent = 0;

      for (const item of items) {
        const code = String(item?.code || "").trim();
        if (!officialCodeSet.has(code) || seenCodes.has(code)) {
          return res.status(400).json({
            error: `Invalid or duplicate budget category code: ${code || "(empty)"}.`,
          });
        }
        seenCodes.add(code);

        const rawEst = Number(item?.estimatedAmount);
        const rawSpent = Number(item?.actualSpent);
        if (!Number.isFinite(rawEst) || rawEst < 0) {
          return res.status(400).json({
            error: `Estimated budget for ${code} must be a valid non-negative number.`,
          });
        }
        if (!Number.isFinite(rawSpent) || rawSpent < 0) {
          return res.status(400).json({
            error: `Actual spent for ${code} must be a valid non-negative number.`,
          });
        }

        const est = Math.round(rawEst);
        const spent = Math.round(rawSpent);

        // Contingency Reserve actual spent may ONLY update via real recorded expense entries
        if (code === CONTINGENCY_CATEGORY_CODE) {
          const contingencyRealSum = Math.round(
            Number((stmtSumCategoryExpenses.get(CONTINGENCY_CATEGORY_CODE) as { total: number })?.total || 0)
          );
          if (spent !== contingencyRealSum) {
            return res.status(400).json({
              error:
                "Emergency / Contingency Reserve actual spent can only be updated by recording a real expense entry with date and description.",
            });
          }
        }

        totalEstimated += est;
        totalActualSpent += spent;
        normalizedItems.push({ code, estimatedAmount: est, actualSpent: spent });
      }

      // Strict exact ₹15,00,000 total budget validation
      if (totalEstimated !== FUNDRAISING_TARGET_INR) {
        const diff = totalEstimated - FUNDRAISING_TARGET_INR;
        const diffSign = diff > 0 ? `+₹${diff.toLocaleString("en-IN")}` : `-₹${Math.abs(diff).toLocaleString("en-IN")}`;
        return res.status(400).json({
          code: "INVALID_BUDGET_TOTAL",
          error: `Total Estimated Budget must equal exactly ₹15,00,000. Current sum is ₹${totalEstimated.toLocaleString("en-IN")} (${diffSign}).`,
        });
      }

      // Prevent silent negative remaining balance
      const currentStats = computeFinancialStats();
      const projectedRemaining = currentStats.totalReceived - totalActualSpent;
      if (projectedRemaining < 0 && !allowDeficitOverride) {
        return res.status(400).json({
          code: "NEGATIVE_BALANCE",
          error: `Total Utilised (₹${totalActualSpent.toLocaleString("en-IN")}) exceeds Verified Collected Funds (₹${currentStats.totalReceived.toLocaleString("en-IN")}) by ₹${Math.abs(projectedRemaining).toLocaleString("en-IN")}. Confirm advance/deficit spend explicitly if intentional.`,
        });
      }

      db.exec("BEGIN IMMEDIATE");
      try {
        for (const row of normalizedItems) {
          stmtUpdateBudget.run(row.estimatedAmount, row.actualSpent, row.code);
        }
        db.exec("COMMIT");
      } catch (txErr) {
        db.exec("ROLLBACK");
        throw txErr;
      }
      persistLangarRegistrySnapshot();
      return res.json({
        success: true,
        stats: computeFinancialStats(),
      });
    } catch (err) {
      console.error("Admin budget update error:", err);
      return res.status(500).json({ error: "Could not update budget figures." });
    }
  });

  // PROTECTED ADMIN: Add a category-wise itemized expense entry (auto-updates Actual Spent, Utilised & Remaining Balance)
  router.post("/admin/budget/expenses", requireLangarAdmin, (req, res) => {
    try {
      const categoryCode = String(req.body?.categoryCode || "").trim();
      const description = String(req.body?.description || "").trim();
      const rawAmount = Number(req.body?.amount);
      const expenseDate = String(req.body?.expenseDate || "").trim();
      const allowDeficitOverride = Boolean(req.body?.allowDeficitOverride);

      if (!officialCodeSet.has(categoryCode)) {
        return res.status(400).json({ error: "Invalid budget category selected." });
      }
      if (description.length < 2 || description.length > 300) {
        return res.status(400).json({
          error: "Expense description must be between 2 and 300 characters.",
        });
      }
      if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
        return res.status(400).json({
          error: "Expense amount must be a valid positive number greater than ₹0.",
        });
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(expenseDate)) {
        return res.status(400).json({
          error: "Expense date must be in YYYY-MM-DD format.",
        });
      }

      const amount = Math.round(rawAmount);
      const currentStats = computeFinancialStats();
      const existingCat = currentStats.transparency.categories.find((c) => c.code === categoryCode);
      const existingCatExpenseSum = Math.round(
        Number((stmtSumCategoryExpenses.get(categoryCode) as { total: number })?.total || 0)
      );
      const nextCatSpent = existingCatExpenseSum + amount;
      const otherCatsSpent = currentStats.transparency.totalUtilised - (existingCat?.actualSpent || 0);
      const nextTotalUtilised = otherCatsSpent + nextCatSpent;
      const projectedRemaining = currentStats.totalReceived - nextTotalUtilised;

      if (projectedRemaining < 0 && !allowDeficitOverride) {
        return res.status(400).json({
          code: "NEGATIVE_BALANCE",
          error: `Recording this ₹${amount.toLocaleString("en-IN")} expense brings Total Utilised to ₹${nextTotalUtilised.toLocaleString("en-IN")}, exceeding Verified Collected Funds (₹${currentStats.totalReceived.toLocaleString("en-IN")}). Confirm advance/deficit spend if intentional.`,
        });
      }

      const info = stmtInsertBudgetExpense.run(categoryCode, description, amount, expenseDate);
      syncCategoryActualSpentFromExpenses(categoryCode);
      persistLangarRegistrySnapshot();

      const created = stmtGetBudgetExpenseById.get(info.lastInsertRowid) as any;
      return res.status(201).json({
        success: true,
        expense: created
          ? {
              id: Number(created.id),
              categoryCode: created.category_code,
              description: created.description,
              amount: Number(created.amount),
              expenseDate: created.expense_date,
              createdAt: created.created_at,
              updatedAt: created.updated_at,
            }
          : null,
        stats: computeFinancialStats(),
      });
    } catch (err) {
      console.error("Admin add budget expense error:", err);
      return res.status(500).json({ error: "Could not record expense entry." });
    }
  });

  // PROTECTED ADMIN: Update an existing itemized expense entry
  router.put("/admin/budget/expenses/:id", requireLangarAdmin, (req, res) => {
    try {
      const expenseId = Number(req.params.id);
      if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({ error: "Invalid expense ID." });
      }
      const existing = stmtGetBudgetExpenseById.get(expenseId) as any;
      if (!existing) {
        return res.status(404).json({ error: "Expense entry not found." });
      }

      const description = String(req.body?.description || "").trim();
      const rawAmount = Number(req.body?.amount);
      const expenseDate = String(req.body?.expenseDate || "").trim();
      const allowDeficitOverride = Boolean(req.body?.allowDeficitOverride);

      if (description.length < 2 || description.length > 300) {
        return res.status(400).json({
          error: "Expense description must be between 2 and 300 characters.",
        });
      }
      if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
        return res.status(400).json({
          error: "Expense amount must be a valid positive number greater than ₹0.",
        });
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(expenseDate)) {
        return res.status(400).json({
          error: "Expense date must be in YYYY-MM-DD format.",
        });
      }

      const amount = Math.round(rawAmount);
      const categoryCode = String(existing.category_code);
      const currentStats = computeFinancialStats();
      const existingCat = currentStats.transparency.categories.find((c) => c.code === categoryCode);
      const existingCatExpenseSum = Math.round(
        Number((stmtSumCategoryExpenses.get(categoryCode) as { total: number })?.total || 0)
      );
      const nextCatSpent = existingCatExpenseSum - (Number(existing.amount) || 0) + amount;
      const otherCatsSpent = currentStats.transparency.totalUtilised - (existingCat?.actualSpent || 0);
      const nextTotalUtilised = otherCatsSpent + nextCatSpent;
      const projectedRemaining = currentStats.totalReceived - nextTotalUtilised;

      if (projectedRemaining < 0 && !allowDeficitOverride) {
        return res.status(400).json({
          code: "NEGATIVE_BALANCE",
          error: `Updating this expense brings Total Utilised to ₹${nextTotalUtilised.toLocaleString("en-IN")}, exceeding Verified Collected Funds (₹${currentStats.totalReceived.toLocaleString("en-IN")}). Confirm advance/deficit spend if intentional.`,
        });
      }

      stmtUpdateBudgetExpense.run(description, amount, expenseDate, expenseId);
      syncCategoryActualSpentFromExpenses(categoryCode);
      persistLangarRegistrySnapshot();

      return res.json({
        success: true,
        stats: computeFinancialStats(),
      });
    } catch (err) {
      console.error("Admin update budget expense error:", err);
      return res.status(500).json({ error: "Could not update expense entry." });
    }
  });

  // PROTECTED ADMIN: Delete an itemized expense entry
  router.delete("/admin/budget/expenses/:id", requireLangarAdmin, (req, res) => {
    try {
      const expenseId = Number(req.params.id);
      if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({ error: "Invalid expense ID." });
      }
      const existing = stmtGetBudgetExpenseById.get(expenseId) as any;
      if (!existing) {
        return res.status(404).json({ error: "Expense entry not found." });
      }
      const categoryCode = String(existing.category_code);
      stmtDeleteBudgetExpense.run(expenseId);
      syncCategoryActualSpentFromExpenses(categoryCode);
      persistLangarRegistrySnapshot();

      return res.json({
        success: true,
        stats: computeFinancialStats(),
      });
    } catch (err) {
      console.error("Admin delete budget expense error:", err);
      return res.status(500).json({ error: "Could not delete expense entry." });
    }
  });

  // PROTECTED ADMIN: Restore missing sponsorship records from browser/admin backup snapshot without duplicating existing IDs
  router.post("/admin/restore-backup", requireLangarAdmin, (req, res) => {
    try {
      const list = Array.isArray(req.body?.sponsors) ? req.body.sponsors.slice(0, 500) : [];
      if (list.length === 0) {
        return res.json({ success: true, restoredCount: 0, totalSponsors: 0 });
      }
      let restoredCount = 0;
      for (const item of list) {
        if (item && typeof item === "object" && restoreSponsorRowFromBackup(item)) {
          restoredCount++;
        }
      }
      if (restoredCount > 0) {
        persistLangarRegistrySnapshot();
        recordAuditEvent(
          req,
          "REGISTRY_BACKUP_RESTORED",
          "admin",
          `Auto-restored ${restoredCount} sponsorship record(s) from saved dashboard backup.`
        );
      }
      const totalSponsors = (
        db.prepare("SELECT COUNT(*) as cnt FROM langar_sponsorships").get() as { cnt: number }
      ).cnt;
      return res.json({
        success: true,
        restoredCount,
        totalSponsors,
        stats: computeFinancialStats(),
      });
    } catch (err) {
      console.error("Admin restore-backup error:", err);
      return res.status(500).json({ error: "Could not restore sponsorship backup records." });
    }
  });

  return router;
}
