import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useLocalQrDataUrl } from './LocalQrCode';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Flame,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  Users,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { CustomPackageRecord } from '../utils/degCustomPackageCatalog';
import { EasyDatePicker } from './EasyDatePicker';
import { IS_RAZORPAY_UI_ENABLED } from '../config/paymentFeatures';
import { useLanguage } from '../context/LanguageContext';
import { degBookingTranslations } from './DegBookingTranslations';
import { donationTranslations } from './DonationTranslations';
import {
  FieldErrorCode,
  getMobileMaxLength,
  validateEmailAddress,
  validateFullName,
  validateLocationText,
  validateMobileNumber,
  validatePanNumber,
} from '../utils/donationValidation';
import {
  WORLD_LOCATIONS,
  findCountryByDialCode,
  findCountryByName,
  getCitiesForCountry,
} from '../data/locationsData';
import { saveReceiptLocally } from '../utils/receiptStorage';

type DegType = 'bari' | 'chhoti' | 'nonveg';
type NormalDiet = 'veg' | 'nonveg';
type NonVegDishKey =
  | 'mutton_biryani'
  | 'mutton_korma'
  | 'mutton_nahari'
  | 'mutton_haleem'
  | 'chicken_biryani'
  | 'custom_menu'
  | 'veg_tahari'
  | 'veg_aalu_pulao'
  | 'veg_daal_chawal'
  | 'veg_kheer'
  | 'veg_custom';
type NonVegSizeKey = 'small' | 'medium' | 'large';
type ContributionMode = 'full' | 'partial';
type OccasionKey = 'mannat' | 'shukrana' | 'esal' | 'urs' | 'wellbeing' | 'other';
type PaymentTab = 'upi' | 'bank' | 'gateway' | 'cash';
type StepNumber = 1 | 2 | 3 | 4;

// Official verified Maulai Growh Foundation address & Google Maps location
const OFFICIAL_FOUNDATION_ADDRESS =
  'Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, India';
const OFFICIAL_FOUNDATION_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Hotel+Khwaja+Mahal,+Langar+Khana+Street,+Ajmer,+Rajasthan+305001';

interface DegTier {
  id: string;
  amount: number;
  devotees: number;
  badge?: 'recommended' | 'royal' | 'grand';
  sizeKey?: NonVegSizeKey;
}

interface PaymentConfig {
  razorpayEnabled: boolean;
  autoQrEnabled: boolean;
  qrAddonActive: boolean;
  internationalEnabled: boolean;
  razorpayKeyId: string;
  upi: {
    vpa: string;
    payeeName: string;
  };
  bank: {
    accountName: string;
    accountNumber: string;
    ifsc: string;
    bankName: string;
    accountType: string;
  };
  whatsappNumber: string;
}

interface BookingReceipt {
  bookingRef: string;
  paymentId: string;
  mode: PaymentTab;
  status: string;
  degType: DegType;
  normalDiet?: NormalDiet;
  degTitle: string;
  nonVegDishLabel?: string;
  nonVegSizeLabel?: string;
  degQuantity?: number;
  contributionMode: ContributionMode;
  amount: number;
  devotees: number;
  customPackageCode?: string;
  customPackageTitle?: string;
  customPackageRatePerHead?: number;
  customPackageNote?: string;
  degCategoryLabel?: string;
  occasionLabel: string;
  preferredDate?: string;
  duaNames: string;
  mediaUpdates: boolean;
  sponsorName: string;
  sponsorEmail: string;
  sponsorMobile: string;
  country: string;
  city: string;
  pan: string;
  require80G: boolean;
  specialNotes: string;
  dateTime: string;
  shahiAllotmentDeadline?: string;
  shahiAllotmentRegistered?: boolean;
  donationReceiptNumber?: string;
  receiptStatus?: string;
  receiptAccessToken?: string;
  receiptEmailSentAt?: string | null;
  receiptEmailError?: string | null;
  cashPaymentVisitDate?: string;
  cashPaymentVisitDateFormatted?: string;
  cashVerificationStatus?: 'PENDING' | 'VERIFIED';
  foundationAddress?: string;
  foundationMapsUrl?: string;
  whatsappApiStatus?: string;
  whatsappMessageText?: string;
  donorEmailStatus?: string;
}

const NONVEG_DISH_KEYS: NonVegDishKey[] = [
  'mutton_biryani',
  'mutton_korma',
  'mutton_nahari',
  'mutton_haleem',
  'chicken_biryani',
  'custom_menu',
];

const NORMAL_VEG_DISH_KEYS: NonVegDishKey[] = [
  'veg_tahari',
  'veg_aalu_pulao',
  'veg_daal_chawal',
  'veg_kheer',
  'veg_custom',
];

const NONVEG_TIERS_BY_DISH: Record<NonVegDishKey, DegTier[]> = {
  mutton_biryani: [
    { id: 'nv-mb-10', amount: 18000, devotees: 110, sizeKey: 'small' },
    { id: 'nv-mb-20', amount: 35000, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-mb-40', amount: 68000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  mutton_korma: [
    { id: 'nv-mk-10', amount: 18000, devotees: 110, sizeKey: 'small' },
    { id: 'nv-mk-20', amount: 35000, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-mk-40', amount: 68000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  mutton_nahari: [
    { id: 'nv-mn-10', amount: 18000, devotees: 110, sizeKey: 'small' },
    { id: 'nv-mn-20', amount: 35000, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-mn-40', amount: 68000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  mutton_haleem: [
    { id: 'nv-mh-10', amount: 16000, devotees: 110, sizeKey: 'small' },
    { id: 'nv-mh-20', amount: 31000, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-mh-40', amount: 60000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  chicken_biryani: [
    { id: 'nv-cb-10', amount: 11000, devotees: 110, sizeKey: 'small' },
    { id: 'nv-cb-20', amount: 21000, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-cb-40', amount: 41000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  custom_menu: [
    { id: 'nv-cm-10', amount: 18000, devotees: 110, sizeKey: 'small' },
    { id: 'nv-cm-20', amount: 35000, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-cm-40', amount: 68000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  veg_tahari: [
    { id: 'nv-vt-10', amount: 7000, devotees: 110, sizeKey: 'small' },
    { id: 'nv-vt-20', amount: 13500, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-vt-40', amount: 26000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  veg_aalu_pulao: [
    { id: 'nv-va-10', amount: 7000, devotees: 110, sizeKey: 'small' },
    { id: 'nv-va-20', amount: 13500, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-va-40', amount: 26000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  veg_daal_chawal: [
    { id: 'nv-vdc-10', amount: 5000, devotees: 110, sizeKey: 'small' },
    { id: 'nv-vdc-20', amount: 9500, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-vdc-40', amount: 18000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  veg_kheer: [
    { id: 'nv-vk-10', amount: 7500, devotees: 110, sizeKey: 'small' },
    { id: 'nv-vk-20', amount: 14500, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-vk-40', amount: 28000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
  veg_custom: [
    { id: 'nv-vcm-10', amount: 7500, devotees: 110, sizeKey: 'small' },
    { id: 'nv-vcm-20', amount: 14500, devotees: 220, badge: 'recommended', sizeKey: 'medium' },
    { id: 'nv-vcm-40', amount: 28000, devotees: 420, badge: 'grand', sizeKey: 'large' },
  ],
};

const DEG_CONFIG: Record<
  DegType,
  {
    image: string;
    capacityKg: string;
    diameterFt: string;
    tiers: DegTier[];
  }
> = {
  bari: {
    image: 'https://www.chishtiyasufifoundation.com/assets/img/deg/bigdeg.jpg',
    capacityKg: '4,800 kg',
    diameterFt: '37 ft',
    tiers: [
      { id: 'bari-15k', amount: 225000, devotees: 15000 },
      { id: 'bari-25k', amount: 375000, devotees: 25000, badge: 'recommended' },
      { id: 'bari-35k', amount: 525000, devotees: 35000, badge: 'royal' },
    ],
  },
  chhoti: {
    image: 'https://www.chishtiyasufifoundation.com/assets/img/deg/chotideg.jpg',
    capacityKg: '2,400 kg',
    diameterFt: '22 ft',
    tiers: [
      { id: 'chhoti-10k', amount: 150000, devotees: 10000 },
      { id: 'chhoti-15k', amount: 225000, devotees: 15000, badge: 'recommended' },
      { id: 'chhoti-25k', amount: 375000, devotees: 25000, badge: 'royal' },
    ],
  },
  nonveg: {
    image: '/langar1.jpg',
    capacityKg: '10–40 kg',
    diameterFt: 'Langar Deg',
    tiers: NONVEG_TIERS_BY_DISH.mutton_biryani,
  },
};

const PARTIAL_PRESETS = [5100, 11000, 21000, 51000];
const NONVEG_PARTIAL_PRESETS = [2100, 5100, 11000, 21000];

const cleanRazorpayKey = (raw: unknown): string => {
  const k = String(raw || '').trim();
  if (!k || k.includes('YOUR_') || k.includes('MY_')) return '';
  return k;
};

const ENV_RAZORPAY_KEY_ID = cleanRazorpayKey(import.meta.env.VITE_RAZORPAY_KEY_ID);

const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  razorpayEnabled: Boolean(ENV_RAZORPAY_KEY_ID),
  autoQrEnabled: Boolean(ENV_RAZORPAY_KEY_ID),
  qrAddonActive: false,
  internationalEnabled: false,
  razorpayKeyId: ENV_RAZORPAY_KEY_ID,
  upi: {
    vpa: 'syedgggurdezi@okicici',
    payeeName: 'Shah Sufi Syed Gous Gaznavi Gurdezi',
  },
  bank: {
    accountName: 'SYED GHOUS GHAZNAVI GURDEZI',
    accountNumber: '768401500538',
    ifsc: 'ICIC0007684',
    bankName: 'ICICI BANK',
    accountType: 'Savings Account',
  },
  whatsappNumber: '919680872049',
};

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

async function fetchJsonWithFallback(
  urls: string[],
  init?: RequestInit
): Promise<{ res: Response; data: any } | null> {
  for (const url of urls) {
    try {
      const res = await fetch(url, init);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) continue;
      const data = await res.json();
      return { res, data };
    } catch {
      // Try next endpoint
    }
  }
  return null;
}

const OCCASION_KEYS: OccasionKey[] = [
  'mannat',
  'shukrana',
  'esal',
  'urs',
  'wellbeing',
  'other',
];

function formatInr(amount: number): string {
  return `₹${new Intl.NumberFormat('en-IN').format(Math.max(0, Math.round(amount)))}`;
}

function formatCount(count: number): string {
  return new Intl.NumberFormat('en-IN').format(Math.max(0, Math.round(count)));
}

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatOfflineVisitDateForLang(isoDate: string | undefined, lang: string, fallback?: string): string {
  const clean = String(isoDate || '').trim();
  const match = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return fallback || clean;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = String(Number(match[3])).padStart(2, '0');
  if (lang === 'ur') {
    const urMonths = [
      'جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون',
      'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر',
    ];
    return `${day} ${urMonths[monthIdx] || ''} ${year}`;
  }
  if (lang === 'hi') {
    const hiMonths = [
      'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
      'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
    ];
    return `${day} ${hiMonths[monthIdx] || ''} ${year}`;
  }
  return fallback || clean;
}

const OFFLINE_CASH_COPY = {
  en: {
    tabLabel: 'Offline Cash',
    bannerHeading: 'Offline Cash Payment at Maulai Growh Foundation',
    bannerBodyBeforeStatus: 'Register your Deg booking now with status ',
    statusBadgeCode: 'OFFLINE_PAYMENT_PENDING',
    bannerBodyAfterStatus:
      ' and visit Maulai Growh Foundation in person to complete the cash payment. Your booking will be marked as paid and your official receipt will be issued only after authorized Foundation staff verifies the cash payment.',
    visitDateLabel: 'Aap Foundation mein cash payment kis date ko karenge?',
    visitDateHelperBeforeNot:
      'Select today or an upcoming date when you plan to visit the Foundation and submit cash. This is only your planned cash payment visit date and is ',
    visitDateHelperNotWord: 'not',
    visitDateHelperAfterNot: ' the Deg service date or Shahi Deg allotment date.',
    errVisitDateRequired:
      'Please select the date for "Aap Foundation mein cash payment kis date ko karenge?".',
    errVisitDatePast:
      'Past dates are not allowed. Please choose today or an upcoming date for your cash payment visit.',
    errSubmitFailed: 'Could not register offline cash booking right now. Please try again.',
    errNetwork: 'Network error while registering offline cash booking. Please try again.',
    officialAddressHeading: 'Official Foundation Address',
    officialAddressText: OFFICIAL_FOUNDATION_ADDRESS,
    expectedCashAmountLabel: 'Expected Cash Amount:',
    openMapsBtn: 'Open in Google Maps',
    viewMapsBtn: 'View on Google Maps',
    submittingBtn: 'Registering Offline Cash Booking...',
    confirmBtn: 'Confirm Offline Cash Booking Request',
    pendingKicker: 'OFFLINE PAYMENT PENDING · CASH VERIFICATION REQUIRED',
    pendingTitle: 'Deg Booking Request Registered (Cash Pending)',
    pendingSubtitle:
      'Assalamu Alaikum {name}, your Deg booking request has been registered. Please visit Maulai Growh Foundation on your selected date to complete your cash payment.',
    expectedCashPendingLabel: 'Expected Cash Amount (Pending)',
    cashStatusBoxHeading: 'Cash Payment Status: Pending Verification (OFFLINE_PAYMENT_PENDING)',
    cashStatusBoxBodyBeforePaid: 'Your booking will be marked as ',
    cashStatusBoxPaidWord: 'PAID',
    cashStatusBoxBodyMiddle: ' and your official PDF receipt will be issued ',
    cashStatusBoxStaffBold: 'only after authorized Foundation staff verifies your cash payment',
    cashStatusBoxBodyAfter: ' in person.',
    cashStatusShahiNote:
      ' For Shahi Deg bookings, the 24-hour Shahi Deg date allotment process starts only after cash payment is verified.',
    plannedVisitDateHeading: 'Planned Cash Payment Visit Date',
    plannedVisitDateNote:
      'Planned visit date for cash payment only (not a Deg service or Shahi Deg allotment date).',
    foundationAddressHeading: 'Maulai Growh Foundation Address',
    whatsappSentBefore:
      'Official WhatsApp booking confirmation with the Foundation address and your planned visit date has been sent to ',
    whatsappSentAfter: '.',
    modeCashLabel: 'Offline Cash Payment at Foundation',
    rowCashStatusLabel: 'Cash Payment Status',
    rowCashStatusVal: 'Pending (OFFLINE_PAYMENT_PENDING)',
    rowVisitDateLabel: 'Planned Cash Visit Date',
    rowAddressLabel: 'Foundation Address',
    openWhatsappSummaryBtn: 'Open WhatsApp Booking Summary',
  },
  hi: {
    tabLabel: 'ऑफ़लाइन नकद',
    bannerHeading: 'मौलाई ग्रोह फ़ाउंडेशन कार्यालय में ऑफ़लाइन नकद भुगतान',
    bannerBodyBeforeStatus: 'अपनी देग बुकिंग अभी दर्ज करें (स्थिति: ',
    statusBadgeCode: 'नकद भुगतान लंबित',
    bannerBodyAfterStatus:
      ') और नकद भुगतान पूर्ण करने हेतु मौलाई ग्रोह फ़ाउंडेशन कार्यालय पधारें। फ़ाउंडेशन के अधिकृत कर्मचारियों द्वारा नकद भुगतान सत्यापित किए जाने के पश्चात ही आपकी बुकिंग को भुगतान पूर्ण चिह्नित किया जाएगा और आधिकारिक रसीद जारी की जाएगी।',
    visitDateLabel: 'आप फ़ाउंडेशन में नकद भुगतान किस तिथि को करेंगे?',
    visitDateHelperBeforeNot:
      'आज या आने वाली वह तिथि चुनें जब आप फ़ाउंडेशन कार्यालय आकर नकद भुगतान जमा करना चाहते हैं। यह केवल नकद भुगतान हेतु आपकी संभावित आगमन तिथि है — इसे देग सेवा या शाही देग आवंटन की तिथि ',
    visitDateHelperNotWord: 'नहीं',
    visitDateHelperAfterNot: ' समझा जाए।',
    errVisitDateRequired:
      'कृपया "आप फ़ाउंडेशन में नकद भुगतान किस तिथि को करेंगे?" के लिए तिथि चुनें।',
    errVisitDatePast:
      'बीती हुई तिथियाँ मान्य नहीं हैं। कृपया नकद भुगतान आगमन हेतु आज या आने वाली तिथि चुनें।',
    errSubmitFailed: 'इस समय ऑफ़लाइन नकद बुकिंग दर्ज नहीं हो सकी। कृपया पुनः प्रयास करें।',
    errNetwork: 'ऑफ़लाइन नकद बुकिंग दर्ज करते समय नेटवर्क त्रुटि हुई। कृपया पुनः प्रयास करें।',
    officialAddressHeading: 'फ़ाउंडेशन का आधिकारिक पता',
    officialAddressText: 'होटल ख़्वाजा महल, लंगर ख़ाना स्ट्रीट, अजमेर, राजस्थान 305001, भारत',
    expectedCashAmountLabel: 'अपेक्षित नकद राशि:',
    openMapsBtn: 'गूगल मैप्स में खोलें',
    viewMapsBtn: 'गूगल मैप्स पर देखें',
    submittingBtn: 'ऑफ़लाइन नकद बुकिंग दर्ज की जा रही है...',
    confirmBtn: 'ऑफ़लाइन नकद बुकिंग अनुरोध की पुष्टि करें',
    pendingKicker: 'ऑफ़लाइन भुगतान लंबित · नकद सत्यापन शेष',
    pendingTitle: 'देग बुकिंग अनुरोध दर्ज हो गया (नकद भुगतान लंबित)',
    pendingSubtitle:
      'अस्सलामु अलैकुम {name}, आपका देग बुकिंग अनुरोध दर्ज कर लिया गया है। कृपया नकद भुगतान पूर्ण करने हेतु अपनी चुनी हुई तिथि पर मौलाई ग्रोह फ़ाउंडेशन कार्यालय पधारें।',
    expectedCashPendingLabel: 'अपेक्षित नकद राशि (लंबित)',
    cashStatusBoxHeading: 'नकद भुगतान स्थिति: सत्यापन लंबित (कार्यालय सत्यापन शेष)',
    cashStatusBoxBodyBeforePaid: 'आपकी बुकिंग को ',
    cashStatusBoxPaidWord: 'भुगतान पूर्ण (PAID)',
    cashStatusBoxBodyMiddle: ' चिह्नित किया जाएगा और आधिकारिक पीडीएफ रसीद ',
    cashStatusBoxStaffBold: 'फ़ाउंडेशन के अधिकृत कर्मचारियों द्वारा नकद भुगतान सत्यापित किए जाने के पश्चात ही',
    cashStatusBoxBodyAfter: ' जारी की जाएगी।',
    cashStatusShahiNote:
      ' शाही देग बुकिंग के लिए, 24 घंटे की शाही देग तिथि आवंटन प्रक्रिया नकद भुगतान सत्यापन के पश्चात ही प्रारंभ होगी।',
    plannedVisitDateHeading: 'नकद भुगतान हेतु निर्धारित आगमन तिथि',
    plannedVisitDateNote:
      'यह केवल नकद भुगतान हेतु संभावित आगमन तिथि है (देग सेवा या शाही देग आवंटन की तिथि नहीं)।',
    foundationAddressHeading: 'मौलाई ग्रोह फ़ाउंडेशन का पता',
    whatsappSentBefore:
      'फ़ाउंडेशन के पते और आपकी निर्धारित आगमन तिथि के साथ आधिकारिक व्हाट्सएप बुकिंग पुष्टि संदेश आपके नंबर ',
    whatsappSentAfter: ' पर भेज दिया गया है।',
    modeCashLabel: 'फ़ाउंडेशन कार्यालय में ऑफ़लाइन नकद भुगतान',
    rowCashStatusLabel: 'नकद भुगतान स्थिति',
    rowCashStatusVal: 'लंबित (कार्यालय सत्यापन शेष)',
    rowVisitDateLabel: 'नकद भुगतान आगमन तिथि',
    rowAddressLabel: 'फ़ाउंडेशन का पता',
    openWhatsappSummaryBtn: 'व्हाट्सएप पर बुकिंग सारांश खोलें',
  },
  ur: {
    tabLabel: 'نقد ادائیگی',
    bannerHeading: 'مولائی گروہ فاؤنڈیشن میں نقد ادائیگی',
    bannerBodyBeforeStatus: 'اپنی دیگ بکنگ ابھی درج کروائیں (حیثیت: ',
    statusBadgeCode: 'نقد ادائیگی زیرِ التواء',
    bannerBodyAfterStatus:
      ') اور نقد ادائیگی مکمل کرنے کے لیے مولائی گروہ فاؤنڈیشن تشریف لائیں۔ فاؤنڈیشن کے مجاز عملے کی جانب سے نقد ادائیگی کی تصدیق کے بعد ہی آپ کی بکنگ کو ادا شدہ قرار دیا جائے گا اور باضابطہ رسید جاری کی جائے گی۔',
    visitDateLabel: 'آپ فاؤنڈیشن میں نقد ادائیگی کس تاریخ کو کریں گے؟',
    visitDateHelperBeforeNot:
      'آج یا آنے والی وہ تاریخ منتخب کریں جب آپ فاؤنڈیشن تشریف لا کر نقد ادائیگی جمع کرانا چاہتے ہیں۔ یہ صرف نقد ادائیگی کے لیے مقررہ تاریخِ آمد ہے — یہ دیگ پکنے یا شاہی دیگ کی الاٹمنٹ کی تاریخ ',
    visitDateHelperNotWord: 'نہیں',
    visitDateHelperAfterNot: ' ہے۔',
    errVisitDateRequired:
      'براہِ کرم "آپ فاؤنڈیشن میں نقد ادائیگی کس تاریخ کو کریں گے؟" کے لیے تاریخ منتخب کریں۔',
    errVisitDatePast:
      'گزری ہوئی تاریخوں کی اجازت نہیں ہے۔ براہِ کرم نقد ادائیگی کے لیے آج یا آنے والی تاریخ منتخب کریں۔',
    errSubmitFailed: 'اس وقت نقد ادائیگی کی بکنگ درج نہیں ہو سکی۔ براہِ کرم دوبارہ کوشش کریں۔',
    errNetwork: 'نقد ادائیگی کی بکنگ درج کرتے وقت نیٹ ورک کا مسئلہ پیش آیا۔ براہِ کرم دوبارہ کوشش کریں۔',
    officialAddressHeading: 'فاؤنڈیشن کا باضابطہ پتہ',
    officialAddressText: 'ہوٹل خواجہ محل، لنگر خانہ اسٹریٹ، اجمیر، راجستھان 305001، بھارت',
    expectedCashAmountLabel: 'متوقع نقد رقم:',
    openMapsBtn: 'گوگل میپس پر کھولیں',
    viewMapsBtn: 'گوگل میپس پر دیکھیں',
    submittingBtn: 'نقد ادائیگی کی بکنگ درج کی جا رہی ہے...',
    confirmBtn: 'نقد ادائیگی بکنگ درخواست کی تصدیق کریں',
    pendingKicker: 'نقد ادائیگی زیرِ التواء · دفتری تصدیق باقی',
    pendingTitle: 'دیگ بکنگ کی درخواست درج ہو گئی (نقد ادائیگی باقی)',
    pendingSubtitle:
      'السلام علیکم {name}، آپ کی دیگ بکنگ کی درخواست درج کر لی گئی ہے۔ براہِ کرم نقد ادائیگی مکمل کرنے کے لیے مقررہ تاریخ پر مولائی گروہ فاؤنڈیشن تشریف لائیں۔',
    expectedCashPendingLabel: 'متوقع نقد رقم (زیرِ التواء)',
    cashStatusBoxHeading: 'نقد ادائیگی کی حیثیت: زیرِ التواء (دفتری تصدیق باقی)',
    cashStatusBoxBodyBeforePaid: 'آپ کی بکنگ کو ',
    cashStatusBoxPaidWord: 'ادا شدہ (PAID)',
    cashStatusBoxBodyMiddle: ' قرار دیا جائے گا اور باضابطہ پی ڈی ایف رسید ',
    cashStatusBoxStaffBold: 'فاؤنڈیشن کے مجاز عملے کی جانب سے بالمشافہ نقد ادائیگی کی تصدیق کے بعد ہی',
    cashStatusBoxBodyAfter: ' جاری کی جائے گی۔',
    cashStatusShahiNote:
      ' شاہی دیگ بکنگ کے لیے 24 گھنٹوں کے اندر تاریخ الاٹمنٹ کا عمل نقد ادائیگی کی تصدیق کے بعد شروع ہوگا۔',
    plannedVisitDateHeading: 'نقد ادائیگی کے لیے مقررہ تاریخِ آمد',
    plannedVisitDateNote:
      'یہ صرف نقد ادائیگی کے لیے تشریف لانے کی تاریخ ہے (دیگ پکنے یا شاہی دیگ کی الاٹمنٹ کی تاریخ نہیں)۔',
    foundationAddressHeading: 'مولائی گروہ فاؤنڈیشن کا پتہ',
    whatsappSentBefore:
      'فاؤنڈیشن کے پتے اور آپ کی مقررہ تاریخِ آمد کے ساتھ باضابطہ واٹس ایپ تصدیقی پیغام آپ کے نمبر ',
    whatsappSentAfter: ' پر ارسال کر دیا گیا ہے۔',
    modeCashLabel: 'فاؤنڈیشن میں نقد ادائیگی',
    rowCashStatusLabel: 'نقد ادائیگی کی حیثیت',
    rowCashStatusVal: 'زیرِ التواء (دفتری تصدیق باقی)',
    rowVisitDateLabel: 'نقد ادائیگی کی تاریخِ آمد',
    rowAddressLabel: 'فاؤنڈیشن کا پتہ',
    openWhatsappSummaryBtn: 'واٹس ایپ پر بکنگ کی تفصیل کھولیں',
  },
  ro: {
    tabLabel: 'Offline Cash',
    bannerHeading: 'Maulai Growh Foundation Office mein Offline Cash Payment',
    bannerBodyBeforeStatus: 'Apni Deg booking abhi darj karwayein (status: ',
    statusBadgeCode: 'OFFLINE_PAYMENT_PENDING',
    bannerBodyAfterStatus:
      ') aur cash payment mukammal karne ke liye Maulai Growh Foundation office tashreef layein. Foundation ke staff ki jaanib se cash tasdeeq hone ke baad hi aapki booking PAID mark hogi aur official receipt jari ki jayegi.',
    visitDateLabel: 'Aap Foundation mein cash payment kis date ko karenge?',
    visitDateHelperBeforeNot:
      'Aaj ya aane wali woh tareekh chunein jab aap Foundation office aakar cash jama karwana chahte hain. Yeh sirf cash payment ke liye aane ki tareekh hai — Deg pakne ya Shahi Deg allotment ki tareekh ',
    visitDateHelperNotWord: 'nahi',
    visitDateHelperAfterNot: ' hai.',
    errVisitDateRequired:
      'Barae karam "Aap Foundation mein cash payment kis date ko karenge?" ke liye tareekh chunein.',
    errVisitDatePast:
      'Guzri hui tareekh qabil-e-qubool nahi hai. Barae karam cash payment ke liye aaj ya aane wali tareekh chunein.',
    errSubmitFailed: 'Is waqt offline cash booking darj nahi ho saki. Barae karam dobara koshish karein.',
    errNetwork: 'Offline cash booking darj karte waqt network kharabi aayi. Barae karam dobara koshish karein.',
    officialAddressHeading: 'Foundation ka Official Pata',
    officialAddressText: OFFICIAL_FOUNDATION_ADDRESS,
    expectedCashAmountLabel: 'Mutawaqqa Cash Raqam:',
    openMapsBtn: 'Google Maps mein Kholein',
    viewMapsBtn: 'Google Maps par Dekhein',
    submittingBtn: 'Offline Cash booking darj ho rahi hai...',
    confirmBtn: 'Offline Cash Booking Darkhwast Confirm Karein',
    pendingKicker: 'OFFLINE PAYMENT PENDING · CASH TASDEEQ BAAQI',
    pendingTitle: 'Deg Booking Darkhwast Darj Ho Gayi (Cash Baaqi)',
    pendingSubtitle:
      'Assalamu Alaikum {name}, aapki Deg booking darkhwast darj kar li gayi hai. Barae karam cash payment mukammal karne ke liye chuni hui tareekh par Maulai Growh Foundation tashreef layein.',
    expectedCashPendingLabel: 'Mutawaqqa Cash Raqam (Pending)',
    cashStatusBoxHeading: 'Cash Payment Status: Tasdeeq Baaqi (OFFLINE_PAYMENT_PENDING)',
    cashStatusBoxBodyBeforePaid: 'Aapki booking ko ',
    cashStatusBoxPaidWord: 'PAID',
    cashStatusBoxBodyMiddle: ' mark kiya jayega aur official PDF receipt ',
    cashStatusBoxStaffBold: 'Foundation ke staff dwara rubaru cash tasdeeq hone ke baad hi',
    cashStatusBoxBodyAfter: ' jari ki jayegi.',
    cashStatusShahiNote:
      ' Shahi Deg booking ke liye 24 ghante mein tareekh allotment ka amal cash payment tasdeeq hone ke baad shuru hoga.',
    plannedVisitDateHeading: 'Cash Payment ke Liye Muqarrar Tareekh',
    plannedVisitDateNote:
      'Yeh sirf cash payment ke liye aane ki tareekh hai (Deg pakne ya Shahi Deg allotment ki tareekh nahi).',
    foundationAddressHeading: 'Maulai Growh Foundation ka Pata',
    whatsappSentBefore:
      'Foundation ke pate aur aapki aane ki tareekh ke saath official WhatsApp booking tasdeeq paigham aapke number ',
    whatsappSentAfter: ' par bhej diya gaya hai.',
    modeCashLabel: 'Foundation Office mein Offline Cash Payment',
    rowCashStatusLabel: 'Cash Payment Status',
    rowCashStatusVal: 'Pending (OFFLINE_PAYMENT_PENDING)',
    rowVisitDateLabel: 'Cash Payment Aane ki Tareekh',
    rowAddressLabel: 'Foundation ka Pata',
    openWhatsappSummaryBtn: 'WhatsApp par Booking Khulasa Kholein',
  },
} as const;

export function DegBookingPage() {
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const bt = degBookingTranslations[language] || degBookingTranslations.en;
  const dt = donationTranslations[language] || donationTranslations.en;
  const oct = OFFLINE_CASH_COPY[language as keyof typeof OFFLINE_CASH_COPY] || OFFLINE_CASH_COPY.en;

  const rawDegParam = searchParams.get('deg');
  const rawDietParam = searchParams.get('diet');
  const initialDeg: DegType =
    rawDegParam === 'chhoti'
      ? 'chhoti'
      : rawDegParam === 'nonveg' || rawDegParam === 'normal'
      ? 'nonveg'
      : 'bari';
  const initialDiet: NormalDiet = rawDietParam === 'veg' ? 'veg' : 'nonveg';
  const initialNormalDish: NonVegDishKey =
    initialDiet === 'veg' ? 'veg_tahari' : 'mutton_biryani';
  const [step, setStep] = useState<StepNumber>(1);
  const [degType, setDegType] = useState<DegType>(initialDeg);
  const [normalDiet, setNormalDiet] = useState<NormalDiet>(initialDiet);
  const [nonVegDish, setNonVegDish] = useState<NonVegDishKey>(initialNormalDish);
  const [degQuantity, setDegQuantity] = useState<number>(1);
  const [contributionMode, setContributionMode] = useState<ContributionMode>('full');
  const [selectedTierId, setSelectedTierId] = useState<string>(
    initialDeg === 'nonveg'
      ? NONVEG_TIERS_BY_DISH[initialNormalDish][1].id
      : DEG_CONFIG[initialDeg].tiers[0].id
  );
  const [customAmount, setCustomAmount] = useState<string>(
    initialDeg === 'nonveg' ? '5100' : '21000'
  );
  const [packageCodeInput, setPackageCodeInput] = useState<string>('');
  const [unlockedPackage, setUnlockedPackage] = useState<CustomPackageRecord | null>(null);
  const [packageLoading, setPackageLoading] = useState<boolean>(false);
  const [packageError, setPackageError] = useState<string>('');

  const [occasion, setOccasion] = useState<OccasionKey>('mannat');
  const [preferredDate, setPreferredDate] = useState<string>('');
  const [flexibleDate, setFlexibleDate] = useState<boolean>(true);
  const [duaNames, setDuaNames] = useState<string>('');
  const [mediaUpdates, setMediaUpdates] = useState<boolean>(true);

  const [sponsorName, setSponsorName] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>('+91');
  const [mobile, setMobile] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [country, setCountry] = useState<string>('India');
  const [city, setCity] = useState<string>('');
  const [pan, setPan] = useState<string>('');
  const [require80G, setRequire80G] = useState<boolean>(false);
  const [specialNotes, setSpecialNotes] = useState<string>('');

  const [paymentTab, setPaymentTab] = useState<PaymentTab>('upi');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(DEFAULT_PAYMENT_CONFIG);
  const [qrLoadError, setQrLoadError] = useState<boolean>(false);
  const [degImageError, setDegImageError] = useState<Record<DegType, boolean>>({
    bari: false,
    chhoti: false,
    nonveg: false,
  });

  const [step1Error, setStep1Error] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({});
  const [emailSuggestion, setEmailSuggestion] = useState<string>('');
  const [step2BannerError, setStep2BannerError] = useState<string>('');
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [paymentError, setPaymentError] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [liveQr, setLiveQr] = useState<{
    qrId: string;
    imageUrl: string;
    closeBy: number;
    receiptNumber: string;
    statusToken: string;
  } | null>(null);
  const [liveQrLoading, setLiveQrLoading] = useState<boolean>(false);
  const [liveQrExpired, setLiveQrExpired] = useState<boolean>(false);
  const [liveQrFallback, setLiveQrFallback] = useState<boolean>(false);
  const [liveQrRemainingSec, setLiveQrRemainingSec] = useState<number>(0);
  const liveQrRef = useRef<{
    qrId: string;
    imageUrl: string;
    closeBy: number;
    receiptNumber: string;
    statusToken: string;
  } | null>(null);
  const [receipt, setReceipt] = useState<BookingReceipt | null>(null);
  const [directUtr, setDirectUtr] = useState<string>('');
  const [isSubmittingDirect, setIsSubmittingDirect] = useState<boolean>(false);
  const [cashPaymentVisitDate, setCashPaymentVisitDate] = useState<string>('');
  const [cashVisitDateError, setCashVisitDateError] = useState<string>('');
  const [isSubmittingCash, setIsSubmittingCash] = useState<boolean>(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);
  const [isResendingEmail, setIsResendingEmail] = useState<boolean>(false);
  const [resendEmailFeedback, setResendEmailFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Sync with query params if user navigates directly with ?deg=... or ?mode=...
  useEffect(() => {
    const paramDeg = searchParams.get('deg');
    const paramDiet = searchParams.get('diet');
    if (paramDeg === 'bari' || paramDeg === 'chhoti' || paramDeg === 'nonveg' || paramDeg === 'normal') {
      const resolvedDeg: DegType = paramDeg === 'normal' ? 'nonveg' : paramDeg;
      setDegType(resolvedDeg);
      if (resolvedDeg === 'nonveg') {
        const nextDiet: NormalDiet = paramDiet === 'veg' ? 'veg' : normalDiet;
        if (paramDiet === 'veg' || paramDiet === 'nonveg') {
          setNormalDiet(paramDiet);
        }
        const fallbackDish: NonVegDishKey = nextDiet === 'veg' ? 'veg_tahari' : 'mutton_biryani';
        setSelectedTierId((prev) =>
          prev.startsWith('nv-') ? prev : NONVEG_TIERS_BY_DISH[fallbackDish][1].id
        );
      } else {
        setSelectedTierId((prev) =>
          prev.startsWith(resolvedDeg) ? prev : DEG_CONFIG[resolvedDeg].tiers[0].id
        );
      }
    }
    if (searchParams.get('mode') === 'full') {
      setContributionMode('full');
    }
  }, [searchParams]);

  // Load live foundation payment config (exact same endpoint & flags as General Donations)
  useEffect(() => {
    let active = true;
    const loadConfig = async () => {
      const result = await fetchJsonWithFallback([
        '/api/donations/config',
        '/.netlify/functions/donations-config',
      ]);
      if (active && result?.res.ok && result.data) {
        const data = result.data;
        setPaymentConfig({
          razorpayEnabled: Boolean(data.razorpayEnabled),
          autoQrEnabled: Boolean(data.autoQrEnabled ?? data.razorpayEnabled),
          qrAddonActive: Boolean(data.qrAddonActive),
          internationalEnabled: Boolean(data.internationalEnabled),
          razorpayKeyId: cleanRazorpayKey(data.razorpayKeyId || ENV_RAZORPAY_KEY_ID),
          upi: {
            vpa: data.upi?.id || data.upi?.vpa || DEFAULT_PAYMENT_CONFIG.upi.vpa,
            payeeName: data.upi?.payeeName || DEFAULT_PAYMENT_CONFIG.upi.payeeName,
          },
          bank: {
            accountName:
              data.bank?.accountHolder ||
              data.bank?.accountName ||
              DEFAULT_PAYMENT_CONFIG.bank.accountName,
            accountNumber: data.bank?.accountNumber || DEFAULT_PAYMENT_CONFIG.bank.accountNumber,
            ifsc: data.bank?.ifsc || DEFAULT_PAYMENT_CONFIG.bank.ifsc,
            bankName: data.bank?.bankName || DEFAULT_PAYMENT_CONFIG.bank.bankName,
            accountType: data.bank?.accountType || DEFAULT_PAYMENT_CONFIG.bank.accountType,
          },
          whatsappNumber:
            data.whatsapp || data.whatsappNumber || DEFAULT_PAYMENT_CONFIG.whatsappNumber,
        });
      }
    };
    loadConfig();
    return () => {
      active = false;
    };
  }, []);

  const selectedDegSpec = DEG_CONFIG[degType];
  const isNonVeg = degType === 'nonveg';
  const isNormalVeg = isNonVeg && normalDiet === 'veg';
  const activeNormalDishKeys = isNormalVeg ? NORMAL_VEG_DISH_KEYS : NONVEG_DISH_KEYS;

  const selectedDegTiers = useMemo(() => {
    return isNonVeg ? NONVEG_TIERS_BY_DISH[nonVegDish] : selectedDegSpec.tiers;
  }, [isNonVeg, nonVegDish, selectedDegSpec]);

  const activeTier = useMemo(() => {
    return (
      selectedDegTiers.find((tier) => tier.id === selectedTierId) ||
      selectedDegTiers[0]
    );
  }, [selectedDegTiers, selectedTierId]);

  const parsedCustomAmount = useMemo(() => {
    const num = Number(String(customAmount || '').replace(/[^0-9]/g, ''));
    return Number.isFinite(num) ? num : 0;
  }, [customAmount]);

  const effectiveQuantity = unlockedPackage
    ? 1
    : isNonVeg && contributionMode === 'full'
    ? degQuantity
    : 1;
  const standardAmount =
    contributionMode === 'full' ? activeTier.amount * effectiveQuantity : parsedCustomAmount;
  const activeAmount = unlockedPackage ? unlockedPackage.totalAmount : standardAmount;
  const nonVegPerPersonDivisor = isNormalVeg
    ? 65
    : nonVegDish === 'chicken_biryani'
    ? 120
    : nonVegDish === 'mutton_haleem'
    ? 150
    : 180;
  const activeDevotees = unlockedPackage
    ? unlockedPackage.devoteesCount
    : contributionMode === 'full'
    ? activeTier.devotees * effectiveQuantity
    : activeAmount >= 150
    ? Math.max(1, Math.floor(activeAmount / (isNonVeg ? nonVegPerPersonDivisor : 15)))
    : 0;

  const pkgCopy = useMemo(() => {
    if (language === 'ur') {
      return {
        label: 'کیا آپ کے پاس فاؤنڈیشن کا خصوصی پیکیج کوڈ ہے؟',
        placeholder: 'پیکیج کوڈ درج کریں مثلاً MGF-8472',
        unlockBtn: 'پیکیج کھولیں',
        unlockingBtn: 'جانچ...',
        removeBtn: 'معیاری پیکیج پر واپس جائیں',
        unlockedKicker: 'خصوصی پیکیج منتخب ہو گیا',
        ratePerHeadSuffix: '/فی کس',
        summaryPackageCodeLabel: 'خصوصی پیکیج',
        emptyErr: 'براہ کرم پیکیج کوڈ درج کریں۔',
        networkErr: 'پیکیج کوڈ کی تصدیق نہیں ہو سکی۔ دوبارہ کوشش کریں۔',
        degLabels: {
          bari: 'بڑی شاہی دیگ',
          chhoti: 'چھوٹی شاہی دیگ',
          normal_veg: 'جنرل دیگ — ویج',
          normal_nonveg: 'جنرل دیگ — نان ویج',
        },
      };
    }
    if (language === 'hi') {
      return {
        label: 'क्या आपके पास फ़ाउंडेशन का विशेष पैकेज कोड है?',
        placeholder: 'पैकेज कोड दर्ज करें जैसे MGF-8472',
        unlockBtn: 'पैकेज अनलॉक करें',
        unlockingBtn: 'जाँच...',
        removeBtn: 'सामान्य पैकेज चुनें',
        unlockedKicker: 'विशेष पैकेज अनलॉक व चयनित',
        ratePerHeadSuffix: '/व्यक्ति',
        summaryPackageCodeLabel: 'विशेष पैकेज',
        emptyErr: 'कृपया पैकेज कोड दर्ज करें।',
        networkErr: 'पैकेज कोड सत्यापित नहीं हो सका। पुनः प्रयास करें।',
        degLabels: {
          bari: 'बड़ी शाही देग',
          chhoti: 'छोटी शाही देग',
          normal_veg: 'जनरल देग — वेज',
          normal_nonveg: 'जनरल देग — नॉन-वेज',
        },
      };
    }
    if (language === 'ro') {
      return {
        label: 'Kya aapke paas Foundation ka Special Package Code hai?',
        placeholder: 'Package code darj karein jaise MGF-8472',
        unlockBtn: 'Package Unlock Karein',
        unlockingBtn: 'Jaanch ho rahi hai...',
        removeBtn: 'Aam Packages par Wapas Jayein',
        unlockedKicker: 'Special Package Unlock aur Muntakhab Ho Gaya',
        ratePerHeadSuffix: '/fard',
        summaryPackageCodeLabel: 'Special Package',
        emptyErr: 'Barae karam package code darj karein.',
        networkErr: 'Package code tasdeeq nahi ho saka. Dobara koshish karein.',
        degLabels: {
          bari: 'Bari Shahi Deg',
          chhoti: 'Chhoti Shahi Deg',
          normal_veg: 'Aam Deg — Veg',
          normal_nonveg: 'Aam Deg — Non-Veg',
        },
      };
    }
    return {
      label: 'Have a Foundation Special Package Code?',
      placeholder: 'Enter package code e.g. MGF-8472',
      unlockBtn: 'Unlock Package',
      unlockingBtn: 'Checking...',
      removeBtn: 'Switch to Standard Packages',
      unlockedKicker: 'Special Package Unlocked & Selected',
      ratePerHeadSuffix: '/head',
      summaryPackageCodeLabel: 'Special Package',
      emptyErr: 'Please enter a package code.',
      networkErr: 'Could not verify package code. Please try again.',
      degLabels: {
        bari: 'Bari Shahi Deg',
        chhoti: 'Chhoti Shahi Deg',
        normal_veg: 'General Deg — Veg',
        normal_nonveg: 'General Deg — Non-Veg',
      },
    };
  }, [language]);

  const unlockCustomPackageWithServer = async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!clean) {
      setPackageError(pkgCopy.emptyErr);
      return;
    }
    setPackageLoading(true);
    setPackageError('');
    try {
      const res = await fetch('/api/shahi-deg/custom-packages/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean }),
      });
      const data = await res.json();
      if (!res.ok || !data?.valid || !data?.customPackage) {
        setUnlockedPackage(null);
        setPackageError(data?.error || pkgCopy.networkErr);
        return;
      }
      const pkg: CustomPackageRecord = data.customPackage;
      setUnlockedPackage(pkg);
      setPackageCodeInput(pkg.code);
      setPackageError('');
      setStep1Error('');
      setContributionMode('full');
      setDegQuantity(1);
      if (pkg.degCategory === 'bari') {
        setDegType('bari');
        setSelectedTierId(DEG_CONFIG.bari.tiers[0].id);
      } else if (pkg.degCategory === 'chhoti') {
        setDegType('chhoti');
        setSelectedTierId(DEG_CONFIG.chhoti.tiers[0].id);
      } else if (pkg.degCategory === 'normal_veg') {
        setDegType('nonveg');
        setNormalDiet('veg');
        setNonVegDish('veg_tahari');
        setSelectedTierId(NONVEG_TIERS_BY_DISH.veg_tahari[1].id);
      } else {
        setDegType('nonveg');
        setNormalDiet('nonveg');
        setNonVegDish('mutton_biryani');
        setSelectedTierId(NONVEG_TIERS_BY_DISH.mutton_biryani[1].id);
      }
    } catch {
      setPackageError(pkgCopy.networkErr);
    } finally {
      setPackageLoading(false);
    }
  };

  // Auto-unlock special package if user opens a direct WhatsApp link (?pkg=CODE)
  const autoUnlockAttemptedRef = useRef<string>('');
  useEffect(() => {
    const paramPkg = String(searchParams.get('pkg') || '').trim();
    if (paramPkg && autoUnlockAttemptedRef.current !== paramPkg) {
      autoUnlockAttemptedRef.current = paramPkg;
      setPackageCodeInput(paramPkg.toUpperCase());
      void unlockCustomPackageWithServer(paramPkg);
    }
  }, [searchParams]);

  const selectedDegTitle =
    degType === 'bari'
      ? bt.bariDegName
      : degType === 'chhoti'
      ? bt.chhotiDegName
      : isNormalVeg
      ? bt.normalVegDegName
      : bt.normalNonVegDegName;
  const selectedNonVegDishLabel = bt.nonVegDishes[nonVegDish].name;
  const selectedNonVegSizeLabel = activeTier.sizeKey
    ? bt.nonVegSizes[activeTier.sizeKey]
    : bt.nonVegSizes.medium;
  const degQtyUnit = degQuantity === 1 ? bt.degUnitSingular : bt.degUnitPlural;
  const activePartialPresets = isNonVeg ? NONVEG_PARTIAL_PRESETS : PARTIAL_PRESETS;

  const selectedOccasionLabel = bt.occasions[occasion];
  const displayDate = flexibleDate || !preferredDate ? bt.flexibleDateValue : preferredDate;
  const citySuggestions = useMemo(() => getCitiesForCountry(country), [country]);
  const mobileMaxLen = useMemo(() => getMobileMaxLength(countryCode), [countryCode]);

  const fontHeading = isUrdu
    ? "deg-urdu-heading font-['Noto_Naskh_Arabic','Noto_Nastaliq_Urdu',serif] tracking-normal"
    : isHindi
    ? `${t.fontClassSerif} tracking-normal`
    : `${t.fontClassSerif} tracking-[0.04em]`;

  const fontBody = isUrdu
    ? "font-['Jameel_Noori_Nastaleeq','Noto_Nastaliq_Urdu','Noto_Naskh_Arabic',serif] tracking-normal"
    : isHindi
    ? 'tracking-normal'
    : '';

  const labelTracking = isUrdu || isHindi ? 'tracking-normal' : 'tracking-[0.16em] uppercase';

  const handleSelectDeg = (nextDeg: DegType) => {
    setDegType(nextDeg);
    if (nextDeg === 'nonveg') {
      setSelectedTierId(NONVEG_TIERS_BY_DISH[nonVegDish][1].id);
      setCustomAmount('5100');
    } else {
      setSelectedTierId(DEG_CONFIG[nextDeg].tiers[0].id);
      setDegQuantity(1);
      setCustomAmount('21000');
    }
    setSearchParams({ deg: nextDeg }, { replace: true });
    setStep1Error('');
  };

  const handleSelectNormalDiet = (nextDiet: NormalDiet) => {
    if (nextDiet === normalDiet) return;
    const currentIndex = Math.max(
      0,
      NONVEG_TIERS_BY_DISH[nonVegDish].findIndex((tItem) => tItem.id === activeTier.id)
    );
    const nextDish: NonVegDishKey = nextDiet === 'veg' ? 'veg_tahari' : 'mutton_biryani';
    setNormalDiet(nextDiet);
    setNonVegDish(nextDish);
    const nextTiers = NONVEG_TIERS_BY_DISH[nextDish];
    setSelectedTierId((nextTiers[currentIndex] || nextTiers[1]).id);
    setStep1Error('');
  };

  const handleSelectNonVegDish = (nextDish: NonVegDishKey) => {
    const currentIndex = Math.max(
      0,
      NONVEG_TIERS_BY_DISH[nonVegDish].findIndex((tItem) => tItem.id === activeTier.id)
    );
    setNonVegDish(nextDish);
    const nextTiers = NONVEG_TIERS_BY_DISH[nextDish];
    setSelectedTierId((nextTiers[currentIndex] || nextTiers[1]).id);
    setStep1Error('');
  };

  const mapFieldError = (code: FieldErrorCode | null, suggestion?: string): string => {
    if (!code) return '';
    switch (code) {
      case 'required':
        return bt.errRequired;
      case 'invalid_name':
        return bt.errInvalidName;
      case 'invalid_email':
        return bt.errInvalidEmail;
      case 'disposable_email':
        return bt.errDisposableEmail;
      case 'typo_domain':
        return bt.errEmailTypo.replace('{suggestion}', suggestion || '');
      case 'non_digits':
        return bt.errNonDigits;
      case 'invalid_indian_mobile':
        return bt.errInvalidIndianMobile;
      case 'invalid_mobile_length':
        return bt.errInvalidMobileLength;
      case 'fake_mobile_pattern':
        return bt.errFakeMobilePattern;
      case 'invalid_location':
        return bt.errInvalidLocation;
      case 'invalid_pan':
        return bt.errInvalidPan;
      case 'pan_required_80g':
        return bt.errPanRequired80G;
      default:
        return bt.errRequired;
    }
  };

  const handleContinueFromStep1 = () => {
    if (!Number.isFinite(activeAmount) || activeAmount < 150) {
      setStep1Error(bt.errAmount);
      return;
    }
    setStep1Error('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCountryChange = (nextCountryName: string) => {
    setCountry(nextCountryName);
    const matched = findCountryByName(nextCountryName);
    if (matched) {
      setCountryCode(matched.dialCode);
      if (city && matched.cities.length > 0 && !matched.cities.includes(city)) {
        setCity('');
      }
    }
    setFieldErrors((prev) => ({ ...prev, country: '' }));
  };

  const handleDialCodeChange = (nextDialCode: string) => {
    setCountryCode(nextDialCode);
    const matched = findCountryByDialCode(nextDialCode, country);
    if (matched && matched.name !== country) {
      setCountry(matched.name);
    }
    setFieldErrors((prev) => ({ ...prev, mobile: '' }));
  };

  const handleContinueFromStep2 = async () => {
    const nextErrors: Partial<Record<string, string>> = {};
    let suggestion = '';

    const nameErr = validateFullName(sponsorName);
    if (nameErr) nextErrors.sponsorName = mapFieldError(nameErr);

    const mobileRes = validateMobileNumber(countryCode, mobile);
    if (mobileRes.errorCode) nextErrors.mobile = mapFieldError(mobileRes.errorCode);

    const emailRes = validateEmailAddress(email);
    if (emailRes.errorCode) {
      nextErrors.email = mapFieldError(emailRes.errorCode, emailRes.suggestion);
      if (emailRes.suggestion) suggestion = emailRes.suggestion;
    }

    const countryErr = validateLocationText(country);
    if (countryErr) nextErrors.country = mapFieldError(countryErr);

    const cityErr = validateLocationText(city);
    if (cityErr) nextErrors.city = mapFieldError(cityErr);

    const panErr = validatePanNumber(pan, require80G);
    if (panErr) nextErrors.pan = mapFieldError(panErr);

    setEmailSuggestion(suggestion);
    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStep2BannerError(bt.errFillFields);
      return;
    }

    setStep2BannerError('');
    setIsValidating(true);

    try {
      const res = await fetch('/api/donations/validate-donor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorName: sponsorName.trim(),
          donorEmail: email.trim(),
          countryCode,
          mobile: mobileRes.digits,
          country: country.trim(),
          city: city.trim(),
          pan: pan.trim().toUpperCase(),
          require80G,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (res.status === 400 && contentType.includes('application/json')) {
        const data = await res.json();
        const srv = data?.fieldErrors || data?.errors;
        if (srv && typeof srv === 'object') {
          const serverErrors: Partial<Record<string, string>> = {};
          if (srv.fullName || srv.donorName) serverErrors.sponsorName = String(srv.fullName || srv.donorName);
          if (srv.email || srv.donorEmail) serverErrors.email = String(srv.email || srv.donorEmail);
          if (srv.mobile) serverErrors.mobile = String(srv.mobile);
          if (srv.country) serverErrors.country = String(srv.country);
          if (srv.city) serverErrors.city = String(srv.city);
          if (srv.pan) serverErrors.pan = String(srv.pan);
          if (Object.keys(serverErrors).length > 0) {
            setFieldErrors(serverErrors);
            setStep2BannerError(data.error || bt.errFillFields);
            setIsValidating(false);
            return;
          }
        }
      }
    } catch {
      // Static hosting fallback: client-side validation already passed
    } finally {
      setIsValidating(false);
    }

    closeActiveLiveQr();
    setLiveQrFallback(false);
    setPaymentTab('upi');
    setPaymentError('');
    setQrLoadError(false);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const upiUri = useMemo(() => {
    const degShort =
      degType === 'bari'
        ? 'Bari Deg'
        : degType === 'chhoti'
        ? 'Chhoti Deg'
        : isNormalVeg
        ? 'Normal Veg Deg'
        : 'Normal Non-Veg Deg';
    const note = `${degShort} Niyaz - ${sponsorName.trim() || 'Sponsor'}`;
    const params = new URLSearchParams({
      pa: paymentConfig.upi.vpa,
      pn: paymentConfig.upi.payeeName,
      am: String(activeAmount),
      cu: 'INR',
      tn: note.slice(0, 60),
    });
    return `upi://pay?${params.toString()}`;
  }, [paymentConfig, activeAmount, degType, isNormalVeg, sponsorName]);

  const qrImageUrl = useLocalQrDataUrl(upiUri, 220);

  const buildDetailedCause = () => {
    if (unlockedPackage) {
      const baseDegEnglish =
        unlockedPackage.degCategory === 'bari'
          ? 'Bari Deg (Shahi Deg - 4,800 kg)'
          : unlockedPackage.degCategory === 'chhoti'
          ? 'Chhoti Deg (2,400 kg)'
          : unlockedPackage.degCategory === 'normal_veg'
          ? 'General Veg Deg (Pure Veg Langar)'
          : 'General Non-Veg Deg (Halal Langar)';
      return `Special Deg Package: ${unlockedPackage.packageTitle} [${unlockedPackage.code}] | ${baseDegEnglish} (~${formatCount(
        unlockedPackage.devoteesCount
      )} devotees)`;
    }
    if (degType === 'nonveg') {
      const enDish = degBookingTranslations.en.nonVegDishes[nonVegDish].name;
      const enSize = activeTier.sizeKey
        ? degBookingTranslations.en.nonVegSizes[activeTier.sizeKey]
        : degBookingTranslations.en.nonVegSizes.medium;
      const modeLabel =
        contributionMode === 'full'
          ? `${enSize} × ${degQuantity} (~${formatCount(activeDevotees)} guests)`
          : `Shared Contribution (~${formatCount(activeDevotees)} guests)`;
      const dietPrefix = isNormalVeg
        ? 'Normal Veg Deg (Pure Veg Langar)'
        : 'Normal Non-Veg Deg (Halal Langar)';
      return `${dietPrefix}: ${enDish} | ${modeLabel}`;
    }
    const degEnglish =
      degType === 'bari' ? 'Bari Deg (Shahi Deg - 4,800 kg)' : 'Chhoti Deg (2,400 kg)';
    const modeLabel =
      contributionMode === 'full'
        ? `Full Deg (~${formatCount(activeDevotees)} devotees)`
        : `Shared Contribution (~${formatCount(activeDevotees)} devotees)`;
    return `Sacred Deg Sponsorship: ${degEnglish} | ${modeLabel}`;
  };

  const buildStructuredPrayerNote = () => {
    const lines: string[] = [];
    if (unlockedPackage) {
      const baseDegEnglish =
        unlockedPackage.degCategory === 'bari'
          ? 'Bari Deg (Shahi Deg - 4,800 kg)'
          : unlockedPackage.degCategory === 'chhoti'
          ? 'Chhoti Deg (Shahi Deg - 2,400 kg)'
          : unlockedPackage.degCategory === 'normal_veg'
          ? 'General Veg Deg (Pure Veg Community Langar Kitchen)'
          : 'General Non-Veg Deg (Dedicated Zabiha Halal Langar Kitchen)';
      lines.push(`Deg: ${baseDegEnglish}`);
      lines.push(
        `Package: ${unlockedPackage.packageTitle} (Special Custom Package · ${formatInr(
          unlockedPackage.totalAmount
        )} · ~${formatCount(unlockedPackage.devoteesCount)} devotees)`
      );
      lines.push(`Package Code: ${unlockedPackage.code}`);
      lines.push(`Devotees: ${unlockedPackage.devoteesCount}`);
      lines.push(`Per-Head Rate: INR ${unlockedPackage.effectiveRatePerHead}`);
      if (unlockedPackage.packageNote) {
        lines.push(`Package Details: ${unlockedPackage.packageNote}`);
      }
    } else if (degType === 'nonveg') {
      const enDish = degBookingTranslations.en.nonVegDishes[nonVegDish].name;
      const enSize = activeTier.sizeKey
        ? degBookingTranslations.en.nonVegSizes[activeTier.sizeKey]
        : degBookingTranslations.en.nonVegSizes.medium;
      lines.push(
        isNormalVeg
          ? 'Deg: Normal Veg Deg (100% Pure Veg Community Langar Kitchen)'
          : 'Deg: Normal Non-Veg Deg (Dedicated 100% Zabiha Halal Langar Kitchen)'
      );
      lines.push(`Menu: ${enDish}`);
      lines.push(
        `Package: ${
          contributionMode === 'full'
            ? `${enSize} × ${degQuantity} Deg(s)`
            : 'Shared / Custom Contribution'
        } (${formatInr(activeAmount)} · ~${formatCount(activeDevotees)} people)`
      );
      lines.push(`Devotees: ${activeDevotees}`);
    } else {
      lines.push(
        `Deg: ${degType === 'bari' ? 'Bari Deg (4,800 kg)' : 'Chhoti Deg (2,400 kg)'}`
      );
      lines.push(
        `Package: ${
          contributionMode === 'full' ? 'Full Deg Sponsorship' : 'Shared / Custom Contribution'
        } (${formatInr(activeAmount)} · ~${formatCount(activeDevotees)} devotees)`
      );
      lines.push(`Devotees: ${activeDevotees}`);
    }
    lines.push(`Purpose/Niyyat: ${selectedOccasionLabel}`);
    if (degType === 'nonveg') {
      lines.push(`Preferred Date: ${displayDate}`);
    }
    lines.push(`Dua/Fatiha Names: ${duaNames.trim() || 'Not specified'}`);
    lines.push(`WhatsApp Photo/Video Updates: ${mediaUpdates ? 'Yes' : 'No'}`);
    if (specialNotes.trim()) {
      lines.push(`Special Notes: ${specialNotes.trim()}`);
    }
    return lines.join(' | ');
  };

  const closeActiveLiveQr = () => {
    const current = liveQrRef.current;
    if (current) {
      fetch(`/api/razorpay/close-qr/${encodeURIComponent(current.qrId)}`, {
        method: 'POST',
        headers: { 'x-qr-token': current.statusToken },
      }).catch(() => {});
    }
    liveQrRef.current = null;
    setLiveQr(null);
    setLiveQrExpired(false);
    setLiveQrRemainingSec(0);
  };

  useEffect(() => {
    return () => {
      const current = liveQrRef.current;
      if (current) {
        fetch(`/api/razorpay/close-qr/${encodeURIComponent(current.qrId)}`, {
          method: 'POST',
          headers: { 'x-qr-token': current.statusToken },
        }).catch(() => {});
        liveQrRef.current = null;
      }
    };
  }, []);

  const finalizeVerifiedBooking = async (verifiedDonation: any, mode: PaymentTab) => {
    const cleanDigits = mobile.replace(/\D/g, '');
    const combinedMobile = `${countryCode} ${cleanDigits}`;
    const causeText = buildDetailedCause();
    let finalBookingRef = String(
      verifiedDonation?.receiptNumber || `MGF-DEG-${Date.now().toString().slice(-6)}`
    );
    const finalPaymentId = String(
      verifiedDonation?.paymentId || verifiedDonation?.utrNumber || verifiedDonation?.orderId || ''
    );
    const finalStatus = String(verifiedDonation?.status || 'SUCCESS');
    const finalCreatedAt = String(verifiedDonation?.createdAt || new Date().toISOString());
    const serverPaymentMethod = String(
      verifiedDonation?.paymentMethod || (mode === 'bank' ? 'bank_transfer' : mode === 'gateway' ? 'razorpay' : 'upi')
    );

    // Exclusively for confirmed paid Shahi Deg bookings (Bari Deg & Chhoti Deg ONLY):
    // Register in server-side 24-hour Post-Booking Date Allotment & WhatsApp Queue
    let shahiAllotmentDeadline: string | undefined;
    let shahiAllotmentRegistered = false;

    if ((degType === 'bari' || degType === 'chhoti') && finalStatus === 'SUCCESS') {
      try {
        const shahiRes = await fetch('/api/shahi-deg/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookingId: finalBookingRef,
            degType,
            contributionMode,
            amount: activeAmount,
            customerName: sponsorName.trim(),
            customerMobile: combinedMobile,
            customerEmail: email.trim(),
            city: city.trim(),
            country: country.trim(),
            occasion: selectedOccasionLabel,
            duaNames: duaNames.trim(),
            specialNotes: specialNotes.trim(),
            paymentMethod: serverPaymentMethod,
            paymentReference: finalPaymentId,
            customPackageCode: unlockedPackage?.code || '',
            customPackageTitle: unlockedPackage?.packageTitle || '',
            customPackageRatePerHead: unlockedPackage?.effectiveRatePerHead ?? null,
          }),
        });
        if (shahiRes.ok) {
          const shahiData = await shahiRes.json();
          if (shahiData?.booking?.bookingId) {
            finalBookingRef = shahiData.booking.bookingId;
          }
          if (shahiData?.booking?.allotmentDeadline) {
            shahiAllotmentDeadline = shahiData.booking.allotmentDeadline;
            shahiAllotmentRegistered = true;
          }
        }
      } catch {
        shahiAllotmentDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      }
    }

    saveReceiptLocally({
      receiptNumber: finalBookingRef,
      orderId: String(verifiedDonation?.orderId || ''),
      paymentId: finalPaymentId,
      utrNumber: String(verifiedDonation?.utrNumber || finalPaymentId),
      amount: activeAmount,
      currency: 'INR',
      cause: causeText,
      donorType: country.toLowerCase() === 'india' ? 'indian' : 'international',
      frequency: 'once',
      donorName: sponsorName.trim(),
      donorEmail: email.trim(),
      donorMobile: combinedMobile,
      country: country.trim(),
      city: city.trim(),
      pan: pan.trim().toUpperCase(),
      require80G,
      paymentMethod: serverPaymentMethod,
      status: finalStatus,
      createdAt: finalCreatedAt,
    });

    const nowFormatted = new Date(finalCreatedAt).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const donationReceiptNumber = String(verifiedDonation?.receiptNumber || finalBookingRef);

    setReceipt({
      bookingRef: finalBookingRef,
      paymentId: finalPaymentId,
      mode,
      status: finalStatus,
      degType,
      normalDiet: isNonVeg ? normalDiet : undefined,
      degTitle: unlockedPackage ? unlockedPackage.packageTitle : selectedDegTitle,
      degCategoryLabel: selectedDegTitle,
      nonVegDishLabel: !unlockedPackage && isNonVeg ? selectedNonVegDishLabel : undefined,
      nonVegSizeLabel: !unlockedPackage && isNonVeg ? selectedNonVegSizeLabel : undefined,
      degQuantity: !unlockedPackage && isNonVeg && contributionMode === 'full' ? degQuantity : undefined,
      contributionMode,
      amount: activeAmount,
      devotees: activeDevotees,
      customPackageCode: unlockedPackage?.code,
      customPackageTitle: unlockedPackage?.packageTitle,
      customPackageRatePerHead: unlockedPackage?.effectiveRatePerHead,
      customPackageNote: unlockedPackage?.packageNote || undefined,
      occasionLabel: selectedOccasionLabel,
      preferredDate: isNonVeg ? displayDate : undefined,
      duaNames: duaNames.trim() || bt.notSpecified,
      mediaUpdates,
      sponsorName: sponsorName.trim(),
      sponsorEmail: email.trim(),
      sponsorMobile: combinedMobile,
      country: country.trim(),
      city: city.trim(),
      pan: pan.trim().toUpperCase(),
      require80G,
      specialNotes: specialNotes.trim(),
      dateTime: nowFormatted,
      shahiAllotmentDeadline,
      shahiAllotmentRegistered,
      donationReceiptNumber,
      receiptStatus: verifiedDonation?.receiptStatus
        ? String(verifiedDonation.receiptStatus)
        : undefined,
      receiptAccessToken: verifiedDonation?.receiptAccessToken
        ? String(verifiedDonation.receiptAccessToken)
        : undefined,
      receiptEmailSentAt: verifiedDonation?.receiptEmailSentAt ?? null,
      receiptEmailError: verifiedDonation?.receiptEmailError ?? null,
    });
    setResendEmailFeedback(null);
    setIsProcessing(false);
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const createLiveDegQr = async () => {
    if (!IS_RAZORPAY_UI_ENABLED) {
      setLiveQrFallback(true);
      return;
    }
    if (!Number.isFinite(activeAmount) || activeAmount < 1) return;
    closeActiveLiveQr();
    setLiveQrLoading(true);
    setLiveQrExpired(false);
    setLiveQrFallback(false);
    setPaymentError('');
    try {
      const cleanDigits = mobile.replace(/\D/g, '');
      const cleanDialDigits = countryCode.replace(/\D/g, '');
      const formattedContact = cleanDialDigits ? `+${cleanDialDigits}${cleanDigits}` : cleanDigits;
      const res = await fetch('/api/razorpay/create-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: activeAmount,
          currency: 'INR',
          donorName: sponsorName.trim(),
          donorEmail: email.trim(),
          countryCode,
          mobile: cleanDigits,
          donorMobile: formattedContact,
          donorType: country.toLowerCase() === 'india' ? 'indian' : 'international',
          frequency: 'once',
          country: country.trim(),
          city: city.trim(),
          pan: pan.trim().toUpperCase(),
          require80G,
          prayerRequest: buildStructuredPrayerNote(),
          paymentMethod: paymentTab === 'bank' ? 'bank_transfer' : 'upi',
          cause: buildDetailedCause(),
          receiptPrefix: 'MGF-DEG',
          customPackageCode: unlockedPackage?.code || '',
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setLiveQrFallback(true);
        return;
      }
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.qrId || !data?.statusToken) {
        setLiveQrFallback(true);
        return;
      }
      const nextQr = {
        qrId: String(data.qrId),
        imageUrl: String(data.imageUrl || ''),
        closeBy: Number(data.closeBy || Math.floor(Date.now() / 1000) + 1200),
        receiptNumber: String(data.receiptNumber || ''),
        statusToken: String(data.statusToken),
      };
      liveQrRef.current = nextQr;
      setLiveQr(nextQr);
      setLiveQrRemainingSec(Math.max(0, nextQr.closeBy - Math.floor(Date.now() / 1000)));
    } catch {
      setLiveQrFallback(true);
    } finally {
      setLiveQrLoading(false);
    }
  };

  const handleSubmitDirectDegUtr = async (mode: 'upi' | 'bank') => {
    if (isSubmittingDirect) return;
    const cleanUtr = directUtr.trim().toUpperCase();
    if (cleanUtr.length < 6) {
      setPaymentError(dt.alertEnterUtr);
      return;
    }
    setPaymentError('');
    setIsSubmittingDirect(true);
    try {
      const cleanDigits = mobile.replace(/\D/g, '');
      const cleanDialDigits = countryCode.replace(/\D/g, '');
      const formattedContact = cleanDialDigits ? `+${cleanDialDigits}${cleanDigits}` : cleanDigits;
      const res = await fetch('/api/donations/submit-direct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: activeAmount,
          currency: 'INR',
          donorName: sponsorName.trim(),
          donorEmail: email.trim(),
          countryCode,
          mobile: cleanDigits,
          donorMobile: formattedContact,
          donorType: country.toLowerCase() === 'india' ? 'indian' : 'international',
          frequency: 'once',
          country: country.trim(),
          city: city.trim(),
          pan: pan.trim().toUpperCase(),
          require80G,
          prayerRequest: buildStructuredPrayerNote(),
          paymentMethod: mode === 'bank' ? 'bank_transfer' : 'upi',
          utrNumber: cleanUtr,
          cause: buildDetailedCause(),
          receiptPrefix: 'MGF-DEG',
          customPackageCode: unlockedPackage?.code || '',
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setPaymentError('Unable to reach server right now. Please try again.');
        return;
      }
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.donation) {
        setPaymentError(data?.error || 'Could not record payment reference. Please check and try again.');
        return;
      }
      setDirectUtr('');
      await finalizeVerifiedBooking(data.donation, mode);
    } catch {
      setPaymentError('Network error while recording booking. Please try again.');
    } finally {
      setIsSubmittingDirect(false);
    }
  };

  useEffect(() => {
    if (!IS_RAZORPAY_UI_ENABLED) return;
    if (step !== 3 || (paymentTab !== 'upi' && paymentTab !== 'bank')) return;
    if (liveQr || liveQrLoading || liveQrExpired || liveQrFallback) return;
    if (!paymentConfig.autoQrEnabled && !paymentConfig.razorpayEnabled) {
      setLiveQrFallback(true);
      return;
    }
    createLiveDegQr();
  }, [
    step,
    paymentTab,
    paymentConfig.autoQrEnabled,
    paymentConfig.razorpayEnabled,
    liveQr,
    liveQrLoading,
    liveQrExpired,
    liveQrFallback,
  ]);

  useEffect(() => {
    if (step !== 3 || !liveQr || liveQrExpired) return;
    let cancelled = false;
    let inFlight = false;

    const checkStatus = async () => {
      if (cancelled || inFlight) return;
      inFlight = true;
      try {
        const res = await fetch(`/api/razorpay/qr-status/${encodeURIComponent(liveQr.qrId)}`, {
          headers: { 'x-qr-token': liveQr.statusToken },
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return;
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data?.paid && data?.donation) {
          liveQrRef.current = null;
          setLiveQr(null);
          await finalizeVerifiedBooking(data.donation, paymentTab);
          return;
        }
        if (res.ok && data?.qrStatus === 'closed' && data?.closeReason !== 'paid') {
          setLiveQrExpired(true);
        }
      } catch {
        // Retry on next interval
      } finally {
        inFlight = false;
      }
    };

    const pollTimer = window.setInterval(checkStatus, 3000);
    const countdownTimer = window.setInterval(() => {
      const left = Math.max(0, liveQr.closeBy - Math.floor(Date.now() / 1000));
      setLiveQrRemainingSec(left);
      if (left <= 0) {
        setLiveQrExpired(true);
      }
    }, 1000);

    const handleVis = () => {
      if (document.visibilityState === 'visible') {
        checkStatus();
      }
    };
    document.addEventListener('visibilitychange', handleVis);
    window.addEventListener('focus', checkStatus);

    return () => {
      cancelled = true;
      window.clearInterval(pollTimer);
      window.clearInterval(countdownTimer);
      document.removeEventListener('visibilitychange', handleVis);
      window.removeEventListener('focus', checkStatus);
    };
  }, [step, liveQr, liveQrExpired, paymentTab]);

  useEffect(() => {
    if (
      step !== 4 ||
      !receipt ||
      receipt.status !== 'SUCCESS' ||
      !receipt.receiptAccessToken ||
      !receipt.donationReceiptNumber
    ) {
      return;
    }
    if (
      receipt.receiptStatus === 'EMAIL_SENT' ||
      receipt.receiptStatus === 'EMAIL_FAILED'
    ) {
      return;
    }

    let cancelled = false;
    let polls = 0;
    const maxPolls = 6;
    const recNo = receipt.donationReceiptNumber;
    const accessToken = receipt.receiptAccessToken;

    const checkEmailStatus = async () => {
      if (cancelled || polls >= maxPolls) return;
      polls += 1;
      try {
        const res = await fetch(
          `/api/donations/receipt-email-status/${encodeURIComponent(recNo)}?token=${encodeURIComponent(accessToken)}`
        );
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return;
        const data = await res.json();
        if (cancelled) return;
        if (data?.receiptStatus) {
          setReceipt((prev) =>
            prev && prev.donationReceiptNumber === recNo
              ? {
                  ...prev,
                  receiptStatus: data.receiptStatus,
                  receiptEmailSentAt: data.emailSentAt ?? prev.receiptEmailSentAt,
                  receiptEmailError: data.lastError ?? prev.receiptEmailError,
                }
              : prev
          );
          if (data.receiptStatus === 'EMAIL_SENT' || data.receiptStatus === 'EMAIL_FAILED') {
            window.clearInterval(intervalId);
          }
        }
      } catch {
        // Ignore transient status check failures
      }
    };

    const initialTimer = window.setTimeout(checkEmailStatus, 1200);
    const intervalId = window.setInterval(checkEmailStatus, 2500);

    return () => {
      cancelled = true;
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, [
    step,
    receipt?.donationReceiptNumber,
    receipt?.receiptAccessToken,
    receipt?.receiptStatus,
    receipt?.status,
  ]);

  const razorpayMethods = [
    { id: 'upi', name: dt.methods.upi, icon: <Smartphone size={18} />, sub: dt.methods.upiSub },
    { id: 'card', name: dt.methods.card, icon: <CreditCard size={18} />, sub: dt.methods.cardSub },
    { id: 'netbanking', name: dt.methods.netbanking, icon: <Landmark size={18} />, sub: dt.methods.netbankingSub },
    { id: 'wallet', name: dt.methods.wallet, icon: <Wallet size={18} />, sub: dt.methods.walletSub },
    ...(paymentConfig.internationalEnabled || country.toLowerCase() !== 'india'
      ? [
          { id: 'applepay', name: dt.methods.applepay, icon: <Smartphone size={18} />, sub: dt.methods.applepaySub },
          { id: 'int_card', name: dt.methods.int_card, icon: <CreditCard size={18} />, sub: dt.methods.int_cardSub },
        ]
      : []),
  ];

  const handleProcessRazorpay = async (methodId: string) => {
    setPaymentError('');
    setIsProcessing(true);

    try {
      let effectiveKey = cleanRazorpayKey(paymentConfig.razorpayKeyId || ENV_RAZORPAY_KEY_ID);
      let serverOrdersEnabled = paymentConfig.razorpayEnabled;

      if (!effectiveKey || !serverOrdersEnabled) {
        const liveConfig = await fetchJsonWithFallback([
          '/api/donations/config',
          '/.netlify/functions/donations-config',
        ]);
        if (liveConfig?.res.ok && liveConfig.data) {
          const refreshedKey = cleanRazorpayKey(liveConfig.data.razorpayKeyId || effectiveKey);
          const refreshedEnabled = Boolean(liveConfig.data.razorpayEnabled);
          effectiveKey = refreshedKey;
          serverOrdersEnabled = refreshedEnabled;
          setPaymentConfig((prev) => ({
            ...prev,
            razorpayEnabled: refreshedEnabled,
            autoQrEnabled: Boolean(liveConfig.data.autoQrEnabled ?? refreshedEnabled),
            internationalEnabled: Boolean(liveConfig.data.internationalEnabled),
            razorpayKeyId: refreshedKey,
          }));
        }
      }

      if (!effectiveKey || !serverOrdersEnabled) {
        setPaymentError(dt.gatewayUnavailableNotice);
        setIsProcessing(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setPaymentError(
          'Razorpay checkout failed to load. Please check your internet connection or use UPI QR / Bank Transfer.'
        );
        setIsProcessing(false);
        return;
      }

      const cleanDigits = mobile.replace(/\D/g, '');
      const cleanDialDigits = countryCode.replace(/\D/g, '');
      const formattedContact = cleanDialDigits ? `+${cleanDialDigits}${cleanDigits}` : cleanDigits;
      const causeText = buildDetailedCause();
      const amountInPaise = Math.round(activeAmount * 100);

      const orderResult = await fetchJsonWithFallback(
        ['/api/razorpay/create-order', '/.netlify/functions/razorpay-create-order'],
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: activeAmount,
            currency: 'INR',
            donorName: sponsorName.trim(),
            donorEmail: email.trim(),
            countryCode,
            mobile: cleanDigits,
            donorMobile: formattedContact,
            donorType: country.toLowerCase() === 'india' ? 'indian' : 'international',
            frequency: 'once',
            country: country.trim(),
            city: city.trim(),
            pan: pan.trim().toUpperCase(),
            require80G,
            prayerRequest: buildStructuredPrayerNote(),
            paymentMethod: `razorpay_${methodId}`,
            cause: causeText,
            receiptPrefix: 'MGF-DEG',
            customPackageCode: unlockedPackage?.code || '',
          }),
        }
      );

      if (!orderResult) {
        setPaymentError('Could not connect to payment verification server. Please try again.');
        setIsProcessing(false);
        return;
      }

      const { res: orderRes, data: order } = orderResult;
      if (!orderRes.ok || order.error || !order?.id) {
        setPaymentError(order?.error || 'Could not initiate payment order.');
        setIsProcessing(false);
        return;
      }

      if (order.statusToken) {
        const trackedOrder = {
          qrId: String(order.id),
          imageUrl: liveQrRef.current?.imageUrl || '',
          closeBy: Number(order.closeBy || Math.floor(Date.now() / 1000) + 1200),
          receiptNumber: String(order.receiptNumber || ''),
          statusToken: String(order.statusToken),
        };
        liveQrRef.current = trackedOrder;
        setLiveQr(trackedOrder);
        setLiveQrExpired(false);
        setLiveQrRemainingSec(Math.max(0, trackedOrder.closeBy - Math.floor(Date.now() / 1000)));
      }

      const logoUrl =
        window.location.protocol === 'https:' ? `${window.location.origin}/logo.png` : undefined;

      const checkoutMethodMap: Record<string, string> = {
        upi: 'upi',
        card: 'card',
        int_card: 'card',
        netbanking: 'netbanking',
        wallet: 'wallet',
      };
      const targetInstrument = checkoutMethodMap[methodId];

      const options: Record<string, unknown> = {
        key: effectiveKey,
        amount: order.amount || amountInPaise,
        currency: order.currency || 'INR',
        name: 'Maulai Growh Foundation',
        description: causeText.slice(0, 240),
        ...(logoUrl ? { image: logoUrl } : {}),
        order_id: order.id,
        ...(targetInstrument
          ? {
              config: {
                display: {
                  blocks: {
                    preferred: {
                      name:
                        methodId === 'upi'
                          ? 'Pay via UPI QR / Apps'
                          : methodId === 'netbanking'
                          ? 'Pay via NetBanking'
                          : methodId === 'wallet'
                          ? 'Pay via Wallets'
                          : 'Pay via Card',
                      instruments: [{ method: targetInstrument }],
                    },
                  },
                  sequence: ['block.preferred'],
                  preferences: {
                    show_default_blocks: true,
                  },
                },
              },
            }
          : {}),
        notes: {
          cause: causeText.slice(0, 200),
          donor_name: sponsorName.trim(),
          deg_type: degType,
          city: city.trim(),
          country: country.trim(),
        },
        handler: async function (response: any) {
          const verifyResult = await fetchJsonWithFallback(
            ['/api/razorpay/verify', '/.netlify/functions/razorpay-verify'],
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...response,
                donationDetails: {
                  receiptNumber: order.receiptNumber,
                  amount: activeAmount,
                  currency: 'INR',
                  cause: causeText,
                  donorType: country.toLowerCase() === 'india' ? 'indian' : 'international',
                  frequency: 'once',
                  donorName: sponsorName.trim(),
                  donorEmail: email.trim(),
                  donorMobile: formattedContact,
                  country: country.trim(),
                  city: city.trim(),
                  pan: pan.trim().toUpperCase(),
                  require80G,
                  paymentMethod: `razorpay_${methodId}`,
                },
              }),
            }
          );

          if (verifyResult) {
            const { res: verifyRes, data: result } = verifyResult;
            if (verifyRes.ok && result?.success && result?.donation) {
              liveQrRef.current = null;
              setLiveQr(null);
              await finalizeVerifiedBooking(result.donation, 'gateway');
              return;
            }
            setPaymentError(result?.message || 'Payment verification failed on server.');
            setIsProcessing(false);
            return;
          }

          setPaymentError('Unable to verify payment signature with server. Please contact helpline.');
          setIsProcessing(false);
        },
        prefill: {
          name: sponsorName.trim(),
          email: email.trim(),
          contact: formattedContact,
        },
        theme: {
          color: '#D4AF37',
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        setPaymentError(
          `Payment failed: ${response?.error?.description || 'Transaction was declined.'}`
        );
        setIsProcessing(false);
      });
      rzp.open();
    } catch {
      setPaymentError('Could not launch payment gateway. Please try UPI QR or Bank Transfer.');
      setIsProcessing(false);
    }
  };

  const handleSubmitOfflineCashBooking = async () => {
    setCashVisitDateError('');
    setPaymentError('');

    const selectedVisitDate = cashPaymentVisitDate.trim();
    const todayIso = getTodayIsoDate();
    if (!selectedVisitDate) {
      setCashVisitDateError(oct.errVisitDateRequired);
      return;
    }
    if (selectedVisitDate < todayIso) {
      setCashVisitDateError(oct.errVisitDatePast);
      return;
    }

    setIsSubmittingCash(true);
    try {
      const cleanDigits = mobile.replace(/\D/g, '');
      const cleanDialDigits = countryCode.replace(/\D/g, '');
      const combinedMobile = cleanDialDigits ? `+${cleanDialDigits}${cleanDigits}` : cleanDigits;
      const effectiveQty = isNonVeg && contributionMode === 'full' ? degQuantity : 1;

      const res = await fetch('/api/shahi-deg/offline-cash/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          degType,
          normalDiet: isNonVeg ? normalDiet : '',
          degTitle: selectedDegTitle,
          dishLabel: isNonVeg ? selectedNonVegDishLabel : '',
          sizeLabel: isNonVeg && contributionMode === 'full' ? selectedNonVegSizeLabel : '',
          quantity: effectiveQty,
          contributionMode,
          amount: activeAmount,
          devotees: activeDevotees,
          customerName: sponsorName.trim(),
          customerMobile: combinedMobile,
          customerEmail: email.trim(),
          city: city.trim(),
          country: country.trim(),
          occasion: selectedOccasionLabel,
          preferredDegDate: isNonVeg ? displayDate : '',
          duaNames: duaNames.trim(),
          specialNotes: specialNotes.trim(),
          pan: pan.trim().toUpperCase(),
          require80G,
          cashPaymentVisitDate: selectedVisitDate,
          language,
          customPackageCode: unlockedPackage?.code || '',
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (!res.ok || !data?.success || !data?.booking) {
        setPaymentError(data?.error || oct.errSubmitFailed);
        return;
      }

      const bk = data.booking;
      const nowFormatted = new Date(bk.createdAt || Date.now()).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      closeActiveLiveQr();
      setReceipt({
        bookingRef: String(bk.bookingId),
        paymentId: '',
        mode: 'cash',
        status: 'OFFLINE_PAYMENT_PENDING',
        degType,
        normalDiet: isNonVeg ? normalDiet : undefined,
        degTitle: unlockedPackage ? unlockedPackage.packageTitle : selectedDegTitle,
        degCategoryLabel: selectedDegTitle,
        nonVegDishLabel: !unlockedPackage && isNonVeg ? selectedNonVegDishLabel : undefined,
        nonVegSizeLabel:
          !unlockedPackage && isNonVeg && contributionMode === 'full'
            ? selectedNonVegSizeLabel
            : undefined,
        degQuantity: effectiveQty,
        contributionMode,
        amount: Number(bk.expectedAmount || activeAmount),
        devotees: Number(bk.devotees || activeDevotees),
        customPackageCode: bk.customPackageCode || unlockedPackage?.code,
        customPackageTitle: bk.customPackageTitle || unlockedPackage?.packageTitle,
        customPackageRatePerHead:
          bk.customPackageRatePerHead ?? unlockedPackage?.effectiveRatePerHead,
        customPackageNote: unlockedPackage?.packageNote || undefined,
        occasionLabel: selectedOccasionLabel,
        preferredDate: isNonVeg ? displayDate : undefined,
        duaNames: duaNames.trim() || bt.notSpecified,
        mediaUpdates,
        sponsorName: sponsorName.trim(),
        sponsorEmail: email.trim(),
        sponsorMobile: combinedMobile,
        country: country.trim(),
        city: city.trim(),
        pan: pan.trim().toUpperCase(),
        require80G,
        specialNotes: specialNotes.trim(),
        dateTime: nowFormatted,
        shahiAllotmentRegistered: false,
        cashPaymentVisitDate: String(bk.cashPaymentVisitDate || selectedVisitDate),
        cashPaymentVisitDateFormatted: String(bk.cashPaymentVisitDateFormatted || selectedVisitDate),
        cashVerificationStatus: 'PENDING',
        foundationAddress: String(bk.foundationAddress || OFFICIAL_FOUNDATION_ADDRESS),
        foundationMapsUrl: String(bk.foundationMapsUrl || OFFICIAL_FOUNDATION_MAPS_URL),
        whatsappApiStatus: String(bk.whatsappStatus || 'NOT_CONFIGURED'),
        whatsappMessageText: String(bk.whatsappMessageText || ''),
        donorEmailStatus: String(bk.donorEmailStatus || ''),
      });
      setResendEmailFeedback(null);
      setStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setPaymentError(oct.errNetwork);
    } finally {
      setIsSubmittingCash(false);
    }
  };

  const buildWhatsappConfirmUrl = (rec: BookingReceipt) => {
    if (rec.mode === 'cash') {
      const cashMessage =
        rec.whatsappMessageText ||
        [
          'Assalamu Alaikum,',
          'Your Deg booking request has been successfully registered with Maulai Growh Foundation.',
          `Booking ID: ${rec.bookingRef}`,
          `Deg Type: ${rec.degTitle}${rec.nonVegDishLabel ? ` - ${rec.nonVegDishLabel}` : ''}`,
          `Quantity: ${rec.degQuantity || 1}`,
          'Cash Payment Status: Pending',
          `Your Planned Cash Payment Visit Date: ${
            rec.cashPaymentVisitDateFormatted || rec.cashPaymentVisitDate || ''
          }`,
          'Foundation Address:',
          rec.foundationAddress || OFFICIAL_FOUNDATION_ADDRESS,
          `Google Maps: ${rec.foundationMapsUrl || OFFICIAL_FOUNDATION_MAPS_URL}`,
          'Please visit the Foundation on your selected date to complete the cash payment. Your booking will be marked as paid only after the payment is verified by authorized Foundation staff.',
          'JazakAllah Khair.',
          'Maulai Growh Foundation',
        ].join('\n');
      return `https://wa.me/${paymentConfig.whatsappNumber}?text=${encodeURIComponent(cashMessage)}`;
    }

    const modeText =
      rec.mode === 'bank' ? bt.modeBank : rec.mode === 'upi' ? bt.modeUpi : dt.tabOnline;
    const isRecNormal = rec.degType === 'nonveg';
    const isRecNormalVeg = isRecNormal && rec.normalDiet === 'veg';
    const lines = [
      isRecNormal
        ? isRecNormalVeg
          ? 'Assalamu Alaikum — Normal Veg Deg (Pure Veg Langar) Sponsorship Booking'
          : 'Assalamu Alaikum — Normal Non-Veg Deg (Halal Langar) Sponsorship Booking'
        : 'Assalamu Alaikum — Sacred Mannati Deg Sponsorship Booking',
      `Booking Ref: ${rec.bookingRef}`,
      `Deg Category: ${
        rec.degType === 'bari'
          ? 'Bari Deg (Shahi Deg - 4,800 kg · 100% Veg)'
          : rec.degType === 'chhoti'
          ? 'Chhoti Deg (2,400 kg · 100% Veg)'
          : isRecNormalVeg
          ? 'Normal Veg Deg (100% Pure Veg Community Langar Kitchen)'
          : 'Normal Non-Veg Deg (Dedicated 100% Zabiha Halal Langar Kitchen)'
      }`,
      ...(rec.customPackageCode
        ? [
            `Special Package: ${rec.customPackageTitle || rec.degTitle} (Code: ${rec.customPackageCode}${
              rec.customPackageRatePerHead ? ` · ₹${rec.customPackageRatePerHead}/head` : ''
            })`,
          ]
        : []),
      ...(rec.customPackageNote ? [`Package Details: ${rec.customPackageNote}`] : []),
      ...(isRecNormal && rec.nonVegDishLabel
        ? [`${isRecNormalVeg ? 'Veg' : 'Non-Veg'} Menu: ${rec.nonVegDishLabel}`]
        : []),
      ...(isRecNormal && rec.nonVegSizeLabel && rec.degQuantity
        ? [`Deg Size & Quantity: ${rec.nonVegSizeLabel} × ${rec.degQuantity}`]
        : []),
      `Sponsorship Amount: ${formatInr(rec.amount)} (Approx. ${formatCount(rec.devotees)} ${
        isRecNormal ? 'people' : 'devotees'
      })`,
      `Purpose / Niyyat: ${rec.occasionLabel}`,
      ...(isRecNormal && rec.preferredDate ? [`Preferred Date: ${rec.preferredDate}`] : []),
      `Names for Dua & Fatiha: ${rec.duaNames}`,
      `WhatsApp Photo/Video Updates: ${rec.mediaUpdates ? 'Yes' : 'No'}`,
      `Sponsor: ${rec.sponsorName}`,
      `Phone: ${rec.sponsorMobile}`,
      `Location: ${rec.city}, ${rec.country}`,
      `Booking Mode: ${modeText}`,
      `Payment / Txn Ref: ${rec.paymentId}`,
    ];
    if (rec.specialNotes) {
      lines.push(`Special Notes: ${rec.specialNotes}`);
    }
    return `https://wa.me/${paymentConfig.whatsappNumber}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
  };

  const handleDownloadSlip = (rec: BookingReceipt) => {
    const modeText =
      rec.mode === 'cash'
        ? oct.modeCashLabel
        : rec.mode === 'bank'
        ? bt.modeBank
        : rec.mode === 'upi'
        ? bt.modeUpi
        : dt.tabOnline;
    const statusText =
      rec.mode === 'cash'
        ? oct.rowCashStatusVal
        : rec.status === 'SUCCESS'
        ? dt.statusVerified
        : rec.status === 'REFUNDED'
        ? dt.statusRefunded
        : rec.status === 'FAILED'
        ? dt.statusFailed
        : bt.receiptStatusPending;
    const isRecNormal = rec.degType === 'nonveg';
    const isRecNormalVeg = isRecNormal && rec.normalDiet === 'veg';
    const slipHeaderKicker = isRecNormal
      ? isRecNormalVeg
        ? `${bt.kickerLocation} · ${bt.kickerNormalVeg}`
        : `${bt.kickerLocation} · ${bt.kickerNonVeg}`
      : `${bt.kickerLocation} · ${bt.kickerTradition}`;
    const slipCategoryHeading = rec.customPackageCode
      ? pkgCopy.summaryPackageCodeLabel
      : bt.summaryDegLabel;
    const slipCategoryTitle = rec.customPackageTitle
      ? rec.customPackageTitle
      : `${rec.degTitle}${
          isRecNormal && rec.nonVegDishLabel ? ` · ${rec.nonVegDishLabel}` : ''
        }`;
    const slipServingText = `${bt.servingApprox} ${formatCount(rec.devotees)} ${bt.peopleUnit}`;
    const slipDir = isUrdu ? 'rtl' : 'ltr';

    const slipPkgSectionTitle = isUrdu
      ? 'پیکج کی تفصیلات'
      : isHindi
      ? 'पैकेज विवरण'
      : language === 'ro'
      ? 'DEG PACKAGE TAFSEELAT'
      : 'DEG PACKAGE DETAILS';
    const slipPkgNameLabel = isUrdu ? 'پیکج کا نام' : isHindi ? 'पैकेज का नाम' : language === 'ro' ? 'Package ka Naam' : 'Package Name';
    const slipPkgCodeLabel = isUrdu ? 'پیکج کوڈ' : isHindi ? 'पैकेज कोड' : language === 'ro' ? 'Special Package Code' : 'Special Package Code';
    const slipPkgModeLabel = isUrdu ? 'پیکج کی نوعیت' : isHindi ? 'योगदान प्रकार' : language === 'ro' ? 'Taawun ki Qism' : 'Sponsorship Type';
    const slipPkgRateLabel = isUrdu ? 'فی کس شرح' : isHindi ? 'प्रति व्यक्ति दर' : language === 'ro' ? 'Fi Fard Rate' : 'Per-Head Rate';
    const slipPkgNoteLabel = isUrdu ? 'پیکج نوٹ' : isHindi ? 'पैकेज विवरण' : language === 'ro' ? 'Package Tafseel' : 'Package Details';

    const defaultPackageTypeText = rec.customPackageCode
      ? isUrdu
        ? 'خصوصی کسٹم پیکج'
        : isHindi
        ? 'विशेष कस्टम पैकेज'
        : language === 'ro'
        ? 'Special Custom Package'
        : 'Special Custom Package'
      : rec.contributionMode === 'partial'
      ? isUrdu
        ? 'مشترکہ / حسبِ توفیق حصہ'
        : isHindi
        ? 'साझा / स्वेच्छा योगदान'
        : language === 'ro'
        ? 'Mushtarika / Apni Marzi ka Hissa'
        : 'Shared / Custom Contribution'
      : isUrdu
      ? 'مکمل دیگ کفالت'
      : isHindi
      ? 'पूर्ण देग प्रायोजन'
      : language === 'ro'
      ? 'Mukammal Deg Niyaz'
      : 'Full Deg Sponsorship';

    const effectiveSlipRate =
      rec.customPackageRatePerHead && rec.customPackageRatePerHead > 0
        ? rec.customPackageRatePerHead
        : rec.devotees > 0 && rec.amount > 0
        ? Math.round((rec.amount / rec.devotees) * 100) / 100
        : null;

    const slipPkgRows: Array<{ label: string; value: string; mono?: boolean }> = [
      {
        label: slipPkgNameLabel,
        value: rec.customPackageTitle || defaultPackageTypeText,
      },
      ...(rec.customPackageCode
        ? [{ label: slipPkgCodeLabel, value: rec.customPackageCode, mono: true }]
        : []),
      {
        label: bt.summaryDegLabel,
        value: rec.degCategoryLabel || rec.degTitle,
      },
      ...(rec.customPackageTitle
        ? [{ label: slipPkgModeLabel, value: defaultPackageTypeText }]
        : []),
      ...(isRecNormal && rec.nonVegDishLabel
        ? [{ label: bt.summaryDishLabel, value: rec.nonVegDishLabel }]
        : []),
      ...(isRecNormal && rec.nonVegSizeLabel && rec.degQuantity
        ? [
            {
              label: bt.summarySizeQtyLabel,
              value: `${rec.nonVegSizeLabel} × ${rec.degQuantity}`,
            },
          ]
        : []),
      { label: bt.summaryDevoteesLabel, value: slipServingText },
      ...(effectiveSlipRate
        ? [
            {
              label: slipPkgRateLabel,
              value: `₹${effectiveSlipRate.toLocaleString('en-IN')}${pkgCopy.ratePerHeadSuffix}`,
            },
          ]
        : []),
      ...(rec.customPackageNote
        ? [{ label: slipPkgNoteLabel, value: rec.customPackageNote }]
        : []),
    ];

    const slipHtml = `<!DOCTYPE html>
<html lang="${escapeHtml(language)}" dir="${slipDir}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(bt.receiptTitle)} - ${escapeHtml(rec.bookingRef)}</title>
${
  isUrdu
    ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;600;700&family=Noto+Nastaliq+Urdu:wght@400;700&display=swap" />`
    : ''
}
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px 16px; background: #0a0a0a; color: #1c1917; font-family: ${
    isUrdu
      ? "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', Georgia, serif"
      : isHindi
      ? "'Noto Sans Devanagari', Arial, sans-serif"
      : "Georgia, 'Times New Roman', serif"
  }; ${isUrdu ? 'line-height: 1.9;' : ''} }
  .sheet { max-width: 760px; margin: 0 auto; background: #faf8f2; border: 2px solid #b8922e; padding: 36px 40px; }
  .header { text-align: center; border-bottom: 1px solid #d6c596; padding-bottom: 20px; margin-bottom: 24px; }
  .kicker { font-size: ${isUrdu ? '13px' : '11px'}; letter-spacing: ${isUrdu || isHindi ? '0' : '3px'}; text-transform: ${isUrdu || isHindi ? 'none' : 'uppercase'}; color: #8c6a16; font-family: ${isUrdu ? "'Noto Naskh Arabic', 'Noto Nastaliq Urdu', serif" : 'inherit'}; font-weight: bold; }
  .org { font-size: 26px; margin: 8px 0 4px; color: #1a150b; font-family: ${isUrdu ? "'Noto Naskh Arabic', 'Noto Nastaliq Urdu', serif" : 'inherit'}; }
  .sub { font-size: ${isUrdu ? '19px' : '13px'}; color: #57534e; }
  .status { display: inline-block; margin-top: 12px; padding: 5px 14px; border: 1px solid #b8922e; font-size: ${isUrdu ? '17px' : '11px'}; color: #7c5c10; font-weight: bold; }
  .pkg-box { background: #fffbf0; border: 1px solid #d4b668; border-${isUrdu ? 'right' : 'left'}: 4px solid #9a7418; padding: 14px 18px; margin: 0 0 18px; }
  .pkg-title { font-size: ${isUrdu ? '16px' : '11px'}; letter-spacing: ${isUrdu || isHindi ? '0' : '2px'}; font-weight: bold; color: #8c6a16; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid #e7dfc9; }
  .pkg-grid { width: 100%; border-collapse: collapse; font-size: ${isUrdu ? '18px' : '12.5px'}; }
  .pkg-grid td { padding: 5px 4px; vertical-align: top; }
  .pkg-grid td.plabel { width: 38%; color: #78716c; font-weight: bold; }
  .pkg-grid td.pval { color: #1c1917; font-weight: 600; }
  .pkg-grid td.pmono { font-family: monospace; color: #8c6a16; font-weight: 700; direction: ltr; }
  .grid { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: ${isUrdu ? '19px' : '13px'}; }
  .grid td { padding: 10px 12px; border-bottom: 1px solid #e7dfc9; vertical-align: top; }
  .grid td.label { width: 38%; color: #78716c; font-size: ${isUrdu ? '18px' : '12px'}; font-weight: bold; }
  .grid td.val { color: #1c1917; font-weight: 600; }
  .amount-box { background: #14110a; color: #f5e6c4; padding: 18px 22px; margin: 22px 0; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
  .amount-label { font-size: ${isUrdu ? '14px' : '11px'}; color: #d4af37; }
  .amount-val { font-size: 28px; font-weight: bold; color: #ffffff; white-space: nowrap; direction: ltr; }
  .footer { margin-top: 28px; padding-top: 16px; border-top: 1px solid #d6c596; font-size: ${isUrdu ? '15px' : '12px'}; color: #57534e; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  @media print { body { background: #ffffff; padding: 0; } .sheet { border: 1px solid #b8922e; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="kicker">${escapeHtml(slipHeaderKicker)}</div>
      <h1 class="org">${escapeHtml(bt.slipOrgTitle)}</h1>
      <div class="sub">${escapeHtml(bt.slipOrgSub)}</div>
      <div class="status">${escapeHtml(statusText)}</div>
    </div>

    <div class="amount-box">
      <div>
        <div class="amount-label">${escapeHtml(slipCategoryHeading)}</div>
        <div style="font-size:18px;margin-top:4px;">${escapeHtml(slipCategoryTitle)}</div>
      </div>
      <div style="text-align:${isUrdu ? 'left' : 'right'};">
        <div class="amount-label">${escapeHtml(bt.summaryAmountLabel)}</div>
        <div class="amount-val">${escapeHtml(formatInr(rec.amount))}</div>
      </div>
    </div>

    <div class="pkg-box">
      <div class="pkg-title">${escapeHtml(slipPkgSectionTitle)}</div>
      <table class="pkg-grid">
        ${slipPkgRows
          .map(
            (r) =>
              `<tr><td class="plabel">${escapeHtml(r.label)}</td><td class="${
                r.mono ? 'pmono' : 'pval'
              }">${escapeHtml(r.value)}</td></tr>`
          )
          .join('')}
      </table>
    </div>

    <table class="grid">
      <tr><td class="label">${escapeHtml(bt.bookingRefLabel)}</td><td class="val" dir="ltr">${escapeHtml(rec.bookingRef)}</td></tr>
      <tr><td class="label">${escapeHtml(bt.slipRecordedOnLabel)}</td><td class="val">${escapeHtml(rec.dateTime)}</td></tr>
      <tr><td class="label">${escapeHtml(bt.summaryOccasionLabel)}</td><td class="val">${escapeHtml(rec.occasionLabel)}</td></tr>
      ${
        isRecNormal && rec.preferredDate
          ? `<tr><td class="label">${escapeHtml(bt.summaryDateLabel)}</td><td class="val">${escapeHtml(rec.preferredDate)}</td></tr>`
          : ''
      }
      <tr><td class="label">${escapeHtml(bt.summaryDuaLabel)}</td><td class="val">${escapeHtml(rec.duaNames)}</td></tr>
      <tr><td class="label">${escapeHtml(bt.slipMediaProofLabel)}</td><td class="val">${escapeHtml(rec.mediaUpdates ? bt.slipRequested : bt.slipNotRequested)}</td></tr>
      <tr><td class="label">${escapeHtml(bt.sponsorNameLabel)}</td><td class="val">${escapeHtml(rec.sponsorName)}</td></tr>
      <tr><td class="label">${escapeHtml(bt.slipContactLabel)}</td><td class="val" dir="ltr">${escapeHtml(rec.sponsorMobile)}</td></tr>
      <tr><td class="label">${escapeHtml(bt.slipEmailLabel)}</td><td class="val" dir="ltr">${escapeHtml(rec.sponsorEmail)}</td></tr>
      <tr><td class="label">${escapeHtml(bt.locationLabel)}</td><td class="val">${escapeHtml(rec.city)}, ${escapeHtml(rec.country)}</td></tr>
      <tr><td class="label">${escapeHtml(bt.paymentModeLabel)}</td><td class="val">${escapeHtml(modeText)}</td></tr>
      ${
        rec.mode === 'cash' && rec.cashPaymentVisitDate
          ? `<tr><td class="label">${escapeHtml(oct.rowVisitDateLabel)}</td><td class="val">${escapeHtml(rec.cashPaymentVisitDateFormatted || rec.cashPaymentVisitDate)}</td></tr>`
          : ''
      }
      ${
        rec.paymentId
          ? `<tr><td class="label">${escapeHtml(bt.txnRefLabel)}</td><td class="val" dir="ltr">${escapeHtml(rec.paymentId)}</td></tr>`
          : ''
      }
      ${
        rec.pan
          ? `<tr><td class="label">${escapeHtml(bt.slipPanLabel)}</td><td class="val" dir="ltr">${escapeHtml(rec.pan)}</td></tr>`
          : ''
      }
      ${
        rec.specialNotes
          ? `<tr><td class="label">${escapeHtml(bt.slipSpecialNotesLabel)}</td><td class="val">${escapeHtml(rec.specialNotes)}</td></tr>`
          : ''
      }
    </table>

    <div class="footer">
      <div><strong>${escapeHtml(bt.slipHelplineLabel)}:</strong> <span dir="ltr">+91 9680872049</span></div>
      <div><strong>${escapeHtml(bt.slipBankLabel)}:</strong> <span dir="ltr">${escapeHtml(paymentConfig.bank.bankName)} &middot; A/C ${escapeHtml(paymentConfig.bank.accountNumber)} &middot; IFSC ${escapeHtml(paymentConfig.bank.ifsc)}</span></div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([slipHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${rec.bookingRef}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadOfficialPdf = async (rec: BookingReceipt) => {
    if (isDownloadingPdf) return;
    const recNo = rec.donationReceiptNumber || rec.bookingRef;
    if (rec.status === 'SUCCESS' && rec.receiptAccessToken && recNo) {
      setIsDownloadingPdf(true);
      try {
        const res = await fetch(
          `/api/donations/receipt-pdf/${encodeURIComponent(recNo)}?token=${encodeURIComponent(rec.receiptAccessToken)}`
        );
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/pdf')) {
          const pdfBlob = await res.blob();
          const url = URL.createObjectURL(pdfBlob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `Maulai-Growh-Foundation-Receipt-${recNo}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          return;
        }
      } catch {
        // Fallback to printable slip
      } finally {
        setIsDownloadingPdf(false);
      }
    }
    handleDownloadSlip(rec);
  };

  const handleResendReceiptEmail = async (rec: BookingReceipt) => {
    const recNo = rec.donationReceiptNumber || rec.bookingRef;
    if (rec.status !== 'SUCCESS' || !rec.receiptAccessToken || !recNo || isResendingEmail) {
      return;
    }
    setIsResendingEmail(true);
    setResendEmailFeedback(null);
    try {
      const res = await fetch('/api/donations/resend-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiptNumber: recNo,
          token: rec.receiptAccessToken,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (res.ok && data?.success) {
        setReceipt((prev) =>
          prev
            ? {
                ...prev,
                receiptStatus: data.receiptStatus || 'EMAIL_SENT',
                receiptEmailSentAt: data.emailSentAt ?? new Date().toISOString(),
                receiptEmailError: null,
              }
            : prev
        );
        setResendEmailFeedback({ type: 'success', text: dt.resendSuccessMsg });
      } else {
        setReceipt((prev) =>
          prev
            ? {
                ...prev,
                receiptStatus: data?.receiptStatus || 'EMAIL_FAILED',
              }
            : prev
        );
        setResendEmailFeedback({ type: 'error', text: dt.resendFailedMsg });
      }
    } catch {
      setResendEmailFeedback({ type: 'error', text: dt.resendFailedMsg });
    } finally {
      setIsResendingEmail(false);
    }
  };

  const handleResetBooking = () => {
    closeActiveLiveQr();
    setReceipt(null);
    setCashPaymentVisitDate('');
    setCashVisitDateError('');
    setResendEmailFeedback(null);
    setPaymentError('');
    setIsProcessing(false);
    setIsSubmittingCash(false);
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stepItems: Array<{ num: 1 | 2 | 3; label: string }> = [
    { num: 1, label: bt.step1Label },
    { num: 2, label: bt.step2Label },
    { num: 3, label: bt.step3Label },
  ];

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`deg-booking-page min-h-screen bg-[#070605] text-stone-100 pt-20 pb-16 sm:pt-28 sm:pb-24 px-3.5 sm:px-6 lg:px-8 relative overflow-x-hidden ${fontBody}`}
    >
      {/* Subtle architectural background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.08)_0%,_rgba(7,6,5,0)_55%)]"
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Top Back Navigation */}
        <div className="deg-topbar mb-4 sm:mb-8 flex items-center justify-between gap-3 border-b border-brand-gold/15 pb-3 sm:pb-5">
          <button
            type="button"
            onClick={() => navigate('/activities')}
            className="deg-back-btn inline-flex items-center gap-2 min-h-[44px] text-stone-300 sm:text-stone-400 hover:text-brand-gold transition-colors text-sm"
          >
            {isUrdu ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            <span>{bt.backToDegs}</span>
          </button>

          <div
            className={`deg-topbar-kicker hidden sm:flex items-center gap-2.5 text-xs text-brand-gold/80 ${labelTracking}`}
          >
            <span>{bt.kickerLocation}</span>
            <span aria-hidden="true" className="text-brand-gold/40">
              ·
            </span>
            <span>{bt.kickerTradition}</span>
            <span aria-hidden="true" className="text-brand-gold/40">
              ·
            </span>
            <span>
              {isNonVeg ? (isNormalVeg ? bt.kickerNormalVeg : bt.kickerNonVeg) : bt.kickerVeg}
            </span>
          </div>
        </div>

        {/* Institutional Editorial Header */}
        <header className="deg-header mb-5 sm:mb-10 max-w-3xl">
          <p className={`sm:hidden text-[11px] text-brand-gold/85 mb-1.5 ${labelTracking}`}>
            {bt.kickerLocation} ·{' '}
            {isNonVeg ? (isNormalVeg ? bt.kickerNormalVeg : bt.kickerNonVeg) : bt.kickerVeg}
          </p>
          <h1
            className={`${fontHeading} text-[24px] sm:text-4xl lg:text-[2.75rem] font-bold text-brand-gold leading-[1.22] mb-2 sm:mb-4 text-balance`}
          >
            {bt.pageTitle}
          </h1>
          <p className="text-stone-300 text-[13px] sm:text-base leading-relaxed">
            {bt.pageSubtitle}
          </p>
        </header>

        {/* Segmented Progress Indicator (Steps 1–3) */}
        {step < 4 && (
          <nav
            aria-label="Booking progress"
            className="deg-stepper mb-4 sm:mb-10 grid grid-cols-3 rounded-xl sm:rounded-none overflow-hidden border border-brand-gold/20 bg-[#0d0c09]"
          >
            {stepItems.map((item) => {
              const isCurrent = step === item.num;
              const isDone = step > item.num;
              const canJump = isDone;
              const shortStepTitle = item.label.replace(/^0?\d+\.\s*/, '');
              return (
                <button
                  key={item.num}
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setStep(item.num)}
                  className={`deg-step-btn relative px-2 py-3 sm:px-5 sm:py-4 text-center sm:text-start transition-colors border-e last:border-e-0 border-brand-gold/15 ${
                    isCurrent
                      ? 'deg-step-btn-active bg-brand-gold/12 text-brand-gold'
                      : isDone
                      ? 'deg-step-btn-done bg-[#12100b] text-stone-200 hover:bg-brand-gold/5 cursor-pointer'
                      : 'text-stone-500 cursor-default'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-1.5 sm:gap-2">
                    <span
                      className={`sm:hidden w-6 h-6 rounded-full border text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                        isCurrent
                          ? 'border-brand-gold bg-brand-gold text-black'
                          : isDone
                          ? 'border-brand-gold/70 bg-brand-gold/15 text-brand-gold'
                          : 'border-stone-700 text-stone-500'
                      }`}
                    >
                      {isDone ? <Check size={12} strokeWidth={3} /> : item.num}
                    </span>
                    <span className={`sm:hidden text-[11px] font-semibold leading-tight line-clamp-2 ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                      {shortStepTitle}
                    </span>
                    <span className={`hidden sm:inline text-sm font-semibold leading-snug ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                      {item.label}
                    </span>
                    {isDone && (
                      <Check size={15} className="hidden sm:inline text-brand-gold shrink-0" />
                    )}
                  </div>
                  {isCurrent && (
                    <span className="deg-step-underline absolute inset-x-0 bottom-0 h-[2px] bg-brand-gold" />
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Mobile & Tablet Live Selection Summary Bar (Steps 1–3, hidden on desktop lg+) */}
        {step < 4 && (
          <div className="deg-live-summary-bar lg:hidden mb-5 rounded-xl border border-brand-gold/30 bg-[#120f0a] overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileSummaryOpen((prev) => !prev)}
              className="deg-live-summary-trigger w-full px-4 py-3 flex items-center justify-between gap-3 text-start min-h-[56px]"
            >
              <div className="min-w-0 flex-1">
                <div className={`text-[11px] text-brand-gold/90 font-semibold truncate ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                  {selectedDegTitle}
                  {isNonVeg ? ` · ${selectedNonVegDishLabel}` : ''}
                </div>
                <div className="text-xs text-stone-300 mt-0.5 tabular-nums truncate">
                  {isNonVeg && contributionMode === 'full'
                    ? `${selectedNonVegSizeLabel} × ${degQuantity} · `
                    : ''}
                  {activeDevotees > 0
                    ? `${bt.servingApprox} ${formatCount(activeDevotees)} ${bt.peopleUnit}`
                    : bt.summaryHeading}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="text-end">
                  <div dir="ltr" className="text-base font-bold text-brand-gold tabular-nums leading-tight">
                    {activeAmount > 0 ? formatInr(activeAmount) : '₹0'}
                  </div>
                  <div className="text-[10px] text-stone-400">
                    {mobileSummaryOpen
                      ? isUrdu
                        ? 'بند کریں'
                        : isHindi
                        ? 'बंद करें'
                        : language === 'ro'
                        ? 'Chhupayein'
                        : 'Hide'
                      : isUrdu
                      ? 'تفصیل'
                      : isHindi
                      ? 'विवरण'
                      : language === 'ro'
                      ? 'Tafseel'
                      : 'Details'}
                  </div>
                </div>
                <span className="w-7 h-7 rounded-md border border-brand-gold/25 bg-[#0a0806] flex items-center justify-center text-brand-gold">
                  {mobileSummaryOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </span>
              </div>
            </button>

            {mobileSummaryOpen && (
              <div className="px-4 pb-3.5 pt-2.5 border-t border-brand-gold/15 bg-[#0b0907] space-y-2 text-xs">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-stone-400">{bt.summaryDegLabel}</span>
                  <span className="text-stone-100 font-medium text-end">{selectedDegTitle}</span>
                </div>
                {isNonVeg && (
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-stone-400">{bt.summaryDishLabel}</span>
                    <span className="text-stone-100 font-medium text-end">{selectedNonVegDishLabel}</span>
                  </div>
                )}
                {isNonVeg && contributionMode === 'full' && (
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-stone-400">{bt.summarySizeQtyLabel}</span>
                    <span className="text-stone-100 font-medium text-end tabular-nums">
                      {selectedNonVegSizeLabel} × {degQuantity} {degQtyUnit}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-stone-400">{bt.summaryOccasionLabel}</span>
                  <span className="text-stone-100 font-medium text-end">{selectedOccasionLabel}</span>
                </div>
                {isNonVeg && (
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-stone-400">{bt.summaryDateLabel}</span>
                    <span className="text-stone-100 font-medium text-end">{displayDate}</span>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-3 pt-2 border-t border-brand-gold/15">
                  <span className="text-stone-300 font-semibold">{bt.summaryAmountLabel}</span>
                  <span dir="ltr" className="text-sm font-bold text-brand-gold tabular-nums">
                    {activeAmount > 0 ? formatInr(activeAmount) : '₹0'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main 2-Column Layout (or Centered Receipt on Step 4) */}
        {step === 4 && receipt ? (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="deg-receipt-card max-w-3xl mx-auto rounded-xl sm:rounded-none border border-brand-gold/30 bg-[#0d0c09] p-4 sm:p-10"
          >
            <div className="flex flex-col items-center text-center border-b border-brand-gold/20 pb-8 mb-8">
              <div
                className={`deg-receipt-icon w-14 h-14 border flex items-center justify-center mb-5 ${
                  receipt.mode === 'cash' && receipt.status === 'OFFLINE_PAYMENT_PENDING'
                    ? 'border-amber-400/50 bg-amber-500/10 text-amber-300'
                    : 'border-brand-gold/50 bg-brand-gold/10 text-brand-gold'
                }`}
              >
                {receipt.mode === 'cash' && receipt.status === 'OFFLINE_PAYMENT_PENDING' ? (
                  <Clock size={28} />
                ) : (
                  <CheckCircle2 size={28} />
                )}
              </div>
              <p
                className={`text-xs mb-2 ${labelTracking} ${
                  receipt.mode === 'cash' && receipt.status === 'OFFLINE_PAYMENT_PENDING'
                    ? 'text-amber-300 font-semibold'
                    : 'text-brand-gold'
                }`}
              >
                {receipt.status === 'OFFLINE_PAYMENT_PENDING'
                  ? oct.pendingKicker
                  : receipt.status === 'SUCCESS'
                  ? dt.statusVerified
                  : receipt.status === 'REFUNDED'
                  ? dt.statusRefunded
                  : receipt.status === 'FAILED'
                  ? dt.statusFailed
                  : bt.receiptStatusPending}
              </p>
              <h2 className={`${fontHeading} text-2xl sm:text-3xl font-bold text-white mb-3`}>
                {receipt.status === 'OFFLINE_PAYMENT_PENDING'
                  ? oct.pendingTitle
                  : bt.receiptTitle}
              </h2>
              <p className="text-stone-300 text-sm sm:text-base max-w-xl leading-relaxed">
                {receipt.status === 'OFFLINE_PAYMENT_PENDING'
                  ? oct.pendingSubtitle.replace('{name}', receipt.sponsorName)
                  : bt.receiptSubtitle.replace('{name}', receipt.sponsorName)}
              </p>
            </div>

            {/* Key Ledger Numbers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="deg-receipt-kpi border border-brand-gold/20 bg-[#12100b] p-4">
                <p className={`text-[11px] text-stone-400 mb-1 ${labelTracking}`}>
                  {bt.bookingRefLabel}
                </p>
                <p dir="ltr" className="text-lg font-bold text-brand-gold tabular-nums">
                  {receipt.bookingRef}
                </p>
              </div>
              <div className="deg-receipt-kpi border border-brand-gold/20 bg-[#12100b] p-4">
                <p className={`text-[11px] text-stone-400 mb-1 ${labelTracking}`}>
                  {receipt.status === 'OFFLINE_PAYMENT_PENDING'
                    ? oct.expectedCashPendingLabel
                    : bt.summaryAmountLabel}
                </p>
                <p dir="ltr" className="text-lg font-bold text-white tabular-nums">
                  {formatInr(receipt.amount)}
                </p>
              </div>
            </div>

            {/* Offline Cash Pending Verification & Foundation Address Notice */}
            {receipt.mode === 'cash' && receipt.status === 'OFFLINE_PAYMENT_PENDING' && (
              <div className="deg-receipt-notice mb-8 border border-amber-500/40 bg-amber-950/20 p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Banknote size={20} className="text-amber-300 shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <p className={`text-xs font-bold text-amber-300 ${labelTracking} ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                      {oct.cashStatusBoxHeading}
                    </p>
                    <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                      {oct.cashStatusBoxBodyBeforePaid}
                      <strong>{oct.cashStatusBoxPaidWord}</strong>
                      {oct.cashStatusBoxBodyMiddle}
                      <strong>{oct.cashStatusBoxStaffBold}</strong>
                      {oct.cashStatusBoxBodyAfter}
                      {(receipt.degType === 'bari' || receipt.degType === 'chhoti') &&
                        oct.cashStatusShahiNote}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-amber-500/25 pt-4">
                  <div className="bg-[#0d0c09] border border-brand-gold/25 p-3.5">
                    <div className={`flex items-center gap-1.5 text-[11px] text-brand-gold font-semibold mb-1 ${labelTracking} ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                      <Calendar size={13} />
                      <span>{oct.plannedVisitDateHeading}</span>
                    </div>
                    <p className="text-sm font-bold text-white">
                      {formatOfflineVisitDateForLang(
                        receipt.cashPaymentVisitDate,
                        language,
                        receipt.cashPaymentVisitDateFormatted || receipt.cashPaymentVisitDate
                      )}
                    </p>
                    <p className="text-[11px] text-stone-400 mt-1">
                      {oct.plannedVisitDateNote}
                    </p>
                  </div>

                  <div className="bg-[#0d0c09] border border-brand-gold/25 p-3.5">
                    <div className={`flex items-center gap-1.5 text-[11px] text-brand-gold font-semibold mb-1 ${labelTracking} ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                      <MapPin size={13} />
                      <span>{oct.foundationAddressHeading}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-stone-100 leading-snug">
                      {isUrdu || isHindi
                        ? oct.officialAddressText
                        : receipt.foundationAddress || OFFICIAL_FOUNDATION_ADDRESS}
                    </p>
                    <a
                      href={receipt.foundationMapsUrl || OFFICIAL_FOUNDATION_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-gold hover:underline"
                    >
                      <span>{oct.openMapsBtn}</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>

                {receipt.donorEmailStatus === 'SENT' && receipt.sponsorEmail && (
                  <div className="flex items-start gap-2 text-xs text-emerald-300 border-t border-amber-500/20 pt-3">
                    <Mail size={15} className="shrink-0 mt-0.5" />
                    <p>
                      {language === 'ur' ? (
                        <>
                          آپ کی باضابطہ <strong>پی ڈی ایف بکنگ تصدیقی سلپ</strong> (جس میں نقد ادائیگی کی تاریخِ آمد، فاؤنڈیشن کا مکمل پتہ اور گوگل میپس کیو آر کوڈ شامل ہے) آپ کے ای میل{' '}
                          <span dir="ltr" className="font-mono text-white">
                            {receipt.sponsorEmail}
                          </span>{' '}
                          پر ارسال کر دی گئی ہے۔
                        </>
                      ) : language === 'hi' ? (
                        <>
                          आपकी आधिकारिक <strong>पीडीएफ बुकिंग पुष्टिकरण पर्ची</strong> (जिसमें नकद भुगतान की आगमन तिथि, फ़ाउंडेशन का पूर्ण पता और गूगल मैप्स क्यूआर कोड शामिल है) आपके ईमेल{' '}
                          <span dir="ltr" className="font-mono text-white">
                            {receipt.sponsorEmail}
                          </span>{' '}
                          पर भेज दी गई है।
                        </>
                      ) : language === 'ro' ? (
                        <>
                          Aapki official <strong>PDF Booking Tasdeeq Slip</strong> (jismein cash payment ki tareekh, Maulai Growh Foundation ka pata aur Google Maps QR code shamil hai) aapke email{' '}
                          <span dir="ltr" className="font-mono text-white">
                            {receipt.sponsorEmail}
                          </span>{' '}
                          par bhej di gayi hai.
                        </>
                      ) : (
                        <>
                          Your official <strong>PDF Booking Confirmation Slip</strong> (containing
                          your planned cash payment visit date, Maulai Growh Foundation address,
                          and Google Maps QR code) has been emailed to{' '}
                          <span dir="ltr" className="font-mono text-white">
                            {receipt.sponsorEmail}
                          </span>
                          .
                        </>
                      )}
                    </p>
                  </div>
                )}

                {receipt.whatsappApiStatus === 'SENT' && (
                  <p className="text-xs text-emerald-300 border-t border-amber-500/20 pt-3">
                    {oct.whatsappSentBefore}
                    <span dir="ltr" className="font-mono">
                      {receipt.sponsorMobile}
                    </span>
                    {oct.whatsappSentAfter}
                  </p>
                )}
              </div>
            )}

            {/* Shahi Deg Exclusive 24-Hour Post-Booking Date Allotment Status Notice (ONLY after PAID) */}
            {(receipt.degType === 'bari' || receipt.degType === 'chhoti') &&
              receipt.status !== 'OFFLINE_PAYMENT_PENDING' && (
                <div className="mb-8 border border-brand-gold/40 bg-[#12100b] p-5">
                  <div className="flex items-start gap-3">
                    <Clock size={18} className="text-brand-gold shrink-0 mt-0.5" />
                    <div className="space-y-1.5">
                      <p className={`text-xs font-bold uppercase tracking-wider text-brand-gold ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                        {language === 'ur'
                          ? 'شاہی دیگ کی تاریخ کی الاٹمنٹ — 24 گھنٹوں کے اندر'
                          : language === 'hi'
                          ? 'शाही देग तिथि आवंटन — 24 घंटे के भीतर'
                          : language === 'ro'
                          ? 'Shahi Deg Tareekh Allotment — 24 Ghante ke Andar'
                          : 'Shahi Deg Date Allotment — Within 24 Hours'}
                      </p>
                      <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                        {language === 'ur'
                          ? `آپ کی شاہی دیگ بکنگ (${receipt.bookingRef}) محفوظ کر لی گئی ہے۔ فاؤنڈیشن ایڈمن 24 گھنٹوں کے اندر دستیاب شاہی دیگ تاریخ مقرر کر کے آپ کے رجسٹرڈ واٹس ایپ نمبر (${receipt.sponsorMobile}) پر باقاعدہ تصدیقی پیغام بھیجیں گے۔`
                          : language === 'hi'
                          ? `आपकी शाही देग बुकिंग (${receipt.bookingRef}) दर्ज हो गई है। फाउंडेशन एडमिन 24 घंटे के भीतर उपलब्ध शाही देग तिथि आवंटित कर आपके पंजीकृत व्हाट्सएप नंबर (${receipt.sponsorMobile}) पर आधिकारिक पुष्टि संदेश भेजेंगे।`
                          : language === 'ro'
                          ? `Aapki Shahi Deg booking (${receipt.bookingRef}) confirm aur darj ho chuki hai. Humare Foundation Admin 24 ghante ke andar dastiyab Shahi Deg tareekh muqarrar karke aapke registered WhatsApp number (${receipt.sponsorMobile}) par official tasdeeq paigham bhejenge.`
                          : `Your Shahi Deg booking (${receipt.bookingRef}) is confirmed and queued for date allotment. Our Foundation Admin will allot an available Shahi Deg date within 24 hours and send official confirmation automatically to your registered WhatsApp number (${receipt.sponsorMobile}).`}
                      </p>
                      {receipt.shahiAllotmentDeadline && (
                        <p className="text-[11px] text-stone-400 tabular-nums">
                          {language === 'ur'
                            ? 'تاریخ کی تصدیق کی آخری مدت: '
                            : language === 'hi'
                            ? 'तिथि पुष्टि समय-सीमा: '
                            : language === 'ro'
                            ? 'Tareekh Tasdeeq ki Aakhri Muddat (24-Hour SLA): '
                            : 'Date Confirmation Deadline (24-Hour SLA): '}
                          <span dir="ltr" className="text-brand-gold font-medium">
                            {new Date(receipt.shahiAllotmentDeadline).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

            {/* Detailed Ledger Table */}
            <dl className="divide-y divide-brand-gold/15 border-y border-brand-gold/20 text-sm mb-8">
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-stone-400">{bt.summaryDegLabel}</dt>
                <dd className="sm:col-span-2 text-white font-medium">{receipt.degTitle}</dd>
              </div>
              {receipt.degType === 'nonveg' && receipt.nonVegDishLabel && (
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-stone-400">{bt.summaryDishLabel}</dt>
                  <dd className="sm:col-span-2 text-stone-100 font-medium">
                    {receipt.nonVegDishLabel}
                  </dd>
                </div>
              )}
              {receipt.degType === 'nonveg' &&
                receipt.nonVegSizeLabel &&
                receipt.degQuantity && (
                  <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="text-stone-400">{bt.summarySizeQtyLabel}</dt>
                    <dd className="sm:col-span-2 text-stone-100 tabular-nums">
                      {receipt.nonVegSizeLabel} × {receipt.degQuantity}{' '}
                      {receipt.degQuantity === 1 ? bt.degUnitSingular : bt.degUnitPlural}
                    </dd>
                  </div>
                )}
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-stone-400">{bt.summaryDevoteesLabel}</dt>
                <dd className="sm:col-span-2 text-stone-100 tabular-nums">
                  {bt.servingApprox} {formatCount(receipt.devotees)} {bt.peopleUnit}
                </dd>
              </div>
              {receipt.customPackageCode && (
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-stone-400">{pkgCopy.summaryPackageCodeLabel}</dt>
                  <dd className="sm:col-span-2 text-emerald-400 font-medium">
                    <span>{receipt.customPackageTitle || receipt.degTitle}</span>
                    <span className="text-stone-400"> · </span>
                    <span dir="ltr" className="font-mono text-brand-gold font-bold">
                      {receipt.customPackageCode}
                    </span>
                    {receipt.customPackageRatePerHead ? (
                      <span className="text-stone-300 font-mono tabular-nums">
                        {' '}
                        · <span dir="ltr">₹{receipt.customPackageRatePerHead}</span>
                        {pkgCopy.ratePerHeadSuffix}
                      </span>
                    ) : null}
                    {receipt.customPackageNote ? (
                      <p className="text-xs text-stone-400 font-normal mt-1">
                        {receipt.customPackageNote}
                      </p>
                    ) : null}
                  </dd>
                </div>
              )}
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-stone-400">{bt.summaryOccasionLabel}</dt>
                <dd className="sm:col-span-2 text-stone-100">{receipt.occasionLabel}</dd>
              </div>
              {receipt.degType === 'nonveg' && receipt.preferredDate && (
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-stone-400">{bt.summaryDateLabel}</dt>
                  <dd className="sm:col-span-2 text-stone-100">{receipt.preferredDate}</dd>
                </div>
              )}
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-stone-400">{bt.summaryDuaLabel}</dt>
                <dd className="sm:col-span-2 text-stone-100">{receipt.duaNames}</dd>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-stone-400">{bt.sponsorNameLabel}</dt>
                <dd className="sm:col-span-2 text-stone-100">{receipt.sponsorName}</dd>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-stone-400">{bt.locationLabel}</dt>
                <dd className="sm:col-span-2 text-stone-100">
                  {receipt.city}, {receipt.country}
                </dd>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-stone-400">{bt.paymentModeLabel}</dt>
                <dd className="sm:col-span-2 text-stone-100">
                  {receipt.mode === 'cash'
                    ? oct.modeCashLabel
                    : receipt.mode === 'bank'
                    ? bt.modeBank
                    : receipt.mode === 'upi'
                    ? bt.modeUpi
                    : dt.tabOnline}
                </dd>
              </div>
              {receipt.mode === 'cash' && (
                <>
                  <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="text-stone-400">{oct.rowCashStatusLabel}</dt>
                    <dd className="sm:col-span-2 text-amber-300 font-semibold">
                      {oct.rowCashStatusVal}
                    </dd>
                  </div>
                  <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="text-stone-400">{oct.rowVisitDateLabel}</dt>
                    <dd className="sm:col-span-2 text-brand-gold font-semibold">
                      {formatOfflineVisitDateForLang(
                        receipt.cashPaymentVisitDate,
                        language,
                        receipt.cashPaymentVisitDateFormatted || receipt.cashPaymentVisitDate
                      )}
                    </dd>
                  </div>
                  <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <dt className="text-stone-400">{oct.rowAddressLabel}</dt>
                    <dd className="sm:col-span-2 text-stone-100 space-y-1">
                      <div>
                        {isUrdu || isHindi
                          ? oct.officialAddressText
                          : receipt.foundationAddress || OFFICIAL_FOUNDATION_ADDRESS}
                      </div>
                      <a
                        href={receipt.foundationMapsUrl || OFFICIAL_FOUNDATION_MAPS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-brand-gold hover:underline"
                      >
                        <span>{oct.viewMapsBtn}</span>
                        <ExternalLink size={12} />
                      </a>
                    </dd>
                  </div>
                </>
              )}
              {receipt.paymentId && (
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-stone-400">{bt.txnRefLabel}</dt>
                  <dd dir="ltr" className="sm:col-span-2 text-brand-gold font-mono">
                    {receipt.paymentId}
                  </dd>
                </div>
              )}
            </dl>

            {receipt.status === 'SUCCESS' && receipt.receiptAccessToken && (
              <div
                className={`mb-6 border px-4 py-3.5 flex items-start gap-3 ${
                  receipt.receiptStatus === 'EMAIL_SENT'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : receipt.receiptStatus === 'EMAIL_FAILED'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                    : 'bg-brand-gold/10 border-brand-gold/30 text-brand-gold'
                }`}
              >
                <Mail size={18} className="shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm leading-relaxed">
                  {receipt.receiptStatus === 'EMAIL_SENT'
                    ? dt.emailReceiptSentBanner
                    : receipt.receiptStatus === 'EMAIL_FAILED'
                    ? dt.emailReceiptFailedBanner
                    : dt.emailReceiptSendingBanner}
                </p>
              </div>
            )}

            {resendEmailFeedback && (
              <p
                className={`text-xs sm:text-sm mb-4 font-medium ${
                  resendEmailFeedback.type === 'success' ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {resendEmailFeedback.text}
              </p>
            )}

            {/* Receipt Primary Actions (Never offer paid receipt download while OFFLINE_PAYMENT_PENDING) */}
            <div className="deg-receipt-actions grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
              <a
                href={buildWhatsappConfirmUrl(receipt)}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-2.5 px-5 py-3.5 bg-[#1f8a4c] hover:bg-[#19723f] text-white font-semibold text-sm transition-colors ${
                  receipt.status === 'OFFLINE_PAYMENT_PENDING' ? 'sm:col-span-2' : ''
                }`}
              >
                <MessageCircle size={18} />
                <span>
                  {receipt.status === 'OFFLINE_PAYMENT_PENDING'
                    ? oct.openWhatsappSummaryBtn
                    : bt.sendWhatsappBtn}
                </span>
              </a>
              {receipt.status !== 'OFFLINE_PAYMENT_PENDING' && (
                <button
                  type="button"
                  disabled={isDownloadingPdf}
                  onClick={() => handleDownloadOfficialPdf(receipt)}
                  className="flex items-center justify-center gap-2.5 px-5 py-3.5 bg-brand-gold hover:bg-[#e5c158] text-black font-semibold text-sm transition-colors cursor-pointer disabled:opacity-70"
                >
                  <Download size={18} />
                  <span>
                    {receipt.status === 'SUCCESS' && receipt.receiptAccessToken
                      ? dt.btnDownloadPdf
                      : bt.downloadSlipBtn}
                  </span>
                </button>
              )}
              {receipt.status === 'SUCCESS' && receipt.receiptAccessToken && (
                <button
                  type="button"
                  disabled={isResendingEmail}
                  onClick={() => handleResendReceiptEmail(receipt)}
                  className="sm:col-span-2 flex items-center justify-center gap-2.5 px-5 py-3 border border-brand-gold/40 bg-brand-gold/10 hover:bg-brand-gold hover:text-black text-brand-gold font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Mail size={18} />
                  <span>{isResendingEmail ? dt.btnResendingReceipt : dt.btnResendReceipt}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-brand-gold/15 text-sm">
              <button
                type="button"
                onClick={handleResetBooking}
                className="text-brand-gold hover:underline"
              >
                {bt.newBookingBtn}
              </button>
              <button
                type="button"
                onClick={() => navigate('/activities')}
                className="text-stone-400 hover:text-stone-200"
              >
                {bt.backToDegs}
              </button>
            </div>
          </motion.section>
        ) : (
          <div className="deg-main-grid grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
            {/* LEFT COLUMN: Interactive 3-Step Form */}
            <div className="deg-form-col lg:col-span-7">
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4 sm:space-y-8"
                  >
                    {/* Special Foundation Package Code Unlock Bar / Unlocked Card */}
                    <section className="deg-surface-card deg-package-card rounded-xl sm:rounded-none border border-brand-gold/30 bg-[#0d0c09] p-4 sm:p-6">
                      {unlockedPackage ? (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-gold/20 pb-3">
                            <div className={`flex items-center gap-2 text-xs font-bold text-emerald-400 ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                              <CheckCircle2 size={15} className="shrink-0" />
                              <span>{pkgCopy.unlockedKicker}</span>
                            </div>
                            <span
                              dir="ltr"
                              className="font-mono text-xs font-bold text-brand-gold tracking-wider"
                            >
                              {unlockedPackage.code}
                            </span>
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="space-y-1">
                              <h2 className={`${fontHeading} text-xl sm:text-2xl font-bold text-white`}>
                                {unlockedPackage.packageTitle}
                              </h2>
                              <p className="text-xs sm:text-sm text-stone-300">
                                {pkgCopy.degLabels[unlockedPackage.degCategory]}
                                {unlockedPackage.packageNote ? ` · ${unlockedPackage.packageNote}` : ''}
                              </p>
                              <p className="text-xs text-stone-400 tabular-nums">
                                {bt.servingApprox}{' '}
                                <strong className="text-stone-100 font-mono">
                                  {formatCount(unlockedPackage.devoteesCount)}
                                </strong>{' '}
                                {bt.peopleUnit}
                              </p>
                            </div>

                            <div className="text-start sm:text-end shrink-0" dir="ltr">
                              <div className="text-2xl sm:text-3xl font-bold text-brand-gold font-mono tabular-nums">
                                {formatInr(unlockedPackage.totalAmount)}
                              </div>
                              <div className="text-xs text-stone-400 font-mono tabular-nums mt-0.5">
                                ₹{unlockedPackage.effectiveRatePerHead}
                                {pkgCopy.ratePerHeadSuffix}
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-brand-gold/15 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                setUnlockedPackage(null);
                                setPackageCodeInput('');
                                setPackageError('');
                              }}
                              className="min-h-[40px] px-3.5 border border-brand-gold/30 hover:border-brand-gold text-stone-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <X size={13} />
                              <span>{pkgCopy.removeBtn}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <div className={`flex items-center gap-2 text-xs font-semibold text-brand-gold ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                            <Package size={15} className="shrink-0" />
                            <span>{pkgCopy.label}</span>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              dir="ltr"
                              value={packageCodeInput}
                              onChange={(e) => {
                                setPackageCodeInput(
                                  e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32)
                                );
                                if (packageError) setPackageError('');
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  void unlockCustomPackageWithServer(packageCodeInput);
                                }
                              }}
                              placeholder={pkgCopy.placeholder}
                              className="flex-1 min-h-[44px] rounded-md sm:rounded-none bg-black border border-brand-gold/30 focus:border-brand-gold px-3.5 text-sm font-mono tracking-wider text-white outline-none"
                            />
                            <button
                              type="button"
                              disabled={packageLoading}
                              onClick={() => void unlockCustomPackageWithServer(packageCodeInput)}
                              className="deg-primary-cta min-h-[44px] px-5 rounded-md sm:rounded-none bg-brand-gold hover:bg-[#e5c158] disabled:opacity-50 text-black text-xs sm:text-sm font-bold transition-colors shrink-0 cursor-pointer"
                            >
                              {packageLoading ? pkgCopy.unlockingBtn : pkgCopy.unlockBtn}
                            </button>
                          </div>
                          {packageError && (
                            <p className="text-xs text-red-400 flex items-center gap-1.5">
                              <AlertCircle size={13} className="shrink-0" />
                              <span>{packageError}</span>
                            </p>
                          )}
                        </div>
                      )}
                    </section>

                    {/* Section 1A: Choose Deg Category (hidden while Special Package is locked) */}
                    {!unlockedPackage && (
                    <section className="deg-surface-card deg-category-section rounded-xl sm:rounded-none border border-brand-gold/20 bg-[#0d0c09] p-4 sm:p-7">
                      <div className="flex items-center gap-2.5 mb-4 sm:mb-5">
                        <span className="sm:hidden w-6 h-6 rounded-full bg-brand-gold/15 border border-brand-gold/40 text-brand-gold text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                          1
                        </span>
                        <Utensils size={18} className="hidden sm:block text-brand-gold shrink-0" />
                        <h2 className={`${fontHeading} text-lg sm:text-xl font-bold text-white`}>
                          {bt.chooseDegHeading}
                        </h2>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        {(['bari', 'chhoti'] as DegType[]).map((key) => {
                          const isSelected = degType === key;
                          const title = key === 'bari' ? bt.bariDegName : bt.chhotiDegName;
                          const sub = key === 'bari' ? bt.bariDegSub : bt.chhotiDegSub;
                          const meta = key === 'bari' ? bt.bariDegMeta : bt.chhotiDegMeta;
                          const hist = key === 'bari' ? bt.bariDegHistory : bt.chhotiDegHistory;
                          const minPrice = DEG_CONFIG[key].tiers[0].amount;

                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => handleSelectDeg(key)}
                              className={`deg-choice-card text-start rounded-lg sm:rounded-none p-3.5 sm:p-5 border transition-all relative ${
                                isSelected
                                  ? 'deg-choice-card-active border-brand-gold bg-[#16130b] ring-1 ring-brand-gold/30 sm:ring-0'
                                  : 'border-brand-gold/20 bg-[#0a0907] hover:border-brand-gold/50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3">
                                <span className="text-[10px] font-semibold text-emerald-300/90 border border-emerald-500/30 bg-emerald-950/35 px-2 py-0.5 tracking-wide">
                                  {bt.vegBadge}
                                </span>
                                <span
                                  className={`w-5 h-5 border flex items-center justify-center shrink-0 ${
                                    isSelected
                                      ? 'border-brand-gold bg-brand-gold text-black'
                                      : 'border-stone-600'
                                  }`}
                                >
                                  {isSelected && <Check size={13} strokeWidth={3} />}
                                </span>
                              </div>
                              <div className="flex items-baseline justify-between gap-2 mb-1.5 sm:mb-2">
                                <span
                                  className={`${fontHeading} text-base sm:text-lg font-bold ${
                                    isSelected ? 'text-brand-gold' : 'text-stone-100'
                                  }`}
                                >
                                  {title}
                                </span>
                                <span
                                  dir="ltr"
                                  className="sm:hidden text-xs font-bold text-brand-gold tabular-nums shrink-0"
                                >
                                  {formatInr(minPrice)}+
                                </span>
                              </div>
                              <p className="text-xs text-stone-200 font-medium mb-1 sm:mb-1.5">{sub}</p>
                              <p className="text-[11px] sm:text-xs text-brand-gold/80 mb-1.5 sm:mb-2">{meta}</p>
                              <p className="text-xs text-stone-400 leading-relaxed">{hist}</p>
                            </button>
                          );
                        })}

                        {/* Full-Width Normal Deg (Veg & Non-Veg) Card */}
                        <button
                          type="button"
                          onClick={() => handleSelectDeg('nonveg')}
                          className={`deg-choice-card sm:col-span-2 text-start rounded-lg sm:rounded-none p-3.5 sm:p-5 border transition-all relative ${
                            isNonVeg
                              ? 'deg-choice-card-active border-brand-gold bg-[#17110b] ring-1 ring-brand-gold/30 sm:ring-0'
                              : 'border-brand-gold/25 bg-[#0a0907] hover:border-brand-gold/55'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-semibold text-emerald-300/95 border border-emerald-500/35 bg-emerald-950/40 px-2 py-0.5 tracking-wide">
                                {bt.normalVegTab}
                              </span>
                              <span className="text-[10px] font-semibold text-amber-200 border border-[#991b1b]/60 bg-[#991b1b]/25 px-2 py-0.5 tracking-wide">
                                {bt.normalNonVegTab}
                              </span>
                            </div>
                            <span
                              className={`w-5 h-5 border flex items-center justify-center shrink-0 ${
                                isNonVeg
                                  ? 'border-brand-gold bg-brand-gold text-black'
                                  : 'border-stone-600'
                              }`}
                            >
                              {isNonVeg && <Check size={13} strokeWidth={3} />}
                            </span>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-1.5 sm:mb-2">
                            <span
                              className={`${fontHeading} text-base sm:text-xl font-bold ${
                                isNonVeg ? 'text-brand-gold' : 'text-stone-100'
                              }`}
                            >
                              {bt.nonVegDegName}
                            </span>
                            <span
                              dir="ltr"
                              className="text-xs font-bold sm:font-semibold text-brand-gold tabular-nums"
                            >
                              {formatInr(5000)} – {formatInr(68000)}+
                            </span>
                          </div>
                          <p className="text-xs text-stone-200 font-medium mb-1">
                            {bt.nonVegDegSub}
                          </p>
                          <p className="text-[11px] sm:text-xs text-brand-gold/80 mb-1.5 sm:mb-2">{bt.nonVegDegMeta}</p>
                          <p className="text-xs text-stone-400 leading-relaxed">
                            {bt.nonVegDegHistory}
                          </p>
                        </button>
                      </div>

                      {isNonVeg && (
                        <div className="deg-kitchen-note mt-3.5 sm:mt-4 rounded-lg sm:rounded-none border border-brand-gold/25 sm:border-0 sm:border-s-2 sm:border-brand-gold bg-[#120e09] px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs text-stone-300 leading-relaxed flex items-start gap-2.5">
                          <ShieldCheck size={15} className="text-brand-gold shrink-0 mt-0.5" />
                          <span>
                            {isNormalVeg ? bt.normalVegKitchenNote : bt.nonVegKitchenNote}
                          </span>
                        </div>
                      )}
                    </section>
                    )}

                    {/* Section 1A-2: Normal Deg Veg / Non-Veg Menu Selection (Conditional) */}
                    {!unlockedPackage && isNonVeg && (
                      <section className="deg-surface-card deg-menu-section rounded-xl sm:rounded-none border border-brand-gold/20 bg-[#0d0c09] p-4 sm:p-7">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-5">
                          <div className="flex items-center gap-2.5">
                            <span className="sm:hidden w-6 h-6 rounded-full bg-brand-gold/15 border border-brand-gold/40 text-brand-gold text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                              2
                            </span>
                            <ChefHat size={18} className="hidden sm:block text-brand-gold shrink-0" />
                            <h2 className={`${fontHeading} text-lg sm:text-xl font-bold text-white`}>
                              {bt.nonVegDishHeading}
                            </h2>
                          </div>

                          {/* Veg / Non-Veg Switcher — Full-width 50/50 touch bar on mobile */}
                          <div className="deg-diet-switcher grid grid-cols-2 w-full sm:w-auto sm:inline-flex rounded-lg sm:rounded-none overflow-hidden border border-brand-gold/25 bg-[#090806]">
                            <button
                              type="button"
                              onClick={() => handleSelectNormalDiet('veg')}
                              className={`min-h-[44px] sm:min-h-0 px-3.5 py-2.5 sm:py-2 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                                isNormalVeg
                                  ? 'bg-emerald-700 text-white'
                                  : 'text-stone-300 hover:text-emerald-300'
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isNormalVeg ? 'bg-white' : 'bg-emerald-400'
                                }`}
                              />
                              <span>{bt.normalVegTab}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectNormalDiet('nonveg')}
                              className={`min-h-[44px] sm:min-h-0 px-3.5 py-2.5 sm:py-2 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 border-s border-brand-gold/20 ${
                                !isNormalVeg
                                  ? 'bg-[#991b1b] text-white'
                                  : 'text-stone-300 hover:text-amber-200'
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  !isNormalVeg ? 'bg-amber-300' : 'bg-[#ef4444]'
                                }`}
                              />
                              <span>{bt.normalNonVegTab}</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                          {activeNormalDishKeys.map((dishKey) => {
                            const isSelected = nonVegDish === dishKey;
                            const dishInfo = bt.nonVegDishes[dishKey];
                            const startingPrice = NONVEG_TIERS_BY_DISH[dishKey][0].amount;
                            return (
                              <button
                                key={dishKey}
                                type="button"
                                onClick={() => handleSelectNonVegDish(dishKey)}
                                className={`deg-choice-card text-start rounded-lg sm:rounded-none p-3.5 sm:p-4 border transition-all flex flex-col justify-between ${
                                  isSelected
                                    ? 'deg-choice-card-active border-brand-gold bg-[#171309] ring-1 ring-brand-gold/30 sm:ring-0'
                                    : 'border-brand-gold/20 bg-[#0a0907] hover:border-brand-gold/50'
                                }`}
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-2 mb-1 sm:mb-1.5">
                                    <span
                                      className={`text-sm font-bold leading-snug ${isUrdu ? 'deg-urdu-heading' : ''} ${
                                        isSelected ? 'text-brand-gold' : 'text-stone-100'
                                      }`}
                                    >
                                      {dishInfo.name}
                                    </span>
                                    <span
                                      className={`w-4 h-4 border flex items-center justify-center shrink-0 mt-0.5 ${
                                        isSelected
                                          ? 'border-brand-gold bg-brand-gold text-black'
                                          : 'border-stone-600'
                                      }`}
                                    >
                                      {isSelected && <Check size={11} strokeWidth={3} />}
                                    </span>
                                  </div>
                                  <p className="text-xs text-stone-400 leading-relaxed mb-2.5 sm:mb-3">
                                    {dishInfo.desc}
                                  </p>
                                </div>
                                <div
                                  className="text-[11px] font-semibold text-brand-gold/90 tabular-nums pt-2 border-t border-brand-gold/10"
                                >
                                  10 {bt.kgUnit}: <span dir="ltr">{formatInr(startingPrice)}</span> · 20 {bt.kgUnit}:{' '}
                                  <span dir="ltr">{formatInr(NONVEG_TIERS_BY_DISH[dishKey][1].amount)}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {/* Section 1B: Choose Sponsorship Package or Custom Share (hidden while Special Package is locked) */}
                    {!unlockedPackage && (
                    <section className="deg-surface-card deg-tier-section rounded-xl sm:rounded-none border border-brand-gold/20 bg-[#0d0c09] p-4 sm:p-7">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-5">
                        <div className="flex items-center gap-2.5">
                          <span className="sm:hidden w-6 h-6 rounded-full bg-brand-gold/15 border border-brand-gold/40 text-brand-gold text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                            {isNonVeg ? 3 : 2}
                          </span>
                          <Flame size={18} className="hidden sm:block text-brand-gold shrink-0" />
                          <h2 className={`${fontHeading} text-lg sm:text-xl font-bold text-white`}>
                            {bt.selectTierHeading}
                          </h2>
                        </div>

                        {/* Full Deg Packages Indicator */}
                        <div className="deg-full-tab hidden sm:inline-flex border border-brand-gold/25 bg-[#090806]">
                          <button
                            type="button"
                            onClick={() => {
                              setContributionMode('full');
                              setStep1Error('');
                            }}
                            className="px-3.5 py-2 text-xs font-semibold transition-colors bg-brand-gold text-black"
                          >
                            {bt.fullSponsorshipTab}
                          </button>
                        </div>
                      </div>

                      {contributionMode === 'full' ? (
                        <div className="space-y-3.5 sm:space-y-4">
                          <div className="deg-tier-grid grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
                            {selectedDegTiers.map((tier) => {
                              const selected = activeTier.id === tier.id;
                              const badgeLabel =
                                tier.badge === 'recommended'
                                  ? bt.recommendedLabel
                                  : tier.badge === 'royal'
                                  ? bt.royalPrepLabel
                                  : tier.badge === 'grand'
                                  ? bt.grandLangarLabel
                                  : '—';
                              return (
                                <button
                                  key={tier.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedTierId(tier.id);
                                    setStep1Error('');
                                  }}
                                  className={`deg-choice-card deg-tier-card rounded-lg sm:rounded-none p-3.5 sm:p-4 border text-start transition-all flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-stretch sm:justify-between sm:min-h-[132px] ${
                                    selected
                                      ? 'deg-choice-card-active border-brand-gold bg-[#171309] ring-1 ring-brand-gold/30 sm:ring-0'
                                      : 'border-brand-gold/20 bg-[#0a0907] hover:border-brand-gold/50'
                                  }`}
                                >
                                  {/* Mobile Compact Left Column / Desktop Header + Serving */}
                                  <div className="min-w-0 flex-1 sm:contents">
                                    <div className="flex items-center justify-between gap-2 mb-1 sm:mb-2.5">
                                      <span
                                        className={`text-[11px] font-semibold ${isUrdu ? 'deg-urdu-heading' : ''} ${
                                          tier.badge ? 'text-brand-gold' : 'text-stone-500'
                                        }`}
                                      >
                                        {badgeLabel}
                                      </span>
                                      {selected && (
                                        <Check size={15} className="hidden sm:block text-brand-gold shrink-0" />
                                      )}
                                    </div>
                                    <div className="sm:hidden">
                                      {tier.sizeKey && (
                                        <div className={`text-sm font-semibold text-stone-100 mb-0.5 ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                                          {bt.nonVegSizes[tier.sizeKey]}
                                        </div>
                                      )}
                                      <div className="text-xs text-stone-400">
                                        {bt.servingApprox}{' '}
                                        <span className="text-stone-200 font-semibold tabular-nums">
                                          {formatCount(tier.devotees)}
                                        </span>{' '}
                                        {bt.peopleUnit}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Mobile Right Price + Check */}
                                  <div className="sm:hidden flex items-center gap-2.5 shrink-0">
                                    <div
                                      dir="ltr"
                                      className={`text-lg font-bold tabular-nums ${
                                        selected ? 'text-brand-gold' : 'text-white'
                                      }`}
                                    >
                                      {formatInr(tier.amount)}
                                    </div>
                                    <span
                                      className={`w-5 h-5 border flex items-center justify-center shrink-0 ${
                                        selected
                                          ? 'border-brand-gold bg-brand-gold text-black'
                                          : 'border-stone-600'
                                      }`}
                                    >
                                      {selected && <Check size={12} strokeWidth={3} />}
                                    </span>
                                  </div>

                                  {/* Desktop / Tablet Lower Body */}
                                  <div className="hidden sm:block">
                                    {tier.sizeKey && (
                                      <div className={`text-xs font-semibold text-stone-200 mb-1 ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                                        {bt.nonVegSizes[tier.sizeKey]}
                                      </div>
                                    )}
                                    <div
                                      dir="ltr"
                                      className="text-xl sm:text-2xl font-bold text-white tabular-nums mb-1"
                                    >
                                      {formatInr(tier.amount)}
                                    </div>
                                    <div className="text-xs text-stone-400">
                                      {bt.servingApprox}{' '}
                                      <span className="text-stone-200 font-semibold tabular-nums">
                                        {formatCount(tier.devotees)}
                                      </span>{' '}
                                      {bt.peopleUnit}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          {/* Quantity Stepper for Normal Deg */}
                          {isNonVeg && (
                            <div className="deg-qty-bar rounded-lg sm:rounded-none border border-brand-gold/20 bg-[#0a0907] px-3.5 py-3 sm:px-4 sm:py-3.5 flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <div className={`text-xs font-semibold text-stone-200 ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                                  {bt.degQuantityLabel}
                                </div>
                                <div className="text-xs text-stone-400 mt-0.5 tabular-nums">
                                  <span dir="ltr">{formatInr(activeTier.amount)}</span> ×{' '}
                                  {degQuantity} {degQtyUnit} ={' '}
                                  <span dir="ltr" className="text-brand-gold font-semibold">
                                    {formatInr(activeAmount)}
                                  </span>
                                  <span className="hidden sm:inline">
                                    {' '}
                                    · {bt.servingApprox} {formatCount(activeDevotees)}{' '}
                                    {bt.peopleUnit}
                                  </span>
                                </div>
                              </div>
                              <div
                                dir="ltr"
                                className="deg-qty-stepper inline-flex items-center rounded-md sm:rounded-none overflow-hidden border border-brand-gold/30 bg-[#12100b] shrink-0"
                              >
                                <button
                                  type="button"
                                  aria-label="Decrease Deg quantity"
                                  onClick={() => setDegQuantity((q) => Math.max(1, q - 1))}
                                  disabled={degQuantity <= 1}
                                  className="min-h-[42px] min-w-[40px] sm:min-h-0 sm:min-w-0 flex items-center justify-center px-3 py-2 text-stone-200 hover:text-brand-gold disabled:opacity-35 transition-colors"
                                >
                                  <Minus size={14} />
                                </button>
                                <span className="px-3.5 py-2 text-sm font-bold text-white tabular-nums border-x border-brand-gold/20 min-w-[40px] text-center">
                                  {degQuantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label="Increase Deg quantity"
                                  onClick={() => setDegQuantity((q) => Math.min(10, q + 1))}
                                  disabled={degQuantity >= 10}
                                  className="min-h-[42px] min-w-[40px] sm:min-h-0 sm:min-w-0 flex items-center justify-center px-3 py-2 text-stone-200 hover:text-brand-gold disabled:opacity-35 transition-colors"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {activePartialPresets.map((preset) => {
                              const isPresetSelected = parsedCustomAmount === preset;
                              return (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => {
                                    setCustomAmount(String(preset));
                                    setStep1Error('');
                                  }}
                                  className={`min-h-[44px] py-2.5 px-3 rounded-lg sm:rounded-none border text-sm font-semibold tabular-nums transition-colors ${
                                    isPresetSelected
                                      ? 'border-brand-gold bg-brand-gold/15 text-brand-gold'
                                      : 'border-brand-gold/20 bg-[#0a0907] text-stone-200 hover:border-brand-gold/50'
                                  }`}
                                >
                                  <span dir="ltr">{formatInr(preset)}</span>
                                </button>
                              );
                            })}
                          </div>

                          <div>
                            <label
                              htmlFor="deg-custom-amount"
                              className="block text-xs text-stone-300 font-medium mb-2"
                            >
                              {bt.customAmountLabel}
                            </label>
                            <div className="relative">
                              <span
                                dir="ltr"
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-gold font-semibold"
                              >
                                ₹
                              </span>
                              <input
                                id="deg-custom-amount"
                                type="text"
                                inputMode="numeric"
                                dir="ltr"
                                value={customAmount}
                                onChange={(e) => {
                                  const cleaned = e.target.value.replace(/[^0-9]/g, '').slice(0, 7);
                                  setCustomAmount(cleaned);
                                  setStep1Error('');
                                }}
                                placeholder={bt.customAmountPlaceholder}
                                className="w-full min-h-[48px] rounded-lg sm:rounded-none bg-[#090806] border border-brand-gold/25 focus:border-brand-gold focus:outline-none pl-9 pr-4 py-3 text-white text-base tabular-nums"
                              />
                            </div>
                            {activeDevotees > 0 && (
                              <p className="mt-2 text-xs text-brand-gold/90 flex items-center gap-1.5">
                                <Users size={14} className="shrink-0" />
                                <span>
                                  {(isNonVeg
                                    ? isNormalVeg
                                      ? bt.normalVegEstimatedMealsNote
                                      : bt.nonVegEstimatedMealsNote
                                    : bt.estimatedMealsNote
                                  ).replace('{count}', formatCount(activeDevotees))}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </section>
                    )}

                    {/* Section 1C: Niyaz & Ceremony Details */}
                    <section className="deg-surface-card deg-ceremony-section rounded-xl sm:rounded-none border border-brand-gold/20 bg-[#0d0c09] p-4 sm:p-7 space-y-5 sm:space-y-6">
                      <div className="flex items-center gap-2.5">
                        <span className="sm:hidden w-6 h-6 rounded-full bg-brand-gold/15 border border-brand-gold/40 text-brand-gold text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {unlockedPackage ? 2 : isNonVeg ? 4 : 3}
                        </span>
                        <Sparkles size={18} className="hidden sm:block text-brand-gold shrink-0" />
                        <h2 className={`${fontHeading} text-lg sm:text-xl font-bold text-white`}>
                          {bt.ceremonyDetailsHeading}
                        </h2>
                      </div>

                      {/* Purpose / Niyyat */}
                      <div>
                        <label
                          htmlFor="deg-occasion"
                          className="block text-xs text-stone-300 font-medium mb-2"
                        >
                          {bt.occasionLabel}
                        </label>
                        <select
                          id="deg-occasion"
                          value={occasion}
                          onChange={(e) => setOccasion(e.target.value as OccasionKey)}
                          className="w-full min-h-[48px] rounded-lg sm:rounded-none bg-[#090806] border border-brand-gold/25 focus:border-brand-gold focus:outline-none px-4 py-3 text-stone-100 text-base sm:text-sm"
                        >
                          {OCCASION_KEYS.map((key) => (
                            <option key={key} value={key} className="bg-[#12100b] text-stone-100">
                              {bt.occasions[key]}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Preferred Date (Normal Deg only — Shahi Deg dates are assigned by the Foundation upon booking) */}
                      {isNonVeg && (
                        <div className="deg-date-wrap space-y-2.5 sm:space-y-3">
                          <label
                            htmlFor="deg-preferred-date"
                            className="block text-xs text-stone-300 font-medium"
                          >
                            {bt.preferredDateLabel}
                          </label>
                          <EasyDatePicker
                            id="deg-preferred-date"
                            min={getTodayIsoDate()}
                            disabled={flexibleDate}
                            value={flexibleDate ? '' : preferredDate}
                            onChange={(val) => setPreferredDate(val)}
                            language={language}
                            theme="gold"
                            presetMode="future"
                            showInlinePresets
                          />
                          <label className="flex items-center gap-3 min-h-[44px] cursor-pointer text-xs sm:text-sm text-stone-300">
                            <input
                              type="checkbox"
                              checked={flexibleDate}
                              onChange={(e) => setFlexibleDate(e.target.checked)}
                              className="w-5 h-5 sm:w-4 sm:h-4 accent-[#d4af37] bg-[#090806] border-brand-gold/40 shrink-0"
                            />
                            <span>{bt.flexibleDateLabel}</span>
                          </label>
                        </div>
                      )}

                      {/* Dua & Fatiha Names */}
                      <div>
                        <label
                          htmlFor="deg-dua-names"
                          className="block text-xs text-stone-300 font-medium mb-2"
                        >
                          {bt.duaNamesLabel}
                        </label>
                        <textarea
                          id="deg-dua-names"
                          rows={3}
                          value={duaNames}
                          onChange={(e) => setDuaNames(e.target.value)}
                          placeholder={bt.duaNamesPlaceholder}
                          className="w-full rounded-lg sm:rounded-none bg-[#090806] border border-brand-gold/25 focus:border-brand-gold focus:outline-none px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 resize-none"
                        />
                        <p className="mt-1.5 text-xs text-stone-400">{bt.duaNamesHint}</p>
                      </div>

                      {/* WhatsApp Media Updates */}
                      <label className="deg-media-box flex items-start gap-3 rounded-lg sm:rounded-none p-3.5 sm:p-4 border border-brand-gold/15 bg-[#0a0907] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={mediaUpdates}
                          onChange={(e) => setMediaUpdates(e.target.checked)}
                          className="w-5 h-5 sm:w-4 sm:h-4 mt-0.5 accent-[#d4af37] shrink-0"
                        />
                        <div>
                          <div className="text-sm font-medium text-stone-100 flex items-center gap-2">
                            <Camera size={15} className="text-brand-gold shrink-0" />
                            <span>{bt.mediaProofLabel}</span>
                          </div>
                          <p className="text-xs text-stone-400 mt-1">{bt.mediaProofDesc}</p>
                        </div>
                      </label>

                      {step1Error && (
                        <p className="text-xs text-red-400 rounded-lg sm:rounded-none border border-red-500/30 bg-red-950/30 px-4 py-3">
                          {step1Error}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleContinueFromStep1}
                        className="deg-primary-cta w-full min-h-[50px] rounded-lg sm:rounded-none flex items-center justify-center gap-2.5 px-6 py-4 bg-brand-gold hover:bg-[#e5c158] text-black font-bold text-sm transition-colors"
                      >
                        <span>{bt.continueToSponsorBtn}</span>
                        {isUrdu ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
                      </button>
                    </section>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="deg-surface-card deg-step2-card rounded-xl sm:rounded-none border border-brand-gold/20 bg-[#0d0c09] p-4 sm:p-7 space-y-5 sm:space-y-6"
                  >
                    <div className="flex items-center gap-2.5 border-b border-brand-gold/15 pb-3.5 sm:pb-4">
                      <UserCheck size={18} className="text-brand-gold shrink-0" />
                      <h2 className={`${fontHeading} text-lg sm:text-xl font-bold text-white`}>
                        {bt.sponsorDetailsHeading}
                      </h2>
                    </div>

                    {step2BannerError && (
                      <div className="text-xs text-red-300 rounded-lg sm:rounded-none border border-red-500/35 bg-red-950/35 px-4 py-3">
                        {step2BannerError}
                      </div>
                    )}

                    {/* Full Name */}
                    <div>
                      <label
                        htmlFor="deg-sponsor-name"
                        className="block text-xs text-stone-300 font-medium mb-2"
                      >
                        {bt.fullNameLabel} <span className="text-brand-gold">*</span>
                      </label>
                      <input
                        id="deg-sponsor-name"
                        type="text"
                        value={sponsorName}
                        onChange={(e) => {
                          setSponsorName(e.target.value);
                          setFieldErrors((prev) => ({ ...prev, sponsorName: '' }));
                        }}
                        placeholder={bt.fullNamePlaceholder}
                        className={`w-full min-h-[48px] rounded-lg sm:rounded-none bg-[#090806] border px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none ${
                          fieldErrors.sponsorName
                            ? 'border-red-500'
                            : 'border-brand-gold/25 focus:border-brand-gold'
                        }`}
                      />
                      {fieldErrors.sponsorName && (
                        <p className="mt-1.5 text-xs text-red-400">{fieldErrors.sponsorName}</p>
                      )}
                    </div>

                    {/* Mobile + Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      <div>
                        <label
                          htmlFor="deg-sponsor-mobile"
                          className="block text-xs text-stone-300 font-medium mb-2"
                        >
                          {bt.mobileLabel} <span className="text-brand-gold">*</span>
                        </label>
                        <div className="deg-phone-group flex" dir="ltr">
                          <select
                            aria-label="Country dial code"
                            value={countryCode}
                            onChange={(e) => handleDialCodeChange(e.target.value)}
                            className="deg-phone-dial min-h-[48px] rounded-s-lg sm:rounded-none bg-[#12100b] border border-r-0 border-brand-gold/25 px-2.5 py-3 text-sm sm:text-xs text-stone-200 focus:outline-none focus:border-brand-gold max-w-[92px] sm:max-w-[96px]"
                          >
                            {WORLD_LOCATIONS.map((loc) => (
                              <option
                                key={`${loc.iso}-${loc.dialCode}`}
                                value={loc.dialCode}
                                className="bg-[#12100b] text-stone-100"
                              >
                                {loc.flag} {loc.dialCode}
                              </option>
                            ))}
                          </select>
                          <input
                            id="deg-sponsor-mobile"
                            type="tel"
                            inputMode="numeric"
                            maxLength={mobileMaxLen + 2}
                            value={mobile}
                            onChange={(e) => {
                              setMobile(e.target.value.replace(/[^\d\s-]/g, ''));
                              setFieldErrors((prev) => ({ ...prev, mobile: '' }));
                            }}
                            placeholder={bt.mobilePlaceholder}
                            className={`deg-phone-input w-full min-w-0 flex-1 min-h-[48px] rounded-e-lg sm:rounded-none bg-[#090806] border px-3.5 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none tabular-nums ${
                              fieldErrors.mobile
                                ? 'border-red-500'
                                : 'border-brand-gold/25 focus:border-brand-gold'
                            }`}
                          />
                        </div>
                        {fieldErrors.mobile && (
                          <p className="mt-1.5 text-xs text-red-400">{fieldErrors.mobile}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="deg-sponsor-email"
                          className="block text-xs text-stone-300 font-medium mb-2"
                        >
                          {bt.emailLabel} <span className="text-brand-gold">*</span>
                        </label>
                        <input
                          id="deg-sponsor-email"
                          type="email"
                          dir="ltr"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setEmailSuggestion('');
                            setFieldErrors((prev) => ({ ...prev, email: '' }));
                          }}
                          placeholder={bt.emailPlaceholder}
                          className={`w-full min-h-[48px] rounded-lg sm:rounded-none bg-[#090806] border px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none ${
                            fieldErrors.email
                              ? 'border-red-500'
                              : 'border-brand-gold/25 focus:border-brand-gold'
                          }`}
                        />
                        {fieldErrors.email && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-red-400">
                            <span>{fieldErrors.email}</span>
                            {emailSuggestion && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEmail(emailSuggestion);
                                  setEmailSuggestion('');
                                  setFieldErrors((prev) => ({ ...prev, email: '' }));
                                }}
                                className="text-brand-gold underline font-medium"
                              >
                                {bt.didYouMean} {emailSuggestion}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Country + City */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      <div>
                        <label
                          htmlFor="deg-sponsor-country"
                          className="block text-xs text-stone-300 font-medium mb-2"
                        >
                          {bt.countryLabel} <span className="text-brand-gold">*</span>
                        </label>
                        <select
                          id="deg-sponsor-country"
                          value={country}
                          onChange={(e) => handleCountryChange(e.target.value)}
                          className="w-full min-h-[48px] rounded-lg sm:rounded-none bg-[#090806] border border-brand-gold/25 focus:border-brand-gold focus:outline-none px-4 py-3 text-base sm:text-sm text-stone-100"
                        >
                          {WORLD_LOCATIONS.map((loc) => (
                            <option
                              key={loc.iso}
                              value={loc.name}
                              className="bg-[#12100b] text-stone-100"
                            >
                              {loc.flag} {loc.name}
                            </option>
                          ))}
                        </select>
                        {fieldErrors.country && (
                          <p className="mt-1.5 text-xs text-red-400">{fieldErrors.country}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="deg-sponsor-city"
                          className="block text-xs text-stone-300 font-medium mb-2"
                        >
                          {bt.cityLabel} <span className="text-brand-gold">*</span>
                        </label>
                        <input
                          id="deg-sponsor-city"
                          type="text"
                          list="deg-city-suggestions"
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            setFieldErrors((prev) => ({ ...prev, city: '' }));
                          }}
                          placeholder={bt.cityPlaceholder}
                          className={`w-full min-h-[48px] rounded-lg sm:rounded-none bg-[#090806] border px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none ${
                            fieldErrors.city
                              ? 'border-red-500'
                              : 'border-brand-gold/25 focus:border-brand-gold'
                          }`}
                        />
                        <datalist id="deg-city-suggestions">
                          {citySuggestions.map((cityName) => (
                            <option key={cityName} value={cityName} />
                          ))}
                        </datalist>
                        {fieldErrors.city && (
                          <p className="mt-1.5 text-xs text-red-400">{fieldErrors.city}</p>
                        )}
                      </div>
                    </div>

                    {/* Optional PAN */}
                    <div className="space-y-3 border-t border-brand-gold/15 pt-4 sm:pt-5">
                      <div>
                        <label
                          htmlFor="deg-sponsor-pan"
                          className="block text-xs text-stone-300 font-medium mb-2"
                        >
                          {bt.panLabel}
                        </label>
                        <input
                          id="deg-sponsor-pan"
                          type="text"
                          dir="ltr"
                          maxLength={10}
                          value={pan}
                          onChange={(e) => {
                            setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                            setFieldErrors((prev) => ({ ...prev, pan: '' }));
                          }}
                          placeholder={bt.panPlaceholder}
                          className={`w-full min-h-[48px] rounded-lg sm:rounded-none bg-[#090806] border px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none uppercase font-mono ${
                            fieldErrors.pan
                              ? 'border-red-500'
                              : 'border-brand-gold/25 focus:border-brand-gold'
                          }`}
                        />
                        {fieldErrors.pan && (
                          <p className="mt-1.5 text-xs text-red-400">{fieldErrors.pan}</p>
                        )}
                      </div>
                    </div>

                    {/* Special Notes */}
                    <div>
                      <label
                        htmlFor="deg-special-notes"
                        className="block text-xs text-stone-300 font-medium mb-2"
                      >
                        {bt.specialNotesLabel}
                      </label>
                      <textarea
                        id="deg-special-notes"
                        rows={2}
                        value={specialNotes}
                        onChange={(e) => setSpecialNotes(e.target.value)}
                        placeholder={bt.specialNotesPlaceholder}
                        className="w-full rounded-lg sm:rounded-none bg-[#090806] border border-brand-gold/25 focus:border-brand-gold focus:outline-none px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 resize-none"
                      />
                    </div>

                    {/* Navigation Buttons */}
                    <div className="deg-step-actions flex flex-col-reverse sm:flex-row gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="deg-secondary-btn min-h-[48px] rounded-lg sm:rounded-none sm:w-1/3 px-5 py-3.5 border border-brand-gold/30 text-stone-200 hover:border-brand-gold hover:text-brand-gold text-sm font-semibold transition-colors"
                      >
                        {bt.backBtn}
                      </button>
                      <button
                        type="button"
                        disabled={isValidating}
                        onClick={handleContinueFromStep2}
                        className="deg-primary-cta min-h-[50px] rounded-lg sm:rounded-none sm:w-2/3 flex items-center justify-center gap-2.5 px-6 py-3.5 bg-brand-gold hover:bg-[#e5c158] disabled:opacity-60 text-black font-bold text-sm transition-colors"
                      >
                        <span>
                          {isValidating ? bt.validatingText : bt.continueToPaymentBtn}
                        </span>
                        {!isValidating && (isUrdu ? <ArrowLeft size={16} /> : <ArrowRight size={16} />)}
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="deg-surface-card deg-step3-card rounded-xl sm:rounded-none border border-brand-gold/20 bg-[#0d0c09] p-4 sm:p-7 space-y-5 sm:space-y-6"
                  >
                    <div className="border-b border-brand-gold/15 pb-3.5 sm:pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
                      <div>
                        <div className="flex items-center gap-2.5 mb-1.5 sm:mb-2">
                          <Landmark size={18} className="text-brand-gold shrink-0" />
                          <h2 className={`${fontHeading} text-lg sm:text-xl font-bold text-white`}>
                            {bt.paymentHeading}
                          </h2>
                        </div>
                        <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                          {bt.paymentIntro}
                        </p>
                      </div>
                      <div className="deg-security-tag inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 border border-green-500/25 text-green-400 text-[11px] font-bold uppercase tracking-wider shrink-0 self-start sm:self-center">
                        <ShieldCheck size={14} />
                        <span>{dt.encrypted100}</span>
                      </div>
                    </div>

                    {isProcessing ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-14 h-14 border-4 border-white/10 border-t-brand-gold rounded-full animate-spin mb-5" />
                        <h4 className={`${fontHeading} text-lg sm:text-xl text-white font-bold mb-2`}>
                          {dt.processingPayment}
                        </h4>
                        <p className="text-stone-400 text-xs sm:text-sm">{dt.processingWait}</p>
                      </div>
                    ) : (
                      <>
                        {/* Payment Method Tabs — Clean 3-column bar when Razorpay UI is disabled */}
                        <div
                          className={`deg-payment-tabs grid ${
                            IS_RAZORPAY_UI_ENABLED
                              ? 'grid-cols-2 sm:grid-cols-4'
                              : 'grid-cols-3'
                          } gap-2 p-2 sm:p-0 sm:gap-0 rounded-xl sm:rounded-none border border-brand-gold/25 bg-[#090806]`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentTab('upi');
                              setPaymentError('');
                            }}
                            className={`deg-payment-tab min-h-[54px] sm:min-h-0 rounded-lg sm:rounded-none px-2.5 sm:px-3 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 border sm:border-0 sm:border-e border-brand-gold/20 transition-colors cursor-pointer ${
                              paymentTab === 'upi'
                                ? 'deg-payment-tab-active bg-brand-gold text-black border-brand-gold'
                                : 'bg-[#0e0c09] sm:bg-transparent text-stone-300 hover:text-white'
                            }`}
                          >
                            <QrCode size={15} className="shrink-0" />
                            <span>{dt.tabUpi}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentTab('bank');
                              setPaymentError('');
                            }}
                            className={`deg-payment-tab min-h-[54px] sm:min-h-0 rounded-lg sm:rounded-none px-2.5 sm:px-3 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 border sm:border-0 sm:border-e border-brand-gold/20 transition-colors cursor-pointer ${
                              paymentTab === 'bank'
                                ? 'deg-payment-tab-active bg-brand-gold text-black border-brand-gold'
                                : 'bg-[#0e0c09] sm:bg-transparent text-stone-300 hover:text-white'
                            }`}
                          >
                            <Building2 size={15} className="shrink-0" />
                            <span>{dt.tabBank}</span>
                          </button>
                          {IS_RAZORPAY_UI_ENABLED && (
                            <button
                              type="button"
                              onClick={() => {
                                setPaymentTab('gateway');
                                setPaymentError('');
                              }}
                              className={`deg-payment-tab min-h-[54px] sm:min-h-0 rounded-lg sm:rounded-none px-2.5 sm:px-3 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 border sm:border-0 sm:border-e border-brand-gold/20 transition-colors cursor-pointer ${
                                paymentTab === 'gateway'
                                  ? 'deg-payment-tab-active bg-brand-gold text-black border-brand-gold'
                                  : 'bg-[#0e0c09] sm:bg-transparent text-stone-300 hover:text-white'
                              }`}
                            >
                              <CreditCard size={15} className="shrink-0" />
                              <span>{dt.tabOnline}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              closeActiveLiveQr();
                              setPaymentTab('cash');
                              setPaymentError('');
                              setCashVisitDateError('');
                            }}
                            className={`deg-payment-tab min-h-[54px] sm:min-h-0 rounded-lg sm:rounded-none px-2.5 sm:px-3 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 border sm:border-0 border-brand-gold/20 transition-colors cursor-pointer ${
                              paymentTab === 'cash'
                                ? 'deg-payment-tab-active bg-brand-gold text-black border-brand-gold'
                                : 'bg-[#0e0c09] sm:bg-transparent text-stone-300 hover:text-white'
                            }`}
                          >
                            <Banknote size={15} className="shrink-0" />
                            <span>{oct.tabLabel}</span>
                          </button>
                        </div>

                        {/* TAB 1: UPI QR / APPS */}
                        {paymentTab === 'upi' && (
                          <div className="space-y-5">
                            {activeAmount > 100000 && (
                              <p className="text-xs text-amber-200 bg-amber-950/35 border border-amber-500/30 px-4 py-3 leading-relaxed">
                                {bt.upiLimitNote}
                              </p>
                            )}

                            <div className="deg-upi-card grid grid-cols-1 sm:grid-cols-12 gap-5 items-center border border-brand-gold/20 bg-[#0a0907] p-4 sm:p-5">
                              <div className="sm:col-span-5 flex justify-center">
                                {IS_RAZORPAY_UI_ENABLED && liveQrExpired ? (
                                  <div className="w-[180px] h-[180px] flex flex-col items-center justify-center gap-2.5 text-center px-3 bg-stone-100 border border-brand-gold/40">
                                    <Clock size={26} className="text-amber-700" />
                                    <button
                                      type="button"
                                      onClick={createLiveDegQr}
                                      className="px-3 py-1.5 bg-[#8a6d21] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-black transition-colors cursor-pointer"
                                    >
                                      <RefreshCw size={13} />
                                      <span>{dt.qrRefreshBtn}</span>
                                    </button>
                                  </div>
                                ) : !qrLoadError ? (
                                  <div className="bg-white p-2.5 border border-brand-gold/40">
                                    {(IS_RAZORPAY_UI_ENABLED ? liveQr?.imageUrl : '') || qrImageUrl ? (
                                      <img
                                        src={(IS_RAZORPAY_UI_ENABLED ? liveQr?.imageUrl : '') || qrImageUrl}
                                        alt="Maulai Growh Foundation UPI QR Code"
                                        width={180}
                                        height={180}
                                        onError={() => setQrLoadError(true)}
                                        className="w-[176px] h-[176px] object-contain"
                                      />
                                    ) : (
                                      <div
                                        role="img"
                                        aria-label="Maulai Growh Foundation UPI QR Code"
                                        className="w-[176px] h-[176px] flex items-center justify-center bg-white text-xs font-mono text-gray-500"
                                      >
                                        UPI QR
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="w-[180px] h-[180px] border border-brand-gold/30 bg-[#12100b] flex flex-col items-center justify-center p-4 text-center text-xs text-stone-300">
                                    <QrCode size={32} className="text-brand-gold mb-2" />
                                    <span>{paymentConfig.upi.vpa}</span>
                                  </div>
                                )}
                              </div>

                              <div className="sm:col-span-7 space-y-3">
                                <div>
                                  <div className="text-[11px] text-stone-400">{bt.upiIdLabel}</div>
                                  <div className="flex items-center justify-between gap-2 mt-0.5">
                                    <span
                                      dir="ltr"
                                      className="text-sm font-mono font-semibold text-white break-all"
                                    >
                                      {paymentConfig.upi.vpa}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopy('upi', paymentConfig.upi.vpa)}
                                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 border border-brand-gold/30 text-xs text-brand-gold hover:border-brand-gold cursor-pointer"
                                    >
                                      {copiedKey === 'upi' ? <Check size={12} /> : <Copy size={12} />}
                                      <span>
                                        {copiedKey === 'upi' ? bt.copiedBtn : bt.copyBtn}
                                      </span>
                                    </button>
                                  </div>
                                </div>

                                <div>
                                  <div className="text-[11px] text-stone-400">{bt.payeeNameLabel}</div>
                                  <div className="text-sm text-stone-200 font-medium">
                                    {paymentConfig.upi.payeeName}
                                  </div>
                                </div>

                                <div>
                                  <div className="text-[11px] text-stone-400">
                                    {bt.summaryAmountLabel}
                                  </div>
                                  <div
                                    dir="ltr"
                                    className="text-lg font-bold text-brand-gold tabular-nums"
                                  >
                                    {formatInr(activeAmount)}
                                  </div>
                                </div>

                                <a
                                  href={upiUri}
                                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 border border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-black text-xs font-semibold transition-colors"
                                >
                                  <span>{bt.openUpiAppBtn}</span>
                                  <ExternalLink size={14} />
                                </a>
                              </div>
                            </div>

                            {IS_RAZORPAY_UI_ENABLED ? (
                              liveQrExpired ? (
                                <div className="space-y-3">
                                  <p className="text-amber-300 text-xs sm:text-sm bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-center">
                                    {dt.qrExpiredTitle}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={createLiveDegQr}
                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-gold text-black hover:bg-[#e5c158] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                                  >
                                    <RefreshCw size={15} />
                                    <span>{dt.qrRefreshBtn}</span>
                                  </button>
                                </div>
                              ) : (
                                <div className="bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 flex items-start justify-between gap-3">
                                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping mt-1.5 shrink-0" />
                                    <div className={`min-w-0 flex-1 ${isUrdu ? 'text-right' : 'text-left'}`}>
                                      <p className="text-emerald-300 text-xs sm:text-sm font-semibold leading-snug">
                                        {dt.qrAutoWaiting}
                                      </p>
                                      <p className="text-stone-400 text-[11px] sm:text-xs mt-1">
                                        {dt.qrAutoSubNote}
                                      </p>
                                    </div>
                                  </div>
                                  {liveQr && liveQrRemainingSec > 0 && (
                                    <span
                                      dir="ltr"
                                      className="font-mono text-xs font-bold text-brand-gold bg-black/40 border border-brand-gold/25 px-2.5 py-1 shrink-0"
                                    >
                                      {String(Math.floor(liveQrRemainingSec / 60)).padStart(2, '0')}:
                                      {String(liveQrRemainingSec % 60).padStart(2, '0')}
                                    </span>
                                  )}
                                </div>
                              )
                            ) : (
                              <div className={`border border-brand-gold/25 bg-[#0a0907] p-4 sm:p-5 space-y-3.5 ${isUrdu ? 'text-right' : 'text-left'}`}>
                                <div>
                                  <p className={`text-brand-gold text-xs font-bold ${labelTracking}`}>
                                    {dt.utrStepTitle}
                                  </p>
                                  <p className="text-stone-400 text-xs mt-1 leading-relaxed">
                                    {dt.utrHelper}
                                  </p>
                                </div>
                                <div className="space-y-1.5">
                                  <label htmlFor="deg-upi-utr" className="block text-xs font-semibold text-stone-200">
                                    {dt.utrLabel} <span className="text-brand-gold">*</span>
                                  </label>
                                  <input
                                    id="deg-upi-utr"
                                    type="text"
                                    dir="ltr"
                                    maxLength={36}
                                    value={directUtr}
                                    onChange={(e) => {
                                      setDirectUtr(e.target.value.toUpperCase());
                                      if (paymentError) setPaymentError('');
                                    }}
                                    placeholder={dt.utrPlaceholder}
                                    className="w-full bg-[#12100b] border border-brand-gold/25 focus:border-brand-gold px-4 py-3 text-sm text-white font-mono focus:outline-none placeholder:font-sans placeholder:text-stone-600"
                                  />
                                  <p className="text-[11px] text-stone-400">{dt.utrDirectNote}</p>
                                </div>
                                <button
                                  type="button"
                                  disabled={isSubmittingDirect}
                                  onClick={() => handleSubmitDirectDegUtr('upi')}
                                  className="w-full py-3.5 px-5 bg-brand-gold hover:bg-[#e5c158] disabled:opacity-60 text-black font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                  {isSubmittingDirect ? dt.submittingLabel : dt.btnConfirmUtr}
                                </button>
                              </div>
                            )}

                            {paymentError && (
                              <div className="flex items-start gap-2 text-red-400 bg-red-950/35 border border-red-500/35 px-4 py-3 text-xs sm:text-sm">
                                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                <span>{paymentError}</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* TAB 2: DIRECT BANK TRANSFER */}
                        {paymentTab === 'bank' && (
                          <div className="space-y-5">
                            <p className="text-xs text-brand-gold/90 bg-brand-gold/5 border border-brand-gold/20 px-4 py-3 leading-relaxed">
                              {isNonVeg ? bt.nonVegBankNote : bt.bankRecommendedNote}
                            </p>

                            <div className="deg-bank-card divide-y divide-brand-gold/15 border border-brand-gold/20 bg-[#0a0907]">
                              {[
                                {
                                  key: 'accName',
                                  label: bt.accountHolderLabel,
                                  value: paymentConfig.bank.accountName,
                                },
                                {
                                  key: 'bankName',
                                  label: bt.bankNameLabel,
                                  value: paymentConfig.bank.bankName,
                                },
                                {
                                  key: 'accNo',
                                  label: bt.accountNumberLabel,
                                  value: paymentConfig.bank.accountNumber,
                                  mono: true,
                                },
                                {
                                  key: 'ifsc',
                                  label: bt.ifscLabel,
                                  value: paymentConfig.bank.ifsc,
                                  mono: true,
                                },
                                {
                                  key: 'accType',
                                  label: bt.accountTypeLabel,
                                  value: paymentConfig.bank.accountType,
                                },
                              ].map((row) => (
                                <div
                                  key={row.key}
                                  className="px-4 py-3 flex items-center justify-between gap-3"
                                >
                                  <div className="min-w-0">
                                    <div className="text-[11px] text-stone-400">{row.label}</div>
                                    <div
                                      dir="ltr"
                                      className={`text-sm font-semibold text-white truncate ${
                                        row.mono ? 'font-mono tracking-wider text-brand-gold' : ''
                                      }`}
                                    >
                                      {row.value}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(row.key, row.value)}
                                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 border border-brand-gold/30 hover:border-brand-gold text-xs text-brand-gold transition-colors cursor-pointer"
                                  >
                                    {copiedKey === row.key ? (
                                      <>
                                        <Check size={13} />
                                        <span>{bt.copiedBtn}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy size={13} />
                                        <span>{bt.copyBtn}</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              ))}
                            </div>

                            {IS_RAZORPAY_UI_ENABLED ? (
                              liveQrExpired ? (
                                <div className="space-y-3">
                                  <p className="text-amber-300 text-xs sm:text-sm bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-center">
                                    {dt.qrExpiredTitle}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={createLiveDegQr}
                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-gold text-black hover:bg-[#e5c158] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                                  >
                                    <RefreshCw size={15} />
                                    <span>{dt.qrRefreshBtn}</span>
                                  </button>
                                </div>
                              ) : (
                                <div className="bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 flex items-start justify-between gap-3">
                                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping mt-1.5 shrink-0" />
                                    <div className={`min-w-0 flex-1 ${isUrdu ? 'text-right' : 'text-left'}`}>
                                      <p className="text-emerald-300 text-xs sm:text-sm font-semibold leading-snug">
                                        {dt.bankAutoWaiting}
                                      </p>
                                      <p className="text-stone-400 text-[11px] sm:text-xs mt-1">
                                        {dt.qrAutoSubNote}
                                      </p>
                                    </div>
                                  </div>
                                  {liveQr && liveQrRemainingSec > 0 && (
                                    <span
                                      dir="ltr"
                                      className="font-mono text-xs font-bold text-brand-gold bg-black/40 border border-brand-gold/25 px-2.5 py-1 shrink-0"
                                    >
                                      {String(Math.floor(liveQrRemainingSec / 60)).padStart(2, '0')}:
                                      {String(liveQrRemainingSec % 60).padStart(2, '0')}
                                    </span>
                                  )}
                                </div>
                              )
                            ) : (
                              <div className={`border border-brand-gold/25 bg-[#0a0907] p-4 sm:p-5 space-y-3.5 ${isUrdu ? 'text-right' : 'text-left'}`}>
                                <div>
                                  <p className={`text-brand-gold text-xs font-bold ${labelTracking}`}>
                                    {dt.utrStepTitle}
                                  </p>
                                  <p className="text-stone-400 text-xs mt-1 leading-relaxed">
                                    {dt.utrDirectNote}
                                  </p>
                                </div>
                                <div className="space-y-1.5">
                                  <label htmlFor="deg-bank-utr" className="block text-xs font-semibold text-stone-200">
                                    {dt.bankUtrLabel} <span className="text-brand-gold">*</span>
                                  </label>
                                  <input
                                    id="deg-bank-utr"
                                    type="text"
                                    dir="ltr"
                                    maxLength={36}
                                    value={directUtr}
                                    onChange={(e) => {
                                      setDirectUtr(e.target.value.toUpperCase());
                                      if (paymentError) setPaymentError('');
                                    }}
                                    placeholder={dt.bankUtrPlaceholder}
                                    className="w-full bg-[#12100b] border border-brand-gold/25 focus:border-brand-gold px-4 py-3 text-sm text-white font-mono focus:outline-none placeholder:font-sans placeholder:text-stone-600"
                                  />
                                </div>
                                <button
                                  type="button"
                                  disabled={isSubmittingDirect}
                                  onClick={() => handleSubmitDirectDegUtr('bank')}
                                  className="w-full py-3.5 px-5 bg-brand-gold hover:bg-[#e5c158] disabled:opacity-60 text-black font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                  {isSubmittingDirect ? dt.submittingLabel : dt.btnConfirmUtr}
                                </button>
                              </div>
                            )}

                            {paymentError && (
                              <div className="flex items-start gap-2 text-red-400 bg-red-950/35 border border-red-500/35 px-4 py-3 text-xs sm:text-sm">
                                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                <span>{paymentError}</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* TAB 3: CARD / NETBANKING (Only shown when IS_RAZORPAY_UI_ENABLED is true) */}
                        {IS_RAZORPAY_UI_ENABLED && paymentTab === 'gateway' && (
                          <div className="space-y-5">
                            <p className="text-xs sm:text-sm text-stone-400 text-center">
                              {dt.gatewayCardsNote}
                            </p>

                            {paymentError && (
                              <div className="space-y-3 text-amber-200 bg-amber-500/10 border border-brand-gold/35 p-3.5 text-xs sm:text-sm">
                                <div className="flex items-start gap-2">
                                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-brand-gold" />
                                  <span>{paymentError}</span>
                                </div>
                                {!(paymentConfig.razorpayKeyId || ENV_RAZORPAY_KEY_ID) && (
                                  <div className="flex flex-wrap gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPaymentTab('upi');
                                        setPaymentError('');
                                      }}
                                      className="px-3.5 py-2 bg-brand-gold text-black text-xs font-bold hover:bg-[#e5c158] transition-colors cursor-pointer"
                                    >
                                      {dt.switchToUpiBtn}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPaymentTab('bank');
                                        setPaymentError('');
                                      }}
                                      className="px-3.5 py-2 border border-brand-gold/40 text-brand-gold hover:bg-brand-gold/10 text-xs font-bold transition-colors cursor-pointer"
                                    >
                                      {dt.switchToBankBtn}
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              {razorpayMethods.map((method) => (
                                <button
                                  key={method.id}
                                  type="button"
                                  onClick={() => handleProcessRazorpay(method.id)}
                                  className={`deg-gateway-card flex items-start gap-3.5 p-4 border border-brand-gold/20 bg-[#0a0907] hover:bg-brand-gold/5 hover:border-brand-gold/50 transition-all ${
                                    isUrdu ? 'text-right' : 'text-left'
                                  } group cursor-pointer`}
                                >
                                  <div className="p-2 bg-white/5 text-stone-300 group-hover:text-brand-gold group-hover:bg-brand-gold/10 transition-colors shrink-0">
                                    {method.icon}
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className={`${fontHeading} text-sm font-bold text-white mb-0.5`}>
                                      {method.name}
                                    </h4>
                                    <p className="text-xs text-stone-400 leading-snug">
                                      {method.sub}
                                    </p>
                                  </div>
                                </button>
                              ))}
                            </div>

                            <div className="bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 flex items-start justify-between gap-3">
                              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping mt-1.5 shrink-0" />
                                <div className={`min-w-0 flex-1 ${isUrdu ? 'text-right' : 'text-left'}`}>
                                  <p className="text-emerald-300 text-xs sm:text-sm font-semibold leading-snug">
                                    {dt.gatewayAutoWaiting}
                                  </p>
                                  <p className="text-stone-400 text-[11px] sm:text-xs mt-1">
                                    {dt.qrAutoSubNote}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* TAB 4: OFFLINE CASH PAYMENT AT FOUNDATION */}
                        {paymentTab === 'cash' && (
                          <div className="space-y-5">
                            <div className="deg-cash-box border border-brand-gold/30 bg-brand-gold/5 p-4 space-y-1.5">
                              <div className={`flex items-center gap-2 text-brand-gold text-xs font-bold ${labelTracking} ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                                <Banknote size={15} className="shrink-0" />
                                <span>{oct.bannerHeading}</span>
                              </div>
                              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                                {oct.bannerBodyBeforeStatus}
                                <strong className="text-amber-300">{oct.statusBadgeCode}</strong>
                                {oct.bannerBodyAfterStatus}
                              </p>
                            </div>

                            {/* Required Customer Cash Payment Visit Date */}
                            <div className="deg-cash-box deg-date-wrap rounded-lg sm:rounded-none border border-brand-gold/25 bg-[#0a0907] p-4 sm:p-5 space-y-2.5">
                              <label
                                htmlFor="deg-cash-visit-date"
                                className="block text-sm font-semibold text-white"
                              >
                                {oct.visitDateLabel}{' '}
                                <span className="text-brand-gold">*</span>
                              </label>
                              <EasyDatePicker
                                id="deg-cash-visit-date"
                                required
                                min={getTodayIsoDate()}
                                value={cashPaymentVisitDate}
                                onChange={(val) => {
                                  setCashPaymentVisitDate(val);
                                  setCashVisitDateError('');
                                  setPaymentError('');
                                }}
                                language={language}
                                theme="gold"
                                presetMode="future"
                                showInlinePresets
                                hasError={Boolean(cashVisitDateError)}
                              />
                              <p className="text-[11px] sm:text-xs text-stone-400 leading-relaxed">
                                {oct.visitDateHelperBeforeNot}
                                <strong>{oct.visitDateHelperNotWord}</strong>
                                {oct.visitDateHelperAfterNot}
                              </p>
                              {cashVisitDateError && (
                                <p className="text-xs text-red-400 font-medium">
                                  {cashVisitDateError}
                                </p>
                              )}
                            </div>

                            {/* Complete Official Foundation Address + Google Maps Link */}
                            <div className="deg-cash-box rounded-lg sm:rounded-none border border-brand-gold/25 bg-[#0a0907] p-4 sm:p-5 space-y-3">
                              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                <div className="space-y-1">
                                  <div className={`flex items-center gap-1.5 text-xs font-bold text-brand-gold ${labelTracking} ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                                    <MapPin size={14} className="shrink-0" />
                                    <span>{oct.officialAddressHeading}</span>
                                  </div>
                                  <p className="text-sm text-stone-100 font-medium leading-relaxed">
                                    {oct.officialAddressText}
                                  </p>
                                  {(isUrdu || isHindi) && (
                                    <p dir="ltr" className="text-xs text-stone-400">
                                      {OFFICIAL_FOUNDATION_ADDRESS}
                                    </p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleCopy('address', OFFICIAL_FOUNDATION_ADDRESS)}
                                  className="self-start shrink-0 inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 rounded-md sm:rounded-none px-3 py-1.5 border border-brand-gold/30 text-xs text-brand-gold hover:border-brand-gold cursor-pointer"
                                >
                                  {copiedKey === 'address' ? (
                                    <Check size={12} />
                                  ) : (
                                    <Copy size={12} />
                                  )}
                                  <span>{copiedKey === 'address' ? bt.copiedBtn : bt.copyBtn}</span>
                                </button>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-brand-gold/15">
                                <span className="text-xs text-stone-400">
                                  {oct.expectedCashAmountLabel}{' '}
                                  <strong dir="ltr" className="text-brand-gold font-bold">
                                    {formatInr(activeAmount)}
                                  </strong>
                                </span>
                                <a
                                  href={OFFICIAL_FOUNDATION_MAPS_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 rounded-md sm:rounded-none px-3 py-1.5 border border-brand-gold/40 text-brand-gold hover:bg-brand-gold hover:text-black text-xs font-semibold transition-colors"
                                >
                                  <MapPin size={13} />
                                  <span>{oct.openMapsBtn}</span>
                                  <ExternalLink size={12} />
                                </a>
                              </div>
                            </div>

                            {paymentError && (
                              <div className="flex items-start gap-2 text-red-400 bg-red-950/35 rounded-lg sm:rounded-none border border-red-500/35 px-4 py-3 text-xs sm:text-sm">
                                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                <span>{paymentError}</span>
                              </div>
                            )}

                            <button
                              type="button"
                              disabled={isSubmittingCash}
                              onClick={handleSubmitOfflineCashBooking}
                              className="deg-primary-cta w-full min-h-[50px] rounded-lg sm:rounded-none flex items-center justify-center gap-2.5 px-6 py-3.5 bg-brand-gold hover:bg-[#e5c158] disabled:opacity-60 text-black font-bold text-sm transition-colors cursor-pointer"
                            >
                              <Banknote size={18} />
                              <span>
                                {isSubmittingCash ? oct.submittingBtn : oct.confirmBtn}
                              </span>
                            </button>
                          </div>
                        )}

                        <div className="pt-2 border-t border-brand-gold/15">
                          <button
                            type="button"
                            onClick={() => {
                              closeActiveLiveQr();
                              setStep(2);
                            }}
                            className="deg-secondary-btn w-full sm:w-auto min-h-[48px] sm:min-h-0 rounded-lg sm:rounded-none px-5 py-3 border border-brand-gold/30 text-stone-200 hover:border-brand-gold hover:text-brand-gold text-sm font-semibold transition-colors cursor-pointer"
                          >
                            {bt.backBtn}
                          </button>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* RIGHT COLUMN: Sticky Official Sponsorship Summary & Helpline */}
            <aside className="deg-aside-col lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              {/* Live Summary Ledger Card */}
              <div className="deg-aside-summary-card border border-brand-gold/25 bg-[#0d0c09] overflow-hidden">
                {/* Selected Deg Photo Banner */}
                <div className="deg-aside-photo relative aspect-[16/9] bg-[#14110a] overflow-hidden border-b border-brand-gold/20">
                  {!degImageError[degType] ? (
                      <img
                        src={selectedDegSpec.image}
                        alt={selectedDegTitle}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setDegImageError((prev) => ({ ...prev, [degType]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1b1609] to-[#0a0907] text-brand-gold/60">
                        <Utensils size={42} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c09] via-[#0d0c09]/35 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                      <p className={`text-[11px] text-brand-gold mb-1 ${labelTracking}`}>
                        {degType === 'bari'
                          ? bt.bariDegMeta
                          : degType === 'chhoti'
                          ? bt.chhotiDegMeta
                          : bt.nonVegDegMeta}
                      </p>
                      <h3 className={`${fontHeading} text-xl font-bold text-white`}>
                        {selectedDegTitle}
                      </h3>
                    </div>
                  </div>

                  {/* Live Summary Ledger Rows */}
                  <div className="deg-aside-ledger p-5 sm:p-6">
                    <div className="flex items-center justify-between border-b border-brand-gold/15 pb-3 mb-4">
                      <span className={`text-xs font-semibold text-brand-gold ${labelTracking} ${isUrdu ? 'deg-urdu-heading' : ''}`}>
                        {bt.summaryHeading}
                      </span>
                      <ShieldCheck size={16} className="text-brand-gold/80" />
                    </div>

                    <dl className="space-y-3 text-xs sm:text-sm">
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-stone-400">{bt.summaryDegLabel}</dt>
                        <dd className="text-stone-100 font-medium text-end">{selectedDegTitle}</dd>
                      </div>
                      {!unlockedPackage && isNonVeg && (
                        <div className="flex items-baseline justify-between gap-3">
                          <dt className="text-stone-400">{bt.summaryDishLabel}</dt>
                          <dd className="text-stone-100 font-medium text-end">
                            {selectedNonVegDishLabel}
                          </dd>
                        </div>
                      )}
                      {!unlockedPackage && isNonVeg && contributionMode === 'full' && (
                        <div className="flex items-baseline justify-between gap-3">
                          <dt className="text-stone-400">{bt.summarySizeQtyLabel}</dt>
                          <dd className="text-stone-100 font-medium text-end tabular-nums">
                            {selectedNonVegSizeLabel} × {degQuantity} {degQtyUnit}
                          </dd>
                        </div>
                      )}
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-stone-400">{bt.summaryPackageLabel}</dt>
                        <dd className="text-stone-100 font-medium text-end">
                          {unlockedPackage
                            ? unlockedPackage.packageTitle
                            : contributionMode === 'full'
                            ? bt.fullSponsorshipTab
                            : bt.partialShareTab}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-stone-400">{bt.summaryDevoteesLabel}</dt>
                        <dd className="text-stone-100 font-medium text-end tabular-nums">
                          {activeDevotees > 0
                            ? `${bt.servingApprox} ${formatCount(activeDevotees)} ${bt.peopleUnit}`
                            : '—'}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-stone-400">{bt.summaryOccasionLabel}</dt>
                        <dd className="text-stone-100 font-medium text-end">
                          {selectedOccasionLabel}
                        </dd>
                      </div>
                      {isNonVeg && (
                        <div className="flex items-baseline justify-between gap-3">
                          <dt className="text-stone-400">{bt.summaryDateLabel}</dt>
                          <dd className="text-stone-100 font-medium text-end flex items-center gap-1.5">
                            <Calendar size={13} className="text-brand-gold shrink-0" />
                            <span>{displayDate}</span>
                          </dd>
                        </div>
                      )}
                      {duaNames.trim() && (
                        <div className="pt-2 border-t border-brand-gold/10">
                          <dt className="text-stone-400 mb-1">{bt.summaryDuaLabel}</dt>
                          <dd className="text-stone-200 text-xs leading-relaxed line-clamp-3">
                            {duaNames.trim()}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {/* Total Amount Strip */}
                    <div className="mt-5 pt-4 border-t border-brand-gold/25 space-y-2">
                      {unlockedPackage && (
                        <div className="flex items-baseline justify-between gap-3 text-xs">
                          <span className="text-emerald-400 font-medium truncate">
                            {unlockedPackage.packageTitle}
                          </span>
                          <span dir="ltr" className="text-brand-gold font-mono tabular-nums font-bold shrink-0">
                            {unlockedPackage.code} · ₹{unlockedPackage.effectiveRatePerHead}
                            {pkgCopy.ratePerHeadSuffix}
                          </span>
                        </div>
                      )}
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-xs sm:text-sm font-semibold text-stone-300">
                          {bt.summaryAmountLabel}
                        </span>
                        <span
                          dir="ltr"
                          className="text-2xl font-bold text-brand-gold tabular-nums"
                        >
                          {activeAmount > 0 ? formatInr(activeAmount) : '₹0'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Included in Deg Preparation */}
                <div className="deg-aside-included border border-brand-gold/20 bg-[#0d0c09] p-5 sm:p-6">
                  <h4 className={`${fontHeading} text-xs font-semibold text-brand-gold mb-4 ${labelTracking}`}>
                    {bt.includedHeading}
                  </h4>
                  <ul className="space-y-2.5">
                    {(isNonVeg
                      ? isNormalVeg
                        ? bt.normalVegIncludedItems
                        : bt.nonVegIncludedItems
                      : bt.includedItems
                    ).map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-stone-300 leading-relaxed"
                      >
                        <Check size={14} className="text-brand-gold shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Ajmer Sharif Direct Coordinator Helpline */}
                <div className="deg-aside-helpline rounded-xl sm:rounded-none border border-brand-gold/20 bg-[#0d0c09] p-4 sm:p-6">
                  <h4 className={`${fontHeading} text-base font-bold text-white mb-1`}>
                    {bt.helplineHeading}
                  </h4>
                  <p className="text-xs text-stone-400 mb-4 leading-relaxed">{bt.helplineSub}</p>
                  <div className="deg-helpline-actions grid grid-cols-2 gap-2.5">
                    <a
                      href={`tel:+${paymentConfig.whatsappNumber}`}
                      className="min-h-[46px] sm:min-h-0 rounded-lg sm:rounded-none flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2.5 border border-brand-gold/30 hover:border-brand-gold text-xs font-semibold text-stone-100 transition-colors text-center"
                    >
                      <Phone size={14} className="text-brand-gold shrink-0" />
                      <span dir="ltr" className="truncate">{bt.callDeskBtn}</span>
                    </a>
                    <a
                      href={`https://wa.me/${paymentConfig.whatsappNumber}?text=${encodeURIComponent(
                        `Assalamu Alaikum, I would like assistance booking ${
                          degType === 'bari'
                            ? 'Bari Deg'
                            : degType === 'chhoti'
                            ? 'Chhoti Deg'
                            : `${isNormalVeg ? 'Normal Veg Deg' : 'Normal Non-Veg Deg'} (${
                                degBookingTranslations.en.nonVegDishes[nonVegDish].name
                              })`
                        } at Ajmer Sharif.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[46px] sm:min-h-0 rounded-lg sm:rounded-none flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2.5 bg-[#1f8a4c]/20 border border-[#25D366]/40 hover:bg-[#1f8a4c]/35 text-xs font-semibold text-[#7bf1a8] transition-colors text-center"
                    >
                      <MessageCircle size={14} className="shrink-0" />
                      <span className="truncate">{bt.whatsappDeskBtn}</span>
                    </a>
                  </div>
                </div>
            </aside>
          </div>
        )}

        {/* Discreet Foundation Admin Access Footer (Shahi Deg Date Allotment Management) */}
        <footer className="deg-footer mt-14 pt-6 border-t border-brand-gold/15 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
          <span>{bt.footerOrgName}</span>
          <Link
            to="/shahi-deg-admin"
            className="inline-flex items-center gap-1.5 text-stone-400 hover:text-brand-gold transition-colors"
          >
            <ShieldCheck size={13} className="text-brand-gold/80" />
            <span>{bt.shahiAdminDashboardLink}</span>
          </Link>
        </footer>
      </div>
    </div>
  );
}
