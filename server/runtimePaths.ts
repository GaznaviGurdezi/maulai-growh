import crypto from "crypto";
import fs from "fs";
import path from "path";

export function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT
  );
}

export function getWritableDataRoot(): string {
  if (isServerlessRuntime()) {
    const dir = path.resolve("/tmp", "mgf-runtime");
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  }
  return process.cwd();
}

export function getDefaultDbPath(): string {
  return path.join(getWritableDataRoot(), "donations.db");
}

export function getWritableUploadsDir(...segments: string[]): string {
  return path.join(getWritableDataRoot(), "uploads", ...segments);
}

const EPHEMERAL_SESSION_SIGNING_SECRET = crypto.randomBytes(32).toString("hex");

function cleanSecretValue(val: string | undefined): string {
  return String(val || "").trim().replace(/^['"]|['"]$/g, "");
}

function getSessionSigningKey(scope: "shahi" | "langar"): Buffer {
  const material =
    cleanSecretValue(process.env.SESSION_SECRET) ||
    cleanSecretValue(
      scope === "shahi"
        ? process.env.SHAHI_DEG_ADMIN_PASSCODE || process.env.LANGAR_ADMIN_PASSCODE
        : process.env.LANGAR_ADMIN_PASSCODE || process.env.SHAHI_DEG_ADMIN_PASSCODE
    ) ||
    cleanSecretValue(process.env.RAZORPAY_KEY_SECRET) ||
    EPHEMERAL_SESSION_SIGNING_SECRET;

  return crypto
    .createHmac("sha256", "mgf-admin-session-v1")
    .update(`${scope}:${material}`)
    .digest();
}

export interface SignedAdminTokenPayload {
  scope: "shahi" | "langar";
  role: string;
  exp: number;
  jti: string;
}

export function signStatelessAdminToken(
  scope: "shahi" | "langar",
  role: string,
  ttlMs: number
): string {
  const payload: SignedAdminTokenPayload = {
    scope,
    role: role || "SUPER_ADMIN",
    exp: Date.now() + ttlMs,
    jti: crypto.randomBytes(16).toString("hex"),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSigningKey(scope))
    .update(encoded)
    .digest("hex");
  return `mgfs1.${encoded}.${sig}`;
}

export function verifyStatelessAdminToken(
  rawToken: string,
  expectedScope: "shahi" | "langar"
): SignedAdminTokenPayload | null {
  if (!rawToken || !rawToken.startsWith("mgfs1.")) return null;
  const parts = rawToken.split(".");
  if (parts.length !== 3) return null;
  const [, encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSigningKey(expectedScope))
    .update(encoded)
    .digest("hex");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SignedAdminTokenPayload;
    if (
      !parsed ||
      parsed.scope !== expectedScope ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now() ||
      typeof parsed.role !== "string"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export interface SignedOtpChallengePayload {
  id: string;
  email: string;
  role: string;
  otpHash: string;
  otpSalt: string;
  expiresAt: number;
  resendAfter: number;
  emailSent: boolean;
}

export function signStatelessOtpChallenge(payload: SignedOtpChallengePayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSigningKey("langar"))
    .update(`otp:${encoded}`)
    .digest("hex");
  return `mgfo1.${encoded}.${sig}`;
}

export function verifyStatelessOtpChallenge(token: string): SignedOtpChallengePayload | null {
  if (!token || !token.startsWith("mgfo1.")) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [, encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSigningKey("langar"))
    .update(`otp:${encoded}`)
    .digest("hex");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SignedOtpChallengePayload;
    if (
      !parsed ||
      typeof parsed.id !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt < Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

