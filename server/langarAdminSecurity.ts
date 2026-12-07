import crypto from "crypto";
import nodemailer from "nodemailer";

export interface PasswordValidationResult {
  valid: boolean;
  error?: string;
}

export function cleanEnvVar(key: string): string {
  return String(process.env[key] || "").trim().replace(/^['"]|['"]$/g, "");
}

export function isValidAdminEmail(email: string): boolean {
  const trimmed = String(email || "").trim().toLowerCase();
  if (trimmed.length < 5 || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function normalizeAdminEmail(email: string): string {
  return String(email || "").trim().toLowerCase();
}

export function maskEmail(email: string): string {
  const clean = normalizeAdminEmail(email);
  const parts = clean.split("@");
  if (parts.length !== 2) return "***";
  const [local, domain] = parts;
  if (local.length <= 2) {
    return `${local[0] || "*"}***@${domain}`;
  }
  return `${local[0]}${"*".repeat(Math.min(5, Math.max(2, local.length - 2)))}${local[local.length - 1]}@${domain}`;
}

export function validateStrongPassword(password: string): PasswordValidationResult {
  if (typeof password !== "string" || password.length < 10) {
    return { valid: false, error: "Password must be at least 10 characters long." };
  }
  if (password.length > 128) {
    return { valid: false, error: "Password must be 128 characters or fewer." };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: "Password must include at least one uppercase letter (A–Z)." };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: "Password must include at least one lowercase letter (a–z)." };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: "Password must include at least one number (0–9)." };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, error: "Password must include at least one special character (e.g. !@#$%)." };
  }
  return { valid: true };
}

export function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashOtpValue(code: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const hash = crypto.createHmac("sha256", salt).update(code.trim()).digest("hex");
  return { hash, salt };
}

export function generateNumericOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

// ============================================================================
// Pure Node Crypto RFC 6238 TOTP (Google Authenticator / Authy compatible)
// ============================================================================
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (let i = 0; i < buffer.length; i++) {
    value = (value << 8) | buffer[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function base32Decode(input: string): Buffer {
  const clean = String(input || "")
    .toUpperCase()
    .replace(/=+$/g, "")
    .replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(clean[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret(): string {
  return base32Encode(crypto.randomBytes(20));
}

export function buildOtpAuthUri(adminEmail: string, secret: string): string {
  const issuer = "Maulai Growh Foundation";
  const label = encodeURIComponent(`${issuer}:${adminEmail}`);
  const encodedIssuer = encodeURIComponent(issuer);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodedIssuer}&algorithm=SHA1&digits=6&period=30`;
}

function generateHotp(secretBuffer: Buffer, counter: number): string {
  const counterBuf = Buffer.alloc(8);
  const high = Math.floor(counter / 0x100000000);
  const low = counter >>> 0;
  counterBuf.writeUInt32BE(high, 0);
  counterBuf.writeUInt32BE(low, 4);

  const hmac = crypto.createHmac("sha1", secretBuffer).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  return String(binary % 1_000_000).padStart(6, "0");
}

export function verifyTotpCode(
  secretBase32: string,
  codeInput: string,
  lastUsedStep = 0
): { valid: boolean; step?: number } {
  const cleanCode = String(codeInput || "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(cleanCode) || !secretBase32) {
    return { valid: false };
  }
  const secretBuf = base32Decode(secretBase32);
  if (secretBuf.length < 10) return { valid: false };

  const currentStep = Math.floor(Date.now() / 1000 / 30);
  for (let delta = -1; delta <= 1; delta++) {
    const step = currentStep + delta;
    if (step <= lastUsedStep) continue; // Replay protection
    const expected = generateHotp(secretBuf, step);
    if (safeCompare(cleanCode, expected)) {
      return { valid: true, step };
    }
  }
  return { valid: false };
}

// ============================================================================
// Emergency Single-Use Recovery Codes
// ============================================================================
export interface StoredRecoveryCode {
  salt: string;
  hash: string;
}

const RECOVERY_CHARSET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomRecoveryCode(): string {
  let raw = "";
  for (let i = 0; i < 8; i++) {
    raw += RECOVERY_CHARSET[crypto.randomInt(0, RECOVERY_CHARSET.length)];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4)}`;
}

export function generateRecoveryCodes(count = 6): {
  plaintextCodes: string[];
  hashedCodes: StoredRecoveryCode[];
} {
  const plaintextCodes: string[] = [];
  const hashedCodes: StoredRecoveryCode[] = [];
  for (let i = 0; i < count; i++) {
    const code = randomRecoveryCode();
    plaintextCodes.push(code);
    const normalized = code.replace(/[^A-Z0-9]/g, "").toUpperCase();
    hashedCodes.push(hashOtpValue(normalized));
  }
  return { plaintextCodes, hashedCodes };
}

export function consumeRecoveryCode(
  storedJson: string,
  inputCode: string
): { valid: boolean; updatedJson: string; remainingCount: number } {
  let list: StoredRecoveryCode[] = [];
  try {
    const parsed = JSON.parse(storedJson || "[]");
    if (Array.isArray(parsed)) list = parsed;
  } catch {
    list = [];
  }
  const normalized = String(inputCode || "")
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase();
  if (normalized.length < 8) {
    return { valid: false, updatedJson: JSON.stringify(list), remainingCount: list.length };
  }

  let matchedIdx = -1;
  for (let i = 0; i < list.length; i++) {
    const entry = list[i];
    if (!entry?.salt || !entry?.hash) continue;
    const candidate = hashOtpValue(normalized, entry.salt).hash;
    if (safeCompare(candidate, entry.hash)) {
      matchedIdx = i;
      break;
    }
  }

  if (matchedIdx === -1) {
    return { valid: false, updatedJson: JSON.stringify(list), remainingCount: list.length };
  }

  const remaining = list.filter((_, idx) => idx !== matchedIdx);
  return {
    valid: true,
    updatedJson: JSON.stringify(remaining),
    remainingCount: remaining.length,
  };
}

// ============================================================================
// Brute-Force Rate Limiter (Server-Side In-Memory)
// ============================================================================
const MAX_AUTH_FAILURES = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

interface AttemptTracker {
  failures: number;
  lockedUntil: number;
  lastAttemptAt: number;
}

const attemptStore = new Map<string, AttemptTracker>();

function pruneAttemptStore() {
  const now = Date.now();
  for (const [key, entry] of attemptStore.entries()) {
    if (entry.lockedUntil < now && now - entry.lastAttemptAt > LOCKOUT_DURATION_MS) {
      attemptStore.delete(key);
    }
  }
}

export function checkAuthLockout(key: string): { locked: boolean; retryAfterSeconds: number } {
  pruneAttemptStore();
  const entry = attemptStore.get(key);
  const now = Date.now();
  if (entry && entry.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000)),
    };
  }
  return { locked: false, retryAfterSeconds: 0 };
}

export function recordAuthFailure(key: string): {
  locked: boolean;
  attemptsRemaining: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const prev = attemptStore.get(key);
  const failures = prev && now - prev.lastAttemptAt < LOCKOUT_DURATION_MS ? prev.failures + 1 : 1;
  const locked = failures >= MAX_AUTH_FAILURES;
  const lockedUntil = locked ? now + LOCKOUT_DURATION_MS : 0;

  attemptStore.set(key, {
    failures,
    lockedUntil,
    lastAttemptAt: now,
  });

  return {
    locked,
    attemptsRemaining: Math.max(0, MAX_AUTH_FAILURES - failures),
    retryAfterSeconds: locked ? Math.ceil(LOCKOUT_DURATION_MS / 1000) : 0,
  };
}

export function clearAuthFailures(key: string): void {
  attemptStore.delete(key);
}

// ============================================================================
// Email OTP Delivery (Supports SMTP via Nodemailer OR Resend HTTPS API)
// ============================================================================
export function isAdminSmtpConfigured(): boolean {
  const host = cleanEnvVar("SMTP_HOST");
  const user = cleanEnvVar("SMTP_USER");
  const pass = cleanEnvVar("SMTP_PASS");
  return Boolean(host && user && pass && !user.includes("fake_user"));
}

export function isAdminResendConfigured(): boolean {
  const key = cleanEnvVar("RESEND_API_KEY");
  return Boolean(key && key.startsWith("re_"));
}

export function isAdminMailerConfigured(): boolean {
  return isAdminSmtpConfigured() || isAdminResendConfigured();
}

export function getAdminMailerProvider(): "SMTP" | "Resend" | "None" {
  if (isAdminSmtpConfigured()) return "SMTP";
  if (isAdminResendConfigured()) return "Resend";
  return "None";
}

function createSmtpTransporter() {
  const host = cleanEnvVar("SMTP_HOST");
  const rawPass = cleanEnvVar("SMTP_PASS");
  const pass = host.toLowerCase().includes("gmail") ? rawPass.replace(/\s+/g, "") : rawPass;
  const port = Number(cleanEnvVar("SMTP_PORT") || 587);
  const secure =
    port === 465 ? true : port === 587 ? false : cleanEnvVar("SMTP_SECURE") === "true";
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: cleanEnvVar("SMTP_USER"),
      pass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export async function sendAdminOtpEmail(params: {
  toEmail: string;
  otpCode: string;
  ipAddress: string;
  purpose: "login" | "test";
}): Promise<{ sent: boolean; error?: string }> {
  if (!isAdminMailerConfigured()) {
    return {
      sent: false,
      error:
        "Email delivery is not configured yet. Add Gmail SMTP secrets (SMTP_HOST, SMTP_USER, SMTP_PASS) or RESEND_API_KEY in Settings → Secrets.",
    };
  }

  try {
    const isTest = params.purpose === "test";
    const subject = isTest
      ? "Test Verification Email — Hussaini Langar Admin Security"
      : `${params.otpCode} — Hussaini Langar Admin Verification Code`;

    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const text = isTest
      ? `Maulai Growh Foundation — Hussaini Langar Admin Security\n\nThis confirms that Email OTP verification is active for ${params.toEmail}.\nTime (IST): ${timestamp}\nRequest IP: ${params.ipAddress}\n\nLabbaik Ya Hussain (AS)`
      : `Maulai Growh Foundation — Hussaini Langar Admin Sign-In\n\nYour 6-digit One-Time Verification Code (OTP) is: ${params.otpCode}\n\nThis code expires in 5 minutes and can only be used once.\nTime (IST): ${timestamp}\nRequest IP: ${params.ipAddress}\n\nIf you did not attempt to sign in, please secure your administrator account immediately.\n\nMaulai Growh Foundation · Jhalra Sharif, Ajmer Sharif Dargah`;

    const safeIpHtml = String(params.ipAddress || "unknown").replace(
      /[&<>"']/g,
      (ch) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch] || ch)
    );

    const html = `
      <div style="background:#0c0a09;padding:32px 16px;font-family:Georgia,'Times New Roman',serif;color:#1c1917;">
        <div style="max-width:560px;margin:0 auto;background:#faf8f3;border:2px solid #b8922e;padding:28px 32px;">
          <div style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#8B0000;font-weight:bold;">
            Maulai Growh Foundation &middot; Security Notice
          </div>
          <h2 style="margin:10px 0 6px;color:#14110a;font-size:22px;">
            ${isTest ? "Email OTP Delivery Confirmed" : "Administrator Sign-In Verification"}
          </h2>
          <p style="font-family:Arial,sans-serif;font-size:13px;line-height:1.6;color:#44403c;margin:0 0 18px;">
            ${
              isTest
                ? "Your email mail server is properly connected. Six-digit Email OTP verification codes for the Hussaini Langar Admin Dashboard will be delivered to this address."
                : "Use the single-use verification code below to complete your sign-in to the Hussaini Langar Fundraising &amp; Stewardship Console."
            }
          </p>
          ${
            isTest
              ? ""
              : `<div style="background:#14110a;border:1px solid #b8922e;padding:18px;text-align:center;margin:20px 0;">
                   <div style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:2.5px;text-transform:uppercase;color:#d4af37;margin-bottom:6px;">One-Time Verification Code</div>
                   <div style="font-family:monospace;font-size:32px;letter-spacing:8px;font-weight:bold;color:#FBE7A1;">${params.otpCode}</div>
                   <div style="font-family:Arial,sans-serif;font-size:11px;color:#a8a29e;margin-top:8px;">Valid for 5 minutes &middot; Never share this code with anyone</div>
                 </div>`
          }
          <div style="font-family:Arial,sans-serif;font-size:11px;color:#78716c;border-top:1px solid #e7e5e4;padding-top:14px;margin-top:18px;line-height:1.6;">
            <strong>Time (IST):</strong> ${timestamp}<br/>
            <strong>Request IP:</strong> ${safeIpHtml}<br/>
            <strong>Portal:</strong> Hussaini Langar &middot; Jhalra Sharif, Ajmer Sharif Dargah
          </div>
        </div>
      </div>
    `;

    // Prefer SMTP when configured; otherwise use Resend API
    if (isAdminSmtpConfigured()) {
      const transporter = createSmtpTransporter();
      const fromAddress =
        cleanEnvVar("SMTP_FROM") || `"Maulai Growh Foundation" <${cleanEnvVar("SMTP_USER")}>`;
      await transporter.sendMail({
        from: fromAddress,
        to: params.toEmail,
        subject,
        text,
        html,
      });
      return { sent: true };
    }

    const resendKey = cleanEnvVar("RESEND_API_KEY");
    const resendFrom =
      cleanEnvVar("SMTP_FROM") || "Maulai Growh Foundation <onboarding@resend.dev>";
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: resendFrom,
        to: [params.toEmail],
        subject,
        text,
        html,
      }),
    });

    if (!resendRes.ok) {
      const errBody = await resendRes.text().catch(() => "");
      console.error("Admin OTP Resend error:", resendRes.status, errBody.slice(0, 200));
      return {
        sent: false,
        error: "Could not deliver OTP email via Resend. Check RESEND_API_KEY and verified sender.",
      };
    }

    return { sent: true };
  } catch (err: any) {
    console.error("Admin OTP email send error:", err?.message || err);
    return {
      sent: false,
      error: "Could not deliver verification email. Please verify your SMTP or Resend credentials.",
    };
  }
}
