export interface StoredDonationReceipt {
  receiptNumber: string;
  orderId: string;
  paymentId: string;
  utrNumber?: string;
  amount: number;
  currency: string;
  cause: string;
  donorType?: string;
  frequency: string;
  donorName: string;
  donorEmail?: string;
  donorMobile?: string;
  country?: string;
  city?: string;
  pan?: string;
  require80G?: boolean;
  paymentMethod: string;
  status: string;
  receiptStatus?: string;
  receiptAccessToken?: string;
  receiptEmailError?: string | null;
  createdAt: string;
}

const STORAGE_KEY = 'mgf_donation_receipts_v1';
const MAX_LOCAL_RECEIPTS = 50;

export function normalizeReceiptQuery(value: string): string {
  return String(value || '')
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

function stripSensitiveReceiptFields(receipt: StoredDonationReceipt): StoredDonationReceipt {
  const {
    pan: _pan,
    donorEmail: _email,
    donorMobile: _mobile,
    receiptAccessToken: _token,
    receiptEmailError: _emailErr,
    ...safeReceipt
  } = receipt;
  return safeReceipt;
}

export function getLocalReceipts(): StoredDonationReceipt[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === 'object' && item.receiptNumber)
      .map((item) => stripSensitiveReceiptFields(item as StoredDonationReceipt));
  } catch {
    return [];
  }
}

export function saveReceiptLocally(receipt: StoredDonationReceipt): void {
  if (typeof window === 'undefined' || !receipt?.receiptNumber) return;
  try {
    const safeReceipt = stripSensitiveReceiptFields(receipt);
    const existing = getLocalReceipts();
    const normNew = normalizeReceiptQuery(safeReceipt.receiptNumber);
    const filtered = existing.filter(
      (item) => normalizeReceiptQuery(item.receiptNumber) !== normNew
    );
    const next = [safeReceipt, ...filtered].slice(0, MAX_LOCAL_RECEIPTS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function findLocalReceiptByRef(ref: string): StoredDonationReceipt | null {
  const target = normalizeReceiptQuery(ref);
  if (!target || target.length < 4) return null;

  const list = getLocalReceipts();
  return (
    list.find((item) => {
      const candidates = [
        item.receiptNumber,
        item.orderId,
        item.paymentId,
        item.utrNumber,
      ];
      return candidates.some((c) => c && normalizeReceiptQuery(c) === target);
    }) || null
  );
}
