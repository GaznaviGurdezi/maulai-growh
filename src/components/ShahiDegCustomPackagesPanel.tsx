import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Package,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ALL_CUSTOM_PACKAGE_DEG_CATEGORIES,
  CustomPackageDegCategory,
  CustomPackagePricingMode,
  CustomPackageRecord,
  CustomPackageUsageMode,
  computeCustomPackagePricing,
} from '../utils/degCustomPackageCatalog';
import { EasyDatePicker } from './EasyDatePicker';

interface ShahiDegCustomPackagesPanelProps {
  adminToken: string;
  language: 'en' | 'ur' | 'hi';
  customPackages: CustomPackageRecord[];
  onRefresh: () => Promise<void>;
  onFeedback: (banner: { type: 'success' | 'error' | 'warning'; text: string }) => void;
  onUnauthorized: () => void;
}

const COPY = {
  en: {
    heading: 'Custom Deg Packages & Invite Codes',
    subheading:
      'Create custom Deg packages with your own devotees count and per-head or direct fixed price, attach an invite code, and share on WhatsApp. When a devotee enters the code, that special package unlocks automatically.',
    createTitle: 'Create New Custom Package',
    degTypeLabel: 'Deg Category',
    titleLabel: 'Package Title',
    titlePlaceholder: 'e.g. Urs Special Bari Deg or VIP Family Langar',
    packageNoteLabel: 'Package Details / Dish Note (Optional)',
    packageNotePlaceholder: 'e.g. Pure Desi Ghee Zarda or 40 kg Mutton Biryani',
    devoteesLabel: 'Devotees Count',
    pricingModeLabel: 'Pricing Method',
    modePerHead: 'Per-Head Rate',
    modeFixed: 'Direct Fixed Total',
    rateLabel: 'Rate Per Head (₹)',
    fixedTotalLabel: 'Fixed Package Total (₹)',
    codeLabel: 'Invite / Package Code',
    codePlaceholder: 'e.g. URS-150K or MGF-8472',
    generateBtn: 'Auto Code',
    usageLabel: 'Usage Limit',
    usageSingle: '1-Time',
    usageMulti: 'Multi-Use',
    usageUnlimited: 'Unlimited',
    maxUsesLabel: 'Max Uses',
    expiryLabel: 'Expiry Date (Optional)',
    recipientLabel: 'Recipient / Internal Note (Optional)',
    recipientPlaceholder: 'e.g. Haji Abdul Karim, Jaipur',
    previewHeading: 'Devotee Card Preview',
    previewKicker: 'Special Package Unlocked',
    previewDevoteesPrefix: 'Serves approx.',
    previewDevoteesUnit: 'devotees',
    previewEffectiveRate: 'Effective rate',
    previewPerHeadSuffix: '/head',
    previewIncomplete: 'Enter a valid devotees count and rate or fixed price to preview.',
    createSubmit: 'Save Custom Package',
    creating: 'Saving...',
    listTitle: 'Saved Custom Packages',
    searchPlaceholder: 'Search code, title, or recipient...',
    filterAll: 'All',
    filterActive: 'Active',
    filterInactive: 'Paused / Ended',
    emptyTitle: 'No custom packages created yet',
    emptySub: 'Create your first code-gated custom Deg package above and share it with devotees.',
    emptyFiltered: 'No custom packages match your filter.',
    colPackage: 'Package & Code',
    colDeg: 'Deg & Devotees',
    colPrice: 'Locked Price',
    colUsage: 'Usage & Expiry',
    colStatus: 'Status',
    colActions: 'Actions',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    whatsappBtn: 'WhatsApp',
    pauseBtn: 'Pause',
    resumeBtn: 'Resume',
    deleteBtn: 'Delete',
    confirmDeletePrompt: 'Delete package?',
    confirmYes: 'Yes, Delete',
    confirmCancel: 'Cancel',
    statusActive: 'Active',
    statusPaused: 'Paused',
    statusExpired: 'Expired',
    statusExhausted: 'Used Up',
    noExpiry: 'No expiry',
    expiresPrefix: 'Expires',
    unlimitedWord: 'Unlimited',
    usedWord: 'used',
    degLabels: {
      bari: 'Bari Shahi Deg',
      chhoti: 'Chhoti Shahi Deg',
      normal_veg: 'General Deg — Veg',
      normal_nonveg: 'General Deg — Non-Veg',
    },
    errTitleRequired: 'Enter a package title (at least 2 characters).',
    errCodeRequired: 'Enter a package code (3–32 characters).',
    errPriceInvalid: 'Enter a valid devotees count and rate or fixed price (minimum ₹1).',
    msgCreated: 'Custom package created and saved to registry backup.',
    msgUpdated: 'Custom package status updated.',
    msgDeleted: 'Custom package deleted.',
    msgError: 'Could not update custom package. Please try again.',
  },
  hi: {
    heading: 'कस्टम देग पैकेज और इनवाइट कोड',
    subheading:
      'अपनी पसंद की श्रद्धालु संख्या और प्रति-व्यक्ति या सीधे फिक्स रेट के साथ नया देग पैकेज बनाएं, उसका कोड सेट करें और व्हाट्सऐप पर भेजें। कोड डालते ही श्रद्धालु के लिए वह विशेष पैकेज अनलॉक हो जाएगा।',
    createTitle: 'नया कस्टम पैकेज बनाएं',
    degTypeLabel: 'देग का प्रकार',
    titleLabel: 'पैकेज का नाम',
    titlePlaceholder: 'जैसे उर्स स्पेशल बड़ी देग या विशेष परिवार लंगर',
    packageNoteLabel: 'पैकेज विवरण / व्यंजन नोट (वैकल्पिक)',
    packageNotePlaceholder: 'जैसे शुद्ध देसी घी ज़र्दा या 40 किग्रा मटन बिरयानी',
    devoteesLabel: 'श्रद्धालु संख्या',
    pricingModeLabel: 'मूल्य निर्धारण तरीका',
    modePerHead: 'प्रति व्यक्ति दर',
    modeFixed: 'सीधा कुल मूल्य',
    rateLabel: 'प्रति व्यक्ति दर (₹)',
    fixedTotalLabel: 'कुल पैकेज राशि (₹)',
    codeLabel: 'पैकेज / इनवाइट कोड',
    codePlaceholder: 'जैसे URS-150K या MGF-8472',
    generateBtn: 'ऑटो कोड',
    usageLabel: 'उपयोग सीमा',
    usageSingle: '1 बार',
    usageMulti: 'कई बार',
    usageUnlimited: 'असीमित',
    maxUsesLabel: 'अधिकतम उपयोग',
    expiryLabel: 'समाप्ति तिथि (वैकल्पिक)',
    recipientLabel: 'प्राप्तकर्ता / नोट (वैकल्पिक)',
    recipientPlaceholder: 'जैसे हाजी अब्दुल करीम, जयपुर',
    previewHeading: 'श्रद्धालु कार्ड प्रीव्यू',
    previewKicker: 'विशेष पैकेज अनलॉक हुआ',
    previewDevoteesPrefix: 'लगभग',
    previewDevoteesUnit: 'श्रद्धालु',
    previewEffectiveRate: 'प्रभावी दर',
    previewPerHeadSuffix: '/व्यक्ति',
    previewIncomplete: 'प्रीव्यू देखने के लिए सही श्रद्धालु संख्या और दर या कुल राशि दर्ज करें।',
    createSubmit: 'कस्टम पैकेज सहेजें',
    creating: 'सहेज रहे हैं...',
    listTitle: 'सहेजे गए कस्टम पैकेज',
    searchPlaceholder: 'कोड, पैकेज नाम या नोट खोजें...',
    filterAll: 'सभी',
    filterActive: 'सक्रिय',
    filterInactive: 'बंद / समाप्त',
    emptyTitle: 'अभी कोई कस्टम पैकेज नहीं बना है',
    emptySub: 'ऊपर से अपना पहला कोड-आधारित कस्टम देग पैकेज बनाएं।',
    emptyFiltered: 'खोज के अनुसार कोई कस्टम पैकेज नहीं मिला।',
    colPackage: 'पैकेज और कोड',
    colDeg: 'देग व श्रद्धालु',
    colPrice: 'निर्धारित राशि',
    colUsage: 'उपयोग व अवधि',
    colStatus: 'स्थिति',
    colActions: 'कार्रवाई',
    copyBtn: 'कॉपी',
    copiedBtn: 'कॉपी हुआ',
    whatsappBtn: 'व्हाट्सऐप',
    pauseBtn: 'रोकें',
    resumeBtn: 'चालू करें',
    deleteBtn: 'हटाएं',
    confirmDeletePrompt: 'पैकेज हटाएं?',
    confirmYes: 'हाँ, हटाएं',
    confirmCancel: 'रद्द करें',
    statusActive: 'सक्रिय',
    statusPaused: 'रुका हुआ',
    statusExpired: 'समाप्त',
    statusExhausted: 'सीमा पूर्ण',
    noExpiry: 'कोई समाप्ति नहीं',
    expiresPrefix: 'अंतिम तिथि',
    unlimitedWord: 'असीमित',
    usedWord: 'उपयोग',
    degLabels: {
      bari: 'बड़ी शाही देग',
      chhoti: 'छोटी शाही देग',
      normal_veg: 'जनरल देग — वेज',
      normal_nonveg: 'जनरल देग — नॉन-वेज',
    },
    errTitleRequired: 'कृपया पैकेज का नाम दर्ज करें (कम से कम 2 अक्षर)।',
    errCodeRequired: 'कृपया 3 से 32 अक्षरों का कोड दर्ज करें।',
    errPriceInvalid: 'कृपया सही श्रद्धालु संख्या और ₹1 या अधिक की दर/कुल राशि दर्ज करें।',
    msgCreated: 'कस्टम पैकेज सफलतापूर्वक बनाया और सुरक्षित किया गया।',
    msgUpdated: 'कस्टम पैकेज की स्थिति अपडेट हो गई।',
    msgDeleted: 'कस्टम पैकेज हटा दिया गया।',
    msgError: 'कस्टम पैकेज अपडेट नहीं हो सका। कृपया पुनः प्रयास करें।',
  },
  ur: {
    heading: 'کسٹم دیگ پیکیجز اور انوائٹ کوڈز',
    subheading:
      'اپنی مرضی کی عقیدت مندوں کی تعداد اور فی کس یا براہِ راست کل رقم کے ساتھ نیا دیگ پیکیج بنائیں، کوڈ مقرر کریں اور واٹس ایپ پر بھیجیں۔ کوڈ درج کرتے ہی عقیدت مند کے لیے وہ خاص پیکیج کھل جائے گا۔',
    createTitle: 'نیا کسٹم پیکیج بنائیں',
    degTypeLabel: 'دیگ کی قسم',
    titleLabel: 'پیکیج کا نام',
    titlePlaceholder: 'مثلاً عرس اسپیشل بڑی دیگ یا خصوصی فیملی لنگر',
    packageNoteLabel: 'پیکیج تفصیل / پکوان نوٹ (اختیاری)',
    packageNotePlaceholder: 'مثلاً خالص دیسی گھی زردہ یا 40 کلو مٹن بریانی',
    devoteesLabel: 'عقیدت مندوں کی تعداد',
    pricingModeLabel: 'قیمت کا طریقہ',
    modePerHead: 'فی کس شرح',
    modeFixed: 'براہِ راست کل قیمت',
    rateLabel: 'فی کس شرح (₹)',
    fixedTotalLabel: 'کل پیکیج رقم (₹)',
    codeLabel: 'پیکیج / انوائٹ کوڈ',
    codePlaceholder: 'مثلاً URS-150K یا MGF-8472',
    generateBtn: 'آٹو کوڈ',
    usageLabel: 'استعمال کی حد',
    usageSingle: '1 مرتبہ',
    usageMulti: 'متعدد بار',
    usageUnlimited: 'لامحدود',
    maxUsesLabel: 'زیادہ سے زیادہ استعمال',
    expiryLabel: 'آخری تاریخ (اختیاری)',
    recipientLabel: 'وصول کنندہ / نوٹ (اختیاری)',
    recipientPlaceholder: 'مثلاً حاجی عبدالکریم، جے پور',
    previewHeading: 'عقیدت مند کارڈ کا جائزہ',
    previewKicker: 'خصوصی پیکیج کھل گیا',
    previewDevoteesPrefix: 'تقریباً',
    previewDevoteesUnit: 'عقیدت مند',
    previewEffectiveRate: 'فی کس شرح',
    previewPerHeadSuffix: '/فی کس',
    previewIncomplete: 'جائزہ دیکھنے کے لیے درست تعداد اور شرح یا کل قیمت درج کریں۔',
    createSubmit: 'کسٹم پیکیج محفوظ کریں',
    creating: 'محفوظ کیا جا رہا ہے...',
    listTitle: 'محفوظ شدہ کسٹم پیکیجز',
    searchPlaceholder: 'کوڈ، پیکیج کا نام یا نوٹ تلاش کریں...',
    filterAll: 'سب',
    filterActive: 'فعال',
    filterInactive: 'بند / ختم',
    emptyTitle: 'ابھی کوئی کسٹم پیکیج نہیں بنایا گیا',
    emptySub: 'اوپر سے اپنا پہلا کوڈ والا کسٹم دیگ پیکیج بنائیں۔',
    emptyFiltered: 'تلاش کے مطابق کوئی کسٹم پیکیج نہیں ملا۔',
    colPackage: 'پیکیج اور کوڈ',
    colDeg: 'دیگ اور تعداد',
    colPrice: 'مقررہ رقم',
    colUsage: 'استعمال اور میعاد',
    colStatus: 'حالت',
    colActions: 'اقدامات',
    copyBtn: 'کاپی',
    copiedBtn: 'کاپی ہو گیا',
    whatsappBtn: 'واٹس ایپ',
    pauseBtn: 'روکیں',
    resumeBtn: 'چالو کریں',
    deleteBtn: 'حذف کریں',
    confirmDeletePrompt: 'پیکیج حذف کریں؟',
    confirmYes: 'ہاں، حذف کریں',
    confirmCancel: 'منسوخ',
    statusActive: 'فعال',
    statusPaused: 'رکا ہوا',
    statusExpired: 'ختم شدہ',
    statusExhausted: 'حد مکمل',
    noExpiry: 'بغیر میعاد',
    expiresPrefix: 'آخری تاریخ',
    unlimitedWord: 'لامحدود',
    usedWord: 'استعمال',
    degLabels: {
      bari: 'بڑی شاہی دیگ',
      chhoti: 'چھوٹی شاہی دیگ',
      normal_veg: 'جنرل دیگ — ویج',
      normal_nonveg: 'جنرل دیگ — نان ویج',
    },
    errTitleRequired: 'براہ کرم پیکیج کا نام درج کریں (کم از کم 2 حروف)۔',
    errCodeRequired: 'براہ کرم 3 سے 32 حروف کا کوڈ درج کریں۔',
    errPriceInvalid: 'براہ کرم درست تعداد اور کم از کم ₹1 کی شرح یا کل قیمت درج کریں۔',
    msgCreated: 'کسٹم پیکیج کامیابی سے بنایا اور محفوظ کیا گیا۔',
    msgUpdated: 'کسٹم پیکیج کی حالت اپ ڈیٹ ہو گئی۔',
    msgDeleted: 'کسٹم پیکیج حذف کر دیا گیا۔',
    msgError: 'کسٹم پیکیج اپ ڈیٹ نہیں ہو سکا۔ براہ کرم دوبارہ کوشش کریں۔',
  },
} as const;

function generateRandomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `MGF-${suffix}`;
}

function getTodayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function formatRate(rate: number): string {
  return Number.isInteger(rate) ? `₹${rate}` : `₹${rate.toFixed(2)}`;
}

function formatShortDate(iso: string | null): string {
  if (!iso) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function ShahiDegCustomPackagesPanel({
  adminToken,
  language,
  customPackages,
  onRefresh,
  onFeedback,
  onUnauthorized,
}: ShahiDegCustomPackagesPanelProps) {
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const copy = COPY[language] || COPY.en;
  const uppercaseClass = isUrdu || isHindi ? '' : 'uppercase';

  // Creation form state
  const [degCategory, setDegCategory] = useState<CustomPackageDegCategory>('bari');
  const [packageTitle, setPackageTitle] = useState<string>('');
  const [packageNote, setPackageNote] = useState<string>('');
  const [devoteesInput, setDevoteesInput] = useState<string>('15000');
  const [pricingMode, setPricingMode] = useState<CustomPackagePricingMode>('per_head');
  const [rateInput, setRateInput] = useState<string>('10');
  const [fixedTotalInput, setFixedTotalInput] = useState<string>('150000');
  const [codeInput, setCodeInput] = useState<string>('');
  const [usageMode, setUsageMode] = useState<CustomPackageUsageMode>('single');
  const [maxUsesInput, setMaxUsesInput] = useState<string>('5');
  const [expiresAtInput, setExpiresAtInput] = useState<string>('');
  const [recipientNoteInput, setRecipientNoteInput] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');

  // List filter & action state
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const livePricing = useMemo(
    () =>
      computeCustomPackagePricing({
        pricingMode,
        devoteesCount: Number(devoteesInput || 0),
        ratePerHead: Number(rateInput || 0),
        fixedTotalAmount: Number(fixedTotalInput || 0),
      }),
    [pricingMode, devoteesInput, rateInput, fixedTotalInput]
  );

  const handleSelectCategory = (cat: CustomPackageDegCategory) => {
    setDegCategory(cat);
    // Helpful default devotees count if user is switching from another default
    if (devoteesInput === '15000' || devoteesInput === '10000' || devoteesInput === '220') {
      if (cat === 'bari') setDevoteesInput('15000');
      else if (cat === 'chhoti') setDevoteesInput('10000');
      else setDevoteesInput('220');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanTitle = packageTitle.trim();
    if (cleanTitle.length < 2) {
      setFormError(copy.errTitleRequired);
      return;
    }
    const cleanCode = codeInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (cleanCode.length < 3 || cleanCode.length > 32) {
      setFormError(copy.errCodeRequired);
      return;
    }
    if (!livePricing.valid) {
      setFormError(copy.errPriceInvalid);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/shahi-deg/admin/custom-packages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          code: cleanCode,
          packageTitle: cleanTitle,
          packageNote: packageNote.trim(),
          degCategory,
          devoteesCount: Math.floor(Number(devoteesInput)),
          pricingMode,
          ratePerHead: pricingMode === 'per_head' ? Number(rateInput) : null,
          totalAmount: pricingMode === 'fixed_total' ? Math.round(Number(fixedTotalInput)) : livePricing.totalAmount,
          usageMode,
          maxUses: usageMode === 'multi' ? Number(maxUsesInput) || 2 : undefined,
          expiresAt: expiresAtInput || null,
          recipientNote: recipientNoteInput.trim(),
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFormError(data?.error || copy.msgError);
        return;
      }

      setPackageTitle('');
      setPackageNote('');
      setCodeInput('');
      setRecipientNoteInput('');
      setExpiresAtInput('');
      onFeedback({
        type: 'success',
        text: `${copy.msgCreated} (${data.customPackage?.code || cleanCode})`,
      });
      await onRefresh();
    } catch {
      setFormError(copy.msgError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item: CustomPackageRecord) => {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/shahi-deg/admin/custom-packages/${item.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        onFeedback({ type: 'error', text: data?.error || copy.msgError });
        return;
      }
      onFeedback({ type: 'success', text: `${copy.msgUpdated} (${item.code})` });
      await onRefresh();
    } catch {
      onFeedback({ type: 'error', text: copy.msgError });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: CustomPackageRecord) => {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/shahi-deg/admin/custom-packages/${item.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        onFeedback({ type: 'error', text: data?.error || copy.msgError });
        return;
      }
      setConfirmDeleteId(null);
      onFeedback({ type: 'success', text: `${copy.msgDeleted} (${item.code})` });
      await onRefresh();
    } catch {
      onFeedback({ type: 'error', text: copy.msgError });
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyCode = async (item: CustomPackageRecord) => {
    try {
      await navigator.clipboard.writeText(item.code);
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const buildWhatsappShareUrl = (item: CustomPackageRecord): string => {
    const expiryLine = item.expiresAt ? `\nValid Until: ${formatShortDate(item.expiresAt)}` : '';
    const noteLine = item.packageNote ? `\nDetails: ${item.packageNote}` : '';
    const message = [
      'Assalamu Alaikum,',
      'Maulai Growh Foundation — Special Custom Deg Package',
      '',
      `Package: ${item.packageTitle}`,
      `Deg Type: ${COPY.en.degLabels[item.degCategory]}${noteLine}`,
      `Devotees: Approx. ${item.devoteesCount.toLocaleString('en-IN')} devotees`,
      `Special Package Total: ${formatInr(item.totalAmount)} (${formatRate(item.effectiveRatePerHead)}/head)`,
      `Package Code: ${item.code}${expiryLine}`,
      '',
      'Open this link or enter the code on Step 1 of the Deg Booking Form to unlock your package:',
      `https://maulaigrowhfoundation.com/deg-booking?pkg=${encodeURIComponent(item.code)}`,
    ].join('\n');
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  };

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customPackages.filter((item) => {
      if (statusFilter === 'active' && item.effectiveStatus !== 'ACTIVE') return false;
      if (statusFilter === 'inactive' && item.effectiveStatus === 'ACTIVE') return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.packageTitle.toLowerCase().includes(q) ||
        item.packageNote.toLowerCase().includes(q) ||
        item.recipientNote.toLowerCase().includes(q)
      );
    });
  }, [customPackages, statusFilter, searchQuery]);

  const activeCount = useMemo(
    () => customPackages.filter((item) => item.effectiveStatus === 'ACTIVE').length,
    [customPackages]
  );

  const renderStatusText = (status: CustomPackageRecord['effectiveStatus']) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="text-emerald-400 font-semibold">{copy.statusActive}</span>;
      case 'PAUSED':
        return <span className="text-amber-300 font-semibold">{copy.statusPaused}</span>;
      case 'EXPIRED':
        return <span className="text-red-400 font-semibold">{copy.statusExpired}</span>;
      case 'EXHAUSTED':
        return <span className="text-stone-400 font-semibold">{copy.statusExhausted}</span>;
    }
  };

  const formatUsageSummary = (item: CustomPackageRecord) => {
    if (item.usageMode === 'unlimited' || item.maxUses == null) {
      return `${item.usedCount} ${copy.usedWord} · ${copy.unlimitedWord}`;
    }
    return `${item.usedCount} / ${item.maxUses} ${copy.usedWord}`;
  };

  return (
    <div className="space-y-6" dir={isUrdu ? 'rtl' : 'ltr'}>
      {/* Section Header */}
      <div className="border border-brand-gold/25 bg-[#0d0c09] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className={`flex items-center gap-2 text-xs font-bold ${uppercaseClass} text-brand-gold`}>
              <Package size={14} />
              <span>{copy.heading}</span>
            </div>
            <p className="text-xs sm:text-sm text-stone-400 mt-1.5 leading-relaxed max-w-3xl">
              {copy.subheading}
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-stone-300 shrink-0">
            <span className="text-emerald-400 font-bold">{activeCount}</span> {copy.statusActive} ·{' '}
            <span className="text-white font-bold">{customPackages.length}</span> {copy.filterAll}
          </div>
        </div>
      </div>

      {/* Creation Form + Live Package Card Preview */}
      <form
        onSubmit={handleCreate}
        className="border border-brand-gold/25 bg-[#0d0c09] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-brand-gold/15 pb-3">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Plus size={16} className="text-brand-gold" />
            <span>{copy.createTitle}</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Form Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* Deg Category Selector */}
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-2">
                {copy.degTypeLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {ALL_CUSTOM_PACKAGE_DEG_CATEGORIES.map((cat) => {
                  const selected = degCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`min-h-[44px] px-3 py-2 text-xs font-semibold border flex items-center justify-between transition-colors cursor-pointer ${
                        selected
                          ? 'bg-brand-gold/15 border-brand-gold text-brand-gold'
                          : 'bg-black border-brand-gold/20 text-stone-400 hover:border-brand-gold/45 hover:text-stone-200'
                      }`}
                    >
                      <span className="truncate">{copy.degLabels[cat]}</span>
                      <span
                        className={`w-4 h-4 border flex items-center justify-center shrink-0 ${
                          selected ? 'border-brand-gold bg-brand-gold text-black' : 'border-stone-600'
                        }`}
                      >
                        {selected && <Check size={11} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Package Title & Optional Note */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  {copy.titleLabel}
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={packageTitle}
                  onChange={(e) => setPackageTitle(e.target.value)}
                  placeholder={copy.titlePlaceholder}
                  className="w-full min-h-[44px] bg-black border border-brand-gold/30 focus:border-brand-gold px-3 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  {copy.packageNoteLabel}
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={packageNote}
                  onChange={(e) => setPackageNote(e.target.value)}
                  placeholder={copy.packageNotePlaceholder}
                  className="w-full min-h-[44px] bg-black border border-brand-gold/30 focus:border-brand-gold px-3 text-sm text-white outline-none"
                />
              </div>
            </div>

            {/* Pricing Mode + Devotees + Rate/Total */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-5">
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  {copy.pricingModeLabel}
                </label>
                <div className="grid grid-cols-2 border border-brand-gold/25">
                  <button
                    type="button"
                    onClick={() => setPricingMode('per_head')}
                    className={`min-h-[44px] px-2 text-xs font-semibold transition-colors cursor-pointer ${
                      pricingMode === 'per_head'
                        ? 'bg-brand-gold text-black'
                        : 'bg-black text-stone-300 hover:text-white'
                    }`}
                  >
                    {copy.modePerHead}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingMode('fixed_total')}
                    className={`min-h-[44px] px-2 text-xs font-semibold transition-colors cursor-pointer ${
                      pricingMode === 'fixed_total'
                        ? 'bg-brand-gold text-black'
                        : 'bg-black text-stone-300 hover:text-white'
                    }`}
                  >
                    {copy.modeFixed}
                  </button>
                </div>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  {copy.devoteesLabel}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  min={1}
                  max={500000}
                  step={1}
                  value={devoteesInput}
                  onChange={(e) => setDevoteesInput(e.target.value)}
                  className="w-full min-h-[44px] bg-black border border-brand-gold/30 focus:border-brand-gold px-3 text-sm font-mono tabular-nums text-white outline-none"
                />
              </div>

              <div className="sm:col-span-4">
                {pricingMode === 'per_head' ? (
                  <>
                    <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                      {copy.rateLabel}
                    </label>
                    <input
                      type="number"
                      dir="ltr"
                      min={1}
                      max={50000}
                      step="any"
                      value={rateInput}
                      onChange={(e) => setRateInput(e.target.value)}
                      className="w-full min-h-[44px] bg-black border border-brand-gold/30 focus:border-brand-gold px-3 text-sm font-mono tabular-nums text-white outline-none"
                    />
                  </>
                ) : (
                  <>
                    <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                      {copy.fixedTotalLabel}
                    </label>
                    <input
                      type="number"
                      dir="ltr"
                      min={1}
                      max={500000000}
                      step={1}
                      value={fixedTotalInput}
                      onChange={(e) => setFixedTotalInput(e.target.value)}
                      className="w-full min-h-[44px] bg-black border border-brand-gold/30 focus:border-brand-gold px-3 text-sm font-mono tabular-nums text-white outline-none"
                    />
                  </>
                )}
              </div>
            </div>

            {/* Invite Code + Usage + Expiry */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  {copy.codeLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={codeInput}
                    onChange={(e) =>
                      setCodeInput(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32)
                      )
                    }
                    placeholder={copy.codePlaceholder}
                    className="w-full min-h-[44px] bg-black border border-brand-gold/30 focus:border-brand-gold px-3 text-sm font-mono tracking-wider text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCodeInput(generateRandomCode())}
                    className="min-h-[44px] px-3 border border-brand-gold/35 hover:border-brand-gold text-brand-gold text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    title={copy.generateBtn}
                  >
                    <Sparkles size={14} />
                    <span>{copy.generateBtn}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  {copy.expiryLabel}
                </label>
                <EasyDatePicker
                  min={getTodayIsoLocal()}
                  value={expiresAtInput}
                  onChange={(val) => setExpiresAtInput(val)}
                  language={language}
                  theme="gold"
                  presetMode="expiry"
                  showInlinePresets
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className={usageMode === 'multi' ? 'sm:col-span-5' : 'sm:col-span-6'}>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  {copy.usageLabel}
                </label>
                <div className="grid grid-cols-3 border border-brand-gold/25">
                  {(
                    [
                      { id: 'single', label: copy.usageSingle },
                      { id: 'multi', label: copy.usageMulti },
                      { id: 'unlimited', label: copy.usageUnlimited },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setUsageMode(opt.id)}
                      className={`min-h-[44px] px-2 text-xs font-semibold transition-colors cursor-pointer ${
                        usageMode === opt.id
                          ? 'bg-brand-gold text-black'
                          : 'bg-black text-stone-300 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {usageMode === 'multi' && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                    {copy.maxUsesLabel}
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    min={2}
                    max={10000}
                    step={1}
                    value={maxUsesInput}
                    onChange={(e) => setMaxUsesInput(e.target.value)}
                    className="w-full min-h-[44px] bg-black border border-brand-gold/30 focus:border-brand-gold px-3 text-sm font-mono tabular-nums text-white outline-none"
                  />
                </div>
              )}

              <div className={usageMode === 'multi' ? 'sm:col-span-5' : 'sm:col-span-6'}>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  {copy.recipientLabel}
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={recipientNoteInput}
                  onChange={(e) => setRecipientNoteInput(e.target.value)}
                  placeholder={copy.recipientPlaceholder}
                  className="w-full min-h-[44px] bg-black border border-brand-gold/30 focus:border-brand-gold px-3 text-sm text-white outline-none"
                />
              </div>
            </div>

            {formError && (
              <div className="border border-red-500/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-200">
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-6 py-2.5 bg-brand-gold hover:bg-[#e5c158] disabled:opacity-50 text-black font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {submitting ? <RefreshCw size={15} className="animate-spin" /> : <Plus size={16} />}
              <span>{submitting ? copy.creating : copy.createSubmit}</span>
            </button>
          </div>

          {/* Right Column: Live Devotee Package Preview */}
          <div className="lg:col-span-5 border border-brand-gold/25 bg-black/75 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-brand-gold/15 pb-2.5">
                <span className={`text-xs font-bold ${uppercaseClass} text-brand-gold`}>
                  {copy.previewHeading}
                </span>
                <span className="text-xs font-mono text-stone-400" dir="ltr">
                  {codeInput.trim() || 'CODE'}
                </span>
              </div>

              {!livePricing.valid ? (
                <p className="text-xs text-stone-500 py-8 text-center">{copy.previewIncomplete}</p>
              ) : (
                <div className="border border-brand-gold/45 bg-[#131008] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-emerald-400 font-semibold">
                    <span>{copy.previewKicker}</span>
                    <span className="font-mono text-brand-gold" dir="ltr">
                      {codeInput.trim() || 'MGF-CODE'}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-white leading-snug">
                      {packageTitle.trim() || copy.degLabels[degCategory]}
                    </h4>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {copy.degLabels[degCategory]}
                      {packageNote.trim() ? ` · ${packageNote.trim()}` : ''}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-brand-gold/20 flex items-baseline justify-between gap-3">
                    <div className="text-xs text-stone-300 tabular-nums">
                      {copy.previewDevoteesPrefix}{' '}
                      <strong className="text-white font-mono">
                        {Math.floor(Number(devoteesInput || 0)).toLocaleString('en-IN')}
                      </strong>{' '}
                      {copy.previewDevoteesUnit}
                    </div>
                    <div className="text-end" dir="ltr">
                      <div className="text-2xl font-bold text-brand-gold font-mono tabular-nums">
                        {formatInr(livePricing.totalAmount)}
                      </div>
                      <div className="text-[11px] text-stone-400 font-mono tabular-nums">
                        {formatRate(livePricing.effectiveRatePerHead)}
                        {copy.previewPerHeadSuffix}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="text-[11px] text-stone-500 border-t border-brand-gold/15 pt-3 flex flex-wrap items-center justify-between gap-2">
              <span>
                {usageMode === 'unlimited'
                  ? copy.usageUnlimited
                  : usageMode === 'single'
                  ? copy.usageSingle
                  : `${copy.usageMulti} (${Number(maxUsesInput) || 2})`}
              </span>
              <span>
                {expiresAtInput ? `${copy.expiresPrefix} ${formatShortDate(expiresAtInput)}` : copy.noExpiry}
              </span>
            </div>
          </div>
        </div>
      </form>

      {/* Saved Custom Packages Ledger */}
      <div className="border border-brand-gold/25 bg-[#0d0c09] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <h3 className="text-sm sm:text-base font-bold text-white">{copy.listTitle}</h3>

          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
            <div className="relative">
              <Search
                size={14}
                className={`absolute top-1/2 -translate-y-1/2 text-stone-500 ${
                  isUrdu ? 'right-3' : 'left-3'
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className={`w-full sm:w-56 min-h-[40px] bg-black border border-brand-gold/25 focus:border-brand-gold text-xs text-white outline-none ${
                  isUrdu ? 'pr-9 pl-3' : 'pl-9 pr-3'
                }`}
              />
            </div>

            <div className="flex border border-brand-gold/25">
              {(
                [
                  { id: 'all', label: copy.filterAll },
                  { id: 'active', label: copy.filterActive },
                  { id: 'inactive', label: copy.filterInactive },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`min-h-[40px] px-3 text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === f.id
                      ? 'bg-brand-gold text-black'
                      : 'bg-black text-stone-300 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredPackages.length === 0 ? (
          <div className="border border-brand-gold/15 bg-black/50 p-8 text-center">
            <Package size={24} className="mx-auto text-brand-gold/60 mb-2" />
            <p className="text-sm font-semibold text-stone-200">
              {customPackages.length === 0 ? copy.emptyTitle : copy.emptyFiltered}
            </p>
            {customPackages.length === 0 && (
              <p className="text-xs text-stone-500 mt-1">{copy.emptySub}</p>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-brand-gold/20 text-stone-400">
                    <th className={`py-2.5 px-3 font-semibold ${isUrdu ? 'text-right' : 'text-left'}`}>
                      {copy.colPackage}
                    </th>
                    <th className={`py-2.5 px-3 font-semibold ${isUrdu ? 'text-right' : 'text-left'}`}>
                      {copy.colDeg}
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right">{copy.colPrice}</th>
                    <th className={`py-2.5 px-3 font-semibold ${isUrdu ? 'text-right' : 'text-left'}`}>
                      {copy.colUsage}
                    </th>
                    <th className={`py-2.5 px-3 font-semibold ${isUrdu ? 'text-right' : 'text-left'}`}>
                      {copy.colStatus}
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right">{copy.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gold/10">
                  {filteredPackages.map((item) => {
                    const isBusy = busyId === item.id;
                    const isDeleting = confirmDeleteId === item.id;
                    return (
                      <tr key={item.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-3 align-top">
                          <div className="font-semibold text-white">{item.packageTitle}</div>
                          <div className="font-mono text-xs font-bold text-brand-gold tracking-wider mt-0.5" dir="ltr">
                            {item.code}
                          </div>
                          {item.recipientNote && (
                            <div className="text-stone-400 mt-0.5 max-w-[220px] truncate">
                              {item.recipientNote}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 align-top text-stone-300">
                          <div>{copy.degLabels[item.degCategory]}</div>
                          <div className="text-stone-400 font-mono tabular-nums mt-0.5">
                            {item.devoteesCount.toLocaleString('en-IN')} {copy.previewDevoteesUnit}
                          </div>
                          {item.packageNote && (
                            <div className="text-[11px] text-stone-500 mt-0.5 max-w-[200px] truncate">
                              {item.packageNote}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 align-top text-right font-mono tabular-nums" dir="ltr">
                          <div className="text-sm font-bold text-brand-gold">
                            {formatInr(item.totalAmount)}
                          </div>
                          <div className="text-[11px] text-stone-400">
                            {formatRate(item.effectiveRatePerHead)}
                            {copy.previewPerHeadSuffix}
                          </div>
                        </td>
                        <td className="py-3 px-3 align-top text-stone-300 font-mono tabular-nums">
                          <div>{formatUsageSummary(item)}</div>
                          <div className="text-[11px] text-stone-500 font-sans mt-0.5">
                            {item.expiresAt
                              ? `${copy.expiresPrefix} ${formatShortDate(item.expiresAt)}`
                              : copy.noExpiry}
                          </div>
                        </td>
                        <td className="py-3 px-3 align-top">{renderStatusText(item.effectiveStatus)}</td>
                        <td className="py-3 px-3 align-top">
                          {isDeleting ? (
                            <div className="flex items-center justify-end gap-2">
                              <span className="text-red-300">{copy.confirmDeletePrompt}</span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDelete(item)}
                                className="px-2.5 py-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold cursor-pointer"
                              >
                                {copy.confirmYes}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 border border-stone-600 text-stone-300 hover:text-white cursor-pointer"
                              >
                                {copy.confirmCancel}
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              <button
                                type="button"
                                onClick={() => void handleCopyCode(item)}
                                className="px-2.5 py-1.5 border border-brand-gold/25 hover:border-brand-gold text-stone-200 inline-flex items-center gap-1 cursor-pointer"
                              >
                                {copiedId === item.id ? (
                                  <>
                                    <Check size={12} className="text-emerald-400" />
                                    <span className="text-emerald-400">{copy.copiedBtn}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} />
                                    <span>{copy.copyBtn}</span>
                                  </>
                                )}
                              </button>
                              <a
                                href={buildWhatsappShareUrl(item)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 border border-emerald-500/35 hover:border-emerald-400 text-emerald-300 inline-flex items-center gap-1"
                              >
                                <Send size={12} />
                                <span>{copy.whatsappBtn}</span>
                              </a>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleToggleActive(item)}
                                className="px-2.5 py-1.5 border border-brand-gold/25 hover:border-brand-gold text-stone-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                {item.isActive ? <PauseCircle size={12} /> : <PlayCircle size={12} />}
                                <span>{item.isActive ? copy.pauseBtn : copy.resumeBtn}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="px-2.5 py-1.5 border border-red-500/30 hover:border-red-400 text-red-300 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                <Trash2 size={12} />
                                <span>{copy.deleteBtn}</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Stacked Rows */}
            <div className="lg:hidden divide-y divide-brand-gold/15 border border-brand-gold/15 bg-black/40">
              {filteredPackages.map((item) => {
                const isBusy = busyId === item.id;
                const isDeleting = confirmDeleteId === item.id;
                return (
                  <div key={item.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white leading-snug">
                          {item.packageTitle}
                        </div>
                        <div className="font-mono text-xs font-bold text-brand-gold tracking-wider mt-0.5" dir="ltr">
                          {item.code}
                        </div>
                        {item.recipientNote && (
                          <div className="text-xs text-stone-400 mt-0.5">{item.recipientNote}</div>
                        )}
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0" dir="ltr">
                        <div className="text-base font-bold text-brand-gold">
                          {formatInr(item.totalAmount)}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {formatRate(item.effectiveRatePerHead)}
                          {copy.previewPerHeadSuffix}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-stone-300">
                      {copy.degLabels[item.degCategory]} ·{' '}
                      <span className="font-mono tabular-nums">
                        {item.devoteesCount.toLocaleString('en-IN')}
                      </span>{' '}
                      {copy.previewDevoteesUnit} · {renderStatusText(item.effectiveStatus)}
                    </div>

                    <div className="text-xs text-stone-400 font-mono tabular-nums">
                      {formatUsageSummary(item)} ·{' '}
                      <span className="font-sans">
                        {item.expiresAt
                          ? `${copy.expiresPrefix} ${formatShortDate(item.expiresAt)}`
                          : copy.noExpiry}
                      </span>
                    </div>

                    {isDeleting ? (
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-xs text-red-300">{copy.confirmDeletePrompt}</span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(item)}
                          className="min-h-[40px] px-3 bg-red-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          {copy.confirmYes}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[40px] px-3 border border-stone-600 text-stone-300 text-xs cursor-pointer"
                        >
                          {copy.confirmCancel}
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleCopyCode(item)}
                          className="min-h-[44px] border border-brand-gold/25 text-stone-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check size={13} className="text-emerald-400" />
                              <span className="text-emerald-400">{copy.copiedBtn}</span>
                            </>
                          ) : (
                            <>
                              <Copy size={13} />
                              <span>{copy.copyBtn}</span>
                            </>
                          )}
                        </button>
                        <a
                          href={buildWhatsappShareUrl(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] border border-emerald-500/35 text-emerald-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <Send size={13} />
                          <span>{copy.whatsappBtn}</span>
                        </a>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleActive(item)}
                          className="min-h-[44px] border border-brand-gold/25 text-stone-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {item.isActive ? <PauseCircle size={13} /> : <PlayCircle size={13} />}
                          <span>{item.isActive ? copy.pauseBtn : copy.resumeBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="min-h-[44px] border border-red-500/30 text-red-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 size={13} />
                          <span>{copy.deleteBtn}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
