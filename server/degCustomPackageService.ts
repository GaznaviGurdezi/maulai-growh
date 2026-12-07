import {
  CustomPackageDegCategory,
  CustomPackagePricingMode,
  CustomPackageRecord,
  CustomPackageUsageMode,
  computeCustomPackagePricing,
  isValidCustomPackageDegCategory,
  normalizePackageCode,
} from "../src/utils/degCustomPackageCatalog";

export interface CustomPackageRow {
  id: number;
  code: string;
  package_title: string;
  package_note: string;
  deg_category: string;
  devotees_count: number;
  pricing_mode: string;
  rate_per_head: number | null;
  total_amount: number;
  usage_mode: string;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  recipient_note: string;
  is_active: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export type ValidateCustomPackageResult =
  | {
      valid: true;
      customPackage: CustomPackageRecord;
    }
  | {
      valid: false;
      errorCode:
        | "EMPTY_CODE"
        | "INVALID_CODE"
        | "PAUSED"
        | "EXPIRED"
        | "EXHAUSTED";
      error: string;
    };

function getTodayIsoIst(): string {
  const istMs = Date.now() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

function isIsoDateValid(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const [y, m, d] = raw.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function isDateExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false;
  const clean = String(expiresAt).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return false;
  // Compare against IST calendar day (Ajmer Sharif local date)
  return clean < getTodayIsoIst();
}

function ensureColumn(db: any, table: string, column: string, definition: string) {
  try {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
    if (!cols.some((c) => c.name === column)) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
  } catch {
    // Table may not exist yet or column already exists
  }
}

export function formatCustomPackageRow(row: CustomPackageRow): CustomPackageRecord {
  const degCategory: CustomPackageDegCategory = isValidCustomPackageDegCategory(row.deg_category)
    ? row.deg_category
    : "bari";
  const pricingMode: CustomPackagePricingMode =
    row.pricing_mode === "fixed_total" ? "fixed_total" : "per_head";
  const usageMode: CustomPackageUsageMode =
    row.usage_mode === "unlimited"
      ? "unlimited"
      : row.usage_mode === "multi"
      ? "multi"
      : "single";

  const devoteesCount = Math.max(1, Math.floor(Number(row.devotees_count || 1)));
  const totalAmount = Math.max(1, Math.round(Number(row.total_amount || 1)));
  const ratePerHead =
    row.rate_per_head !== null && row.rate_per_head !== undefined && Number.isFinite(Number(row.rate_per_head))
      ? Number(row.rate_per_head)
      : null;
  const effectiveRatePerHead =
    pricingMode === "per_head" && ratePerHead !== null
      ? ratePerHead
      : Math.round((totalAmount / devoteesCount) * 100) / 100;

  const isActive = Boolean(row.is_active);
  const expiresAt = row.expires_at ? String(row.expires_at).slice(0, 10) : null;
  const isExpired = isDateExpired(expiresAt);
  const maxUses =
    row.max_uses !== null && row.max_uses !== undefined ? Number(row.max_uses) : null;
  const usedCount = Math.max(0, Number(row.used_count || 0));
  const isExhausted = maxUses !== null && usedCount >= maxUses;

  let effectiveStatus: CustomPackageRecord["effectiveStatus"] = "ACTIVE";
  if (!isActive) {
    effectiveStatus = "PAUSED";
  } else if (isExpired) {
    effectiveStatus = "EXPIRED";
  } else if (isExhausted) {
    effectiveStatus = "EXHAUSTED";
  }

  return {
    id: Number(row.id),
    code: String(row.code),
    packageTitle: String(row.package_title || ""),
    packageNote: String(row.package_note || ""),
    degCategory,
    devoteesCount,
    pricingMode,
    ratePerHead,
    effectiveRatePerHead,
    totalAmount,
    usageMode,
    maxUses,
    usedCount,
    expiresAt,
    recipientNote: String(row.recipient_note || ""),
    isActive,
    isExpired,
    isExhausted,
    effectiveStatus,
    createdBy: String(row.created_by || "Foundation Admin"),
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}

export function createDegCustomPackageService(db: any) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS shahi_deg_custom_packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      package_title TEXT NOT NULL,
      package_note TEXT DEFAULT '',
      deg_category TEXT NOT NULL,
      devotees_count INTEGER NOT NULL,
      pricing_mode TEXT NOT NULL DEFAULT 'per_head',
      rate_per_head REAL,
      total_amount INTEGER NOT NULL,
      usage_mode TEXT NOT NULL DEFAULT 'single',
      max_uses INTEGER,
      used_count INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT,
      recipient_note TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT DEFAULT 'Foundation Admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  for (const table of ["shahi_deg_bookings", "offline_cash_deg_bookings", "donations"]) {
    ensureColumn(db, table, "custom_package_code", "TEXT DEFAULT ''");
    ensureColumn(db, table, "custom_package_title", "TEXT DEFAULT ''");
    ensureColumn(db, table, "custom_package_rate_per_head", "REAL");
    ensureColumn(db, table, "custom_package_note", "TEXT DEFAULT ''");
    ensureColumn(db, table, "custom_package_devotees", "INTEGER");
  }

  const stmtListAll = db.prepare(
    "SELECT * FROM shahi_deg_custom_packages ORDER BY created_at DESC, id DESC"
  );
  const stmtGetByCode = db.prepare("SELECT * FROM shahi_deg_custom_packages WHERE code = ?");
  const stmtGetById = db.prepare("SELECT * FROM shahi_deg_custom_packages WHERE id = ?");
  const stmtInsert = db.prepare(`
    INSERT INTO shahi_deg_custom_packages (
      code, package_title, package_note, deg_category, devotees_count,
      pricing_mode, rate_per_head, total_amount, usage_mode, max_uses,
      used_count, expires_at, recipient_note, is_active, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 1, ?)
  `);
  const stmtUpdate = db.prepare(`
    UPDATE shahi_deg_custom_packages
    SET package_title = ?, package_note = ?, deg_category = ?, devotees_count = ?,
        pricing_mode = ?, rate_per_head = ?, total_amount = ?, usage_mode = ?,
        max_uses = ?, expires_at = ?, recipient_note = ?, is_active = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  const stmtDelete = db.prepare("DELETE FROM shahi_deg_custom_packages WHERE id = ?");
  const stmtRedeemAtomic = db.prepare(`
    UPDATE shahi_deg_custom_packages
    SET used_count = used_count + 1, updated_at = CURRENT_TIMESTAMP
    WHERE code = ?
      AND is_active = 1
      AND (expires_at IS NULL OR expires_at = '' OR expires_at >= ?)
      AND (max_uses IS NULL OR used_count < max_uses)
  `);
  const stmtReleaseAtomic = db.prepare(`
    UPDATE shahi_deg_custom_packages
    SET used_count = CASE WHEN used_count > 0 THEN used_count - 1 ELSE 0 END,
        updated_at = CURRENT_TIMESTAMP
    WHERE code = ?
  `);
  const stmtRestoreInsert = db.prepare(`
    INSERT OR IGNORE INTO shahi_deg_custom_packages (
      code, package_title, package_note, deg_category, devotees_count,
      pricing_mode, rate_per_head, total_amount, usage_mode, max_uses,
      used_count, expires_at, recipient_note, is_active, created_by,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  function listAllRaw(): CustomPackageRow[] {
    return stmtListAll.all() as CustomPackageRow[];
  }

  function listAll(): CustomPackageRecord[] {
    return listAllRaw().map(formatCustomPackageRow);
  }

  function getByCode(rawCode: string): CustomPackageRecord | null {
    const code = normalizePackageCode(rawCode);
    if (!code) return null;
    const row = stmtGetByCode.get(code) as CustomPackageRow | undefined;
    return row ? formatCustomPackageRow(row) : null;
  }

  function createPackage(
    input: Record<string, any>,
    createdBy: string
  ):
    | { ok: true; customPackage: CustomPackageRecord }
    | { ok: false; status: number; error: string } {
    const code = normalizePackageCode(input?.code);
    if (code.length < 3 || code.length > 32) {
      return {
        ok: false,
        status: 400,
        error: "Package code must be 3–32 characters (letters, numbers, hyphen, or underscore).",
      };
    }

    const existing = stmtGetByCode.get(code) as CustomPackageRow | undefined;
    if (existing) {
      return {
        ok: false,
        status: 409,
        error: `Package code "${code}" already exists. Choose a different code.`,
      };
    }

    const packageTitle = String(input?.packageTitle || "").trim().slice(0, 100);
    if (packageTitle.length < 2) {
      return {
        ok: false,
        status: 400,
        error: "Enter a clear package title (at least 2 characters).",
      };
    }

    const packageNote = String(input?.packageNote || "").trim().slice(0, 200);
    const degCategory = input?.degCategory;
    if (!isValidCustomPackageDegCategory(degCategory)) {
      return {
        ok: false,
        status: 400,
        error: "Select a valid Deg category.",
      };
    }

    const pricingMode: CustomPackagePricingMode =
      input?.pricingMode === "fixed_total" ? "fixed_total" : "per_head";
    const devoteesCount = Math.floor(Number(input?.devoteesCount || 0));
    const pricing = computeCustomPackagePricing({
      pricingMode,
      devoteesCount,
      ratePerHead: input?.ratePerHead,
      fixedTotalAmount: input?.totalAmount ?? input?.fixedTotalAmount,
    });
    if (!pricing.valid) {
      return {
        ok: false,
        status: 400,
        error:
          pricingMode === "per_head"
            ? "Enter a valid devotees count and per-head rate (minimum ₹1)."
            : "Enter a valid devotees count and fixed total package amount (minimum ₹1).",
      };
    }

    const usageMode: CustomPackageUsageMode =
      input?.usageMode === "unlimited"
        ? "unlimited"
        : input?.usageMode === "multi"
        ? "multi"
        : "single";

    let maxUses: number | null = 1;
    if (usageMode === "unlimited") {
      maxUses = null;
    } else if (usageMode === "multi") {
      const parsedMax = Math.floor(Number(input?.maxUses || 0));
      if (!Number.isFinite(parsedMax) || parsedMax < 2 || parsedMax > 10000) {
        return {
          ok: false,
          status: 400,
          error: "Multi-use packages must allow between 2 and 10,000 redemptions.",
        };
      }
      maxUses = parsedMax;
    }

    let expiresAt: string | null = null;
    const rawExpiry = String(input?.expiresAt || "").trim();
    if (rawExpiry) {
      if (!isIsoDateValid(rawExpiry)) {
        return { ok: false, status: 400, error: "Invalid expiry date format (use YYYY-MM-DD)." };
      }
      if (rawExpiry < getTodayIsoIst()) {
        return { ok: false, status: 400, error: "Expiry date cannot be in the past." };
      }
      expiresAt = rawExpiry;
    }

    const recipientNote = String(input?.recipientNote || "").trim().slice(0, 140);

    const info = stmtInsert.run(
      code,
      packageTitle,
      packageNote,
      degCategory,
      devoteesCount,
      pricingMode,
      pricing.ratePerHead,
      pricing.totalAmount,
      usageMode,
      maxUses,
      expiresAt,
      recipientNote,
      String(createdBy || "Foundation Admin").slice(0, 120)
    );

    const inserted = stmtGetById.get(Number(info.lastInsertRowid)) as CustomPackageRow;
    return { ok: true, customPackage: formatCustomPackageRow(inserted) };
  }

  function updatePackage(
    id: number,
    patch: Record<string, any>
  ):
    | { ok: true; customPackage: CustomPackageRecord }
    | { ok: false; status: number; error: string } {
    const existing = stmtGetById.get(id) as CustomPackageRow | undefined;
    if (!existing) {
      return { ok: false, status: 404, error: "Custom package not found." };
    }

    const packageTitle =
      patch?.packageTitle !== undefined
        ? String(patch.packageTitle || "").trim().slice(0, 100)
        : existing.package_title;
    if (packageTitle.length < 2) {
      return { ok: false, status: 400, error: "Package title must be at least 2 characters." };
    }

    const packageNote =
      patch?.packageNote !== undefined
        ? String(patch.packageNote || "").trim().slice(0, 200)
        : existing.package_note;

    const degCategory =
      patch?.degCategory !== undefined ? patch.degCategory : existing.deg_category;
    if (!isValidCustomPackageDegCategory(degCategory)) {
      return { ok: false, status: 400, error: "Invalid Deg category." };
    }

    const pricingMode: CustomPackagePricingMode =
      patch?.pricingMode !== undefined
        ? patch.pricingMode === "fixed_total"
          ? "fixed_total"
          : "per_head"
        : existing.pricing_mode === "fixed_total"
        ? "fixed_total"
        : "per_head";

    const devoteesCount =
      patch?.devoteesCount !== undefined
        ? Math.floor(Number(patch.devoteesCount || 0))
        : existing.devotees_count;

    const pricing = computeCustomPackagePricing({
      pricingMode,
      devoteesCount,
      ratePerHead: patch?.ratePerHead !== undefined ? patch.ratePerHead : existing.rate_per_head,
      fixedTotalAmount:
        patch?.totalAmount !== undefined
          ? patch.totalAmount
          : patch?.fixedTotalAmount !== undefined
          ? patch.fixedTotalAmount
          : existing.total_amount,
    });
    if (!pricing.valid) {
      return { ok: false, status: 400, error: "Invalid devotees count or package pricing." };
    }

    const usageMode: CustomPackageUsageMode =
      patch?.usageMode !== undefined
        ? patch.usageMode === "unlimited"
          ? "unlimited"
          : patch.usageMode === "multi"
          ? "multi"
          : "single"
        : existing.usage_mode === "unlimited"
        ? "unlimited"
        : existing.usage_mode === "multi"
        ? "multi"
        : "single";

    let maxUses: number | null = existing.max_uses;
    if (usageMode === "unlimited") {
      maxUses = null;
    } else if (usageMode === "single") {
      maxUses = 1;
    } else if (patch?.maxUses !== undefined || usageMode === "multi") {
      const parsedMax = Math.floor(Number(patch?.maxUses ?? existing.max_uses ?? 2));
      if (!Number.isFinite(parsedMax) || parsedMax < 2 || parsedMax > 10000) {
        return {
          ok: false,
          status: 400,
          error: "Multi-use packages must allow between 2 and 10,000 redemptions.",
        };
      }
      maxUses = parsedMax;
    }

    let expiresAt = existing.expires_at;
    if (patch?.expiresAt !== undefined) {
      const rawExpiry = String(patch.expiresAt || "").trim();
      if (!rawExpiry) {
        expiresAt = null;
      } else if (!isIsoDateValid(rawExpiry)) {
        return { ok: false, status: 400, error: "Invalid expiry date format." };
      } else {
        expiresAt = rawExpiry;
      }
    }

    const recipientNote =
      patch?.recipientNote !== undefined
        ? String(patch.recipientNote || "").trim().slice(0, 140)
        : existing.recipient_note;

    const isActive =
      patch?.isActive !== undefined ? (patch.isActive ? 1 : 0) : existing.is_active;

    stmtUpdate.run(
      packageTitle,
      packageNote,
      degCategory,
      devoteesCount,
      pricingMode,
      pricing.ratePerHead,
      pricing.totalAmount,
      usageMode,
      maxUses,
      expiresAt,
      recipientNote,
      isActive,
      id
    );

    const updated = stmtGetById.get(id) as CustomPackageRow;
    return { ok: true, customPackage: formatCustomPackageRow(updated) };
  }

  function deletePackage(id: number): { ok: boolean; deletedCode?: string } {
    const existing = stmtGetById.get(id) as CustomPackageRow | undefined;
    if (!existing) return { ok: false };
    stmtDelete.run(id);
    return { ok: true, deletedCode: existing.code };
  }

  function validateCode(rawCode: string): ValidateCustomPackageResult {
    const code = normalizePackageCode(rawCode);
    if (!code) {
      return {
        valid: false,
        errorCode: "EMPTY_CODE",
        error: "Please enter a package code.",
      };
    }

    const row = stmtGetByCode.get(code) as CustomPackageRow | undefined;
    if (!row) {
      return {
        valid: false,
        errorCode: "INVALID_CODE",
        error: "Invalid package code. Please check the code and try again.",
      };
    }

    const formatted = formatCustomPackageRow(row);
    if (!formatted.isActive) {
      return {
        valid: false,
        errorCode: "PAUSED",
        error: "This special package code is currently paused by the Foundation.",
      };
    }
    if (formatted.isExpired) {
      return {
        valid: false,
        errorCode: "EXPIRED",
        error: "This special package code has expired.",
      };
    }
    if (formatted.isExhausted) {
      return {
        valid: false,
        errorCode: "EXHAUSTED",
        error: "This special package code has reached its usage limit.",
      };
    }

    return {
      valid: true,
      customPackage: formatted,
    };
  }

  function redeemCodeAtomic(rawCode: string): boolean {
    const code = normalizePackageCode(rawCode);
    if (!code) return false;
    const result = stmtRedeemAtomic.run(code, getTodayIsoIst());
    return Number(result.changes || 0) > 0;
  }

  function releaseCodeAtomic(rawCode: string): boolean {
    const code = normalizePackageCode(rawCode);
    if (!code) return false;
    const result = stmtReleaseAtomic.run(code);
    return Number(result.changes || 0) > 0;
  }

  function restoreFromBackup(raw: Record<string, any>): boolean {
    try {
      const code = normalizePackageCode(raw?.code);
      if (code.length < 3 || code.length > 32) return false;
      const packageTitle = String(raw?.package_title ?? raw?.packageTitle ?? "").trim().slice(0, 100);
      if (packageTitle.length < 2) return false;
      const degCategory = raw?.deg_category ?? raw?.degCategory;
      if (!isValidCustomPackageDegCategory(degCategory)) return false;

      const pricingMode: CustomPackagePricingMode =
        (raw?.pricing_mode ?? raw?.pricingMode) === "fixed_total" ? "fixed_total" : "per_head";
      const devoteesCount = Math.max(
        1,
        Math.floor(Number(raw?.devotees_count ?? raw?.devoteesCount ?? 1))
      );
      const totalAmount = Math.max(
        1,
        Math.round(Number(raw?.total_amount ?? raw?.totalAmount ?? 1))
      );
      const rawRate = raw?.rate_per_head ?? raw?.ratePerHead;
      const ratePerHead =
        rawRate !== null && rawRate !== undefined && Number.isFinite(Number(rawRate))
          ? Number(rawRate)
          : null;
      const usageMode: CustomPackageUsageMode =
        (raw?.usage_mode ?? raw?.usageMode) === "unlimited"
          ? "unlimited"
          : (raw?.usage_mode ?? raw?.usageMode) === "multi"
          ? "multi"
          : "single";
      const rawMax = raw?.max_uses ?? raw?.maxUses;
      const maxUses =
        usageMode === "unlimited"
          ? null
          : usageMode === "single"
          ? 1
          : Number.isFinite(Number(rawMax))
          ? Math.max(2, Math.floor(Number(rawMax)))
          : 2;
      const usedCount = Math.max(0, Math.floor(Number(raw?.used_count ?? raw?.usedCount ?? 0)));
      const expiresAt = raw?.expires_at ?? raw?.expiresAt ?? null;
      const packageNote = String(raw?.package_note ?? raw?.packageNote ?? "").trim().slice(0, 200);
      const recipientNote = String(raw?.recipient_note ?? raw?.recipientNote ?? "").trim().slice(0, 140);
      const isActive =
        raw?.is_active !== undefined
          ? raw.is_active
            ? 1
            : 0
          : raw?.isActive !== undefined
          ? raw.isActive
            ? 1
            : 0
          : 1;
      const createdBy = String(raw?.created_by ?? raw?.createdBy ?? "Foundation Admin").slice(0, 120);
      const nowIso = new Date().toISOString();
      const createdAt = String(raw?.created_at ?? raw?.createdAt ?? nowIso);
      const updatedAt = String(raw?.updated_at ?? raw?.updatedAt ?? nowIso);

      const info = stmtRestoreInsert.run(
        code,
        packageTitle,
        packageNote,
        degCategory,
        devoteesCount,
        pricingMode,
        ratePerHead,
        totalAmount,
        usageMode,
        maxUses,
        usedCount,
        expiresAt ? String(expiresAt).slice(0, 10) : null,
        recipientNote,
        isActive,
        createdBy,
        createdAt,
        updatedAt
      );
      return Number(info.changes || 0) > 0;
    } catch {
      return false;
    }
  }

  return {
    listAllRaw,
    listAll,
    getByCode,
    createPackage,
    updatePackage,
    deletePackage,
    validateCode,
    redeemCodeAtomic,
    releaseCodeAtomic,
    restoreFromBackup,
  };
}
