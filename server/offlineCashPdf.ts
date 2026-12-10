import fs from "fs";
import path from "path";
import type {} from "pdfkit";
import { loadPdfDocument } from "./pdfkitLoader";
import QRCode from "qrcode";

export type OfflineCashPdfLang = "en" | "ur" | "hi";

export interface OfflineCashDonorPdfInput {
  bookingId: string;
  customerName: string;
  degTypeLabel: string;
  quantity: number;
  expectedAmount: number;
  cashPaymentVisitDate: string;
  formattedVisitDate: string;
  isShahiDeg: boolean;
  language: OfflineCashPdfLang;
  foundationAddress: string;
  foundationMapsUrl: string;
  packageTitle?: string;
  packageCode?: string;
  sponsorshipMode?: string;
  dishLabel?: string;
  sizeLabel?: string;
  devoteesCount?: number;
  ratePerHead?: number | null;
  packageNote?: string;
}

export interface OfflineCashAdminPdfInput {
  bookingId: string;
  degTypeLabel: string;
  quantity: number;
  contributionMode: string;
  expectedAmount: number;
  cashPaymentVisitDate: string;
  formattedVisitDate: string;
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
  donorLanguage: OfflineCashPdfLang;
  foundationAddress: string;
  foundationMapsUrl: string;
  createdAt?: string;
  packageTitle?: string;
  packageCode?: string;
  dishLabel?: string;
  sizeLabel?: string;
  devoteesCount?: number;
  ratePerHead?: number | null;
  packageNote?: string;
}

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
}

const NOTO_DIRS = [
  path.resolve(process.cwd(), "server", "fonts"),
  "/usr/share/fonts/truetype/noto",
  "/usr/share/fonts/opentype/noto",
  "/usr/share/fonts/truetype/dejavu",
];

function findFontFile(filename: string): string | null {
  for (const dir of NOTO_DIRS) {
    const candidate = path.join(dir, filename);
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

function registerTrilingualFonts(doc: PDFKit.PDFDocument): FontRegistry {
  const tryRegister = (name: string, file: string, fallback: string): string => {
    const found = findFontFile(file);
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
  const serifBold = tryRegister("MGF-SerifBold", "NotoSerif-Bold.ttf", latinBold);
  const monoBold = tryRegister("MGF-MonoBold", "DejaVuSansMono-Bold.ttf", latinBold);
  const urduRegular = tryRegister("MGF-Urdu", "NotoNaskhArabic-Regular.ttf", latinRegular);
  const urduBold = tryRegister("MGF-UrduBold", "NotoNaskhArabic-Bold.ttf", latinBold);
  const urduHeading = urduBold;
  const urduNastaliqFallback = tryRegister("MGF-UrduNastaliq", "NotoNastaliqUrdu-Regular.ttf", urduRegular);
  const urduBody = tryRegister("MGF-JameelNoori", "JameelNooriNastaleeq.ttf", urduNastaliqFallback);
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

type ScriptKind = "urdu" | "hindi" | "latin";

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
    // Urdu-specific punctuation stays Urdu, ASCII punctuation/letters/digits use Latin font (zero missing glyphs)
    return "latin";
  }
  if (/\s/.test(ch)) {
    return prevScript;
  }
  return "latin";
}

function splitScriptRuns(text: string, baseScript: ScriptKind): TextRun[] {
  const cleaned = String(text || "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\u20B9/g, "INR ")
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

type UrduVariant = "heading" | "body";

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
    // Jameel Noori Nastaleeq is optically more compact than Noto Naskh; boost Nastaleeq slightly and balance embedded Latin tokens
    if (script === "urdu") return fontSize + 2.5;
    return Math.max(8.5, fontSize * 0.82);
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

function measureTokenWidth(
  doc: PDFKit.PDFDocument,
  token: string,
  baseScript: ScriptKind,
  fonts: FontRegistry,
  fontSize: number,
  bold: boolean,
  urduVariant: UrduVariant
): number {
  return measureRunsWidth(
    doc,
    splitScriptRuns(token, baseScript),
    baseScript,
    fonts,
    fontSize,
    bold,
    urduVariant
  );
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
    const wordW = measureTokenWidth(doc, word, baseScript, fonts, fontSize, bold, urduVariant);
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
  // Check actual Arabic/Urdu letters (exclude punctuation like ، ۔ so "Ali،" stays an LTR name + trailing punctuation)
  return /[\u0620-\u064A\u0671-\u06D3]/.test(tok);
}

function mirrorRtlParens(text: string): string {
  return text.replace(/[()]/g, (ch) => (ch === "(" ? ")" : "("));
}

// Converts a single logical RTL line into visually ordered Left-to-Right TextRuns
// so PDFKit draws Urdu right-to-left with proper cursive shaping AND keeps Latin/numbers LTR with zero missing glyphs.
function buildVisualRtlRunsForLine(line: string): TextRun[] {
  const rawWords = line.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];

  // Track any trailing Urdu punctuation on a Latin/number token (e.g. "Ali،" or "305001،")
  // so it stays attached visually to the LEFT edge of that LTR group without jumping across words.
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

  // Reverse the order of direction groups for visual LTR drawing.
  // Inside each RTL group, reverse token order so word 1 is rightmost and word N is leftmost.
  // Inside each LTR group, keep token order natural left-to-right (e.g. "Syed Ahmed Ali", "INR 21,000"),
  // and if it carried a trailing Urdu punctuation mark (like "،"), place that mark on its visual LEFT edge.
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

  // Merge adjacent runs with the same script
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

function drawRunsOnLine(
  doc: PDFKit.PDFDocument,
  runs: TextRun[],
  x: number,
  y: number,
  width: number,
  align: "left" | "center" | "right",
  baseScript: ScriptKind,
  fonts: FontRegistry,
  fontSize: number,
  bold: boolean,
  color: string,
  urduVariant: UrduVariant
): void {
  const totalW = measureRunsWidth(doc, runs, baseScript, fonts, fontSize, bold, urduVariant);
  let cursorX = x;
  if (align === "right") {
    cursorX = x + Math.max(0, width - totalW);
  } else if (align === "center") {
    cursorX = x + Math.max(0, (width - totalW) / 2);
  }

  doc.fillColor(color);
  for (const run of runs) {
    const effSize = effectiveRunFontSize(run.script, baseScript, fontSize, urduVariant);
    // Align embedded Latin tokens vertically with Jameel Noori Nastaleeq baseline
    const yOffset =
      baseScript === "urdu" && urduVariant === "body" && run.script !== "urdu" ? 1.8 : 0;
    doc.font(fontForScript(fonts, run.script, bold, urduVariant)).fontSize(effSize);
    const w = doc.widthOfString(run.text);
    doc.text(run.text, cursorX, y + yOffset, { lineBreak: false });
    cursorX += w;
  }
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

function computeLineHeight(
  doc: PDFKit.PDFDocument,
  baseScript: ScriptKind,
  fontSize: number,
  lineGap: number,
  urduVariant: UrduVariant
): number {
  if (baseScript === "urdu") {
    return urduVariant === "body"
      ? (fontSize + 2.5) * 1.42 + lineGap
      : fontSize * 1.44 + lineGap;
  }
  if (baseScript === "hindi") {
    return fontSize * 1.36 + lineGap;
  }
  return doc.currentLineHeight(true) + lineGap;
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
  const lineH = computeLineHeight(doc, opts.baseScript, opts.fontSize, opts.lineGap ?? 2, urduVariant);
  return lines.length * lineH;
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
  const lineH = computeLineHeight(doc, opts.baseScript, opts.fontSize, opts.lineGap ?? 2, urduVariant);

  let curY = opts.y;
  for (const line of lines) {
    const runs = opts.rtl
      ? buildVisualRtlRunsForLine(line)
      : splitScriptRuns(line, opts.baseScript);
    drawRunsOnLine(
      doc,
      runs,
      opts.x,
      curY,
      opts.width,
      align,
      opts.baseScript,
      fonts,
      opts.fontSize,
      bold,
      opts.color,
      urduVariant
    );
    curY += lineH;
  }
  return curY;
}

function formatIstNow(rawDate?: string): string {
  const parsed = rawDate ? new Date(rawDate) : new Date();
  const valid = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  try {
    return `${valid.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })} IST`;
  } catch {
    return valid.toISOString();
  }
}

export async function generateOfflineCashDonorSlipPdf(
  input: OfflineCashDonorPdfInput
): Promise<Buffer> {
  const lang = input.language;
  const isUrdu = lang === "ur";
  const isHindi = lang === "hi";
  const baseScript: ScriptKind = isUrdu ? "urdu" : isHindi ? "hindi" : "latin";
  const amountFormatted = `INR ${Math.round(input.expectedAmount).toLocaleString("en-IN")}`;

  // Generate scannable QR code for Maulai Growh Foundation Google Maps location
  let mapsQrBuffer: Buffer | null = null;
  try {
    mapsQrBuffer = await QRCode.toBuffer(input.foundationMapsUrl, {
      type: "png",
      width: 180,
      margin: 1,
      color: { dark: "#161411", light: "#FFFFFF" },
    });
  } catch {
    mapsQrBuffer = null;
  }

  const PDFDocument = await loadPdfDocument();

  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 0,
        info: {
          Title: `Offline Cash Deg Booking Slip - ${input.bookingId}`,
          Author: "Maulai Growh Foundation",
          Subject: "Offline Cash Deg Booking Confirmation & Visit Slip",
          Creator: "Maulai Growh Foundation Booking System",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err: Error) => reject(err));

      const fonts = registerTrilingualFonts(doc);

      const pageW = doc.page.width;
      const pageH = doc.page.height;
      const margin = isUrdu || isHindi ? 32 : 40;
      const contentW = pageW - margin * 2;
      // Requested font boost: Urdu +4, Hindi +3
      const boost = isUrdu ? 4 : isHindi ? 3 : 0;

      const gold = "#9A7418";
      const goldBright = "#D4AF37";
      const goldSoft = "#F8F3E6";
      const dark = "#161411";
      const muted = "#5C564C";
      const border = "#D9C79E";
      const amberBg = "#FEF3C7";
      const amberBorder = "#D97706";
      const amberText = "#92400E";

      // Ivory institutional page backdrop & double gold frame
      doc.rect(0, 0, pageW, pageH).fill("#FCFBF7");
      doc.lineWidth(1.6).strokeColor(gold).rect(16, 16, pageW - 32, pageH - 32).stroke();
      doc.lineWidth(0.6).strokeColor(border).rect(22, 22, pageW - 44, pageH - 44).stroke();

      let y = isUrdu || isHindi ? 28 : 38;

      // Official Logo
      const logoPath = resolveLogoPath();
      if (logoPath) {
        try {
          const logoSz = isUrdu || isHindi ? 36 : 44;
          doc.image(logoPath, pageW / 2 - logoSz / 2, y, { fit: [logoSz, logoSz], align: "center" });
          y += logoSz + 4;
        } catch {
          // ignore
        }
      }

      // Foundation Title
      if (isUrdu) {
        y = drawMultilingualText(
          doc,
          "مولائی گروہ فاؤنڈیشن",
          { x: margin, y, width: contentW, fontSize: 18 + boost, bold: true, color: gold, align: "center", baseScript: "urdu", rtl: true, lineGap: 0 },
          fonts
        );
        doc.fillColor(muted).font(fonts.latinBold).fontSize(8.2).text("MAULAI GROWH FOUNDATION  |  AJMER SHARIF, INDIA", margin, y + 1, { width: contentW, align: "center" });
        y += 12;
      } else if (isHindi) {
        y = drawMultilingualText(
          doc,
          "मौलाई ग्रोह फ़ाउंडेशन",
          { x: margin, y, width: contentW, fontSize: 18 + boost, bold: true, color: gold, align: "center", baseScript: "hindi", lineGap: 0 },
          fonts
        );
        doc.fillColor(muted).font(fonts.latinBold).fontSize(8.4).text("MAULAI GROWH FOUNDATION  |  AJMER SHARIF, INDIA", margin, y + 1, { width: contentW, align: "center" });
        y += 12;
      } else {
        doc.fillColor(gold).font(fonts.serifBold).fontSize(20).text("MAULAI GROWH FOUNDATION", margin, y, { width: contentW, align: "center" });
        y += 24;
        doc.fillColor(muted).font(fonts.latinRegular).fontSize(8.8).text(
          `${input.foundationAddress}  |  Helpline: +91 9680872049`,
          margin,
          y,
          { width: contentW, align: "center" }
        );
        y += 14;
      }

      // Thin gold divider
      doc.moveTo(margin, y + 2).lineTo(pageW - margin, y + 2).lineWidth(0.9).strokeColor(border).stroke();
      y += isUrdu || isHindi ? 6 : 12;

      // Document Title
      const docTitle = isUrdu
        ? "نقد ادائیگی دیگ بکنگ تصدیقی سلپ"
        : isHindi
        ? "नकद भुगतान देग बुकिंग पुष्टिकरण पर्ची"
        : "OFFLINE CASH DEG BOOKING CONFIRMATION SLIP";
      y = drawMultilingualText(
        doc,
        docTitle,
        {
          x: margin,
          y,
          width: contentW,
          fontSize: (isUrdu ? 13 : 13.2) + boost,
          bold: true,
          color: dark,
          align: "center",
          baseScript,
          rtl: isUrdu,
          lineGap: 0,
        },
        fonts
      );
      y += 2;

      // Pending Status Pill (Clearly NOT a Paid Receipt)
      const statusBadgeLabel = isUrdu
        ? "ادائیگی کی حیثیت: زیرِ التواء (دفتری تصدیق باقی)"
        : isHindi
        ? "भुगतान स्थिति: लंबित (कार्यालय सत्यापन शेष)"
        : "PAYMENT STATUS: OFFLINE_PAYMENT_PENDING";
      const badgeFontSize = (isUrdu ? 8.6 : 8.5) + boost;
      const badgeW = isUrdu ? 360 : isHindi ? 350 : 290;
      const badgeH = isUrdu ? 25 : isHindi ? 23 : 20;
      const badgeX = (pageW - badgeW) / 2;
      doc.roundedRect(badgeX, y, badgeW, badgeH, badgeH / 2).fill(amberBg);
      doc.lineWidth(0.7).strokeColor(amberBorder).roundedRect(badgeX, y, badgeW, badgeH, badgeH / 2).stroke();
      drawMultilingualText(
        doc,
        statusBadgeLabel,
        {
          x: badgeX + 8,
          y: y + (isUrdu ? 2 : isHindi ? 3.5 : 4.5),
          width: badgeW - 16,
          fontSize: badgeFontSize,
          bold: true,
          urduVariant: "body",
          color: amberText,
          align: "center",
          baseScript,
          rtl: isUrdu,
          lineGap: 0,
        },
        fonts
      );
      y += badgeH + (isUrdu || isHindi ? 6 : 9);

      // Greeting line
      const greetingText = isUrdu
        ? `السلام علیکم و رحمۃ اللہ و برکاتہ، محترم ${input.customerName}، آپ کی دیگ بکنگ کی درخواست درج کر لی گئی ہے۔ براہِ کرم نقد ادائیگی کے لیے مقررہ تاریخ پر فاؤنڈیشن تشریف لائیں۔`
        : isHindi
        ? `अस्सलामु अलैकुम, आदरणीय ${input.customerName}, आपकी देग बुकिंग का अनुरोध दर्ज कर लिया गया है। कृपया नकद भुगतान पूर्ण करने हेतु निर्धारित तिथि पर फ़ाउंडेशन कार्यालय पधारें।`
        : `Assalamu Alaikum, Respected ${input.customerName}. Your Deg booking request has been registered with Maulai Growh Foundation. Please visit the Foundation office on your planned date to complete the cash payment.`;

      y = drawMultilingualText(
        doc,
        greetingText,
        {
          x: margin,
          y,
          width: contentW,
          fontSize: (isUrdu ? 9 : 9.2) + boost,
          color: "#2B2722",
          align: isUrdu ? "right" : "left",
          baseScript,
          rtl: isUrdu,
          lineGap: isUrdu ? 0.5 : isHindi ? 1 : 3,
        },
        fonts
      );
      y += isUrdu || isHindi ? 5 : 8;

      // Obsidian & Gold Highlight Bar (Booking ID + Expected Cash Amount)
      const barH = isUrdu ? 54 : isHindi ? 54 : 54;
      doc.roundedRect(margin, y, contentW, barH, 5).fill(dark);
      doc.lineWidth(0.8).strokeColor(goldBright).roundedRect(margin, y, contentW, barH, 5).stroke();

      const leftLabel = isUrdu ? "بکنگ آئی ڈی" : isHindi ? "बुकिंग आईडी" : "BOOKING REFERENCE ID";
      const rightLabel = isUrdu ? "متوقع نقد رقم" : isHindi ? "अपेक्षित नकद राशि" : "EXPECTED CASH AMOUNT";

      if (isUrdu) {
        drawMultilingualText(doc, leftLabel, { x: margin + contentW / 2, y: y + 3, width: contentW / 2 - 16, fontSize: 8.5 + boost, bold: true, color: "#D8BE7B", align: "right", baseScript: "urdu", rtl: true, lineGap: 0 }, fonts);
        doc.fillColor("#FFFFFF").font(fonts.monoBold).fontSize(12.2).text(input.bookingId, margin + contentW / 2, y + 29, { width: contentW / 2 - 16, align: "right" });

        drawMultilingualText(doc, rightLabel, { x: margin + 16, y: y + 3, width: contentW / 2 - 16, fontSize: 8.5 + boost, bold: true, color: "#D8BE7B", align: "left", baseScript: "urdu", rtl: true, lineGap: 0 }, fonts);
        doc.fillColor("#E9C46A").font(fonts.latinBold).fontSize(16.5).text(amountFormatted, margin + 16, y + 26, { width: contentW / 2 - 16, align: "left" });
      } else {
        drawMultilingualText(doc, leftLabel, { x: margin + 16, y: y + (isHindi ? 5 : 9), width: contentW / 2 - 16, fontSize: 8.5 + boost, bold: true, color: "#D8BE7B", align: "left", baseScript, lineGap: 0 }, fonts);
        doc.fillColor("#FFFFFF").font(fonts.monoBold).fontSize(12.5).text(input.bookingId, margin + 16, y + (isHindi ? 28 : 26), { width: contentW / 2 - 16, align: "left" });

        drawMultilingualText(doc, rightLabel, { x: margin + contentW / 2, y: y + (isHindi ? 5 : 9), width: contentW / 2 - 16, fontSize: 8.5 + boost, bold: true, color: "#D8BE7B", align: "right", baseScript, lineGap: 0 }, fonts);
        doc.fillColor("#E9C46A").font(fonts.latinBold).fontSize(16.5).text(amountFormatted, margin + contentW / 2, y + (isHindi ? 25 : 24), { width: contentW / 2 - 16, align: "right" });
      }
      y += barH + (isUrdu || isHindi ? 7 : 12);

      // Planned Cash Payment Visit Date Callout Card (Dynamic height so boosted fonts never clip)
      const visitHeading = isUrdu
        ? "نقد ادائیگی کے لیے مقررہ تاریخِ آمد"
        : isHindi
        ? "नकद भुगतान हेतु निर्धारित आगमन तिथि"
        : "PLANNED CASH PAYMENT VISIT DATE";
      const visitDisclaimer = isUrdu
        ? "نوٹ: یہ تاریخ صرف فاؤنڈیشن تشریف لا کر نقد ادائیگی جمع کرانے کے لیے ہے۔ یہ دیگ پکنے یا شاہی دیگ کی الاٹمنٹ کی تاریخ نہیں ہے۔"
        : isHindi
        ? "नोट: यह तिथि केवल फ़ाउंडेशन कार्यालय में नकद भुगतान जमा करने हेतु है। इसे देग सेवा या शाही देग आवंटन की तिथि न समझा जाए।"
        : "Note: This date is strictly your planned visit date to pay cash at the Foundation. It is not a Deg service or Shahi Deg allotment date.";

      const vPadX = isUrdu ? margin + 14 : margin + 16;
      const vW = contentW - 30;
      const vHeadingFs = (isUrdu ? 8.5 : 8.4) + boost;
      const vDateFs = (isUrdu ? 12.5 : 12.6) + boost;
      const vNoteFs = (isUrdu ? 7.6 : 7.8) + boost;

      const vHeadingH = measureMultilingualHeight(doc, visitHeading, { width: vW, fontSize: vHeadingFs, bold: true, baseScript, rtl: isUrdu, lineGap: 0 }, fonts);
      const vDateText = isUrdu ? input.formattedVisitDate : `${input.formattedVisitDate}  (${input.cashPaymentVisitDate})`;
      const vDateH = measureMultilingualHeight(doc, vDateText, { width: vW, fontSize: vDateFs, bold: true, baseScript, rtl: isUrdu, lineGap: 0 }, fonts);
      const vNoteH = measureMultilingualHeight(doc, visitDisclaimer, { width: vW, fontSize: vNoteFs, baseScript, rtl: isUrdu, lineGap: 0.5 }, fonts);
      const visitCardH = Math.max(64, Math.ceil(vHeadingH + vDateH + vNoteH + 14));

      doc.roundedRect(margin, y, contentW, visitCardH, 5).fill("#FFFBF0");
      doc.lineWidth(0.9).strokeColor(goldBright).roundedRect(margin, y, contentW, visitCardH, 5).stroke();
      doc.rect(isUrdu ? margin + contentW - 4 : margin, y, 4, visitCardH).fill(gold);

      let vy = y + 5;
      vy = drawMultilingualText(doc, visitHeading, { x: vPadX, y: vy, width: vW, fontSize: vHeadingFs, bold: true, color: gold, align: isUrdu ? "right" : "left", baseScript, rtl: isUrdu, lineGap: 0 }, fonts);
      if (isUrdu) {
        doc.fillColor(muted).font(fonts.monoBold).fontSize(9.5).text(`ISO: ${input.cashPaymentVisitDate}`, vPadX, vy + 5, { width: 130, align: "left" });
      }
      vy = drawMultilingualText(
        doc,
        vDateText,
        { x: vPadX, y: vy, width: vW, fontSize: vDateFs, bold: true, color: dark, align: isUrdu ? "right" : "left", baseScript, rtl: isUrdu, lineGap: 0 },
        fonts
      );
      drawMultilingualText(
        doc,
        visitDisclaimer,
        { x: vPadX, y: vy + 1, width: vW, fontSize: vNoteFs, color: muted, align: isUrdu ? "right" : "left", baseScript, rtl: isUrdu, lineGap: 0.5 },
        fonts
      );
      y += visitCardH + (isUrdu || isHindi ? 7 : 12);

      // Foundation Address + Google Maps Link + Scannable QR Card (Dynamic height)
      const qrSize = isUrdu || isHindi ? 70 : 76;
      const addrTextX = isUrdu ? margin + qrSize + 22 : margin + 14;
      const addrTextW = contentW - qrSize - 36;
      const addrHeading = isUrdu
        ? "فاؤنڈیشن کا باضابطہ پتہ (تشریف لانے کا مقام)"
        : isHindi
        ? "फ़ाउंडेशन का आधिकारिक पता (आगमन स्थान)"
        : "OFFICIAL FOUNDATION ADDRESS (PAYMENT LOCATION)";
      const localAddress = isUrdu
        ? "ہوٹل خواجہ محل، لنگر خانہ اسٹریٹ، اجمیر، راجستھان 305001، بھارت"
        : isHindi
        ? "होटल ख़्वाजा महल, लंगर ख़ाना स्ट्रीट, अजमेर, राजस्थान 305001, भारत"
        : input.foundationAddress;
      const mapsLinkLabel = isUrdu
        ? "گوگل میپس پر لوکیشن کھولیں (کلک کریں)"
        : isHindi
        ? "गूगल मैप्स में लोकेशन खोलें (यहाँ क्लिक करें)"
        : "Open Official Location in Google Maps ->";

      const aHeadFs = (isUrdu ? 8.2 : 8.1) + boost;
      const aAddrFs = (isUrdu ? 9.2 : 9.3) + boost;
      const aLinkFs = (isUrdu ? 8.4 : 8.5) + boost;

      const aHeadH = measureMultilingualHeight(doc, addrHeading, { width: addrTextW, fontSize: aHeadFs, bold: true, urduVariant: "heading", baseScript, rtl: isUrdu, lineGap: 0 }, fonts);
      const aLocalH = measureMultilingualHeight(doc, localAddress, { width: addrTextW, fontSize: aAddrFs, bold: true, urduVariant: "body", baseScript, rtl: isUrdu, lineGap: 0.5 }, fonts);
      const aEnH = isUrdu || isHindi ? 12 : 0;
      const aLinkH = measureMultilingualHeight(doc, mapsLinkLabel, { width: addrTextW, fontSize: aLinkFs, bold: true, urduVariant: "body", baseScript, rtl: isUrdu, lineGap: 0 }, fonts);
      const addrCardH = Math.max(qrSize + 22, Math.ceil(aHeadH + aLocalH + aEnH + aLinkH + (isUrdu ? 24 : 16)));

      doc.roundedRect(margin, y, contentW, addrCardH, 5).fill("#FBF9F4");
      doc.lineWidth(0.8).strokeColor(border).roundedRect(margin, y, contentW, addrCardH, 5).stroke();

      const qrBoxX = isUrdu ? margin + 12 : margin + contentW - qrSize - 12;
      const qrBoxY = y + Math.max(8, Math.floor((addrCardH - qrSize - 10) / 2));
      if (mapsQrBuffer) {
        try {
          doc.image(mapsQrBuffer, qrBoxX, qrBoxY, { width: qrSize, height: qrSize });
          doc.fillColor(muted).font(fonts.latinBold).fontSize(6.5).text("SCAN FOR MAPS", qrBoxX - 4, qrBoxY + qrSize + 2, { width: qrSize + 8, align: "center", lineBreak: false });
        } catch {
          // ignore
        }
      }

      let ay = y + 6;
      ay = drawMultilingualText(doc, addrHeading, { x: addrTextX, y: ay, width: addrTextW, fontSize: aHeadFs, bold: true, urduVariant: "heading", color: gold, align: isUrdu ? "right" : "left", baseScript, rtl: isUrdu, lineGap: 0 }, fonts);
      if (isUrdu) ay += 3;
      ay = drawMultilingualText(doc, localAddress, { x: addrTextX, y: ay, width: addrTextW, fontSize: aAddrFs, bold: true, urduVariant: "body", color: dark, align: isUrdu ? "right" : "left", baseScript, rtl: isUrdu, lineGap: 0.5 }, fonts);
      if (isUrdu || isHindi) {
        doc.fillColor(muted).font(fonts.latinRegular).fontSize(8.2).text(input.foundationAddress, addrTextX, ay + 1, {
          width: addrTextW,
          align: isUrdu ? "right" : "left",
        });
        ay += isUrdu ? 14 : 12;
      }

      const linkY = ay + (isUrdu ? 2 : 1);
      drawMultilingualText(
        doc,
        mapsLinkLabel,
        { x: addrTextX, y: linkY, width: addrTextW, fontSize: aLinkFs, bold: true, urduVariant: "body", color: "#0F52BA", align: isUrdu ? "right" : "left", baseScript, rtl: isUrdu, lineGap: 0 },
        fonts
      );
      doc.link(addrTextX, linkY - 1, addrTextW, Math.max(16, aLinkH + 2), input.foundationMapsUrl);

      y += addrCardH + (isUrdu || isHindi ? 7 : 12);

      // Booking Summary Section Heading
      const summaryHeading = isUrdu
        ? "بکنگ کی مکمل تفصیل"
        : isHindi
        ? "बुकिंग का विवरण"
        : "BOOKING SUMMARY";
      y = drawMultilingualText(
        doc,
        summaryHeading,
        { x: margin, y, width: contentW, fontSize: (isUrdu ? 9.5 : 9.4) + boost, bold: true, color: gold, align: isUrdu ? "right" : "left", baseScript, rtl: isUrdu, lineGap: 0 },
        fonts
      );
      y += 2;

      const pendingRowVal = isUrdu
        ? "نقد ادائیگی زیرِ التواء (دفتری تصدیق باقی)"
        : isHindi
        ? "नकद भुगतान लंबित (कार्यालय सत्यापन शेष)"
        : "OFFLINE_PAYMENT_PENDING (Pending Verification)";

      const cleanPkgCode = String(input.packageCode || "").trim();
      const cleanPkgTitle = String(input.packageTitle || "").trim();
      const cleanPkgNote = String(input.packageNote || "").trim();
      const devoteesNum =
        input.devoteesCount && Number.isFinite(Number(input.devoteesCount)) && Number(input.devoteesCount) > 0
          ? Math.round(Number(input.devoteesCount))
          : 0;
      const rateNum =
        input.ratePerHead !== null &&
        input.ratePerHead !== undefined &&
        Number.isFinite(Number(input.ratePerHead)) &&
        Number(input.ratePerHead) > 0
          ? Number(input.ratePerHead)
          : devoteesNum > 0 && input.expectedAmount > 0
          ? Math.round((input.expectedAmount / devoteesNum) * 100) / 100
          : 0;

      const formatRateShort = (r: number) => {
        const formatted = new Intl.NumberFormat("en-IN", {
          minimumFractionDigits: r % 1 === 0 ? 0 : 2,
          maximumFractionDigits: 2,
        }).format(r);
        return `INR ${formatted}/head`;
      };

      const defaultPkgModeLabel =
        input.sponsorshipMode === "partial"
          ? isUrdu
            ? "مشترکہ حصہ داری"
            : isHindi
            ? "साझा योगदान"
            : "Shared / Partial Contribution"
          : isUrdu
          ? "مکمل دیگ پیکج"
          : isHindi
          ? "पूर्ण देग पैकेज"
          : "Full Deg Sponsorship";

      const packageDisplayValue = cleanPkgTitle
        ? cleanPkgCode
          ? `${cleanPkgTitle} [${cleanPkgCode}]`
          : cleanPkgTitle
        : input.sizeLabel
        ? `${defaultPkgModeLabel} (${input.sizeLabel} x ${input.quantity})`
        : input.quantity > 1
        ? `${defaultPkgModeLabel} (x ${input.quantity})`
        : defaultPkgModeLabel;

      const devoteesRateValue =
        devoteesNum > 0
          ? isUrdu
            ? `تقریباً ${devoteesNum.toLocaleString("en-IN")} افراد${rateNum > 0 ? ` (${formatRateShort(rateNum)})` : ""}`
            : isHindi
            ? `लगभग ${devoteesNum.toLocaleString("en-IN")} लोग${rateNum > 0 ? ` (${formatRateShort(rateNum)})` : ""}`
            : `Approx. ${devoteesNum.toLocaleString("en-IN")} devotees${rateNum > 0 ? ` (${formatRateShort(rateNum)})` : ""}`
          : rateNum > 0
          ? formatRateShort(rateNum)
          : "";

      const rows: Array<{ label: string; value: string; mono?: boolean; highlight?: boolean }> = [
        {
          label: isUrdu ? "بکنگ آئی ڈی" : isHindi ? "बुकिंग आईडी" : "Booking ID",
          value: input.bookingId,
          mono: true,
          highlight: true,
        },
        {
          label: isUrdu ? "عطیہ دہندہ کا نام" : isHindi ? "दानकर्ता का नाम" : "Sponsor / Donor Name",
          value: input.customerName,
        },
        {
          label: isUrdu ? "پیکج کی تفصیل" : isHindi ? "पैकेज विवरण" : "Package Details",
          value: packageDisplayValue,
          highlight: Boolean(cleanPkgCode),
        },
        {
          label: isUrdu ? "دیگ کی قسم" : isHindi ? "देग का प्रकार" : "Deg Category",
          value:
            input.quantity > 1 && !input.degTypeLabel.includes(`x ${input.quantity}`)
              ? `${input.degTypeLabel} (Qty: ${input.quantity})`
              : input.degTypeLabel,
        },
        ...(devoteesRateValue
          ? [
              {
                label: isUrdu ? "زائرین و شرح" : isHindi ? "श्रद्धालु व दर" : "Devotees & Rate",
                value: devoteesRateValue,
              },
            ]
          : []),
        ...(cleanPkgNote
          ? [
              {
                label: isUrdu ? "پیکج نوٹ" : isHindi ? "पैकेज नोट" : "Package Note",
                value: cleanPkgNote,
              },
            ]
          : []),
        {
          label: isUrdu ? "متوقع نقد رقم" : isHindi ? "अपेक्षित नकद राशि" : "Expected Cash Amount",
          value: amountFormatted,
          highlight: true,
        },
        {
          label: isUrdu ? "نقد ادائیگی کی تاریخِ آمد" : isHindi ? "नकद भुगतान आगमन तिथि" : "Planned Cash Visit Date",
          value: isUrdu ? input.formattedVisitDate : `${input.formattedVisitDate} (${input.cashPaymentVisitDate})`,
        },
        {
          label: isUrdu ? "ادائیگی کی حیثیت" : isHindi ? "भुगतान स्थिति" : "Payment Status",
          value: pendingRowVal,
        },
      ];

      const compactTable = rows.length >= 8;
      const tableStartY = y;
      const labelW = isUrdu || isHindi ? 185 : 170;
      const valueW = contentW - labelW - 24;
      const tblLabelFs = (isUrdu ? (compactTable ? 7.6 : 8.3) : compactTable ? 7.9 : 8.5) + boost;
      const tblValFs = (isUrdu ? (compactTable ? 7.8 : 8.5) : compactTable ? 8.1 : 8.8) + boost;

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowValScript: ScriptKind = row.mono ? "latin" : baseScript;
        // Keep Latin-only values like Booking ID / Amount crisp without overflowing
        const isPureLatinVal = !/[\u0600-\u06FF\u0900-\u097F]/.test(row.value);
        const effValFs = row.mono
          ? 9.4
          : isPureLatinVal && (isUrdu || isHindi)
          ? compactTable ? 9.5 : 10.5
          : tblValFs;

        const valH = row.mono
          ? 14
          : measureMultilingualHeight(
              doc,
              row.value,
              { width: valueW, fontSize: effValFs, bold: true, urduVariant: "body", baseScript: rowValScript, rtl: isUrdu && !row.mono, lineGap: 0.4 },
              fonts
            );
        const lblH = measureMultilingualHeight(
          doc,
          row.label,
          { width: labelW - 6, fontSize: tblLabelFs, bold: true, urduVariant: "body", baseScript, rtl: isUrdu, lineGap: 0.4 },
          fonts
        );
        const rowH = Math.max(
          isUrdu ? (compactTable ? 20 : 25) : isHindi ? (compactTable ? 19 : 24) : compactTable ? 20 : 24,
          Math.ceil(Math.max(valH, lblH)) + (isUrdu || isHindi ? 2 : compactTable ? 6 : 9)
        );

        doc.rect(margin, y, contentW, rowH).fill(i % 2 === 0 ? goldSoft : "#FFFFFF");
        doc.moveTo(margin, y + rowH).lineTo(margin + contentW, y + rowH).lineWidth(0.5).strokeColor("#E7DEC9").stroke();

        if (isUrdu) {
          // RTL Table: Label on the RIGHT, Value on the LEFT (Jameel Noori Nastaleeq for Urdu table body)
          drawMultilingualText(
            doc,
            row.label,
            { x: margin + contentW - labelW - 10, y: y + 1, width: labelW, fontSize: tblLabelFs, bold: true, urduVariant: "body", color: muted, align: "right", baseScript: "urdu", rtl: true, lineGap: 0.5 },
            fonts
          );
          if (row.mono) {
            doc.fillColor(row.highlight ? gold : dark).font(fonts.monoBold).fontSize(9.8).text(row.value, margin + 12, y + Math.floor((rowH - 11) / 2), { width: valueW, align: "left", lineBreak: false });
          } else {
            drawMultilingualText(
              doc,
              row.value,
              {
                x: margin + 12,
                y: y + (isPureLatinVal ? Math.floor((rowH - 13) / 2) : 1),
                width: valueW,
                fontSize: effValFs,
                bold: true,
                urduVariant: "body",
                color: row.highlight ? gold : dark,
                align: "left",
                baseScript: isPureLatinVal ? "latin" : "urdu",
                rtl: !isPureLatinVal,
                lineGap: 0.5,
              },
              fonts
            );
          }
        } else {
          // LTR Table: Label on the LEFT, Value on the RIGHT
          drawMultilingualText(
            doc,
            row.label,
            { x: margin + 12, y: y + (isHindi ? 3.5 : 6.5), width: labelW - 8, fontSize: tblLabelFs, bold: true, color: muted, align: "left", baseScript, lineGap: 0.5 },
            fonts
          );
          if (row.mono) {
            doc.fillColor(row.highlight ? gold : dark).font(fonts.monoBold).fontSize(9.8).text(row.value, margin + labelW + 8, y + Math.floor((rowH - 11) / 2), { width: valueW, align: "right", lineBreak: false });
          } else {
            drawMultilingualText(
              doc,
              row.value,
              {
                x: margin + labelW + 8,
                y: y + (isHindi ? (isPureLatinVal ? Math.floor((rowH - 13) / 2) : 3.5) : 6.5),
                width: valueW,
                fontSize: effValFs,
                bold: true,
                color: row.highlight ? gold : dark,
                align: "right",
                baseScript: isPureLatinVal ? "latin" : baseScript,
                lineGap: 0.5,
              },
              fonts
            );
          }
        }
        y += rowH;
      }

      doc.lineWidth(0.8).strokeColor(border).rect(margin, tableStartY, contentW, y - tableStartY).stroke();
      y += isUrdu || isHindi ? 7 : 12;

      // Important Verification & Receipt Notice Box (Dynamic height)
      const shahiExtra = input.isShahiDeg
        ? isUrdu
          ? " شاہی دیگ کی تاریخ الاٹمنٹ نقد تصدیق کے بعد شروع ہوگی۔"
          : isHindi
          ? " शाही देग की तिथि आवंटन प्रक्रिया नकद सत्यापन के पश्चात प्रारंभ होगी।"
          : " Shahi Deg date allotment begins only after your cash payment is verified by authorized staff."
        : "";

      const importantNotice = isUrdu
        ? `اہم اطلاع: یہ دستاویز صرف بکنگ کی تصدیقی سلپ ہے، حتمی رسید نہیں۔ فاؤنڈیشن تشریف لاتے وقت یہ پی ڈی ایف یا بکنگ آئی ڈی ہمراہ لائیں۔ نقد ادائیگی کی تصدیق کے بعد باضابطہ پی ڈی ایف رسید ارسال کی جائے گی۔${shahiExtra}`
        : isHindi
        ? `महत्वपूर्ण सूचना: यह दस्तावेज़ केवल बुकिंग पुष्टिकरण पर्ची है, अंतिम भुगतान रसीद नहीं। कार्यालय आते समय यह पीडीएफ या बुकिंग आईडी साथ लाएँ। नकद सत्यापन के पश्चात आधिकारिक पीडीएफ रसीद जारी की जाएगी।${shahiExtra}`
        : `Important Notice: This document is a preliminary booking confirmation slip and NOT a final paid receipt. Please present this PDF or your Booking ID when visiting the Foundation. Your official Paid Receipt PDF will be issued only after authorized staff verify receipt of cash.${shahiExtra}`;

      const noticeFs = (isUrdu ? 7.6 : 7.9) + boost;
      const noticeTextH = measureMultilingualHeight(
        doc,
        importantNotice,
        { width: contentW - 24, fontSize: noticeFs, baseScript, rtl: isUrdu, lineGap: isUrdu ? 0.5 : isHindi ? 0.8 : 2 },
        fonts
      );
      const noticeBoxH = Math.max(40, Math.ceil(noticeTextH) + (isUrdu || isHindi ? 8 : 14));
      doc.roundedRect(margin, y, contentW, noticeBoxH, 5).fill("#F8F6F0");
      doc.lineWidth(0.75).strokeColor(border).roundedRect(margin, y, contentW, noticeBoxH, 5).stroke();

      drawMultilingualText(
        doc,
        importantNotice,
        {
          x: margin + 12,
          y: y + (isUrdu || isHindi ? 4 : 7),
          width: contentW - 24,
          fontSize: noticeFs,
          color: "#2B2722",
          align: isUrdu ? "right" : "left",
          baseScript,
          rtl: isUrdu,
          lineGap: isUrdu ? 0.5 : isHindi ? 0.8 : 2,
        },
        fonts
      );

      // Footer anchored near bottom
      const footerY = pageH - 38;
      doc.moveTo(margin, footerY - 5).lineTo(pageW - margin, footerY - 5).lineWidth(0.5).strokeColor(border).stroke();
      doc.fillColor(muted).font(fonts.latinRegular).fontSize(7.6).text(
        `Maulai Growh Foundation  |  Helpline: +91 9680872049  |  Ref: ${input.bookingId}  |  Generated: ${formatIstNow()}`,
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

export async function generateOfflineCashAdminBriefPdf(
  input: OfflineCashAdminPdfInput
): Promise<Buffer> {
  const amountFormatted = `INR ${Math.round(input.expectedAmount).toLocaleString("en-IN")}`;
  const locationStr = [input.city, input.country].filter(Boolean).join(", ") || "Not provided";
  const donorLangLabel =
    input.donorLanguage === "ur"
      ? "Urdu"
      : input.donorLanguage === "hi"
      ? "Hindi"
      : "English";

  const PDFDocument = await loadPdfDocument();

  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 0,
        info: {
          Title: `Admin Booking Brief - ${input.bookingId}`,
          Author: "Maulai Growh Foundation",
          Subject: "Admin Notification — Offline Cash Deg Booking",
          Creator: "Maulai Growh Foundation Admin System",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err: Error) => reject(err));

      const fonts = registerTrilingualFonts(doc);

      const pageW = doc.page.width;
      const pageH = doc.page.height;
      const margin = 38;
      const contentW = pageW - margin * 2;

      const gold = "#9A7418";
      const goldBright = "#D4AF37";
      const goldSoft = "#F8F3E6";
      const dark = "#14110A";
      const muted = "#5C564C";
      const border = "#D9C79E";
      const amberBg = "#FEF3C7";
      const amberBorder = "#D97706";
      const amberText = "#92400E";

      // Page backdrop & institutional frame
      doc.rect(0, 0, pageW, pageH).fill("#FCFBF7");
      doc.lineWidth(1.5).strokeColor(gold).rect(18, 18, pageW - 36, pageH - 36).stroke();
      doc.lineWidth(0.5).strokeColor(border).rect(24, 24, pageW - 48, pageH - 48).stroke();

      // Executive Obsidian Header Banner
      const headerY = 30;
      const headerH = 68;
      doc.rect(30, headerY, pageW - 60, headerH).fill(dark);
      doc.rect(30, headerY + headerH - 3, pageW - 60, 3).fill(goldBright);

      const logoPath = resolveLogoPath();
      if (logoPath) {
        try {
          doc.image(logoPath, 44, headerY + 11, { fit: [44, 44] });
        } catch {
          // ignore
        }
      }

      const titleX = logoPath ? 98 : 46;
      doc.fillColor(goldBright).font(fonts.serifBold).fontSize(17).text("MAULAI GROWH FOUNDATION", titleX, headerY + 14);
      doc.fillColor("#D6CBB3").font(fonts.latinBold).fontSize(8.5).text(
        "ADMIN NOTIFICATION DOSSIER  |  NEW OFFLINE CASH DEG BOOKING",
        titleX,
        headerY + 37
      );

      // Right-aligned status badge inside header
      const badgeW = 148;
      const badgeX = pageW - 30 - badgeW - 14;
      doc.roundedRect(badgeX, headerY + 21, badgeW, 22, 4).fill(amberBg);
      doc.lineWidth(0.7).strokeColor(amberBorder).roundedRect(badgeX, headerY + 21, badgeW, 22, 4).stroke();
      doc.fillColor(amberText).font(fonts.latinBold).fontSize(7.5).text(
        "OFFLINE_PAYMENT_PENDING",
        badgeX,
        headerY + 28,
        { width: badgeW, align: "center" }
      );

      let y = headerY + headerH + 14;

      // 3-Column KPI Strip (Booking ID 42% | Expected Cash 29% | Planned Visit Date 29%)
      const kpiH = 48;
      doc.roundedRect(margin, y, contentW, kpiH, 4).fill("#FDF8EA");
      doc.lineWidth(0.9).strokeColor(goldBright).roundedRect(margin, y, contentW, kpiH, 4).stroke();

      const col1W = Math.round(contentW * 0.42);
      const col2W = Math.round(contentW * 0.29);
      const col3W = contentW - col1W - col2W;
      doc.moveTo(margin + col1W, y + 6).lineTo(margin + col1W, y + kpiH - 6).lineWidth(0.6).strokeColor("#E5D5A7").stroke();
      doc.moveTo(margin + col1W + col2W, y + 6).lineTo(margin + col1W + col2W, y + kpiH - 6).lineWidth(0.6).strokeColor("#E5D5A7").stroke();

      doc.fillColor("#7A6A42").font(fonts.latinBold).fontSize(7.5).text("BOOKING ID", margin + 12, y + 9);
      doc.fillColor(dark).font(fonts.monoBold).fontSize(9.2).text(input.bookingId, margin + 12, y + 24, { width: col1W - 20, lineBreak: false });

      doc.fillColor("#7A6A42").font(fonts.latinBold).fontSize(7.5).text("EXPECTED CASH AMOUNT", margin + col1W + 12, y + 9);
      doc.fillColor(gold).font(fonts.latinBold).fontSize(13.5).text(amountFormatted, margin + col1W + 12, y + 21, { width: col2W - 20, lineBreak: false });

      doc.fillColor("#7A6A42").font(fonts.latinBold).fontSize(7.5).text("PLANNED CASH VISIT DATE", margin + col1W + col2W + 12, y + 9);
      doc.fillColor(dark).font(fonts.latinBold).fontSize(11.5).text(input.formattedVisitDate, margin + col1W + col2W + 12, y + 22, { width: col3W - 20, lineBreak: false });

      y += kpiH + 14;

      const drawSectionTable = (
        heading: string,
        rows: Array<{ label: string; value: string; mono?: boolean; highlight?: boolean; href?: string }>
      ) => {
        doc.fillColor(gold).font(fonts.latinBold).fontSize(9.2).text(heading, margin, y);
        y += 14;

        const startY = y;
        const labelW = 175;
        const valueW = contentW - labelW - 24;

        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          const valH = row.mono
            ? 14
            : measureMultilingualHeight(
                doc,
                row.value,
                { width: valueW, fontSize: 9, bold: Boolean(row.highlight), baseScript: "latin", lineGap: 1.5 },
                fonts
              );
          const rowH = Math.max(19, Math.ceil(valH) + 7);

          doc.rect(margin, y, contentW, rowH).fill(i % 2 === 0 ? goldSoft : "#FFFFFF");
          doc.moveTo(margin, y + rowH).lineTo(margin + contentW, y + rowH).lineWidth(0.5).strokeColor("#E7DEC9").stroke();

          doc.fillColor(muted).font(fonts.latinBold).fontSize(8.1).text(row.label, margin + 12, y + 5, { width: labelW - 10 });

          if (row.mono) {
            doc
              .fillColor(row.href ? "#0F52BA" : row.highlight ? gold : dark)
              .font(fonts.monoBold)
              .fontSize(8.7)
              .text(row.value, margin + labelW + 8, y + 5, { width: valueW, align: "right" });
          } else {
            drawMultilingualText(
              doc,
              row.value,
              {
                x: margin + labelW + 8,
                y: y + 4.5,
                width: valueW,
                fontSize: 8.6,
                bold: Boolean(row.highlight || row.href),
                color: row.href ? "#0F52BA" : row.highlight ? gold : dark,
                align: "right",
                baseScript: "latin",
                lineGap: 1.2,
              },
              fonts
            );
          }

          if (row.href) {
            doc.link(margin + labelW + 8, y + 2, valueW, rowH - 4, row.href);
          }

          y += rowH;
        }

        doc.lineWidth(0.8).strokeColor(border).rect(margin, startY, contentW, y - startY).stroke();
        y += 10;
      };

      // Section 1: Booking, Package & Planned Visit Details
      const adminPkgCode = String(input.packageCode || "").trim();
      const adminPkgTitle = String(input.packageTitle || "").trim();
      const adminPkgNote = String(input.packageNote || "").trim();
      const adminDevotees =
        input.devoteesCount && Number.isFinite(Number(input.devoteesCount)) && Number(input.devoteesCount) > 0
          ? Math.round(Number(input.devoteesCount))
          : 0;
      const adminRate =
        input.ratePerHead !== null &&
        input.ratePerHead !== undefined &&
        Number.isFinite(Number(input.ratePerHead)) &&
        Number(input.ratePerHead) > 0
          ? Number(input.ratePerHead)
          : adminDevotees > 0 && input.expectedAmount > 0
          ? Math.round((input.expectedAmount / adminDevotees) * 100) / 100
          : 0;
      const adminRateStr =
        adminRate > 0
          ? `INR ${new Intl.NumberFormat("en-IN", {
              minimumFractionDigits: adminRate % 1 === 0 ? 0 : 2,
              maximumFractionDigits: 2,
            }).format(adminRate)} / head`
          : "";
      const adminPkgLabel = adminPkgTitle
        ? adminPkgCode
          ? `${adminPkgTitle} (Code: ${adminPkgCode})`
          : adminPkgTitle
        : input.contributionMode === "partial"
        ? "Shared / Partial Deg Contribution"
        : input.sizeLabel
        ? `Full Deg Sponsorship (${input.sizeLabel} x ${input.quantity})`
        : `Full Deg Sponsorship (Qty: ${input.quantity})`;

      drawSectionTable("1. BOOKING, PACKAGE & PLANNED VISIT DETAILS", [
        { label: "Booking Reference ID", value: input.bookingId, mono: true, highlight: true },
        { label: "Package / Sponsorship", value: adminPkgLabel, highlight: Boolean(adminPkgCode) },
        { label: "Deg Category", value: input.degTypeLabel },
        ...(input.dishLabel && !adminPkgCode
          ? [
              {
                label: "Selected Dish & Size",
                value: `${input.dishLabel}${input.sizeLabel ? ` (${input.sizeLabel} x ${input.quantity})` : ""}`,
              },
            ]
          : []),
        ...(adminDevotees > 0 || adminRateStr
          ? [
              {
                label: "Devotees & Per-Head Rate",
                value: [
                  adminDevotees > 0 ? `Approx. ${adminDevotees.toLocaleString("en-IN")} devotees` : "",
                  adminRateStr,
                ]
                  .filter(Boolean)
                  .join("  |  "),
              },
            ]
          : []),
        ...(adminPkgNote ? [{ label: "Package Details / Note", value: adminPkgNote }] : []),
        { label: "Expected Cash Amount", value: amountFormatted, highlight: true },
        {
          label: "Planned Cash Payment Visit Date",
          value: `${input.formattedVisitDate} (${input.cashPaymentVisitDate})`,
          highlight: true,
        },
        { label: "Payment Status", value: "OFFLINE_PAYMENT_PENDING (Pending Staff Verification)" },
        { label: "Donor Preferred Language", value: donorLangLabel },
        ...(input.preferredDegDate
          ? [{ label: "Preferred Normal Deg Date", value: input.preferredDegDate }]
          : []),
      ]);

      // Section 2: Complete Donor Details
      const cleanTel = input.customerMobile.replace(/[^\d+]/g, "");
      drawSectionTable("2. DONOR CONTACT & SPIRITUAL DETAILS", [
        { label: "Donor Full Name", value: input.customerName, highlight: true },
        {
          label: "Mobile / WhatsApp Number",
          value: input.customerMobile,
          mono: true,
          href: cleanTel ? `tel:${cleanTel}` : undefined,
        },
        {
          label: "Email Address",
          value: input.customerEmail || "Not provided",
          href: input.customerEmail ? `mailto:${input.customerEmail}` : undefined,
        },
        { label: "City & Country", value: locationStr },
        { label: "Occasion / Niyyat", value: input.occasion || "Not specified" },
        { label: "Names for Dua & Fatiha", value: input.duaNames || "Not specified" },
        ...(input.pan
          ? [{ label: "PAN Number", value: input.pan }]
          : []),
        ...(input.specialNotes ? [{ label: "Special Notes", value: input.specialNotes }] : []),
      ]);

      // Section 3: Required Staff Verification Protocol
      const protocolBoxH = 92;
      if (y + protocolBoxH < pageH - 54) {
        doc.roundedRect(margin, y, contentW, protocolBoxH, 4).fill("#F8F6F0");
        doc.lineWidth(0.8).strokeColor(border).roundedRect(margin, y, contentW, protocolBoxH, 4).stroke();
        doc.rect(margin, y, 4, protocolBoxH).fill(dark);

        doc.fillColor(gold).font(fonts.latinBold).fontSize(8.8).text("3. REQUIRED STAFF VERIFICATION PROTOCOL", margin + 14, y + 9);
        const steps = [
          `1. Receive cash in person at: ${input.foundationAddress}.`,
          "2. Open Admin Dashboard (/shahi-deg-admin) -> Offline Cash tab and locate this Booking ID.",
          "3. Verify cash amount received, enter official receipt reference & timestamp to mark PAID and issue the official Paid PDF Receipt.",
          "4. Strictly Note: The planned cash visit date is NOT a Deg service date or Shahi Deg allotment date.",
        ];
        doc.fillColor("#2B2722").font(fonts.latinRegular).fontSize(8.3).text(steps.join("\n"), margin + 14, y + 24, {
          width: contentW - 26,
          lineGap: 2.5,
        });
      }

      // Footer
      const footerY = pageH - 44;
      doc.moveTo(margin, footerY - 6).lineTo(pageW - margin, footerY - 6).lineWidth(0.5).strokeColor(border).stroke();
      doc.fillColor(muted).font(fonts.latinRegular).fontSize(7.6).text(
        `Maulai Growh Foundation Internal Admin Record  |  Booking: ${input.bookingId}  |  Generated: ${formatIstNow(input.createdAt)}`,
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
