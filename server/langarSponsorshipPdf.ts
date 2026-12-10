import fs from "fs";
import path from "path";
import type {} from "pdfkit";
import { loadPdfDocument } from "./pdfkitLoader";
import QRCode from "qrcode";
import { escapeHtmlForEmail, formatReceiptDateTime, sanitizePdfText } from "./receiptPdf";

export type LangarPdfLanguage = "en" | "hi" | "ur";

export interface LangarSponsorshipPdfInput {
  referenceNumber: string;
  submittedAt?: string | null;
  sponsorName: string;
  mobile: string;
  email?: string | null;
  city?: string | null;
  country?: string | null;
  address?: string | null;
  categoryLabel: string;
  committedAmount: number;
  receivedAmount: number;
  verificationStatus: string; // PENDING | PARTIAL | VERIFIED | REJECTED
  declaredPaymentStatus?: string | null;
  paymentMethod?: string | null;
  utrNumber?: string | null;
  occasion?: string | null;
  duaNames?: string | null;
  specialMessage?: string | null;
  cashPaymentVisitDate?: string | null;
  language?: LangarPdfLanguage;
  contactPhone?: string;
  contactEmail?: string;
  foundationAddress?: string;
  foundationMapsUrl?: string;
  documentMode?: "acknowledgement" | "verified_receipt";
}

export const LANGAR_EVENT_TITLE = "Hussaini Langar";
export const LANGAR_EVENT_OCCASION = "10 Muharram (Ashura)";
export const LANGAR_EVENT_VENUE = "Jhalra Sharif, Ajmer Sharif, Rajasthan";
export const LANGAR_FUNDRAISING_TARGET_INR = 1500000;
export const DEFAULT_FOUNDATION_ADDRESS =
  "Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, India";
export const DEFAULT_FOUNDATION_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Hotel+Khwaja+Mahal,+Langar+Khana+Street,+Ajmer,+Rajasthan+305001";
export const DEFAULT_FOUNDATION_PHONE = "+91 9680872049";
export const DEFAULT_FOUNDATION_EMAIL = "contact@maulaigrowhfoundation.org";

interface FontRegistry {
  latinRegular: string;
  latinBold: string;
  serifBold: string;
  monoBold: string;
  urduHeading: string;
  urduBody: string;
  urduRegular: string;
  urduBold: string;
  hindiRegular: string;
  hindiBold: string;
  hasUnicodeRupee: boolean;
}

const FONT_SEARCH_DIRS = [
  path.resolve(process.cwd(), "server", "fonts"),
  "/usr/share/fonts/truetype/noto",
  "/usr/share/fonts/opentype/noto",
  "/usr/share/fonts/truetype/dejavu",
];

function findFontPath(filename: string): string | null {
  for (const dir of FONT_SEARCH_DIRS) {
    const full = path.join(dir, filename);
    try {
      if (fs.existsSync(full) && fs.statSync(full).isFile()) {
        return full;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

function registerTrilingualFonts(doc: PDFKit.PDFDocument): FontRegistry {
  const tryRegister = (name: string, file: string, fallback: string): string => {
    const found = findFontPath(file);
    if (found) {
      try {
        doc.registerFont(name, found);
        return name;
      } catch {
        return fallback;
      }
    }
    return fallback;
  };

  const latinRegular = tryRegister("MGF-Latin", "NotoSans-Regular.ttf", "Helvetica");
  const latinBold = tryRegister("MGF-LatinBold", "NotoSans-Bold.ttf", "Helvetica-Bold");
  const serifBold = tryRegister("MGF-SerifBold", "NotoSerif-Bold.ttf", "Times-Bold");
  const monoBold = tryRegister("MGF-MonoBold", "DejaVuSansMono-Bold.ttf", "Courier-Bold");
  const urduRegular = tryRegister("MGF-Urdu", "NotoNaskhArabic-Regular.ttf", latinRegular);
  const urduBold = tryRegister("MGF-UrduBold", "NotoNaskhArabic-Bold.ttf", latinBold);
  const urduHeading = urduBold;
  const urduNastaliqFallback = tryRegister(
    "MGF-UrduNastaliq",
    "NotoNastaliqUrdu-Regular.ttf",
    urduRegular
  );
  const urduBody = tryRegister(
    "MGF-JameelNoori",
    "JameelNooriNastaleeq.ttf",
    urduNastaliqFallback
  );
  const hindiRegular = tryRegister("MGF-Hindi", "NotoSansDevanagari-Regular.ttf", latinRegular);
  const hindiBold = tryRegister("MGF-HindiBold", "NotoSansDevanagari-Bold.ttf", latinBold);

  return {
    latinRegular,
    latinBold,
    serifBold,
    monoBold,
    urduHeading,
    urduBody,
    urduRegular,
    urduBold,
    hindiRegular,
    hindiBold,
    hasUnicodeRupee: latinBold === "MGF-LatinBold",
  };
}

function resolveLogoPath(): string | null {
  const candidates = [
    path.resolve(process.cwd(), "public", "logo.png"),
    path.resolve(process.cwd(), "dist", "logo.png"),
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

// ============================================================================
// Exact Deg Booking Multilingual Script & BiDi RTL Engine (English/Urdu/Hindi)
// ============================================================================

type ScriptKind = "urdu" | "hindi" | "latin";
type UrduVariant = "heading" | "body";

interface TextRun {
  script: ScriptKind;
  text: string;
}

function classifyChar(ch: string, prevScript: ScriptKind): ScriptKind {
  const code = ch.codePointAt(0) || 0;
  if (
    (code >= 0x0600 && code <= 0x06ff) ||
    (code >= 0x0750 && code <= 0x077f) ||
    (code >= 0x08a0 && code <= 0x08ff) ||
    (code >= 0xfb50 && code <= 0xfdff) ||
    (code >= 0xfe70 && code <= 0xfeff)
  ) {
    return "urdu";
  }
  if (code >= 0x0900 && code <= 0x097f) {
    return "hindi";
  }
  if (/[A-Za-z0-9@+/_#&%$.,:;!?'"()\[\]\-\u2013\u2014]/.test(ch)) {
    return "latin";
  }
  if (/\s/.test(ch)) {
    return prevScript;
  }
  return "latin";
}

function splitScriptRuns(text: string, baseScript: ScriptKind, preserveRupee = false): TextRun[] {
  const cleaned = String(text || "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\u20B9/g, preserveRupee ? "\u20B9" : "INR ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return [];

  const runs: TextRun[] = [];
  let currentScript: ScriptKind = baseScript;
  let currentText = "";

  for (const ch of cleaned) {
    const nextScript = classifyChar(ch, currentScript);
    if (!currentText) {
      currentScript = nextScript;
      currentText = ch;
    } else if (nextScript === currentScript) {
      currentText += ch;
    } else {
      runs.push({ script: currentScript, text: currentText });
      currentScript = nextScript;
      currentText = ch;
    }
  }
  if (currentText) {
    runs.push({ script: currentScript, text: currentText });
  }
  return runs;
}

function fontForScript(
  fonts: FontRegistry,
  script: ScriptKind,
  bold: boolean,
  urduVariant: UrduVariant = "body"
): string {
  if (script === "urdu") {
    return urduVariant === "heading" ? fonts.urduHeading : fonts.urduBody;
  }
  if (script === "hindi") return bold ? fonts.hindiBold : fonts.hindiRegular;
  return bold ? fonts.latinBold : fonts.latinRegular;
}

function effectiveRunFontSize(
  script: ScriptKind,
  baseScript: ScriptKind,
  fontSize: number,
  urduVariant: UrduVariant
): number {
  if (baseScript === "urdu" && urduVariant === "body") {
    if (script === "urdu") return fontSize + 2.2;
    return Math.max(8, fontSize * 0.84);
  }
  return fontSize;
}

function measureRunsWidth(
  doc: PDFKit.PDFDocument,
  runs: TextRun[],
  baseScript: ScriptKind,
  fonts: FontRegistry,
  fontSize: number,
  bold: boolean,
  urduVariant: UrduVariant
): number {
  let total = 0;
  for (const run of runs) {
    const effSize = effectiveRunFontSize(run.script, baseScript, fontSize, urduVariant);
    doc.font(fontForScript(fonts, run.script, bold, urduVariant)).fontSize(effSize);
    total += doc.widthOfString(run.text);
  }
  return total;
}

function wrapLogicalLines(
  doc: PDFKit.PDFDocument,
  text: string,
  maxWidth: number,
  baseScript: ScriptKind,
  fonts: FontRegistry,
  fontSize: number,
  bold: boolean,
  urduVariant: UrduVariant
): string[] {
  const cleaned = String(text || "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\u20B9/g, "INR ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return [];

  const words = cleaned.split(" ");
  const spaceW = (() => {
    const effSize = effectiveRunFontSize("latin", baseScript, fontSize, urduVariant);
    doc.font(fontForScript(fonts, "latin", bold, urduVariant)).fontSize(effSize);
    return doc.widthOfString(" ");
  })();

  const lines: string[] = [];
  let currentWords: string[] = [];
  let currentWidth = 0;

  for (const word of words) {
    const wordW = measureRunsWidth(
      doc,
      splitScriptRuns(word, baseScript),
      baseScript,
      fonts,
      fontSize,
      bold,
      urduVariant
    );
    const added = currentWords.length > 0 ? spaceW + wordW : wordW;
    if (currentWords.length > 0 && currentWidth + added > maxWidth) {
      lines.push(currentWords.join(" "));
      currentWords = [word];
      currentWidth = wordW;
    } else {
      currentWords.push(word);
      currentWidth += added;
    }
  }
  if (currentWords.length > 0) {
    lines.push(currentWords.join(" "));
  }
  return lines;
}

function isUrduLetterWord(tok: string): boolean {
  return /[\u0620-\u064A\u0671-\u06D3]/.test(tok);
}

function mirrorRtlParens(text: string): string {
  return text.replace(/[()]/g, (ch) => (ch === "(" ? ")" : "("));
}

function buildVisualRtlRunsForLine(line: string): TextRun[] {
  const rawWords = line.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];

  const dirGroups: Array<{ rtl: boolean; tokens: string[]; trailingUrduPunc?: string }> = [];
  for (const w of rawWords) {
    const isPuncAttachedLtr = !isUrduLetterWord(w) && /[،۔؛؟]$/.test(w) && w.length > 1;
    const cleanTok = isPuncAttachedLtr ? w.slice(0, -1) : w;
    const trailingPunc = isPuncAttachedLtr ? w.slice(-1) : "";
    const rtl = isUrduLetterWord(cleanTok);

    if (
      dirGroups.length > 0 &&
      dirGroups[dirGroups.length - 1].rtl === rtl &&
      !dirGroups[dirGroups.length - 1].trailingUrduPunc
    ) {
      dirGroups[dirGroups.length - 1].tokens.push(cleanTok);
      if (trailingPunc) {
        dirGroups[dirGroups.length - 1].trailingUrduPunc = trailingPunc;
      }
    } else {
      dirGroups.push({
        rtl,
        tokens: [cleanTok],
        ...(trailingPunc ? { trailingUrduPunc: trailingPunc } : {}),
      });
    }
  }

  const visualTokens: Array<{ tok: string; rtl: boolean; noSpaceAfter?: boolean }> = [];
  for (const group of [...dirGroups].reverse()) {
    if (group.rtl) {
      for (const tok of [...group.tokens].reverse()) {
        visualTokens.push({ tok: mirrorRtlParens(tok), rtl: true });
      }
    } else {
      if (group.trailingUrduPunc) {
        visualTokens.push({ tok: group.trailingUrduPunc, rtl: true, noSpaceAfter: true });
      }
      for (const tok of group.tokens) {
        visualTokens.push({ tok, rtl: false });
      }
    }
  }

  const runs: TextRun[] = [];
  for (let i = 0; i < visualTokens.length; i++) {
    const { tok, rtl, noSpaceAfter } = visualTokens[i];
    const subRuns = splitScriptRuns(tok, rtl ? "urdu" : "latin");
    const orderedSubRuns = rtl && subRuns.length > 1 ? [...subRuns].reverse() : subRuns;
    for (const sr of orderedSubRuns) {
      runs.push(sr);
    }
    if (i < visualTokens.length - 1 && !noSpaceAfter) {
      runs.push({ script: "latin", text: " " });
    }
  }

  const merged: TextRun[] = [];
  for (const r of runs) {
    if (merged.length > 0 && merged[merged.length - 1].script === r.script) {
      merged[merged.length - 1].text += r.text;
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

function computeLineHeight(
  doc: PDFKit.PDFDocument,
  baseScript: ScriptKind,
  fontSize: number,
  lineGap: number,
  urduVariant: UrduVariant
): number {
  if (baseScript === "urdu") {
    return urduVariant === "body"
      ? (fontSize + 2.2) * 1.38 + lineGap
      : fontSize * 1.42 + lineGap;
  }
  if (baseScript === "hindi") {
    return fontSize * 1.34 + lineGap;
  }
  return doc.currentLineHeight(true) + lineGap;
}

interface DrawTextOptions {
  x: number;
  y: number;
  width: number;
  fontSize: number;
  bold?: boolean;
  color: string;
  align?: "left" | "center" | "right";
  lineGap?: number;
  baseScript: ScriptKind;
  rtl?: boolean;
  urduVariant?: UrduVariant;
}

function measureMultilingualHeight(
  doc: PDFKit.PDFDocument,
  text: string,
  opts: Omit<DrawTextOptions, "x" | "y" | "color" | "align">,
  fonts: FontRegistry
): number {
  const bold = Boolean(opts.bold);
  const urduVariant: UrduVariant = opts.urduVariant ?? (bold ? "heading" : "body");
  const lines = wrapLogicalLines(
    doc,
    text,
    opts.width,
    opts.baseScript,
    fonts,
    opts.fontSize,
    bold,
    urduVariant
  );
  if (lines.length === 0) return 0;
  doc
    .font(fontForScript(fonts, opts.baseScript, bold, urduVariant))
    .fontSize(effectiveRunFontSize(opts.baseScript, opts.baseScript, opts.fontSize, urduVariant));
  return lines.length * computeLineHeight(doc, opts.baseScript, opts.fontSize, opts.lineGap ?? 1.5, urduVariant);
}

function drawMultilingualText(
  doc: PDFKit.PDFDocument,
  text: string,
  opts: DrawTextOptions,
  fonts: FontRegistry
): number {
  const bold = Boolean(opts.bold);
  const urduVariant: UrduVariant = opts.urduVariant ?? (bold ? "heading" : "body");
  const align = opts.align ?? (opts.rtl ? "right" : "left");
  const lines = wrapLogicalLines(
    doc,
    text,
    opts.width,
    opts.baseScript,
    fonts,
    opts.fontSize,
    bold,
    urduVariant
  );
  doc
    .font(fontForScript(fonts, opts.baseScript, bold, urduVariant))
    .fontSize(effectiveRunFontSize(opts.baseScript, opts.baseScript, opts.fontSize, urduVariant));
  const lineH = computeLineHeight(doc, opts.baseScript, opts.fontSize, opts.lineGap ?? 1.5, urduVariant);

  let curY = opts.y;
  for (const line of lines) {
    const runs = opts.rtl
      ? buildVisualRtlRunsForLine(line)
      : splitScriptRuns(line, opts.baseScript);
    const totalW = measureRunsWidth(
      doc,
      runs,
      opts.baseScript,
      fonts,
      opts.fontSize,
      bold,
      urduVariant
    );
    let cursorX = opts.x;
    if (align === "right") {
      cursorX = opts.x + Math.max(0, opts.width - totalW);
    } else if (align === "center") {
      cursorX = opts.x + Math.max(0, (opts.width - totalW) / 2);
    }
    doc.fillColor(opts.color);
    for (const run of runs) {
      const effSize = effectiveRunFontSize(run.script, opts.baseScript, opts.fontSize, urduVariant);
      const yOffset =
        opts.baseScript === "urdu" && urduVariant === "body" && run.script !== "urdu" ? 1.5 : 0;
      doc.font(fontForScript(fonts, run.script, bold, urduVariant)).fontSize(effSize);
      const w = doc.widthOfString(run.text);
      doc.text(run.text, cursorX, curY + yOffset, { lineBreak: false });
      cursorX += w;
    }
    curY += lineH;
  }
  return curY;
}

// ============================================================================
// Formatting & Status Helpers
// ============================================================================

function formatInrPlain(amount: number): string {
  const safe = Number.isFinite(Number(amount)) ? Math.max(0, Math.round(Number(amount))) : 0;
  return `INR ${new Intl.NumberFormat("en-IN").format(safe)}`;
}

function formatInrRupee(amount: number): string {
  const safe = Number.isFinite(Number(amount)) ? Math.max(0, Math.round(Number(amount))) : 0;
  return `₹${new Intl.NumberFormat("en-IN").format(safe)}`;
}

export function deriveAccuratePaymentStatusLabel(
  verificationStatus: string,
  receivedAmount: number,
  committedAmount: number
): "Paid" | "Partially Paid" | "Pending" | "Rejected" {
  const status = String(verificationStatus || "PENDING").toUpperCase();
  if (status === "VERIFIED") return "Paid";
  if (status === "REJECTED") return "Rejected";
  if (status === "PARTIAL" || (receivedAmount > 0 && receivedAmount < committedAmount)) {
    return "Partially Paid";
  }
  return "Pending";
}

function formatVisitDateLocalized(isoDate?: string | null, lang: LangarPdfLanguage = "en"): string {
  const raw = String(isoDate || "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return raw;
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
  const dt = new Date(Date.UTC(year, monthIdx, day));
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function cleanPdfField(value: unknown, maxLen = 240): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

// ============================================================================
// 1. Official Sponsor Acknowledgement PDF (Matches Deg Booking Visual Standard)
//    Full Trilingual (English / Urdu RTL Nastaleeq / Hindi Devanagari)
// ============================================================================

export async function generateLangarSponsorshipPdf(
  input: LangarSponsorshipPdfInput
): Promise<Buffer> {
  const lang: LangarPdfLanguage =
    input.language === "ur" ? "ur" : input.language === "hi" ? "hi" : "en";
  const isUrdu = lang === "ur";
  const isHindi = lang === "hi";
  const baseScript: ScriptKind = isUrdu ? "urdu" : isHindi ? "hindi" : "latin";

  const refNo = sanitizePdfText(input.referenceNumber, 64) || "MGF-HL-PENDING";
  const sponsorName = cleanPdfField(input.sponsorName, 120) || "Valued Sponsor";
  const mobile = sanitizePdfText(input.mobile, 40) || "Not Provided";
  const email = sanitizePdfText(input.email || "", 120);
  const locationParts = [
    cleanPdfField(input.address || "", 160),
    cleanPdfField(input.city || "", 80),
    cleanPdfField(input.country || "", 80),
  ].filter(Boolean);
  const locationText = locationParts.join(", ") || "Not Provided";
  const categoryLabel = cleanPdfField(input.categoryLabel, 110) || "Special Contribution";
  const committedAmount = Math.max(0, Number(input.committedAmount) || 0);
  const receivedAmount = Math.max(0, Number(input.receivedAmount) || 0);
  const pendingAmount = Math.max(0, committedAmount - receivedAmount);
  const accurateStatus = deriveAccuratePaymentStatusLabel(
    input.verificationStatus,
    receivedAmount,
    committedAmount
  );
  const isVerified = String(input.verificationStatus || "").toUpperCase() === "VERIFIED";
  const paymentMethod = cleanPdfField(input.paymentMethod || "", 80) || "Not Specified";
  const isOfflineCash = paymentMethod.toLowerCase().includes("cash");
  const utrNumber = sanitizePdfText(input.utrNumber || "", 80);
  const submittedAtStr = formatReceiptDateTime(input.submittedAt || new Date().toISOString());
  const occasion = cleanPdfField(input.occasion || "", 140);
  const duaNames = cleanPdfField(input.duaNames || "", 200);
  const rawMessage = cleanPdfField(input.specialMessage || "", 240);
  const visitDateIso = String(input.cashPaymentVisitDate || "").trim();
  const visitDateHuman = visitDateIso ? formatVisitDateLocalized(visitDateIso, lang) : "";

  const foundationAddress = input.foundationAddress || DEFAULT_FOUNDATION_ADDRESS;
  const foundationMapsUrl = input.foundationMapsUrl || DEFAULT_FOUNDATION_MAPS_URL;
  const contactPhone = input.contactPhone || DEFAULT_FOUNDATION_PHONE;
  const contactEmail = input.contactEmail || DEFAULT_FOUNDATION_EMAIL;

  let mapsQrBuffer: Buffer | null = null;
  if (isOfflineCash) {
    try {
      mapsQrBuffer = await QRCode.toBuffer(foundationMapsUrl, {
        type: "png",
        width: 160,
        margin: 1,
        color: { dark: "#2A0406", light: "#FFFFFF" },
      });
    } catch {
      mapsQrBuffer = null;
    }
  }

  const isReceiptMode = input.documentMode === "verified_receipt";

  const PDFDocument = await loadPdfDocument();

  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 0,
        info: {
          Title: isReceiptMode
            ? `Hussaini Langar Official Verified Payment Receipt - ${refNo}`
            : `Hussaini Langar Sponsorship Acknowledgement - ${refNo}`,
          Author: "Maulai Growh Foundation",
          Subject: isReceiptMode
            ? "HUSSAINI LANGAR - OFFICIAL VERIFIED PAYMENT RECEIPT"
            : "HUSSAINI LANGAR - OFFICIAL SPONSORSHIP & CONTRIBUTION ACKNOWLEDGEMENT",
          Creator: "Maulai Growh Foundation Hussaini Langar Portal",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err: Error) => reject(err));

      const fonts = registerTrilingualFonts(doc);
      const fmtMoney = (amt: number) =>
        isUrdu || isHindi ? formatInrPlain(amt) : fonts.hasUnicodeRupee ? formatInrRupee(amt) : formatInrPlain(amt);
      const safeText = (txt: string, maxLen = 200) =>
        fonts.hasUnicodeRupee ? cleanPdfField(txt, maxLen) : sanitizePdfText(txt, maxLen);

      const pageW = doc.page.width;
      const pageH = doc.page.height;
      const margin = isUrdu || isHindi ? 32 : 38;
      const contentW = pageW - margin * 2;
      const boost = isUrdu ? 2.4 : isHindi ? 1.8 : 0;

      // Royal Hussaini Langar Crimson Red Institutional Palette
      const gold = "#8B0000"; // Deep Royal Hussaini Crimson
      const goldBright = "#C81E1E"; // Vibrant Hussaini Red accent
      const goldSoft = "#FDF4F4"; // Soft warm rose-blush row tint
      const dark = "#2A0406"; // Deep Velvet Hussaini Maroon
      const muted = "#5E4647"; // Warm crimson-charcoal label ink
      const border = "#DEB8B8"; // Refined rose-crimson border
      const statusColors =
        accurateStatus === "Paid"
          ? { bg: "#E9F7EF", border: "#198754", text: "#146C43" }
          : accurateStatus === "Partially Paid"
          ? { bg: "#EFF6FF", border: "#2563EB", text: "#1D4ED8" }
          : accurateStatus === "Rejected"
          ? { bg: "#FEF2F2", border: "#DC2626", text: "#991B1B" }
          : { bg: "#FEF2F2", border: "#B91C1C", text: "#8B0000" };

      // Warm porcelain-ivory backdrop & double Hussaini Crimson frame
      doc.rect(0, 0, pageW, pageH).fill("#FFFDFC");
      doc.lineWidth(1.8).strokeColor(gold).rect(16, 16, pageW - 32, pageH - 32).stroke();
      doc.lineWidth(0.6).strokeColor(border).rect(22, 22, pageW - 44, pageH - 44).stroke();

      let y = 27;

      // Official Logo
      const logoPath = resolveLogoPath();
      if (logoPath) {
        try {
          const logoSz = isUrdu || isHindi ? 36 : 42;
          doc.image(logoPath, pageW / 2 - logoSz / 2, y, {
            fit: [logoSz, logoSz],
            align: "center",
          });
          y += logoSz + 4;
        } catch {
          // ignore
        }
      }

      // Foundation Masthead
      if (isUrdu) {
        y = drawMultilingualText(
          doc,
          "مولائی گروہ فاؤنڈیشن",
          {
            x: margin,
            y,
            width: contentW,
            fontSize: 18 + boost,
            bold: true,
            color: gold,
            align: "center",
            baseScript: "urdu",
            rtl: true,
            lineGap: 0,
          },
          fonts
        );
        doc
          .fillColor(muted)
          .font(fonts.latinBold)
          .fontSize(7.8)
          .text(`MAULAI GROWH FOUNDATION  |  AJMER SHARIF  |  Helpline: ${contactPhone}`, margin, y + 1, {
            width: contentW,
            align: "center",
          });
        y += 11;
      } else if (isHindi) {
        y = drawMultilingualText(
          doc,
          "मौलाई ग्रोह फ़ाउंडेशन",
          {
            x: margin,
            y,
            width: contentW,
            fontSize: 17.5 + boost,
            bold: true,
            color: gold,
            align: "center",
            baseScript: "hindi",
            lineGap: 0,
          },
          fonts
        );
        doc
          .fillColor(muted)
          .font(fonts.latinBold)
          .fontSize(7.8)
          .text(`MAULAI GROWH FOUNDATION  |  AJMER SHARIF  |  Helpline: ${contactPhone}`, margin, y + 1, {
            width: contentW,
            align: "center",
          });
        y += 11;
      } else {
        doc
          .fillColor(gold)
          .font(fonts.serifBold)
          .fontSize(19.5)
          .text("MAULAI GROWH FOUNDATION", margin, y, { width: contentW, align: "center" });
        y += 22.5;
        doc
          .fillColor(muted)
          .font(fonts.latinRegular)
          .fontSize(8.2)
          .text(`${foundationAddress}  |  Helpline: ${contactPhone}`, margin, y, {
            width: contentW,
            align: "center",
          });
        y += 12;
      }

      // Gold hairline divider
      doc
        .moveTo(margin, y + 2)
        .lineTo(pageW - margin, y + 2)
        .lineWidth(0.9)
        .strokeColor(border)
        .stroke();
      y += 8;

      // Exact Required Official Title (+ localized heading for Urdu/Hindi)
      const enDocTitle = isReceiptMode
        ? "HUSSAINI LANGAR – OFFICIAL VERIFIED PAYMENT RECEIPT"
        : "HUSSAINI LANGAR – OFFICIAL SPONSORSHIP & CONTRIBUTION ACKNOWLEDGEMENT";
      const urDocTitle = isReceiptMode
        ? "حسینی لنگر — باضابطہ تصدیق شدہ ادائیگی کی رسید"
        : "حسینی لنگر — باضابطہ اسپانسرشپ اور تعاون کی تصدیقی دستاویز";
      const hiDocTitle = isReceiptMode
        ? "हुसैनी लंगर — आधिकारिक सत्यापित भुगतान रसीद"
        : "हुसैनी लंगर — आधिकारिक प्रायोजन एवं योगदान पावती";

      if (isUrdu) {
        y = drawMultilingualText(
          doc,
          urDocTitle,
          {
            x: margin,
            y,
            width: contentW,
            fontSize: 11.2 + boost,
            bold: true,
            color: dark,
            align: "center",
            baseScript: "urdu",
            rtl: true,
            lineGap: 0,
          },
          fonts
        );
        doc
          .fillColor(muted)
          .font(fonts.serifBold)
          .fontSize(8)
          .text(enDocTitle, margin, y + 1, {
            width: contentW,
            align: "center",
          });
        y += 14;
      } else if (isHindi) {
        y = drawMultilingualText(
          doc,
          hiDocTitle,
          {
            x: margin,
            y,
            width: contentW,
            fontSize: 11.2 + boost,
            bold: true,
            color: dark,
            align: "center",
            baseScript: "hindi",
            lineGap: 0,
          },
          fonts
        );
        doc
          .fillColor(muted)
          .font(fonts.serifBold)
          .fontSize(8)
          .text(enDocTitle, margin, y + 1, {
            width: contentW,
            align: "center",
          });
        y += 14;
      } else {
        doc
          .fillColor(dark)
          .font(fonts.serifBold)
          .fontSize(11.4)
          .text(enDocTitle, margin, y, {
            width: contentW,
            align: "center",
          });
        y += 17;
      }

      // Centered Rounded Status Pill
      const statusPillText = isUrdu
        ? accurateStatus === "Paid"
          ? "ادائیگی کی حیثیت: تصدیق شدہ (مکمل ادا)"
          : accurateStatus === "Partially Paid"
          ? "ادائیگی کی حیثیت: جزوی ادائیگی (باقی رقم زیرِ التواء)"
          : "ادائیگی کی حیثیت: زیرِ التواء (دفتری تصدیق باقی)"
        : isHindi
        ? accurateStatus === "Paid"
          ? "भुगतान स्थिति: सत्यापित (पूर्ण भुगतान)"
          : accurateStatus === "Partially Paid"
          ? "भुगतान स्थिति: आंशिक भुगतान (शेष राशि लंबित)"
          : "भुगतान स्थिति: लंबित (कार्यालय सत्यापन शेष)"
        : accurateStatus === "Paid"
        ? "PAYMENT STATUS: PAID (VERIFIED BY FOUNDATION)"
        : accurateStatus === "Partially Paid"
        ? "PAYMENT STATUS: PARTIALLY PAID (PARTIAL VERIFICATION)"
        : accurateStatus === "Rejected"
        ? "PAYMENT STATUS: REJECTED"
        : isOfflineCash
        ? "PAYMENT STATUS: PENDING (OFFLINE CASH — VERIFICATION PENDING)"
        : "PAYMENT STATUS: PENDING (AWAITING PAYMENT VERIFICATION)";

      const pillW = Math.min(contentW - 10, isUrdu || isHindi ? 360 : 345);
      const pillH = isUrdu ? 22 : isHindi ? 21 : 19;
      const pillX = (pageW - pillW) / 2;
      doc.roundedRect(pillX, y, pillW, pillH, pillH / 2).fill(statusColors.bg);
      doc
        .lineWidth(0.75)
        .strokeColor(statusColors.border)
        .roundedRect(pillX, y, pillW, pillH, pillH / 2)
        .stroke();
      drawMultilingualText(
        doc,
        statusPillText,
        {
          x: pillX + 8,
          y: y + (isUrdu ? 1.5 : isHindi ? 3.2 : 5),
          width: pillW - 16,
          fontSize: isUrdu ? 8.5 + boost : isHindi ? 8.2 + boost : 7.8,
          bold: true,
          urduVariant: "body",
          color: statusColors.text,
          align: "center",
          baseScript,
          rtl: isUrdu,
          lineGap: 0,
        },
        fonts
      );
      y += pillH + 7;

      // Respectful Institutional Greeting (Exact Deg Booking personal touch)
      const greetingText = isReceiptMode
        ? isUrdu
          ? `السلام علیکم و رحمۃ اللہ و برکاتہ، محترم ${sponsorName}، حسینی لنگر (10 محرم الحرام – یومِ عاشورہ، جھالرا شریف، اجمیر شریف) کے لیے آپ کی رقم مولائی گروہ فاؤنڈیشن کو باضابطہ موصول اور تصدیق ہو چکی ہے۔ یہ آپ کی سرکاری تصدیق شدہ ادائیگی کی رسید ہے۔`
          : isHindi
          ? `अस्सलामु अलैकुम, आदरणीय ${sponsorName} जी, हुसैनी लंगर (10 मुहर्रम – आशूरा, झालरा शरीफ़, अजमेर शरीफ़) हेतु आपका योगदान मौलाई ग्रोह फ़ाउंडेशन द्वारा प्राप्त एवं सत्यापित कर लिया गया है। यह आपकी आधिकारिक भुगतान रसीद है।`
          : `Assalamu Alaikum, Respected ${sponsorName}. Your contribution towards Hussaini Langar (10 Muharram – Ashura at Jhalra Sharif, Ajmer Sharif) has been officially received and verified by Maulai Growh Foundation.`
        : isUrdu
        ? `السلام علیکم و رحمۃ اللہ و برکاتہ، محترم ${sponsorName}، مولائی گروہ فاؤنڈیشن کے زیرِ اہتمام حسینی لنگر (10 محرم الحرام – یومِ عاشورہ، جھالرا شریف، اجمیر شریف) میں آپ کی اسپانسرشپ کا اندراج کامیابی سے محفوظ کر لیا گیا ہے۔`
        : isHindi
        ? `अस्सलामु अलैकुम, आदरणीय ${sponsorName} जी, मौलाई ग्रोह फ़ाउंडेशन के हुसैनी लंगर (10 मुहर्रम – आशूरा, झालरा शरीफ़, अजमेर शरीफ़) हेतु आपका प्रायोजन पंजीकरण सफलतापूर्वक दर्ज कर लिया गया है।`
        : `Assalamu Alaikum, Respected ${sponsorName}. Your sponsorship registration for Hussaini Langar (10 Muharram – Ashura at Jhalra Sharif, Ajmer Sharif) has been respectfully recorded with Maulai Growh Foundation.`;

      y = drawMultilingualText(
        doc,
        greetingText,
        {
          x: margin,
          y,
          width: contentW,
          fontSize: isUrdu ? 8.4 + boost : isHindi ? 8.2 + boost : 8.6,
          color: "#2B2722",
          align: isUrdu ? "right" : "left",
          baseScript,
          rtl: isUrdu,
          lineGap: isUrdu ? 0.4 : 1.5,
        },
        fonts
      );
      y += 6;

      // Signature Deep Velvet Crimson Hero Bar (Registration ID + Committed Contribution)
      const barH = 48;
      doc.roundedRect(margin, y, contentW, barH, 5).fill(dark);
      doc.lineWidth(1.0).strokeColor(goldBright).roundedRect(margin, y, contentW, barH, 5).stroke();

      const idBarLabel = isUrdu
        ? "اسپانسرشپ رجسٹریشن آئی ڈی"
        : isHindi
        ? "प्रायोजन पंजीकरण आईडी"
        : "SPONSORSHIP REGISTRATION ID";
      const amtBarLabel = isUrdu
        ? "مقررہ تعاون کی رقم"
        : isHindi
        ? "प्रतिबद्ध योगदान राशि"
        : "COMMITTED CONTRIBUTION";

      if (isUrdu) {
        drawMultilingualText(
          doc,
          idBarLabel,
          {
            x: margin + contentW / 2,
            y: y + 4,
            width: contentW / 2 - 15,
            fontSize: 8.2 + boost,
            bold: true,
            color: "#F8B4B4",
            align: "right",
            baseScript: "urdu",
            rtl: true,
            lineGap: 0,
          },
          fonts
        );
        doc
          .fillColor("#FFFFFF")
          .font(fonts.monoBold)
          .fontSize(11.8)
          .text(refNo, margin + contentW / 2, y + 25, {
            width: contentW / 2 - 15,
            align: "right",
          });

        drawMultilingualText(
          doc,
          amtBarLabel,
          {
            x: margin + 15,
            y: y + 4,
            width: contentW / 2 - 15,
            fontSize: 8.2 + boost,
            bold: true,
            color: "#F8B4B4",
            align: "left",
            baseScript: "urdu",
            rtl: true,
            lineGap: 0,
          },
          fonts
        );
        doc
          .fillColor("#FFFFFF")
          .font(fonts.latinBold)
          .fontSize(15.5)
          .text(fmtMoney(committedAmount), margin + 15, y + 23, {
            width: contentW / 2 - 15,
            align: "left",
          });
      } else {
        drawMultilingualText(
          doc,
          idBarLabel,
          {
            x: margin + 15,
            y: y + (isHindi ? 5 : 8),
            width: contentW / 2 - 15,
            fontSize: isHindi ? 7.8 + boost : 7.6,
            bold: true,
            color: "#F8B4B4",
            align: "left",
            baseScript,
            lineGap: 0,
          },
          fonts
        );
        doc
          .fillColor("#FFFFFF")
          .font(fonts.monoBold)
          .fontSize(12)
          .text(refNo, margin + 15, y + 24, { width: contentW / 2 - 15, align: "left" });

        drawMultilingualText(
          doc,
          amtBarLabel,
          {
            x: margin + contentW / 2,
            y: y + (isHindi ? 5 : 8),
            width: contentW / 2 - 15,
            fontSize: isHindi ? 7.8 + boost : 7.6,
            bold: true,
            color: "#F8B4B4",
            align: "right",
            baseScript,
            lineGap: 0,
          },
          fonts
        );
        doc
          .fillColor("#FFFFFF")
          .font(fonts.latinBold)
          .fontSize(15.5)
          .text(fmtMoney(committedAmount), margin + contentW / 2, y + 22, {
            width: contentW / 2 - 15,
            align: "right",
          });
      }
      y += barH + 8;

      // Executive Event & 3-Column Financial Card (Hussaini Crimson Accent Card + KPI Strip)
      const cardH = 66;
      doc.roundedRect(margin, y, contentW, cardH, 5).fill("#FDF5F5");
      doc.lineWidth(0.9).strokeColor(goldBright).roundedRect(margin, y, contentW, cardH, 5).stroke();
      doc.rect(isUrdu ? margin + contentW - 4 : margin, y, 4, cardH).fill(gold);

      // Top band: Event metadata
      const evCols = (contentW - 22) / 3;
      const evItems: Array<[string, string]> = [
        ["INITIATIVE & OCCASION", `${LANGAR_EVENT_TITLE} · ${LANGAR_EVENT_OCCASION}`],
        ["EVENT VENUE", LANGAR_EVENT_VENUE],
        ["FUNDRAISING TARGET", fmtMoney(LANGAR_FUNDRAISING_TARGET_INR)],
      ];
      evItems.forEach(([lbl, val], idx) => {
        const cx = margin + 11 + idx * evCols;
        doc.fillColor(gold).font(fonts.latinBold).fontSize(6.5).text(lbl, cx, y + 5, { width: evCols - 6 });
        doc
          .fillColor(dark)
          .font(fonts.latinBold)
          .fontSize(7.8)
          .text(val, cx, y + 14.5, { width: evCols - 6 });
      });

      // Internal crimson-rose hairline divider
      doc
        .moveTo(margin + 10, y + 32)
        .lineTo(margin + contentW - 10, y + 32)
        .lineWidth(0.6)
        .strokeColor("#E8C4C4")
        .stroke();

      // Bottom band: 3-Column Financial Ledger (Committed | Received Verified | Pending Balance)
      const finCols = (contentW - 22) / 3;
      doc
        .moveTo(margin + 11 + finCols - 4, y + 36)
        .lineTo(margin + 11 + finCols - 4, y + cardH - 5)
        .lineWidth(0.5)
        .strokeColor("#E8C4C4")
        .stroke();
      doc
        .moveTo(margin + 11 + finCols * 2 - 4, y + 36)
        .lineTo(margin + 11 + finCols * 2 - 4, y + cardH - 5)
        .lineWidth(0.5)
        .strokeColor("#E8C4C4")
        .stroke();

      const finItems: Array<{ label: string; value: string; color: string }> = [
        { label: "COMMITTED AMOUNT", value: fmtMoney(committedAmount), color: dark },
        { label: "AMOUNT RECEIVED (VERIFIED)", value: fmtMoney(receivedAmount), color: "#146C43" },
        {
          label: "PENDING BALANCE",
          value: fmtMoney(pendingAmount),
          color: pendingAmount > 0 ? "#8B0000" : "#146C43",
        },
      ];
      finItems.forEach((f, idx) => {
        const fx = margin + 11 + idx * finCols;
        doc
          .fillColor(muted)
          .font(fonts.latinBold)
          .fontSize(6.4)
          .text(f.label, fx, y + 37, { width: finCols - 8 });
        doc
          .fillColor(f.color)
          .font(fonts.latinBold)
          .fontSize(10.5)
          .text(f.value, fx, y + 47, { width: finCols - 8 });
      });
      y += cardH + 8;

      // Section Heading for Complete Sponsorship Summary Table
      const tblHeading = isUrdu
        ? "اسپانسرشپ اور تعاون کی مکمل تفصیلات"
        : isHindi
        ? "प्रायोजन एवं योगदान का पूर्ण विवरण"
        : "SPONSORSHIP & CONTRIBUTION SUMMARY";
      y = drawMultilingualText(
        doc,
        tblHeading,
        {
          x: margin,
          y,
          width: contentW,
          fontSize: isUrdu ? 9 + boost : isHindi ? 8.8 + boost : 8.8,
          bold: true,
          color: gold,
          align: isUrdu ? "right" : "left",
          baseScript,
          rtl: isUrdu,
          lineGap: 0,
        },
        fonts
      );
      y += 3;

      const extraMsgParts = [
        occasion ? `Niyyat: ${occasion}` : "",
        duaNames ? `Dua / Fatiha: ${duaNames}` : "",
        rawMessage && rawMessage !== occasion ? rawMessage : "",
      ].filter(Boolean);
      const combinedMessage = safeText(extraMsgParts.join(" | "), 210);

      const rows: Array<{ label: string; value: string; mono?: boolean; highlight?: boolean }> = [
        {
          label: isUrdu ? "رجسٹریشن آئی ڈی" : isHindi ? "पंजीकरण आईडी" : "Sponsorship Registration ID",
          value: refNo,
          mono: true,
          highlight: true,
        },
        {
          label: isUrdu ? "تاریخ و وقتِ اندراج" : isHindi ? "पंजीकरण तिथि एवं समय" : "Submission Date & Time",
          value: submittedAtStr,
        },
        {
          label: isUrdu ? "اسپانسر کا مکمل نام" : isHindi ? "प्रायोजक का पूर्ण नाम" : "Sponsor Full Name",
          value: safeText(sponsorName, 120),
          highlight: true,
        },
        {
          label: isUrdu ? "موبائل نمبر" : isHindi ? "मोबाइल नंबर" : "Mobile Number",
          value: mobile,
          mono: true,
        },
        ...(email
          ? [
              {
                label: isUrdu ? "ای میل ایڈریس" : isHindi ? "ईमेल पता" : "Email Address",
                value: email,
              },
            ]
          : []),
        {
          label: isUrdu ? "شہر اور مکمل پتہ" : isHindi ? "शहर एवं पता" : "City & Address",
          value: safeText(locationText, 160),
        },
        {
          label: isUrdu ? "اسپانسرشپ کیٹیگری" : isHindi ? "प्रायोजन श्रेणी" : "Sponsorship Category",
          value: safeText(categoryLabel, 110),
        },
        {
          label: isUrdu ? "مقررہ رقم" : isHindi ? "प्रतिबद्ध योगदान राशि" : "Committed Contribution",
          value: fmtMoney(committedAmount),
          highlight: true,
        },
        {
          label: isUrdu ? "ادائیگی کی حیثیت" : isHindi ? "भुगतान स्थिति" : "Contribution Payment Status",
          value: `${accurateStatus}${
            !isVerified && input.declaredPaymentStatus && input.declaredPaymentStatus !== accurateStatus
              ? ` (Declared: ${safeText(input.declaredPaymentStatus, 28)} — Pending Verification)`
              : ""
          }`,
        },
        {
          label: isUrdu ? "طریقۂ ادائیگی" : isHindi ? "भुगतान माध्यम" : "Payment Method",
          value: safeText(paymentMethod, 80),
        },
        ...(utrNumber
          ? [
              {
                label: isUrdu ? "ٹرانزیکشن / UTR نمبر" : isHindi ? "ट्रांज़ैक्शन / UTR संदर्भ" : "Transaction Ref / UTR",
                value: utrNumber,
                mono: true,
              },
            ]
          : []),
        ...(isOfflineCash && visitDateHuman
          ? [
              {
                label: isUrdu ? "نقد ادائیگی کی تاریخِ آمد" : isHindi ? "नकद भुगतान आगमन तिथि" : "Planned Cash Visit Date",
                value: isUrdu ? visitDateHuman : `${visitDateHuman} (${visitDateIso})`,
              },
            ]
          : []),
        ...(combinedMessage
          ? [
              {
                label: isUrdu ? "اضافی پیغام / نیت" : isHindi ? "अतिरिक्त संदेश / नियत" : "Additional Message / Niyyat",
                value: combinedMessage,
              },
            ]
          : []),
      ];

      const tableStartY = y;
      const labelW = isUrdu || isHindi ? 178 : 176;
      const valueW = contentW - labelW - 22;
      const tblLabelFs = isUrdu ? 7.8 + boost : isHindi ? 7.8 + boost : 7.8;
      const tblValFs = isUrdu ? 8.2 + boost : isHindi ? 8.2 + boost : 8.5;

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const isPureLatinVal = !/[\u0600-\u06FF\u0900-\u097F]/.test(row.value);
        const effValFs = row.mono ? 8.8 : isPureLatinVal && (isUrdu || isHindi) ? 8.6 : tblValFs;

        const valH = row.mono
          ? 12
          : isPureLatinVal
          ? doc
              .font(fonts.latinBold)
              .fontSize(effValFs)
              .heightOfString(row.value, { width: valueW, lineGap: 1.2 })
          : measureMultilingualHeight(
              doc,
              row.value,
              {
                width: valueW,
                fontSize: effValFs,
                bold: true,
                urduVariant: "body",
                baseScript,
                rtl: isUrdu,
                lineGap: 0.6,
              },
              fonts
            );
        const lblH = measureMultilingualHeight(
          doc,
          row.label,
          {
            width: labelW - 8,
            fontSize: tblLabelFs,
            bold: true,
            urduVariant: "body",
            baseScript,
            rtl: isUrdu,
            lineGap: 0.5,
          },
          fonts
        );
        const isMultiLineVal = valH > 15;
        const rowH = Math.max(
          20,
          Math.ceil(Math.max(valH + (isMultiLineVal ? 10 : 8), lblH + (isUrdu || isHindi ? 4 : 8)))
        );

        doc.rect(margin, y, contentW, rowH).fill(i % 2 === 0 ? goldSoft : "#FFFFFF");
        doc
          .moveTo(margin, y + rowH)
          .lineTo(margin + contentW, y + rowH)
          .lineWidth(0.5)
          .strokeColor("#EED6D6")
          .stroke();

        if (isUrdu) {
          drawMultilingualText(
            doc,
            row.label,
            {
              x: margin + contentW - labelW - 10,
              y: y + 1.5,
              width: labelW,
              fontSize: tblLabelFs,
              bold: true,
              urduVariant: "body",
              color: muted,
              align: "right",
              baseScript: "urdu",
              rtl: true,
              lineGap: 0.4,
            },
            fonts
          );
          if (row.mono) {
            doc
              .fillColor(row.highlight ? gold : dark)
              .font(fonts.monoBold)
              .fontSize(8.8)
              .text(row.value, margin + 10, y + Math.floor((rowH - 10) / 2), {
                width: valueW,
                align: "left",
              });
          } else if (isPureLatinVal) {
            doc
              .fillColor(row.highlight ? gold : dark)
              .font(fonts.latinBold)
              .fontSize(effValFs)
              .text(
                row.value,
                margin + 10,
                isMultiLineVal ? y + 5 : y + Math.floor((rowH - valH) / 2),
                { width: valueW, align: "left", lineGap: 1.2 }
              );
          } else {
            drawMultilingualText(
              doc,
              row.value,
              {
                x: margin + 10,
                y: y + 1.5,
                width: valueW,
                fontSize: effValFs,
                bold: true,
                urduVariant: "body",
                color: row.highlight ? gold : dark,
                align: "left",
                baseScript: "urdu",
                rtl: true,
                lineGap: 0.5,
              },
              fonts
            );
          }
        } else {
          drawMultilingualText(
            doc,
            isHindi ? row.label : row.label.toUpperCase(),
            {
              x: margin + 10,
              y: y + (isHindi ? 3.5 : 5.5),
              width: labelW - 10,
              fontSize: tblLabelFs,
              bold: true,
              color: muted,
              align: "left",
              baseScript,
              lineGap: 0.5,
            },
            fonts
          );
          if (row.mono) {
            doc
              .fillColor(row.highlight ? gold : dark)
              .font(fonts.monoBold)
              .fontSize(8.8)
              .text(row.value, margin + labelW + 6, y + Math.floor((rowH - 10) / 2), {
                width: valueW,
                align: "right",
              });
          } else if (isPureLatinVal) {
            doc
              .fillColor(row.highlight ? gold : dark)
              .font(fonts.latinBold)
              .fontSize(effValFs)
              .text(
                row.value,
                margin + labelW + 6,
                isMultiLineVal ? y + 5 : y + Math.floor((rowH - valH) / 2),
                { width: valueW, align: "right", lineGap: 1.2 }
              );
          } else {
            drawMultilingualText(
              doc,
              row.value,
              {
                x: margin + labelW + 6,
                y: y + (isHindi ? 3.5 : 5.5),
                width: valueW,
                fontSize: effValFs,
                bold: true,
                color: row.highlight ? gold : dark,
                align: "right",
                baseScript,
                lineGap: 0.6,
              },
              fonts
            );
          }
        }
        y += rowH;
      }

      doc
        .lineWidth(0.8)
        .strokeColor(border)
        .rect(margin, tableStartY, contentW, y - tableStartY)
        .stroke();
      y += 7;

      // Offline Cash Location & Scannable Google Maps QR Card (localized like Deg Booking!)
      if (isOfflineCash && y + 72 < pageH - 76) {
        const qrSize = 54;
        const cardH2 = isUrdu || isHindi ? 72 : 68;
        doc.roundedRect(margin, y, contentW, cardH2, 5).fill("#FDF7F7");
        doc
          .lineWidth(0.8)
          .strokeColor(border)
          .roundedRect(margin, y, contentW, cardH2, 5)
          .stroke();

        const qrX = isUrdu ? margin + 10 : margin + contentW - qrSize - 10;
        const qrY = y + Math.floor((cardH2 - qrSize - 8) / 2);
        if (mapsQrBuffer) {
          try {
            doc.image(mapsQrBuffer, qrX, qrY, { width: qrSize, height: qrSize });
            doc
              .fillColor(muted)
              .font(fonts.latinBold)
              .fontSize(5.8)
              .text("SCAN FOR MAPS", qrX - 3, qrY + qrSize + 1.5, {
                width: qrSize + 6,
                align: "center",
                lineBreak: false,
              });
          } catch {
            // ignore
          }
        }
        const txtX = isUrdu ? margin + qrSize + 20 : margin + 12;
        const txtW = contentW - qrSize - 32;
        const officeHeading = isUrdu
          ? "فاؤنڈیشن کا باضابطہ پتہ (نقد ادائیگی کا مقام)"
          : isHindi
          ? "फ़ाउंडेशन का आधिकारिक पता (नकद भुगतान स्थान)"
          : "OFFICIAL FOUNDATION OFFICE (OFFLINE CASH LOCATION)";
        const localAddr = isUrdu
          ? "ہوٹل خواجہ محل، لنگر خانہ اسٹریٹ، اجمیر، راجستھان 305001، بھارت"
          : isHindi
          ? "होटल ख़्वाजा महल, लंगर ख़ाना स्ट्रीट, अजमेर, राजस्थान 305001, भारत"
          : foundationAddress;
        const mapLinkText = isUrdu
          ? "گوگل میپس پر لوکیشن کھولیں (کلک کریں)"
          : isHindi
          ? "गूगल मैप्स में लोकेशन खोलें (यहाँ क्लिक करें)"
          : "Open Official Location in Google Maps ->";

        let oy = y + 5;
        oy = drawMultilingualText(
          doc,
          officeHeading,
          {
            x: txtX,
            y: oy,
            width: txtW,
            fontSize: isUrdu ? 7.6 + boost : isHindi ? 7.4 + boost : 7.4,
            bold: true,
            urduVariant: "heading",
            color: gold,
            align: isUrdu ? "right" : "left",
            baseScript,
            rtl: isUrdu,
            lineGap: 0,
          },
          fonts
        );
        oy = drawMultilingualText(
          doc,
          localAddr,
          {
            x: txtX,
            y: oy + (isUrdu ? 1 : 2),
            width: txtW,
            fontSize: isUrdu ? 8.2 + boost : isHindi ? 8 + boost : 8.4,
            bold: true,
            urduVariant: "body",
            color: dark,
            align: isUrdu ? "right" : "left",
            baseScript,
            rtl: isUrdu,
            lineGap: 0.4,
          },
          fonts
        );
        if (isUrdu || isHindi) {
          doc
            .fillColor(muted)
            .font(fonts.latinRegular)
            .fontSize(7.4)
            .text(foundationAddress, txtX, oy + 1, {
              width: txtW,
              align: isUrdu ? "right" : "left",
            });
          oy += 11;
        } else {
          oy += 4;
        }
        const mapLinkY = Math.min(y + cardH2 - 18, oy + 1);
        drawMultilingualText(
          doc,
          mapLinkText,
          {
            x: txtX,
            y: mapLinkY,
            width: txtW,
            fontSize: isUrdu ? 7.6 + boost : isHindi ? 7.4 + boost : 7.8,
            bold: true,
            urduVariant: "body",
            color: "#0F52BA",
            align: isUrdu ? "right" : "left",
            baseScript,
            rtl: isUrdu,
            lineGap: 0,
          },
          fonts
        );
        doc.link(txtX, mapLinkY - 1, txtW, 16, foundationMapsUrl);
        y += cardH2 + 7;
      }

      // Institutional Acknowledgement & Verification Notice Box
      const noticeText = isVerified
        ? isUrdu
          ? "حسینی لنگر (10 محرم الحرام – یومِ عاشورہ) میں آپ کے مخلصانہ تعاون کا تہہ دل سے شکریہ۔ مولائی گروہ فاؤنڈیشن کے ریکارڈ میں آپ کی ادائیگی کی تصدیق مکمل ہو چکی ہے۔"
          : isHindi
          ? "हुसैनी लंगर (10 मुहर्रम – आशूरा) में आपके उदार सहयोग के लिए हार्दिक धन्यवाद। मौलाई ग्रोह फ़ाउंडेशन के अभिलेखों में आपका भुगतान सत्यापित हो चुका है।"
          : "Thank you for your generous sponsorship towards Hussaini Langar (10 Muharram – Ashura) at Jhalra Sharif, Ajmer Sharif. Your contribution has been verified in Maulai Growh Foundation's official records."
        : isUrdu
        ? "اہم اطلاع: یہ دستاویز صرف باضابطہ اسپانسرشپ کی تصدیقی سلپ ہے، حتمی ادائیگی کی رسید نہیں۔ رقم کی تصدیق مکمل ہونے کے بعد باضابطہ تصدیق شدہ رسید الگ سے جاری کی جائے گی۔"
        : isHindi
        ? "महत्वपूर्ण सूचना: यह दस्तावेज़ केवल आधिकारिक प्रायोजन पावती है, अंतिम भुगतान रसीद नहीं। भुगतान सत्यापन पूर्ण होने के उपरांत आधिकारिक सत्यापित रसीद पृथक रूप से जारी की जाएगी।"
        : "Important Notice: This document is an Official Sponsorship & Contribution Acknowledgement confirming your registration with Maulai Growh Foundation. It is NOT a final payment receipt. Verified payment status and official paid receipts are issued strictly after authorised Foundation verification.";

      const noticeFs = isUrdu ? 7.4 + boost : isHindi ? 7.4 + boost : 7.8;
      const noticeHText = measureMultilingualHeight(
        doc,
        noticeText,
        {
          width: contentW - 22,
          fontSize: noticeFs,
          baseScript,
          rtl: isUrdu,
          lineGap: isUrdu ? 0.4 : 1.3,
        },
        fonts
      );
      const noticeBoxH = Math.max(38, Math.ceil(noticeHText) + (isUrdu || isHindi ? 10 : 18));
      if (y + noticeBoxH < pageH - 42) {
        doc.roundedRect(margin, y, contentW, noticeBoxH, 5).fill("#FAF2F2");
        doc
          .lineWidth(0.75)
          .strokeColor(border)
          .roundedRect(margin, y, contentW, noticeBoxH, 5)
          .stroke();

        if (!isUrdu && !isHindi) {
          doc
            .fillColor(gold)
            .font(fonts.serifBold)
            .fontSize(8)
            .text("INSTITUTIONAL ACKNOWLEDGEMENT & VERIFICATION NOTICE", margin + 11, y + 6);
        }
        drawMultilingualText(
          doc,
          noticeText,
          {
            x: margin + 11,
            y: y + (isUrdu || isHindi ? 4.5 : 17),
            width: contentW - 22,
            fontSize: noticeFs,
            color: "#2B2722",
            align: isUrdu ? "right" : "left",
            baseScript,
            rtl: isUrdu,
            lineGap: isUrdu ? 0.4 : 1.3,
          },
          fonts
        );
      }

      // Anchored Institutional Footer (matches Deg Booking footer)
      const footerY = pageH - 36;
      doc
        .moveTo(margin, footerY - 5)
        .lineTo(pageW - margin, footerY - 5)
        .lineWidth(0.5)
        .strokeColor(border)
        .stroke();
      doc
        .fillColor(muted)
        .font(fonts.latinRegular)
        .fontSize(7.3)
        .text(
          `Maulai Growh Foundation  |  Helpline: ${contactPhone}  |  ${contactEmail}  |  Ref: ${refNo}`,
          margin,
          footerY,
          { width: contentW, align: "center", lineBreak: false }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

// ============================================================================
// 2. Executive Admin Notification Dossier PDF (Matches Deg Admin Brief PDF)
//    Obsidian Logo Banner + 3-Col KPI Strip + Numbered Sections + Clickable Links
// ============================================================================

export async function generateLangarAdminDossierPdf(
  input: LangarSponsorshipPdfInput
): Promise<Buffer> {
  const refNo = sanitizePdfText(input.referenceNumber, 64) || "MGF-HL-PENDING";
  const sponsorName = cleanPdfField(input.sponsorName, 120) || "Valued Sponsor";
  const mobile = sanitizePdfText(input.mobile, 40) || "Not Provided";
  const cleanTel = mobile.replace(/[^\d+]/g, "");
  const email = sanitizePdfText(input.email || "", 120);
  const locationParts = [
    cleanPdfField(input.address || "", 160),
    cleanPdfField(input.city || "", 80),
    cleanPdfField(input.country || "", 80),
  ].filter(Boolean);
  const locationText = locationParts.join(", ") || "Not provided";
  const categoryLabel = cleanPdfField(input.categoryLabel, 110) || "Special Contribution";
  const committedAmount = Math.max(0, Number(input.committedAmount) || 0);
  const receivedAmount = Math.max(0, Number(input.receivedAmount) || 0);
  const pendingAmount = Math.max(0, committedAmount - receivedAmount);
  const accurateStatus = deriveAccuratePaymentStatusLabel(
    input.verificationStatus,
    receivedAmount,
    committedAmount
  );
  const paymentMethod = cleanPdfField(input.paymentMethod || "", 80) || "Not specified";
  const utrNumber = sanitizePdfText(input.utrNumber || "", 80);
  const submittedAtStr = formatReceiptDateTime(input.submittedAt || new Date().toISOString());
  const visitDateIso = String(input.cashPaymentVisitDate || "").trim();
  const visitDateHuman = visitDateIso ? formatVisitDateLocalized(visitDateIso, "en") : "";
  const donorLangLabel =
    input.language === "ur" ? "Urdu" : input.language === "hi" ? "Hindi" : "English";
  const foundationAddress = input.foundationAddress || DEFAULT_FOUNDATION_ADDRESS;
  const occasion = cleanPdfField(input.occasion || "", 140);
  const duaNames = cleanPdfField(input.duaNames || "", 200);
  const specialMessage = cleanPdfField(input.specialMessage || "", 240);

  const PDFDocument = await loadPdfDocument();

  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 0,
        info: {
          Title: `Hussaini Langar Admin Dossier - ${refNo}`,
          Author: "Maulai Growh Foundation",
          Subject: "HUSSAINI LANGAR - OFFICIAL SPONSORSHIP & CONTRIBUTION ACKNOWLEDGEMENT (ADMIN DOSSIER)",
          Creator: "Maulai Growh Foundation Admin System",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err: Error) => reject(err));

      const fonts = registerTrilingualFonts(doc);
      const fmtMoney = (amt: number) =>
        fonts.hasUnicodeRupee ? formatInrRupee(amt) : formatInrPlain(amt);

      const pageW = doc.page.width;
      const pageH = doc.page.height;
      const margin = 38;
      const contentW = pageW - margin * 2;

      // Royal Hussaini Langar Crimson Red Admin Dossier Palette
      const gold = "#8B0000"; // Deep Royal Hussaini Crimson
      const goldBright = "#C81E1E"; // Vibrant Hussaini Red accent
      const goldSoft = "#FDF4F4"; // Soft warm rose-blush row tint
      const dark = "#2A0406"; // Deep Velvet Hussaini Maroon
      const muted = "#5E4647"; // Warm crimson-charcoal label ink
      const border = "#DEB8B8"; // Refined rose-crimson border
      const badgeStyle =
        accurateStatus === "Paid"
          ? { bg: "#E9F7EF", border: "#198754", text: "#146C43", label: "VERIFIED PAID" }
          : accurateStatus === "Partially Paid"
          ? { bg: "#EFF6FF", border: "#2563EB", text: "#1D4ED8", label: "PARTIALLY PAID" }
          : { bg: "#FEF2F2", border: "#DC2626", text: "#991B1B", label: "PENDING VERIFICATION" };

      // Warm porcelain-ivory backdrop & double Hussaini Crimson frame
      doc.rect(0, 0, pageW, pageH).fill("#FFFDFC");
      doc.lineWidth(1.6).strokeColor(gold).rect(18, 18, pageW - 36, pageH - 36).stroke();
      doc.lineWidth(0.5).strokeColor(border).rect(24, 24, pageW - 48, pageH - 48).stroke();

      // Executive Deep Hussaini Crimson Header Banner
      const headerY = 30;
      const headerH = 68;
      doc.rect(30, headerY, pageW - 60, headerH).fill(dark);
      doc.rect(30, headerY + headerH - 3.5, pageW - 60, 3.5).fill(goldBright);

      const logoPath = resolveLogoPath();
      if (logoPath) {
        try {
          doc.image(logoPath, 44, headerY + 11, { fit: [44, 44] });
        } catch {
          // ignore
        }
      }

      const titleX = logoPath ? 98 : 46;
      doc
        .fillColor("#FFFFFF")
        .font(fonts.serifBold)
        .fontSize(16.5)
        .text("MAULAI GROWH FOUNDATION", titleX, headerY + 13);
      doc
        .fillColor("#FCA5A5")
        .font(fonts.latinBold)
        .fontSize(8)
        .text("ADMIN NOTIFICATION DOSSIER  |  HUSSAINI LANGAR (10 MUHARRAM)", titleX, headerY + 35);
      doc
        .fillColor("#E5C7C7")
        .font(fonts.latinRegular)
        .fontSize(7.2)
        .text(`${LANGAR_EVENT_VENUE}  |  Target: ${fmtMoney(LANGAR_FUNDRAISING_TARGET_INR)}`, titleX, headerY + 48);

      // Right-aligned Status Pill inside Crimson Banner
      const badgeW = 136;
      const badgeX = pageW - 30 - badgeW - 14;
      doc.roundedRect(badgeX, headerY + 21, badgeW, 22, 4).fill(badgeStyle.bg);
      doc
        .lineWidth(0.75)
        .strokeColor(badgeStyle.border)
        .roundedRect(badgeX, headerY + 21, badgeW, 22, 4)
        .stroke();
      doc
        .fillColor(badgeStyle.text)
        .font(fonts.latinBold)
        .fontSize(7.4)
        .text(badgeStyle.label, badgeX, headerY + 28, { width: badgeW, align: "center" });

      let y = headerY + headerH + 12;

      // 3-Column Executive KPI Strip (Registration ID 42% | Committed 29% | Received / Pending 29%)
      const kpiH = 48;
      doc.roundedRect(margin, y, contentW, kpiH, 4).fill("#FDF5F5");
      doc.lineWidth(0.9).strokeColor(goldBright).roundedRect(margin, y, contentW, kpiH, 4).stroke();

      const col1W = Math.round(contentW * 0.42);
      const col2W = Math.round(contentW * 0.29);
      const col3W = contentW - col1W - col2W;
      doc
        .moveTo(margin + col1W, y + 6)
        .lineTo(margin + col1W, y + kpiH - 6)
        .lineWidth(0.6)
        .strokeColor("#E8C4C4")
        .stroke();
      doc
        .moveTo(margin + col1W + col2W, y + 6)
        .lineTo(margin + col1W + col2W, y + kpiH - 6)
        .lineWidth(0.6)
        .strokeColor("#E8C4C4")
        .stroke();

      doc.fillColor("#7F1D1D").font(fonts.latinBold).fontSize(7.2).text("SPONSORSHIP REGISTRATION ID", margin + 11, y + 8);
      doc
        .fillColor(dark)
        .font(fonts.monoBold)
        .fontSize(9.5)
        .text(refNo, margin + 11, y + 23, { width: col1W - 18, lineBreak: false });

      doc
        .fillColor("#7F1D1D")
        .font(fonts.latinBold)
        .fontSize(7.2)
        .text("COMMITTED CONTRIBUTION", margin + col1W + 11, y + 8);
      doc
        .fillColor(gold)
        .font(fonts.latinBold)
        .fontSize(13.5)
        .text(fmtMoney(committedAmount), margin + col1W + 11, y + 20, {
          width: col2W - 18,
          lineBreak: false,
        });

      doc
        .fillColor("#7F1D1D")
        .font(fonts.latinBold)
        .fontSize(7.2)
        .text("RECEIVED / PENDING", margin + col1W + col2W + 11, y + 8);
      doc
        .fillColor(pendingAmount > 0 ? "#8B0000" : "#146C43")
        .font(fonts.latinBold)
        .fontSize(9.6)
        .text(`${fmtMoney(receivedAmount)} / ${fmtMoney(pendingAmount)}`, margin + col1W + col2W + 11, y + 23, {
          width: col3W - 16,
          lineBreak: false,
        });

      y += kpiH + 12;

      const drawSectionTable = (
        heading: string,
        rows: Array<{ label: string; value: string; mono?: boolean; highlight?: boolean; href?: string }>
      ) => {
        doc.fillColor(gold).font(fonts.latinBold).fontSize(8.8).text(heading, margin, y);
        y += 13;

        const startY = y;
        const labelW = 175;
        const valueW = contentW - labelW - 22;

        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          const valH = row.mono
            ? 12
            : measureMultilingualHeight(
                doc,
                row.value,
                { width: valueW, fontSize: 8.6, bold: Boolean(row.highlight), baseScript: "latin", lineGap: 1 },
                fonts
              );
          const rowH = Math.max(20, Math.ceil(valH) + 8);

          doc.rect(margin, y, contentW, rowH).fill(i % 2 === 0 ? goldSoft : "#FFFFFF");
          doc
            .moveTo(margin, y + rowH)
            .lineTo(margin + contentW, y + rowH)
            .lineWidth(0.5)
            .strokeColor("#EED6D6")
            .stroke();

          doc
            .fillColor(muted)
            .font(fonts.latinBold)
            .fontSize(8)
            .text(row.label, margin + 10, y + 5.5, { width: labelW - 10 });

          if (row.mono) {
            doc
              .fillColor(row.href ? "#0F52BA" : row.highlight ? gold : dark)
              .font(fonts.monoBold)
              .fontSize(8.6)
              .text(row.value, margin + labelW + 6, y + 5.5, { width: valueW, align: "right" });
          } else if (!/[\u0600-\u06FF\u0900-\u097F]/.test(row.value)) {
            doc
              .fillColor(row.href ? "#0F52BA" : row.highlight ? gold : dark)
              .font(row.highlight || row.href ? fonts.latinBold : fonts.latinRegular)
              .fontSize(8.6)
              .text(row.value, margin + labelW + 6, y + 5.5, {
                width: valueW,
                align: "right",
                lineGap: 1,
              });
          } else {
            drawMultilingualText(
              doc,
              row.value,
              {
                x: margin + labelW + 6,
                y: y + 5,
                width: valueW,
                fontSize: 8.6,
                bold: Boolean(row.highlight || row.href),
                color: row.href ? "#0F52BA" : row.highlight ? gold : dark,
                align: "right",
                baseScript: "latin",
                lineGap: 1,
              },
              fonts
            );
          }

          if (row.href) {
            doc.link(margin + labelW + 6, y + 2, valueW, rowH - 4, row.href);
          }
          y += rowH;
        }

        doc
          .lineWidth(0.8)
          .strokeColor(border)
          .rect(margin, startY, contentW, y - startY)
          .stroke();
        y += 11;
      };

      // Section 1: Sponsorship & Financial Ledger
      drawSectionTable("1. SPONSORSHIP & FINANCIAL LEDGER", [
        { label: "Sponsorship Registration ID", value: refNo, mono: true, highlight: true },
        { label: "Submission Date & Time", value: submittedAtStr },
        { label: "Sponsorship Category", value: categoryLabel, highlight: true },
        { label: "Committed Contribution Amount", value: fmtMoney(committedAmount), highlight: true },
        { label: "Verified Received Amount", value: fmtMoney(receivedAmount) },
        { label: "Pending Balance", value: fmtMoney(pendingAmount) },
        {
          label: "Payment Status",
          value: `${accurateStatus}${
            input.declaredPaymentStatus && input.declaredPaymentStatus !== accurateStatus
              ? ` (Sponsor Declared: ${input.declaredPaymentStatus})`
              : ""
          }`,
        },
        { label: "Payment Method", value: paymentMethod },
        ...(utrNumber ? [{ label: "Transaction Ref / UTR", value: utrNumber, mono: true }] : []),
        ...(visitDateHuman
          ? [{ label: "Planned Cash Visit Date", value: `${visitDateHuman} (${visitDateIso})`, highlight: true }]
          : []),
        { label: "Sponsor Preferred Language", value: donorLangLabel },
      ]);

      // Section 2: Sponsor Contact & Spiritual Details (with clickable tel: & mailto:)
      drawSectionTable("2. SPONSOR CONTACT & SPIRITUAL DETAILS", [
        { label: "Sponsor Full Name", value: sponsorName, highlight: true },
        {
          label: "Mobile / WhatsApp Number",
          value: mobile,
          mono: true,
          href: cleanTel ? `tel:${cleanTel}` : undefined,
        },
        {
          label: "Email Address",
          value: email || "Not provided",
          href: email ? `mailto:${email}` : undefined,
        },
        { label: "City & Address", value: locationText },
        ...(occasion ? [{ label: "Purpose / Niyyat", value: occasion }] : []),
        ...(duaNames ? [{ label: "Names for Dua & Fatiha", value: duaNames }] : []),
        ...(specialMessage ? [{ label: "Additional Message", value: specialMessage }] : []),
      ]);

      // Section 3: Required Staff Verification Protocol (dynamic height so text never touches border)
      const steps = [
        `1. Verify incoming bank credit / UTR or collect cash in person at: ${foundationAddress}.`,
        "2. Open the Hussaini Langar Admin Dashboard and search this Sponsorship Registration ID.",
        "3. Enter the exact Verified Received Amount (full or partial) and update Verification Status.",
        "4. Strictly Note: Official Verified Paid Receipts are issued ONLY after status is marked VERIFIED.",
      ];
      const stepsText = steps.join("\n");
      const stepsH = doc
        .font(fonts.latinRegular)
        .fontSize(8)
        .heightOfString(stepsText, { width: contentW - 24, lineGap: 2.2 });
      const protocolBoxH = Math.max(88, Math.ceil(stepsH) + 30);
      if (y + protocolBoxH < pageH - 46) {
        doc.roundedRect(margin, y, contentW, protocolBoxH, 4).fill("#FAF2F2");
        doc
          .lineWidth(0.8)
          .strokeColor(border)
          .roundedRect(margin, y, contentW, protocolBoxH, 4)
          .stroke();
        doc.rect(margin, y, 4, protocolBoxH).fill(gold);

        doc
          .fillColor(gold)
          .font(fonts.latinBold)
          .fontSize(8.4)
          .text("3. REQUIRED STAFF VERIFICATION PROTOCOL", margin + 13, y + 8);
        doc
          .fillColor("#2B2722")
          .font(fonts.latinRegular)
          .fontSize(8)
          .text(stepsText, margin + 13, y + 22, { width: contentW - 24, lineGap: 2.2 });
      }

      // Internal Admin Footer
      const footerY = pageH - 40;
      doc
        .moveTo(margin, footerY - 5)
        .lineTo(pageW - margin, footerY - 5)
        .lineWidth(0.5)
        .strokeColor(border)
        .stroke();
      doc
        .fillColor(muted)
        .font(fonts.latinRegular)
        .fontSize(7.4)
        .text(
          `Maulai Growh Foundation Internal Admin Dossier  |  Ref: ${refNo}  |  Generated: ${submittedAtStr}`,
          margin,
          footerY,
          { width: contentW, align: "center", lineBreak: false }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

// ============================================================================
// 3. Sponsor Confirmation Email (Exact Deg Booking Intro-Only PDF Standard)
//    Clean Obsidian/Gold Masthead + Short Respectful Intro (All Details in PDF)
// ============================================================================

export function buildLangarSponsorConfirmationEmail(params: {
  referenceNumber: string;
  sponsorName: string;
  categoryLabel: string;
  committedAmount: number;
  receivedAmount: number;
  verificationStatus: string;
  paymentMethod: string;
  utrNumber?: string;
  cashPaymentVisitDate?: string;
  language?: LangarPdfLanguage;
  pdfAttached: boolean;
  contactPhone?: string;
  contactEmail?: string;
  foundationAddress?: string;
  foundationMapsUrl?: string;
}): { subject: string; text: string; html: string } {
  const lang: LangarPdfLanguage =
    params.language === "ur" ? "ur" : params.language === "hi" ? "hi" : "en";
  const isUrdu = lang === "ur";
  const isHindi = lang === "hi";
  const safeName = escapeHtmlForEmail(params.sponsorName);

  if (isUrdu) {
    const subject = `حسینی لنگر — باضابطہ اسپانسرشپ پی ڈی ایف (${params.referenceNumber}) | مولائی گروہ فاؤنڈیشن`;
    const text = [
      `السلام علیکم و رحمۃ اللہ و برکاتہ، محترم ${params.sponsorName}،`,
      "",
      "مولائی گروہ فاؤنڈیشن کے زیرِ اہتمام حسینی لنگر (10 محرم الحرام – یومِ عاشورہ) کے لیے آپ کی باضابطہ اسپانسرشپ پی ڈی ایف دستاویز اس ای میل کے ساتھ منسلک (Attached) ہے۔ براہِ کرم مکمل تفصیلات کے لیے منسلک پی ڈی ایف فائل ملاحظہ فرمائیں۔",
      "",
      "جزاک اللہ خیراً،",
      "مولائی گروہ فاؤنڈیشن، اجمیر شریف",
    ].join("\n");

    const html = `<!DOCTYPE html>
<html lang="ur" dir="rtl">
<head><meta charset="UTF-8" /></head>
<body dir="rtl" style="margin:0;padding:24px 12px;background:#f7efef;font-family:'Jameel Noori Nastaleeq','Noto Nastaliq Urdu','Noto Naskh Arabic','Segoe UI',Tahoma,Arial,sans-serif;color:#1a1714;direction:rtl;text-align:right;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #deb8b8;overflow:hidden;">
    <div style="background:#2a0406;padding:22px 24px;text-align:center;border-bottom:3px solid #c81e1e;">
      <div style="font-family:'Noto Naskh Arabic','Noto Nastaliq Urdu',serif;font-size:22px;font-weight:bold;color:#ffffff;line-height:1.4;">مولائی گروہ فاؤنڈیشن</div>
      <div style="font-family:Arial,sans-serif;font-size:11px;color:#fca5a5;margin-top:3px;letter-spacing:0.8px;" dir="ltr">MAULAI GROWH FOUNDATION &middot; HUSSAINI LANGAR &middot; AJMER SHARIF</div>
    </div>

    <div style="padding:28px 24px;direction:rtl;text-align:right;font-family:'Jameel Noori Nastaleeq','Noto Nastaliq Urdu','Noto Naskh Arabic','Segoe UI',Tahoma,Arial,sans-serif;">
      <p style="font-size:19px;line-height:2.05;margin:0 0 14px;color:#1a1714;">
        السلام علیکم و رحمۃ اللہ و برکاتہ، محترم <strong>${safeName}</strong>،
      </p>
      <p style="font-size:18px;line-height:2.1;color:#2b2722;margin:0 0 22px;">
        <strong>مولائی گروہ فاؤنڈیشن</strong> کے زیرِ اہتمام <strong>حسینی لنگر (10 محرم الحرام – یومِ عاشورہ)</strong> کے لیے آپ کی باضابطہ <strong>پی ڈی ایف دستاویز</strong> اس ای میل کے ساتھ منسلک (Attached) ہے۔ براہِ کرم مکمل تفصیلات کے لیے منسلک پی ڈی ایف فائل ملاحظہ فرمائیں۔
      </p>
      <p style="font-size:18px;line-height:2.05;color:#2b2722;margin:0;">
        جزاک اللہ خیراً،<br/>
        <strong style="font-family:'Noto Naskh Arabic','Noto Nastaliq Urdu',serif;font-size:16px;color:#8b0000;">مولائی گروہ فاؤنڈیشن، اجمیر شریف</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

    return { subject, text, html };
  }

  if (isHindi) {
    const subject = `हुसैनी लंगर — आधिकारिक प्रायोजन पीडीएफ (${params.referenceNumber}) | मौलाई ग्रोह फ़ाउंडेशन`;
    const text = [
      `अस्सलामु अलैकुम, आदरणीय ${params.sponsorName} जी,`,
      "",
      "मौलाई ग्रोह फ़ाउंडेशन के हुसैनी लंगर (10 मुहर्रम – आशूरा) हेतु आपका आधिकारिक प्रायोजन पीडीएफ दस्तावेज़ इस ईमेल के साथ संलग्न (Attached) है। कृपया संपूर्ण विवरण हेतु संलग्न पीडीएफ फ़ाइल देखें।",
      "",
      "जज़ाकअल्लाह ख़ैर,",
      "मौलाई ग्रोह फ़ाउंडेशन, अजमेर शरीफ़",
    ].join("\n");

    const html = `<!DOCTYPE html>
<html lang="hi">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f7efef;font-family:'Noto Sans Devanagari','Segoe UI',Arial,sans-serif;color:#1a1714;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #deb8b8;overflow:hidden;">
    <div style="background:#2a0406;padding:22px 24px;text-align:center;border-bottom:3px solid #c81e1e;">
      <div style="font-size:21px;font-weight:bold;color:#ffffff;">मौलाई ग्रोह फ़ाउंडेशन</div>
      <div style="font-size:11px;color:#fca5a5;margin-top:3px;letter-spacing:0.8px;">MAULAI GROWH FOUNDATION &middot; HUSSAINI LANGAR &middot; AJMER SHARIF</div>
    </div>

    <div style="padding:28px 24px;">
      <p style="font-size:15px;line-height:1.75;margin:0 0 14px;color:#1a1714;">
        अस्सलामु अलैकुम, आदरणीय <strong>${safeName}</strong> जी,
      </p>
      <p style="font-size:14.5px;line-height:1.8;color:#2b2722;margin:0 0 22px;">
        <strong>मौलाई ग्रोह फ़ाउंडेशन</strong> के <strong>हुसैनी लंगर (10 मुहर्रम – आशूरा)</strong> हेतु आपका आधिकारिक <strong>पीडीएफ दस्तावेज़</strong> इस ईमेल के साथ संलग्न (Attached) है। कृपया संपूर्ण विवरण हेतु संलग्न पीडीएफ फ़ाइल देखें।
      </p>
      <p style="font-size:14.5px;line-height:1.75;color:#2b2722;margin:0;">
        जज़ाकअल्लाह ख़ैर,<br/>
        <strong style="color:#8b0000;">मौलाई ग्रोह फ़ाउंडेशन, अजमेर शरीफ़</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

    return { subject, text, html };
  }

  // Professional English Sponsor Email (Intro-only institutional PDF notice, Hussaini Crimson Red theme)
  const subject =
    "Hussaini Langar – Sponsorship Registration Confirmation | Maulai Growh Foundation";
  const text = [
    `Assalamu Alaikum, Respected ${params.sponsorName},`,
    "",
    "Please find attached the official Hussaini Langar Sponsorship PDF document issued by Maulai Growh Foundation. Kindly open the attached PDF file for complete details.",
    "",
    "JazakAllah Khair,",
    "Maulai Growh Foundation, Ajmer Sharif",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f7efef;font-family:Georgia,'Times New Roman',serif;color:#1a1714;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #deb8b8;overflow:hidden;">
    <div style="background:#2a0406;padding:22px 24px;text-align:center;border-bottom:3px solid #c81e1e;">
      <div style="font-size:20px;font-weight:bold;color:#ffffff;letter-spacing:1.2px;">MAULAI GROWH FOUNDATION</div>
      <div style="font-family:Arial,sans-serif;font-size:11px;color:#fca5a5;margin-top:4px;letter-spacing:1px;text-transform:uppercase;">Hussaini Langar &middot; Ajmer Sharif &middot; Official Communication</div>
    </div>

    <div style="padding:28px 24px;font-family:Arial,sans-serif;">
      <p style="font-size:15px;margin:0 0 14px;color:#1a1714;">Assalamu Alaikum, Respected <strong>${safeName}</strong>,</p>
      <p style="font-size:14px;line-height:1.7;color:#2b2722;margin:0 0 22px;">
        Please find attached the official <strong>Hussaini Langar Sponsorship PDF document</strong> issued by <strong>Maulai Growh Foundation</strong>. Kindly open the attached PDF file for complete details.
      </p>
      <p style="font-size:14px;line-height:1.65;color:#2b2722;margin:0;">
        JazakAllah Khair,<br/>
        <strong style="color:#8b0000;">Maulai Growh Foundation, Ajmer Sharif</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

  return { subject, text, html };
}

// ============================================================================
// 4. Admin Notification Email (Intro-Only Admin PDF Standard, Hussaini Crimson Red)
// ============================================================================

export function buildLangarAdminSubmissionEmail(params: {
  referenceNumber: string;
  submittedAt: string;
  sponsorName: string;
  mobile: string;
  email: string;
  city: string;
  country: string;
  address: string;
  categoryLabel: string;
  committedAmount: number;
  receivedAmount: number;
  verificationStatus: string;
  declaredPaymentStatus: string;
  paymentMethod: string;
  utrNumber: string;
  occasion: string;
  duaNames: string;
  specialMessage: string;
  cashPaymentVisitDate: string;
  pdfAttached: boolean;
}): { subject: string; text: string; html: string } {
  const safeRef = escapeHtmlForEmail(params.referenceNumber);
  const subject = `Maulai Growh Foundation — Hussaini Langar Admin PDF (${params.referenceNumber})`;

  const text = [
    "Assalamu Alaikum Administrator,",
    "",
    `Please find attached the official Hussaini Langar sponsorship PDF documents from Maulai Growh Foundation (${params.referenceNumber}). Kindly open the attached PDF files to review complete sponsorship and donor details.`,
    "",
    "Maulai Growh Foundation, Ajmer Sharif",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f7efef;font-family:Georgia,'Times New Roman',serif;color:#1a1714;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #deb8b8;overflow:hidden;">
    <div style="background:#2a0406;padding:22px 24px;text-align:center;border-bottom:3px solid #c81e1e;">
      <div style="font-size:19px;font-weight:bold;color:#ffffff;letter-spacing:1.2px;">MAULAI GROWH FOUNDATION</div>
      <div style="font-family:Arial,sans-serif;font-size:11px;color:#fca5a5;margin-top:4px;letter-spacing:0.9px;text-transform:uppercase;">Official Admin Notification &middot; Hussaini Langar</div>
    </div>

    <div style="padding:28px 24px;font-family:Arial,sans-serif;">
      <p style="font-size:15px;margin:0 0 14px;color:#1a1714;">Assalamu Alaikum Administrator,</p>
      <p style="font-size:14px;line-height:1.7;color:#2b2722;margin:0 0 22px;">
        Please find attached the official <strong>Hussaini Langar PDF documents</strong> from <strong>Maulai Growh Foundation</strong> (<span style="font-family:monospace;font-weight:bold;color:#8b0000;">${safeRef}</span>). Kindly open the attached PDF files to review all sponsorship and donor details.
      </p>
      <p style="font-size:14px;line-height:1.65;color:#2b2722;margin:0;">
        <strong style="color:#8b0000;">Maulai Growh Foundation, Ajmer Sharif</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

  return { subject, text, html };
}

// ============================================================================
// 5. Official Verified Paid Receipt PDF & Intro-Only Trilingual Receipt Email
//    Hussaini Crimson Red Theme + Full Urdu / Hindi / English Script Fidelity
// ============================================================================

export async function generateLangarVerifiedReceiptPdf(
  input: LangarSponsorshipPdfInput
): Promise<Buffer> {
  return generateLangarSponsorshipPdf({
    ...input,
    verificationStatus: "VERIFIED",
    declaredPaymentStatus: "Paid",
    receivedAmount:
      Number(input.receivedAmount) > 0
        ? Number(input.receivedAmount)
        : Number(input.committedAmount) || 0,
    documentMode: "verified_receipt",
  });
}

export function buildLangarVerifiedReceiptEmail(params: {
  referenceNumber: string;
  sponsorName: string;
  language?: LangarPdfLanguage;
}): { subject: string; text: string; html: string; filename: string } {
  const lang: LangarPdfLanguage =
    params.language === "ur" ? "ur" : params.language === "hi" ? "hi" : "en";
  const isUrdu = lang === "ur";
  const isHindi = lang === "hi";
  const cleanName = String(params.sponsorName || "").trim() || (isUrdu ? "معزز اسپانسر" : isHindi ? "आदरणीय प्रायोजक" : "Valued Sponsor");
  const safeName = escapeHtmlForEmail(cleanName);
  const safeRef = String(params.referenceNumber || "MGF-HL").replace(/[^A-Za-z0-9_-]/g, "");
  const filename = `Maulai-Growh-Foundation-Hussaini-Langar-Paid-Receipt-${safeRef}.pdf`;

  if (isUrdu) {
    const subject = `حسینی لنگر — تصدیق شدہ ادائیگی کی پی ڈی ایف رسید (${params.referenceNumber}) | مولائی گروہ فاؤنڈیشن`;
    const text = [
      `السلام علیکم و رحمۃ اللہ و برکاتہ، محترم ${cleanName}،`,
      "",
      "حسینی لنگر (10 محرم الحرام – یومِ عاشورہ) کے لیے آپ کا تعاون مولائی گروہ فاؤنڈیشن کو موصول اور تصدیق ہو چکا ہے۔ آپ کی باضابطہ تصدیق شدہ ادائیگی کی پی ڈی ایف رسید اس ای میل کے ساتھ منسلک (Attached) ہے۔",
      "",
      "جزاک اللہ خیراً،",
      "مولائی گروہ فاؤنڈیشن، اجمیر شریف",
    ].join("\n");

    const html = `<!DOCTYPE html>
<html lang="ur" dir="rtl">
<head><meta charset="UTF-8" /></head>
<body dir="rtl" style="margin:0;padding:24px 12px;background:#f7efef;font-family:'Jameel Noori Nastaleeq','Noto Nastaliq Urdu','Noto Naskh Arabic','Segoe UI',Tahoma,Arial,sans-serif;color:#1a1714;direction:rtl;text-align:right;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #deb8b8;overflow:hidden;">
    <div style="background:#2a0406;padding:22px 24px;text-align:center;border-bottom:3px solid #198754;">
      <div style="font-family:'Noto Naskh Arabic','Noto Nastaliq Urdu',serif;font-size:22px;font-weight:bold;color:#ffffff;line-height:1.4;">مولائی گروہ فاؤنڈیشن</div>
      <div style="font-family:Arial,sans-serif;font-size:11px;color:#86efac;margin-top:3px;letter-spacing:0.8px;" dir="ltr">HUSSAINI LANGAR &middot; OFFICIAL VERIFIED PAID RECEIPT</div>
    </div>

    <div style="padding:28px 24px;direction:rtl;text-align:right;font-family:'Jameel Noori Nastaleeq','Noto Nastaliq Urdu','Noto Naskh Arabic','Segoe UI',Tahoma,Arial,sans-serif;">
      <p style="font-size:19px;line-height:2.05;margin:0 0 14px;color:#1a1714;">
        السلام علیکم و رحمۃ اللہ و برکاتہ، محترم <strong>${safeName}</strong>،
      </p>
      <p style="font-size:18px;line-height:2.1;color:#2b2722;margin:0 0 22px;">
        <strong>حسینی لنگر (10 محرم الحرام – یومِ عاشورہ)</strong> کے لیے آپ کا مخلصانہ تعاون <strong>مولائی گروہ فاؤنڈیشن</strong> کو باضابطہ موصول اور تصدیق ہو چکا ہے۔ آپ کی <strong>تصدیق شدہ ادائیگی کی پی ڈی ایف رسید</strong> اس ای میل کے ساتھ منسلک (Attached) ہے۔
      </p>
      <p style="font-size:18px;line-height:2.05;color:#2b2722;margin:0;">
        جزاک اللہ خیراً،<br/>
        <strong style="font-family:'Noto Naskh Arabic','Noto Nastaliq Urdu',serif;font-size:16px;color:#8b0000;">مولائی گروہ فاؤنڈیشن، اجمیر شریف</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

    return { subject, text, html, filename };
  }

  if (isHindi) {
    const subject = `हुसैनी लंगर — सत्यापित भुगतान की पीडीएफ रसीद (${params.referenceNumber}) | मौलाई ग्रोह फ़ाउंडेशन`;
    const text = [
      `अस्सलामु अलैकुम, आदरणीय ${cleanName} जी,`,
      "",
      "हुसैनी लंगर (10 मुहर्रम – आशूरा) हेतु आपका उदार योगदान मौलाई ग्रोह फ़ाउंडेशन द्वारा प्राप्त एवं सत्यापित कर लिया गया है। आपकी आधिकारिक सत्यापित भुगतान पीडीएफ रसीद इस ईमेल के साथ संलग्न (Attached) है।",
      "",
      "जज़ाकअल्लाह ख़ैर,",
      "मौलाई ग्रोह फ़ाउंडेशन, अजमेर शरीफ़",
    ].join("\n");

    const html = `<!DOCTYPE html>
<html lang="hi">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f7efef;font-family:'Noto Sans Devanagari','Segoe UI',Arial,sans-serif;color:#1a1714;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #deb8b8;overflow:hidden;">
    <div style="background:#2a0406;padding:22px 24px;text-align:center;border-bottom:3px solid #198754;">
      <div style="font-size:21px;font-weight:bold;color:#ffffff;">मौलाई ग्रोह फ़ाउंडेशन</div>
      <div style="font-size:11px;color:#86efac;margin-top:3px;letter-spacing:0.8px;">HUSSAINI LANGAR &middot; OFFICIAL VERIFIED PAID RECEIPT</div>
    </div>

    <div style="padding:28px 24px;">
      <p style="font-size:15px;line-height:1.75;margin:0 0 14px;color:#1a1714;">
        अस्सलामु अलैकुम, आदरणीय <strong>${safeName}</strong> जी,
      </p>
      <p style="font-size:14.5px;line-height:1.8;color:#2b2722;margin:0 0 22px;">
        <strong>हुसैनी लंगर (10 मुहर्रम – आशूरा)</strong> हेतु आपका योगदान <strong>मौलाई ग्रोह फ़ाउंडेशन</strong> द्वारा प्राप्त एवं सत्यापित कर लिया गया है। कृपया संपूर्ण विवरण हेतु संलग्न <strong>आधिकारिक सत्यापित भुगतान पीडीएफ रसीद</strong> देखें।
      </p>
      <p style="font-size:14.5px;line-height:1.75;color:#2b2722;margin:0;">
        जज़ाकअल्लाह ख़ैर,<br/>
        <strong style="color:#8b0000;">मौलाई ग्रोह फ़ाउंडेशन, अजमेर शरीफ़</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

    return { subject, text, html, filename };
  }

  const subject = `Hussaini Langar – Official Verified Paid Receipt (${params.referenceNumber}) | Maulai Growh Foundation`;
  const text = [
    `Assalamu Alaikum, Respected ${cleanName},`,
    "",
    "Your contribution towards Hussaini Langar (10 Muharram – Ashura) has been officially received and verified by Maulai Growh Foundation. Please find your official Verified Payment Receipt PDF attached to this email.",
    "",
    "JazakAllah Khair,",
    "Maulai Growh Foundation, Ajmer Sharif",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f7efef;font-family:Georgia,'Times New Roman',serif;color:#1a1714;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #deb8b8;overflow:hidden;">
    <div style="background:#2a0406;padding:22px 24px;text-align:center;border-bottom:3px solid #198754;">
      <div style="font-size:20px;font-weight:bold;color:#ffffff;letter-spacing:1.2px;">MAULAI GROWH FOUNDATION</div>
      <div style="font-family:Arial,sans-serif;font-size:11px;color:#86efac;margin-top:4px;letter-spacing:1px;text-transform:uppercase;">Hussaini Langar &middot; Official Verified Paid Receipt</div>
    </div>

    <div style="padding:28px 24px;font-family:Arial,sans-serif;">
      <p style="font-size:15px;margin:0 0 14px;color:#1a1714;">Assalamu Alaikum, Respected <strong>${safeName}</strong>,</p>
      <p style="font-size:14px;line-height:1.7;color:#2b2722;margin:0 0 22px;">
        Your contribution towards <strong>Hussaini Langar (10 Muharram – Ashura)</strong> has been officially received and verified by <strong>Maulai Growh Foundation</strong>. Please find your official <strong>Verified Payment Receipt PDF</strong> attached to this email.
      </p>
      <p style="font-size:14px;line-height:1.65;color:#2b2722;margin:0;">
        JazakAllah Khair,<br/>
        <strong style="color:#8b0000;">Maulai Growh Foundation, Ajmer Sharif</strong>
      </p>
    </div>
  </div>
</body>
</html>`;

  return { subject, text, html, filename };
}

