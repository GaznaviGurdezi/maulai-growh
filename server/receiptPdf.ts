import fs from "fs";
import path from "path";
import type {} from "pdfkit";
import { loadPdfDocument } from "./pdfkitLoader";

export interface ReceiptPackageDetails {
  packageTitle?: string | null;
  packageCode?: string | null;
  degCategory?: string | null;
  sponsorshipMode?: string | null;
  dishLabel?: string | null;
  sizeQtyLabel?: string | null;
  devoteesCount?: number | null;
  ratePerHead?: number | null;
  packageNote?: string | null;
}

export interface VerifiedReceiptInput {
  receiptNumber: string;
  orderId?: string | null;
  paymentId?: string | null;
  utrNumber?: string | null;
  amount: number;
  currency?: string | null;
  cause?: string | null;
  frequency?: string | null;
  donorName?: string | null;
  paymentMethod?: string | null;
  status?: string | null;
  createdAt?: string | null;
  packageDetails?: ReceiptPackageDetails | null;
}

function cleanOptionalText(val: unknown, maxLen = 180): string {
  return sanitizePdfText(val, maxLen);
}

function parsePipeField(source: string, keyPrefix: string): string {
  if (!source) return "";
  const parts = source.split("|").map((p) => p.trim());
  const lowerPrefix = keyPrefix.toLowerCase();
  for (const part of parts) {
    if (part.toLowerCase().startsWith(lowerPrefix)) {
      return part.slice(keyPrefix.length).trim();
    }
  }
  return "";
}

function parseDevoteesFromText(text: string): number | null {
  if (!text) return null;
  const match = text.match(/~?\s*([\d,]+)\s*(?:devotees|people|guests|zaireen)/i);
  if (!match) return null;
  const parsed = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null;
}

export function extractPackageDetailsFromDonationRow(row: any): ReceiptPackageDetails | undefined {
  if (!row || typeof row !== "object") return undefined;

  const causeRaw = String(row.cause || "").trim();
  const prayerRaw = String(row.prayer_request || "").trim();
  const customCode = String(row.custom_package_code || "").trim();
  const customTitle = String(row.custom_package_title || "").trim();
  const customNote = String(row.custom_package_note || "").trim();
  const customDevotees =
    row.custom_package_devotees !== null &&
    row.custom_package_devotees !== undefined &&
    Number(row.custom_package_devotees) > 0
      ? Math.round(Number(row.custom_package_devotees))
      : null;
  const customRate =
    row.custom_package_rate_per_head !== null &&
    row.custom_package_rate_per_head !== undefined &&
    Number(row.custom_package_rate_per_head) > 0
      ? Number(row.custom_package_rate_per_head)
      : null;

  const isDegBooking =
    Boolean(customCode || customTitle) ||
    /\bdeg\b/i.test(causeRaw) ||
    /^deg:/i.test(prayerRaw) ||
    String(row.receipt_number || "").toUpperCase().startsWith("MGF-DEG");

  if (!isDegBooking) return undefined;

  const parsedDeg = parsePipeField(prayerRaw, "Deg:");
  const parsedMenu = parsePipeField(prayerRaw, "Menu:");
  const parsedPackage = parsePipeField(prayerRaw, "Package:");
  const parsedCode = parsePipeField(prayerRaw, "Package Code:");
  const parsedDevoteesStr = parsePipeField(prayerRaw, "Devotees:");
  const parsedNote = parsePipeField(prayerRaw, "Package Details:");

  const packageCode = customCode || parsedCode || null;
  const degCategory =
    parsedDeg ||
    (causeRaw.includes("|") ? causeRaw.split("|")[0].replace(/^(Sacred Deg Sponsorship:|Special Deg Package:)\s*/i, "").trim() : causeRaw) ||
    null;

  let packageTitle = customTitle || null;
  let sponsorshipMode: string | null = packageCode ? "Special Custom Package" : null;
  let sizeQtyLabel: string | null = null;

  if (!packageTitle && parsedPackage) {
    // e.g. "Full Deg Sponsorship (₹2,75,000 · ~15,000 devotees)" or "Large Deg × 2 Deg(s) (₹30,000 · ~300 people)"
    const beforeParen = parsedPackage.split("(")[0].trim();
    if (beforeParen) {
      packageTitle = beforeParen;
      if (/shared|partial/i.test(beforeParen)) {
        sponsorshipMode = "Shared / Custom Contribution";
      } else if (/full/i.test(beforeParen)) {
        sponsorshipMode = "Full Deg Sponsorship";
      } else if (/×|x\s*\d/i.test(beforeParen)) {
        sizeQtyLabel = beforeParen;
        sponsorshipMode = "Full Deg Sponsorship";
      }
    }
  } else if (!packageTitle && causeRaw.includes("|")) {
    const modePart = causeRaw.split("|")[1]?.trim() || "";
    const beforeParen = modePart.split("(")[0].trim();
    if (beforeParen) {
      packageTitle = beforeParen;
      sponsorshipMode = /shared|partial/i.test(beforeParen)
        ? "Shared / Custom Contribution"
        : "Full Deg Sponsorship";
      if (/×|x\s*\d/i.test(beforeParen)) {
        sizeQtyLabel = beforeParen;
      }
    }
  }

  let devoteesCount = customDevotees;
  if (!devoteesCount && parsedDevoteesStr) {
    const num = Number(parsedDevoteesStr.replace(/[^\d]/g, ""));
    if (Number.isFinite(num) && num > 0) devoteesCount = Math.round(num);
  }
  if (!devoteesCount) {
    devoteesCount = parseDevoteesFromText(parsedPackage) || parseDevoteesFromText(causeRaw);
  }

  const amountNum = Number(row.amount || 0);
  const ratePerHead =
    customRate ??
    (devoteesCount && devoteesCount > 0 && amountNum > 0
      ? Math.round((amountNum / devoteesCount) * 100) / 100
      : null);

  const packageNote = customNote || parsedNote || null;

  if (
    !packageTitle &&
    !packageCode &&
    !degCategory &&
    !parsedMenu &&
    !sizeQtyLabel &&
    !devoteesCount &&
    !packageNote
  ) {
    return undefined;
  }

  return {
    packageTitle,
    packageCode,
    degCategory,
    sponsorshipMode,
    dishLabel: parsedMenu || null,
    sizeQtyLabel,
    devoteesCount,
    ratePerHead,
    packageNote,
  };
}

export function buildPackageDetailsFromOfflineCashRow(row: any): ReceiptPackageDetails {
  const isCustom = Boolean(String(row?.custom_package_code || "").trim());
  const qty = Math.max(1, Number(row?.quantity || 1));
  const amountNum = Number(row?.cash_amount_received || row?.expected_amount || 0);
  const devotees =
    Number(row?.custom_package_devotees || row?.devotees || 0) > 0
      ? Math.round(Number(row?.custom_package_devotees || row?.devotees))
      : null;
  const storedRate =
    row?.custom_package_rate_per_head !== null &&
    row?.custom_package_rate_per_head !== undefined &&
    Number(row?.custom_package_rate_per_head) > 0
      ? Number(row.custom_package_rate_per_head)
      : null;
  const computedRate =
    storedRate ??
    (devotees && devotees > 0 && amountNum > 0
      ? Math.round((amountNum / devotees) * 100) / 100
      : null);

  const degCategory =
    row?.deg_type === "bari"
      ? "Bari Shahi Deg (4,800 kg)"
      : row?.deg_type === "chhoti"
      ? "Chhoti Shahi Deg (2,400 kg)"
      : row?.normal_diet === "veg"
      ? "General Veg Deg (Pure Veg Langar)"
      : "General Non-Veg Deg (Halal Langar)";

  const packageTitle = isCustom
    ? String(row.custom_package_title || row.deg_title || "Special Deg Package").trim()
    : row?.contribution_mode === "partial"
    ? "Shared / Partial Deg Contribution"
    : row?.deg_type === "nonveg" && row?.size_label
    ? `${row.size_label} x ${qty}`
    : qty > 1
    ? `Full Deg Sponsorship (x ${qty})`
    : "Full Deg Sponsorship";

  const sizeQtyLabel =
    !isCustom && row?.deg_type === "nonveg" && row?.size_label
      ? `${row.size_label} x ${qty} Deg(s)`
      : qty > 1
      ? `${qty} Deg(s)`
      : null;

  return {
    packageTitle,
    packageCode: isCustom ? String(row.custom_package_code).trim() : null,
    degCategory,
    sponsorshipMode: isCustom
      ? "Special Custom Package"
      : row?.contribution_mode === "partial"
      ? "Shared / Partial Contribution"
      : "Full Deg Sponsorship",
    dishLabel: !isCustom && row?.dish_label ? String(row.dish_label).trim() : null,
    sizeQtyLabel,
    devoteesCount: devotees,
    ratePerHead: computedRate,
    packageNote: String(row?.custom_package_note || "").trim() || null,
  };
}

function formatPackageRateText(rate: number | null | undefined, currency?: string | null): string {
  if (rate === null || rate === undefined || !Number.isFinite(Number(rate)) || Number(rate) <= 0) {
    return "";
  }
  const curr = sanitizePdfText(currency || "INR", 10).toUpperCase() || "INR";
  const num = Number(rate);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
  return `${curr} ${formatted} / head`;
}

function buildNormalizedPackageRows(
  pkg: ReceiptPackageDetails | null | undefined,
  currency?: string | null
): Array<{ label: string; value: string; mono?: boolean }> {
  if (!pkg) return [];
  const items: Array<{ label: string; value: string; mono?: boolean }> = [];

  const title = cleanOptionalText(pkg.packageTitle, 110);
  const code = cleanOptionalText(pkg.packageCode, 40);
  const degCat = cleanOptionalText(pkg.degCategory, 110);
  const mode = cleanOptionalText(pkg.sponsorshipMode, 70);
  const dish = cleanOptionalText(pkg.dishLabel, 100);
  const sizeQty = cleanOptionalText(pkg.sizeQtyLabel, 80);
  const devotees =
    pkg.devoteesCount && Number.isFinite(Number(pkg.devoteesCount)) && Number(pkg.devoteesCount) > 0
      ? `Approx. ${Math.round(Number(pkg.devoteesCount)).toLocaleString("en-IN")} devotees`
      : "";
  const rateText = formatPackageRateText(pkg.ratePerHead, currency);
  const note = cleanOptionalText(pkg.packageNote, 180);

  if (title) {
    items.push({ label: "Package Name", value: title });
  }
  if (code) {
    items.push({ label: "Special Package Code", value: code, mono: true });
  }
  if (degCat) {
    items.push({ label: "Deg Category", value: degCat });
  }
  if (mode && mode.toLowerCase() !== title.toLowerCase()) {
    items.push({ label: "Sponsorship Type", value: mode });
  }
  if (dish) {
    items.push({ label: "Selected Dish / Menu", value: dish });
  }
  if (sizeQty && sizeQty.toLowerCase() !== title.toLowerCase()) {
    items.push({ label: "Size & Quantity", value: sizeQty });
  }
  if (devotees) {
    items.push({ label: "Devotees Served", value: devotees });
  }
  if (rateText) {
    items.push({ label: "Per-Head Rate", value: rateText });
  }
  if (note) {
    items.push({ label: "Package Details", value: note });
  }

  return items;
}

export function sanitizePdfText(value: unknown, maxLen = 220): string {
  const cleaned = String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\u20B9/g, "INR ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  // Keep Latin-1 / WinAnsi printable characters for PDFKit standard fonts
  const winAnsiSafe = cleaned.replace(/[^\x20-\x7E\xA0-\xFF]/g, "").trim();
  return winAnsiSafe.slice(0, maxLen);
}

export function escapeHtmlForEmail(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatPaymentMethodLabel(method: unknown): string {
  const raw = String(method || "").trim().toLowerCase();
  switch (raw) {
    case "upi":
    case "upi_direct":
      return "UPI QR / UPI App";
    case "razorpay_upi":
      return "Razorpay UPI";
    case "razorpay_card":
      return "Razorpay Credit / Debit Card";
    case "razorpay_int_card":
      return "Razorpay International Card";
    case "razorpay_netbanking":
      return "Razorpay NetBanking";
    case "razorpay_wallet":
      return "Razorpay Wallet";
    case "razorpay_applepay":
      return "Razorpay Apple Pay";
    case "razorpay_subscription":
      return "Razorpay Recurring Installment";
    case "razorpay":
      return "Razorpay Online Gateway";
    case "bank_transfer":
    case "bank":
      return "Direct Bank Transfer (IMPS / NEFT / RTGS)";
    case "offline_cash":
      return "Offline Cash Payment at Foundation";
    default:
      return raw ? sanitizePdfText(raw.replace(/_/g, " "), 60) : "Verified Online Payment";
  }
}

export function formatReceiptDateTime(rawDate: unknown): string {
  const raw = String(rawDate || "").trim();
  const parsed = raw ? new Date(raw.includes("T") ? raw : `${raw.replace(" ", "T")}Z`) : new Date();
  const validDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  try {
    return `${validDate.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })} IST`;
  } catch {
    return validDate.toISOString();
  }
}

export function formatCurrencyAmount(amount: number, currency?: string | null): string {
  const curr = sanitizePdfText(currency || "INR", 10).toUpperCase() || "INR";
  const safeNum = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: safeNum % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safeNum);
  return `${curr} ${formatted}`;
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
      // Ignore inaccessible path
    }
  }
  return null;
}

export async function generateOfficialReceiptPdf(input: VerifiedReceiptInput): Promise<Buffer> {
  const receiptNumber = sanitizePdfText(input.receiptNumber, 64) || "MGF-RECEIPT";
  const donorName = sanitizePdfText(input.donorName, 120) || "Valued Donor";
  const amountFormatted = formatCurrencyAmount(input.amount, input.currency);
  const cause = sanitizePdfText(input.cause, 180) || "Where Needed Most";
  const frequency =
    String(input.frequency || "").toLowerCase() === "monthly"
      ? "Monthly Contribution"
      : "One-Time Contribution";
  const dateTimeStr = formatReceiptDateTime(input.createdAt);
  const paymentMethod = formatPaymentMethodLabel(input.paymentMethod);
  const transactionRef = sanitizePdfText(input.paymentId || input.utrNumber || "", 80);
  const orderRef = sanitizePdfText(input.orderId || "", 80);
  const verificationStatus =
    String(input.status || "").toUpperCase() === "SUCCESS"
      ? "Verified & Received"
      : sanitizePdfText(input.status || "Verified", 40);
  const packageItems = buildNormalizedPackageRows(input.packageDetails, input.currency);
  const hasPackageDetails = packageItems.length > 0;

  const PDFDocument = await loadPdfDocument();

  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 40,
        info: {
          Title: `Donation Receipt - ${receiptNumber}`,
          Author: "Maulai Growh Foundation",
          Subject: "Official Donation Receipt",
          Creator: "Maulai Growh Foundation Donation System",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err: Error) => reject(err));

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = hasPackageDetails ? 40 : 44;
      const contentWidth = pageWidth - margin * 2;

      const gold = "#9A7418";
      const goldLight = "#F6EFE0";
      const dark = "#161411";
      const muted = "#5C564C";
      const border = "#D9C79E";
      const greenBg = "#E9F7EF";
      const greenText = "#146C43";

      // Subtle ivory page backdrop & double institutional frame
      doc.rect(0, 0, pageWidth, pageHeight).fill("#FCFBF7");
      doc.lineWidth(1.5).strokeColor(gold).rect(22, 22, pageWidth - 44, pageHeight - 44).stroke();
      doc.lineWidth(0.5).strokeColor(border).rect(28, 28, pageWidth - 56, pageHeight - 56).stroke();

      // Header Banner
      let cursorY = hasPackageDetails ? 38 : 48;
      const logoPath = resolveLogoPath();
      if (logoPath) {
        try {
          const logoSz = hasPackageDetails ? 42 : 56;
          doc.image(logoPath, pageWidth / 2 - logoSz / 2, cursorY, {
            fit: [logoSz, logoSz],
            align: "center",
          });
          cursorY += logoSz + (hasPackageDetails ? 6 : 8);
        } catch {
          // Proceed cleanly if image cannot be decoded
        }
      }

      doc
        .fillColor(gold)
        .font("Times-Bold")
        .fontSize(hasPackageDetails ? 20 : 22)
        .text("MAULAI GROWH FOUNDATION", margin, cursorY, {
          width: contentWidth,
          align: "center",
        });
      cursorY += hasPackageDetails ? 23 : 28;

      doc
        .fillColor(muted)
        .font("Helvetica")
        .fontSize(hasPackageDetails ? 8.8 : 9.5)
        .text(
          "Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, India",
          margin,
          cursorY,
          { width: contentWidth, align: "center" }
        );
      cursorY += hasPackageDetails ? 12 : 14;

      doc
        .fillColor(muted)
        .font("Helvetica")
        .fontSize(hasPackageDetails ? 8.5 : 9)
        .text("Helpline: +91 9680872049  |  Official UPI: syedgggurdezi@okicici", margin, cursorY, {
          width: contentWidth,
          align: "center",
        });
      cursorY += hasPackageDetails ? 14 : 20;

      // Divider
      doc
        .moveTo(margin, cursorY)
        .lineTo(pageWidth - margin, cursorY)
        .lineWidth(1)
        .strokeColor(border)
        .stroke();
      cursorY += hasPackageDetails ? 11 : 16;

      // Title + Verified Status Pill
      doc
        .fillColor(dark)
        .font("Times-Bold")
        .fontSize(hasPackageDetails ? 14 : 15)
        .text("OFFICIAL DONATION RECEIPT", margin, cursorY, {
          width: contentWidth,
          align: "center",
        });
      cursorY += hasPackageDetails ? 18 : 22;

      const badgeText = `STATUS: ${verificationStatus.toUpperCase()}`;
      const badgeW = 210;
      const badgeH = hasPackageDetails ? 19 : 22;
      const badgeX = (pageWidth - badgeW) / 2;
      doc.roundedRect(badgeX, cursorY, badgeW, badgeH, badgeH / 2).fill(greenBg);
      doc
        .fillColor(greenText)
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .text(badgeText, badgeX, cursorY + (hasPackageDetails ? 5.5 : 6.5), {
          width: badgeW,
          align: "center",
        });
      cursorY += badgeH + (hasPackageDetails ? 10 : 14);

      // Dark Gold Highlight Bar (Receipt Number + Amount)
      const barH = hasPackageDetails ? 52 : 62;
      doc.roundedRect(margin, cursorY, contentWidth, barH, 6).fill(dark);
      doc
        .fillColor("#D8BE7B")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("RECEIPT NUMBER", margin + 16, cursorY + (hasPackageDetails ? 10 : 13));
      doc
        .fillColor("#FFFFFF")
        .font("Courier-Bold")
        .fontSize(hasPackageDetails ? 12.5 : 13.5)
        .text(receiptNumber, margin + 16, cursorY + (hasPackageDetails ? 24 : 28));

      doc
        .fillColor("#D8BE7B")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("CONTRIBUTION AMOUNT", margin + contentWidth / 2, cursorY + (hasPackageDetails ? 10 : 13), {
          width: contentWidth / 2 - 16,
          align: "right",
        });
      doc
        .fillColor("#E9C46A")
        .font("Helvetica-Bold")
        .fontSize(hasPackageDetails ? 17.5 : 19)
        .text(amountFormatted, margin + contentWidth / 2, cursorY + (hasPackageDetails ? 22 : 26), {
          width: contentWidth / 2 - 16,
          align: "right",
        });
      cursorY += barH + (hasPackageDetails ? 11 : 16);

      // Dedicated Deg Package Details Panel (when applicable)
      if (hasPackageDetails) {
        const pkgLabelW = 155;
        const pkgValueW = contentWidth - pkgLabelW - 28;
        const pkgRowHeights = packageItems.map((item) => {
          const vh = doc
            .font(item.mono ? "Courier-Bold" : "Helvetica-Bold")
            .fontSize(8.8)
            .heightOfString(item.value, { width: pkgValueW });
          return Math.max(16, Math.ceil(vh) + 5);
        });
        const pkgHeaderH = 21;
        const pkgBoxH = pkgHeaderH + pkgRowHeights.reduce((a, b) => a + b, 0) + 6;

        doc.roundedRect(margin, cursorY, contentWidth, pkgBoxH, 5).fill("#FFFBF0");
        doc
          .lineWidth(0.9)
          .strokeColor("#C9A449")
          .roundedRect(margin, cursorY, contentWidth, pkgBoxH, 5)
          .stroke();
        doc.rect(margin, cursorY, 4, pkgBoxH).fill(gold);

        // Panel Header Strip
        doc
          .fillColor(gold)
          .font("Helvetica-Bold")
          .fontSize(8.5)
          .text("DEG PACKAGE DETAILS", margin + 14, cursorY + 7);

        doc
          .moveTo(margin + 12, cursorY + pkgHeaderH)
          .lineTo(margin + contentWidth - 12, cursorY + pkgHeaderH)
          .lineWidth(0.5)
          .strokeColor("#E7DEC9")
          .stroke();

        let py = cursorY + pkgHeaderH + 4;
        for (let i = 0; i < packageItems.length; i++) {
          const item = packageItems[i];
          const rh = pkgRowHeights[i];

          doc
            .fillColor(muted)
            .font("Helvetica-Bold")
            .fontSize(8)
            .text(item.label.toUpperCase(), margin + 14, py + 2.5, {
              width: pkgLabelW - 8,
            });

          doc
            .fillColor(item.mono ? gold : dark)
            .font(item.mono ? "Courier-Bold" : "Helvetica-Bold")
            .fontSize(8.8)
            .text(item.value, margin + pkgLabelW + 10, py + 2, {
              width: pkgValueW,
              align: "right",
            });

          py += rh;
        }

        cursorY += pkgBoxH + 10;
      }

      // Details Table
      const rows: Array<[string, string]> = [
        ["Receipt Number", receiptNumber],
        ["Donor Name", donorName],
        ["Donation Amount & Currency", amountFormatted],
        ["Donation Cause / Initiative", cause],
        ["Contribution Type", frequency],
        ["Donation Date & Time", dateTimeStr],
        ["Payment Method", paymentMethod],
        ...(transactionRef ? [["Verified Transaction / UTR ID", transactionRef] as [string, string]] : []),
        ...(orderRef && orderRef !== transactionRef
          ? [["Order Reference", orderRef] as [string, string]]
          : []),
        ["Payment Verification Status", verificationStatus],
      ];

      const labelColW = hasPackageDetails ? 178 : 190;
      const valueColW = contentWidth - labelColW - 24;
      const tableFontSize = hasPackageDetails ? 8.8 : 10;
      const labelFontSize = hasPackageDetails ? 8 : 9;
      const minRowH = hasPackageDetails ? 20 : 28;
      const rowPadY = hasPackageDetails ? 9 : 14;
      const tableStartY = cursorY;

      doc.lineWidth(0.75).strokeColor(border);
      for (let i = 0; i < rows.length; i++) {
        const [label, val] = rows[i];
        const isMonoRow =
          label.includes("Receipt") || label.includes("Transaction") || label.includes("Order");
        const valueHeight = doc
          .font(isMonoRow ? "Courier-Bold" : "Helvetica-Bold")
          .fontSize(tableFontSize)
          .heightOfString(val, { width: valueColW });
        const rowH = Math.max(minRowH, Math.ceil(valueHeight) + rowPadY);

        if (i % 2 === 0) {
          doc.rect(margin, cursorY, contentWidth, rowH).fill(goldLight);
        } else {
          doc.rect(margin, cursorY, contentWidth, rowH).fill("#FFFFFF");
        }

        doc
          .moveTo(margin, cursorY + rowH)
          .lineTo(margin + contentWidth, cursorY + rowH)
          .lineWidth(0.5)
          .strokeColor("#E7DEC9")
          .stroke();

        doc
          .fillColor(muted)
          .font("Helvetica-Bold")
          .fontSize(labelFontSize)
          .text(label.toUpperCase(), margin + 12, cursorY + (hasPackageDetails ? 6 : 9), {
            width: labelColW - 14,
          });

        doc
          .fillColor(dark)
          .font(isMonoRow ? "Courier-Bold" : "Helvetica-Bold")
          .fontSize(tableFontSize)
          .text(val, margin + labelColW + 6, cursorY + (hasPackageDetails ? 5.5 : 8.5), {
            width: valueColW,
            align: "right",
          });

        cursorY += rowH;
      }

      // Outer border around table
      doc
        .lineWidth(0.8)
        .strokeColor(border)
        .rect(margin, tableStartY, contentWidth, cursorY - tableStartY)
        .stroke();

      cursorY += hasPackageDetails ? 11 : 22;

      // Institutional Acknowledgment Box (honest, no invented 80G/registration numbers)
      const ackBoxH = hasPackageDetails ? 66 : 92;
      if (cursorY + ackBoxH < pageHeight - 62) {
        doc.roundedRect(margin, cursorY, contentWidth, ackBoxH, 6).fill("#FBF7EC");
        doc
          .lineWidth(0.75)
          .strokeColor(border)
          .roundedRect(margin, cursorY, contentWidth, ackBoxH, 6)
          .stroke();

        doc
          .fillColor(gold)
          .font("Times-Bold")
          .fontSize(hasPackageDetails ? 10 : 11)
          .text(
            "INSTITUTIONAL ACKNOWLEDGMENT",
            margin + 14,
            cursorY + (hasPackageDetails ? 8 : 12)
          );

        doc
          .fillColor(dark)
          .font("Helvetica")
          .fontSize(hasPackageDetails ? 8.5 : 9.5)
          .text(
            "We sincerely thank you for your generous contribution offered as Nazar-o-Niyaz / Khums in service of humanity through Maulai Growh Foundation. May your contribution be accepted with blessings and bring goodness to all those served through our initiatives.",
            margin + 14,
            cursorY + (hasPackageDetails ? 22 : 30),
            { width: contentWidth - 28, lineGap: hasPackageDetails ? 1.8 : 3 }
          );

        cursorY += ackBoxH + (hasPackageDetails ? 10 : 16);
      }

      // Footer note anchored safely inside bottom frame
      const footerY = Math.min(cursorY, pageHeight - 58);
      doc
        .fillColor(muted)
        .font("Helvetica")
        .fontSize(8)
        .text(
          `This is an electronically generated official receipt issued upon server-side payment verification. You may verify this receipt anytime on the Maulai Growh Foundation website using Receipt Number: ${receiptNumber}.`,
          margin,
          footerY,
          { width: contentWidth, align: "center", lineGap: 2 }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

export function buildDonationReceiptEmailContent(input: VerifiedReceiptInput): {
  subject: string;
  text: string;
  html: string;
  filename: string;
} {
  const recNo = sanitizePdfText(input.receiptNumber, 64) || "MGF-RECEIPT";
  const donorName = sanitizePdfText(input.donorName, 120) || "Donor";
  const amountFormatted = formatCurrencyAmount(input.amount, input.currency);
  const cause = sanitizePdfText(input.cause, 180) || "Where Needed Most";
  const paymentMethod = formatPaymentMethodLabel(input.paymentMethod);
  const txnRef = sanitizePdfText(input.paymentId || input.utrNumber || input.orderId || "", 80);
  const dateTimeStr = formatReceiptDateTime(input.createdAt);
  const packageItems = buildNormalizedPackageRows(input.packageDetails, input.currency);

  const subject = `Donation Receipt | Maulai Growh Foundation | ${recNo}`;
  const filename = `Maulai-Growh-Foundation-Receipt-${recNo.replace(/[^A-Za-z0-9_-]/g, "")}.pdf`;

  const text = [
    `Dear ${donorName},`,
    "",
    "We sincerely thank you for your generous contribution to Maulai Growh Foundation.",
    "",
    "Your donation has been successfully received and verified. Please find your official PDF donation receipt attached to this email for your records.",
    "",
    `Receipt Number: ${recNo}`,
    `Amount: ${amountFormatted}`,
    `Cause: ${cause}`,
    ...(packageItems.length > 0
      ? [
          "",
          "--- Deg Package Details ---",
          ...packageItems.map((item) => `${item.label}: ${item.value}`),
          "---------------------------",
        ]
      : []),
    `Date & Time: ${dateTimeStr}`,
    `Payment Method: ${paymentMethod}`,
    ...(txnRef ? [`Verified Transaction / UTR ID: ${txnRef}`] : []),
    "Status: Verified",
    "",
    "May your contribution be accepted with blessings and bring goodness to all those served through our initiatives.",
    "",
    "With gratitude and prayers,",
    "Maulai Growh Foundation",
    "Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, India",
    "Helpline: +91 9680872049",
  ].join("\n");

  const safeName = escapeHtmlForEmail(donorName);
  const safeRecNo = escapeHtmlForEmail(recNo);
  const safeAmount = escapeHtmlForEmail(amountFormatted);
  const safeCause = escapeHtmlForEmail(cause);
  const safeDate = escapeHtmlForEmail(dateTimeStr);
  const safeMethod = escapeHtmlForEmail(paymentMethod);
  const safeTxn = escapeHtmlForEmail(txnRef);

  const packageEmailBlock =
    packageItems.length > 0
      ? `<div style="margin:0 0 18px;border:1px solid #d9c79e;border-left:4px solid #9a7418;background:#fffbf0;padding:12px 14px;font-family:Arial,sans-serif;">
      <div style="font-size:11px;font-weight:bold;letter-spacing:1px;color:#9a7418;text-transform:uppercase;margin-bottom:8px;">Deg Package Details</div>
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
        ${packageItems
          .map(
            (item) => `<tr>
          <td style="padding:4px 0;color:#5c564c;font-weight:bold;">${escapeHtmlForEmail(item.label)}</td>
          <td style="padding:4px 0;color:${item.mono ? "#9a7418" : "#1a1714"};font-weight:bold;${
              item.mono ? "font-family:monospace;" : ""
            }text-align:right;">${escapeHtmlForEmail(item.value)}</td>
        </tr>`
          )
          .join("")}
      </table>
    </div>`
      : "";

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f7f4ec;font-family:Georgia,'Times New Roman',serif;color:#1a1714;">
  <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #d9c79e;border-top:4px solid #9a7418;padding:32px 28px;">
    <div style="text-align:center;border-bottom:1px solid #ece3cd;padding-bottom:18px;margin-bottom:22px;">
      <div style="font-size:21px;font-weight:bold;color:#9a7418;letter-spacing:1px;">MAULAI GROWH FOUNDATION</div>
      <div style="font-family:Arial,sans-serif;font-size:12px;color:#666055;margin-top:6px;">Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, India</div>
    </div>

    <p style="font-family:Arial,sans-serif;font-size:15px;margin:0 0 14px;">Dear <strong>${safeName}</strong>,</p>
    <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.65;color:#2b2722;margin:0 0 14px;">
      We sincerely thank you for your generous contribution to <strong>Maulai Growh Foundation</strong>.
    </p>
    <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.65;color:#2b2722;margin:0 0 20px;">
      Your donation has been successfully received and verified. Please find your official <strong>PDF donation receipt</strong> attached to this email for your records.
    </p>

    ${packageEmailBlock}

    <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:13px;margin:0 0 22px;border:1px solid #e7dec9;">
      <tr style="background:#f8f3e6;">
        <td style="padding:10px 12px;color:#5c564c;font-weight:bold;border-bottom:1px solid #e7dec9;">Receipt Number</td>
        <td style="padding:10px 12px;color:#1a1714;font-weight:bold;font-family:monospace;text-align:right;border-bottom:1px solid #e7dec9;">${safeRecNo}</td>
      </tr>
      <tr>
        <td style="padding:10px 12px;color:#5c564c;font-weight:bold;border-bottom:1px solid #e7dec9;">Contribution Amount</td>
        <td style="padding:10px 12px;color:#9a7418;font-weight:bold;text-align:right;border-bottom:1px solid #e7dec9;">${safeAmount}</td>
      </tr>
      <tr style="background:#f8f3e6;">
        <td style="padding:10px 12px;color:#5c564c;font-weight:bold;border-bottom:1px solid #e7dec9;">Cause / Initiative</td>
        <td style="padding:10px 12px;color:#1a1714;text-align:right;border-bottom:1px solid #e7dec9;">${safeCause}</td>
      </tr>
      <tr>
        <td style="padding:10px 12px;color:#5c564c;font-weight:bold;border-bottom:1px solid #e7dec9;">Date &amp; Time</td>
        <td style="padding:10px 12px;color:#1a1714;text-align:right;border-bottom:1px solid #e7dec9;">${safeDate}</td>
      </tr>
      <tr style="background:#f8f3e6;">
        <td style="padding:10px 12px;color:#5c564c;font-weight:bold;border-bottom:1px solid #e7dec9;">Payment Method</td>
        <td style="padding:10px 12px;color:#1a1714;text-align:right;border-bottom:1px solid #e7dec9;">${safeMethod}</td>
      </tr>
      ${
        safeTxn
          ? `<tr>
        <td style="padding:10px 12px;color:#5c564c;font-weight:bold;border-bottom:1px solid #e7dec9;">Verified Transaction / UTR ID</td>
        <td style="padding:10px 12px;color:#1a1714;font-family:monospace;text-align:right;border-bottom:1px solid #e7dec9;">${safeTxn}</td>
      </tr>`
          : ""
      }
      <tr style="background:#e9f7ef;">
        <td style="padding:10px 12px;color:#146c43;font-weight:bold;">Payment Status</td>
        <td style="padding:10px 12px;color:#146c43;font-weight:bold;text-align:right;">Verified &amp; Received</td>
      </tr>
    </table>

    <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.65;color:#2b2722;margin:0 0 18px;">
      May your contribution be accepted with blessings and bring goodness to all those served through our initiatives.
    </p>
    <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#2b2722;margin:0;">
      With gratitude and prayers,<br/>
      <strong style="color:#9a7418;">Maulai Growh Foundation</strong>
    </p>

    <div style="margin-top:24px;padding-top:14px;border-top:1px solid #ece3cd;font-family:Arial,sans-serif;font-size:11px;color:#7a7367;text-align:center;">
      Official PDF receipt attached &middot; Helpline: +91 9680872049
    </div>
  </div>
</body>
</html>`;

  return { subject, text, html, filename };
}
