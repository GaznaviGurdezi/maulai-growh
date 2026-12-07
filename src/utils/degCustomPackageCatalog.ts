export type CustomPackageDegCategory =
  | 'bari'
  | 'chhoti'
  | 'normal_veg'
  | 'normal_nonveg';

export type CustomPackagePricingMode = 'per_head' | 'fixed_total';
export type CustomPackageUsageMode = 'single' | 'multi' | 'unlimited';

export const ALL_CUSTOM_PACKAGE_DEG_CATEGORIES: CustomPackageDegCategory[] = [
  'bari',
  'chhoti',
  'normal_veg',
  'normal_nonveg',
];

export interface CustomPackageRecord {
  id: number;
  code: string;
  packageTitle: string;
  packageNote: string;
  degCategory: CustomPackageDegCategory;
  devoteesCount: number;
  pricingMode: CustomPackagePricingMode;
  ratePerHead: number | null;
  effectiveRatePerHead: number;
  totalAmount: number;
  usageMode: CustomPackageUsageMode;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  recipientNote: string;
  isActive: boolean;
  isExpired: boolean;
  isExhausted: boolean;
  effectiveStatus: 'ACTIVE' | 'PAUSED' | 'EXPIRED' | 'EXHAUSTED';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export function normalizePackageCode(raw: unknown): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

export function isValidCustomPackageDegCategory(
  value: unknown
): value is CustomPackageDegCategory {
  return (
    value === 'bari' ||
    value === 'chhoti' ||
    value === 'normal_veg' ||
    value === 'normal_nonveg'
  );
}

export function computeCustomPackagePricing(params: {
  pricingMode: CustomPackagePricingMode;
  devoteesCount: number;
  ratePerHead?: number | null;
  fixedTotalAmount?: number | null;
}): {
  valid: boolean;
  totalAmount: number;
  ratePerHead: number | null;
  effectiveRatePerHead: number;
} {
  const devotees = Math.floor(Number(params.devoteesCount || 0));
  if (!Number.isFinite(devotees) || devotees < 1 || devotees > 500000) {
    return { valid: false, totalAmount: 0, ratePerHead: null, effectiveRatePerHead: 0 };
  }

  if (params.pricingMode === 'per_head') {
    const rate = Number(params.ratePerHead || 0);
    if (!Number.isFinite(rate) || rate < 1 || rate > 50000) {
      return { valid: false, totalAmount: 0, ratePerHead: null, effectiveRatePerHead: 0 };
    }
    const cleanRate = Math.round(rate * 100) / 100;
    const totalAmount = Math.round(devotees * cleanRate);
    if (!Number.isFinite(totalAmount) || totalAmount < 1 || totalAmount > 500000000) {
      return { valid: false, totalAmount: 0, ratePerHead: null, effectiveRatePerHead: 0 };
    }
    return {
      valid: true,
      totalAmount,
      ratePerHead: cleanRate,
      effectiveRatePerHead: cleanRate,
    };
  }

  const total = Math.round(Number(params.fixedTotalAmount || 0));
  if (!Number.isFinite(total) || total < 1 || total > 500000000) {
    return { valid: false, totalAmount: 0, ratePerHead: null, effectiveRatePerHead: 0 };
  }
  const effectiveRate = Math.round((total / devotees) * 100) / 100;
  return {
    valid: true,
    totalAmount: total,
    ratePerHead: null,
    effectiveRatePerHead: effectiveRate,
  };
}
