import nodemailer from "nodemailer";
import { isServerlessRuntime } from "./runtimePaths";

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

export interface SendEmailParams {
  to: string;
  subject: string;
  text: string;
  html?: string;
  attachments?: EmailAttachment[];
  replyTo?: string;
}

export interface SendEmailResult {
  sent: boolean;
  provider?: "SMTP" | "Resend";
  error?: string;
}

const FREE_WEBMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "icloud.com",
  "rediffmail.com",
]);

const DEFAULT_RESEND_FALLBACK_FROM = "Maulai Growh Foundation <onboarding@resend.dev>";

function cleanEnv(name: string): string {
  return String(process.env[name] || "")
    .trim()
    .replace(/^['"]|['"]$/g, "");
}

function extractEmailDomain(fromHeader: string): string {
  const angleMatch = fromHeader.match(/<([^>]+)>/);
  const addr = (angleMatch ? angleMatch[1] : fromHeader).trim().toLowerCase();
  const parts = addr.split("@");
  return parts.length === 2 ? parts[1] : "";
}

export function isSmtpConfigured(): boolean {
  const host = cleanEnv("SMTP_HOST");
  const user = cleanEnv("SMTP_USER");
  const pass = cleanEnv("SMTP_PASS");
  return Boolean(host && user && pass && !user.includes("fake_user"));
}

export function isResendConfigured(): boolean {
  const key = cleanEnv("RESEND_API_KEY");
  return Boolean(key && key.startsWith("re_"));
}

export function isMailerConfigured(): boolean {
  return isSmtpConfigured() || isResendConfigured();
}

export function getActiveMailerProvider(): "SMTP" | "Resend" | "None" {
  if (isSmtpConfigured()) return "SMTP";
  if (isResendConfigured()) return "Resend";
  return "None";
}

function resolveResendFromAddress(): string {
  const explicitResendFrom = cleanEnv("RESEND_FROM");
  if (explicitResendFrom) return explicitResendFrom;

  const smtpFrom = cleanEnv("SMTP_FROM");
  if (smtpFrom) {
    const domain = extractEmailDomain(smtpFrom);
    if (domain && !FREE_WEBMAIL_DOMAINS.has(domain)) {
      return smtpFrom;
    }
  }
  return DEFAULT_RESEND_FALLBACK_FROM;
}

async function sendViaResend(
  params: SendEmailParams,
  resendKey: string,
  fromAddress: string
): Promise<{ ok: boolean; status: number; message: string }> {
  const controller = new AbortController();
  const timeoutMs = isServerlessRuntime() ? 4500 : 12000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.to],
        subject: params.subject,
        text: params.text,
        ...(params.html ? { html: params.html } : {}),
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        ...(params.attachments && params.attachments.length > 0
          ? {
              attachments: params.attachments.map((att) => ({
                filename: att.filename,
                content: att.content.toString("base64"),
              })),
            }
          : {}),
      }),
      signal: controller.signal,
    });
    if (res.ok) {
      return { ok: true, status: res.status, message: "" };
    }
    const raw = await res.text().catch(() => "");
    let parsedMsg = "";
    try {
      const json = JSON.parse(raw);
      parsedMsg = String(json?.message || json?.error || "");
    } catch {
      parsedMsg = raw;
    }
    return {
      ok: false,
      status: res.status,
      message: (parsedMsg || `Resend HTTP ${res.status}`).slice(0, 240),
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      message: String(err?.name === "AbortError" ? "Resend request timed out" : err?.message || "Resend network error").slice(0, 240),
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Unified, Netlify-serverless-safe email sender.
 *
 * - Reads SMTP_* and RESEND_API_KEY dynamically at send time.
 * - Uses bounded timeouts on serverless runtimes so Netlify's 10s Lambda timeout is never hit.
 * - Automatically falls back from SMTP -> Resend when both are configured and SMTP fails.
 * - Automatically falls back to Resend's default verified sender if a custom/unverified domain returns 403/422.
 */
export async function sendFoundationEmail(params: SendEmailParams): Promise<SendEmailResult> {
  const recipient = String(params.to || "").trim().toLowerCase();
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    return { sent: false, error: "Recipient email address is missing or invalid." };
  }

  const normalizedParams: SendEmailParams = { ...params, to: recipient };
  const serverless = isServerlessRuntime();
  let smtpError = "";

  // 1. Try SMTP when configured
  if (isSmtpConfigured()) {
    const host = cleanEnv("SMTP_HOST");
    const user = cleanEnv("SMTP_USER");
    const rawPass = cleanEnv("SMTP_PASS");
    const pass = host.toLowerCase().includes("gmail") ? rawPass.replace(/\s+/g, "") : rawPass;
    const port = Number(cleanEnv("SMTP_PORT") || 587);
    const secure =
      port === 465 ? true : port === 587 ? false : cleanEnv("SMTP_SECURE") === "true";
    const smtpFrom = cleanEnv("SMTP_FROM") || `"Maulai Growh Foundation" <${user}>`;

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      connectionTimeout: serverless ? 4500 : 10000,
      greetingTimeout: serverless ? 4500 : 10000,
      socketTimeout: serverless ? 6500 : 18000,
    });

    try {
      await transporter.sendMail({
        from: smtpFrom,
        to: recipient,
        subject: normalizedParams.subject,
        text: normalizedParams.text,
        ...(normalizedParams.html ? { html: normalizedParams.html } : {}),
        ...(normalizedParams.replyTo ? { replyTo: normalizedParams.replyTo } : {}),
        ...(normalizedParams.attachments && normalizedParams.attachments.length > 0
          ? {
              attachments: normalizedParams.attachments.map((att) => ({
                filename: att.filename,
                content: att.content,
                contentType: att.contentType || "application/pdf",
              })),
            }
          : {}),
      });
      return { sent: true, provider: "SMTP" };
    } catch (err: any) {
      const code = String(err?.code || err?.responseCode || "").trim();
      const msg = String(err?.message || "SMTP delivery failed").trim();
      smtpError = (code ? `SMTP (${code}): ${msg}` : `SMTP: ${msg}`).slice(0, 240);
      console.error(`[EmailTransport] SMTP failed for ${recipient}:`, smtpError);
    } finally {
      try {
        transporter.close();
      } catch {
        // Ignore transporter cleanup errors
      }
    }
  }

  // 2. Try Resend HTTP API (primary if SMTP not configured, or automatic fallback if SMTP failed)
  if (isResendConfigured()) {
    const resendKey = cleanEnv("RESEND_API_KEY");
    const primaryFrom = resolveResendFromAddress();
    const firstAttempt = await sendViaResend(normalizedParams, resendKey, primaryFrom);
    if (firstAttempt.ok) {
      return { sent: true, provider: "Resend" };
    }

    // If custom domain in SMTP_FROM/RESEND_FROM is not verified in Resend yet, retry once with Resend's default sender
    if (
      primaryFrom !== DEFAULT_RESEND_FALLBACK_FROM &&
      (firstAttempt.status === 403 || firstAttempt.status === 422)
    ) {
      const retryAttempt = await sendViaResend(
        normalizedParams,
        resendKey,
        DEFAULT_RESEND_FALLBACK_FROM
      );
      if (retryAttempt.ok) {
        return { sent: true, provider: "Resend" };
      }
      const errMsg = smtpError
        ? `${smtpError} | Resend fallback failed: ${retryAttempt.message}`
        : `Resend: ${retryAttempt.message}`;
      return { sent: false, error: errMsg.slice(0, 300) };
    }

    const errMsg = smtpError
      ? `${smtpError} | Resend fallback failed: ${firstAttempt.message}`
      : `Resend: ${firstAttempt.message}`;
    return { sent: false, error: errMsg.slice(0, 300) };
  }

  if (smtpError) {
    return { sent: false, error: smtpError };
  }

  return {
    sent: false,
    error:
      "Email delivery is not configured on the server. Add SMTP_HOST, SMTP_USER, SMTP_PASS (or RESEND_API_KEY) in Netlify Environment Variables.",
  };
}

export async function verifySmtpConnection(): Promise<{ verified: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    return { verified: false, error: "SMTP is not configured." };
  }
  const serverless = isServerlessRuntime();
  const host = cleanEnv("SMTP_HOST");
  const user = cleanEnv("SMTP_USER");
  const rawPass = cleanEnv("SMTP_PASS");
  const pass = host.toLowerCase().includes("gmail") ? rawPass.replace(/\s+/g, "") : rawPass;
  const port = Number(cleanEnv("SMTP_PORT") || 587);
  const secure =
    port === 465 ? true : port === 587 ? false : cleanEnv("SMTP_SECURE") === "true";

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: serverless ? 4500 : 10000,
    greetingTimeout: serverless ? 4500 : 10000,
    socketTimeout: serverless ? 6500 : 15000,
  });

  try {
    await transporter.verify();
    return { verified: true };
  } catch (err: any) {
    return {
      verified: false,
      error: String(err?.code || err?.responseCode || err?.message || "SMTP handshake failed").slice(
        0,
        160
      ),
    };
  } finally {
    try {
      transporter.close();
    } catch {
      // Ignore cleanup errors
    }
  }
}

