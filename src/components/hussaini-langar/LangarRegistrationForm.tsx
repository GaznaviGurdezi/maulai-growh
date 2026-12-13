import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Banknote,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  LANGAR_DONOR_ACCESS_TOKEN_KEY,
  LangarConfig,
  SPONSORSHIP_CATEGORIES,
  SponsorAcknowledgement,
  SponsorshipCategory,
  downloadAppreciationCertificate,
  downloadOfficialReceipt,
  formatInr,
} from './langarTypes';
import { useLanguage } from '../../context/LanguageContext';
import { EasyDatePicker } from '../EasyDatePicker';
import { IS_RAZORPAY_UI_ENABLED } from '../../config/paymentFeatures';
import { langarTranslations } from './langarTranslations';
import { donationTranslations } from '../DonationTranslations';
import { degBookingTranslations } from '../DegBookingTranslations';
import {
  FieldErrorCode,
  getMobileMaxLength,
  validateEmailAddress,
  validateFullName,
  validateLocationText,
  validateMobileNumber,
  validatePanNumber,
} from '../../utils/donationValidation';
import {
  WORLD_LOCATIONS,
  findCountryByDialCode,
  findCountryByName,
  getCitiesForCountry,
} from '../../data/locationsData';

interface LangarRegistrationFormProps {
  selectedCategory: SponsorshipCategory;
  onCategoryChange: (cat: SponsorshipCategory) => void;
  config: LangarConfig;
  onSubmitted: () => void;
}

type PaymentTab = 'upi' | 'bank' | 'gateway' | 'cash';
type FormStep = 1 | 2 | 3 | 4;
type OccasionKey = 'mannat' | 'shukrana' | 'esal' | 'urs' | 'wellbeing' | 'other';

const OCCASION_KEYS: OccasionKey[] = [
  'urs',
  'esal',
  'mannat',
  'shukrana',
  'wellbeing',
  'other',
];

interface FoundationPaymentConfig {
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

interface CompletedLangarReceipt {
  acknowledgement: SponsorAcknowledgement;
  mode: PaymentTab;
  status: 'SUCCESS' | 'OFFLINE_PAYMENT_PENDING' | 'PENDING_VERIFICATION';
  paymentId: string;
  donationReceiptNumber?: string;
  receiptAccessToken?: string;
  receiptStatus?: string;
  pdfAccessToken?: string;
  pdfStatus?: string;
  donorEmailStatus?: 'SENT' | 'FAILED' | 'NO_EMAIL' | 'NOT_CONFIGURED';
  donorEmailError?: string;
  donorPdfAttached?: boolean;
  cashPaymentVisitDate?: string;
  sponsorEmail: string;
  sponsorMobile: string;
  occasionLabel: string;
  duaNames: string;
  mediaUpdates: boolean;
  specialNotes: string;
}

const OFFICIAL_FOUNDATION_ADDRESS =
  'Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, India';
const OFFICIAL_FOUNDATION_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Hotel+Khwaja+Mahal,+Langar+Khana+Street,+Ajmer,+Rajasthan+305001';

const CONTRIBUTION_TYPES = [
  'Esal-e-Sawab / Memorial Offering',
  'Institutional / Corporate Support',
  'Pledge & Transfer Later',
];

const cleanRazorpayKey = (raw: unknown): string => {
  const k = String(raw || '').trim();
  if (!k || k.includes('YOUR_') || k.includes('MY_')) return '';
  return k;
};

const ENV_RAZORPAY_KEY_ID = cleanRazorpayKey(import.meta.env.VITE_RAZORPAY_KEY_ID);

const DEFAULT_PAYMENT_CONFIG: FoundationPaymentConfig = {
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
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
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

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatVisitDateForLang(isoDate: string | undefined, lang: string): string {
  const clean = String(isoDate || '').trim();
  const match = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return clean;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = String(Number(match[3])).padStart(2, '0');
  if (lang === 'ur') {
    const urMonths = [
      'جنوری',
      'فروری',
      'مارچ',
      'اپریل',
      'مئی',
      'جون',
      'جولائی',
      'اگست',
      'ستمبر',
      'اکتوبر',
      'نومبر',
      'دسمبر',
    ];
    return `${day} ${urMonths[monthIdx] || ''} ${year}`;
  }
  if (lang === 'hi') {
    const hiMonths = [
      'जनवरी',
      'फ़रवरी',
      'मार्च',
      'अप्रैल',
      'मई',
      'जून',
      'जुलाई',
      'अगस्त',
      'सितंबर',
      'अक्टूबर',
      'नवंबर',
      'दिसंबर',
    ];
    return `${day} ${hiMonths[monthIdx] || ''} ${year}`;
  }
  const enMonths = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${day} ${enMonths[monthIdx] || ''} ${year}`;
}

const LANGAR_DONATION_UI_COPY = {
  en: {
    step1Label: '01. Langar & Niyaz',
    step2Label: '02. Sponsor Details',
    step3Label: '03. Payment & Booking',
    chooseTierHeading: 'Choose Amount or Sponsorship Tier',
    chooseTierSub: 'Tap any option below — the amount will auto-fill, or enter Any Amount starting from ₹1.',
    step1ReceiptNote:
      'Every contribution includes an Official Verified Receipt & Appreciation Certificate.',
    ashuraOccasionOption: '10th Muharram – Youm-e-Ashura / Hussaini Niyaz',
    tierShortHints: {
      main_patron: 'Lead patronage for grand Hussaini Langar kitchen and meal service.',
      grand_sponsor: 'Sustains multi-session Langar cooking, grains, and serving setup.',
      associate_sponsor: 'Funds core food rations and deg cooking for thousands of guests.',
      supporting_sponsor: 'Supports pure cooking supplies and hygienic Langar counters.',
      food_seva_sponsor: 'Sponsors bulk rations and fresh meals in remembrance of Imam Hussain (AS).',
      langar_contributor: 'Family or individual support for daily Langar rations and water.',
      individual_contributor: 'A sincere offering joining the collective table of hospitality.',
      special: 'Contribute any amount starting from ₹1 — no tier is compulsory.',
    } as Record<string, string>,
    require80gLabel: '',
    panLabel: 'PAN Number (Optional)',
    panPlaceholder: 'ABCDE1234F (Optional)',
    errPan: 'Please enter a valid 10-character PAN number (e.g. ABCDE1234F).',
    continueToPaymentBtn: 'Continue to Payment',
    backToDetailsBtn: 'Back to Sponsor Details',
    paymentHeading: 'Complete Your Hussaini Langar Donation',
    paymentIntro:
      'Choose UPI QR, Direct Bank Transfer, Online Gateway (Card / NetBanking), or Offline Cash at Maulai Growh Foundation. Verified donations update the ₹15,00,000 tracker automatically.',
    upiLimitNote:
      'Note: Most UPI apps limit single transfers to ₹1,00,000. For contributions above ₹1,00,000, we recommend Direct Bank Transfer (NEFT / RTGS) or Online NetBanking.',
    bankRecommendedNote:
      'Recommended for Main Langar Patrons, Grand Sponsors, and institutional contributions. Copy the verified bank details below to transfer via IMPS / NEFT / RTGS.',
    payeeNameLabel: 'Payee Name',
    amountLabelShort: 'Donation Amount',
    manualBankToggle: 'Already transferred via NEFT / RTGS / IMPS? Submit UTR Reference',
    manualBankSubmitBtn: 'Record Bank Transfer & Get Reference',
    manualBankSubmittingBtn: 'Recording Bank Transfer...',
    offlineTabLabel: 'Offline Cash',
    offlineBannerHeading: 'Offline Cash Donation at Maulai Growh Foundation',
    offlineBannerBodyBeforeStatus: 'Register your Hussaini Langar sponsorship now with status ',
    offlineStatusBadge: 'OFFLINE_PAYMENT_PENDING',
    offlineBannerBodyAfterStatus:
      ' and visit Maulai Growh Foundation in person to complete the cash contribution. Your sponsorship will be marked as verified and added to the live tracker only after authorized Foundation staff verifies the cash payment.',
    visitDateLabel: 'Aap Foundation mein cash payment kis date ko karenge?',
    visitDateHelper:
      'Select today or an upcoming date when you plan to visit Maulai Growh Foundation and submit cash.',
    errVisitDateRequired: 'Please select your planned cash payment visit date.',
    errVisitDatePast: 'Past dates are not allowed. Please choose today or an upcoming date.',
    officialAddressHeading: 'Official Foundation Address',
    officialAddressText: OFFICIAL_FOUNDATION_ADDRESS,
    expectedCashAmountLabel: 'Expected Cash Amount:',
    openMapsBtn: 'Open in Google Maps',
    viewMapsBtn: 'View on Google Maps',
    offlineSubmittingBtn: 'Registering Offline Cash Request...',
    offlineConfirmBtn: 'Confirm Offline Cash Sponsorship Request',
    pendingCashKicker: 'OFFLINE PAYMENT PENDING · CASH VERIFICATION REQUIRED',
    pendingCashTitle: 'Hussaini Langar Sponsorship Registered (Cash Pending)',
    pendingCashSubtitle:
      'JazakAllah Khair, {name}. Your Hussaini Langar sponsorship request has been registered. Please visit Maulai Growh Foundation on your selected date to complete your cash contribution.',
    expectedCashPendingLabel: 'Expected Cash Amount (Pending)',
    cashStatusBoxHeading: 'Cash Payment Status: Pending Verification (OFFLINE_PAYMENT_PENDING)',
    cashStatusBoxBody:
      'Your contribution will be marked as PAID and reflected in the live ₹15,00,000 Hussaini Langar tracker only after authorized Foundation staff verifies your cash payment in person.',
    plannedVisitDateHeading: 'Planned Cash Payment Visit Date',
    foundationAddressHeading: 'Maulai Growh Foundation Address',
    verifiedKicker: 'PAYMENT VERIFIED · OFFICIAL HUSSAINI LANGAR RECEIPT',
    verifiedTitle: 'Thank You — Sponsorship Confirmed',
    verifiedSubtitle:
      'JazakAllah Khair, {name}. Your verified contribution towards Hussaini Langar (10th Muharram – Youm-e-Ashura) has been recorded and credited to the live fundraising ledger.',
    donationReceiptNoLabel: 'Official Receipt No.',
    txnRefLabel: 'Payment / Transaction ID',
    sendWhatsappBtn: 'Send Confirmation on WhatsApp',
    openWhatsappSummaryBtn: 'Open WhatsApp Sponsorship Summary',
    helplineHeading: 'Sponsor Coordination & Helpline',
    helplineDesc:
      'Need assistance with institutional transfers, NEFT/RTGS confirmation, or receipt support? Contact our official desk directly.',
    helplineWhatsappBtn: 'Chat on WhatsApp',
    securityBadgeNote:
      '256-bit SSL encrypted · Verified Foundation payment channels · Audited ledger',
    mobileStep1: 'Amount',
    mobileStep2: 'Details',
    mobileStep3: 'Payment',
    mobileStepOf: 'Step {n} of 3',
    mobileEdit: 'Change',
    mobileCustomSub: 'Enter any amount starting from ₹1',
    mobileQuickSelect: 'Quick Select',
    mobileCeremonyToggle: 'Add Dua / Fatiha Names & Niyyat',
    mobileOptionalTag: 'Optional',
    mobileNotesToggle: 'Add Special Note (Optional)',
    mobileOrScanQr: 'Or scan QR / copy UPI ID',
    mobileUpiSub: 'GPay · PhonePe',
    mobileBankSub: 'NEFT · IMPS',
    mobileOnlineSub: 'Card · NetBank',
    mobileCashSub: 'Ajmer Office',
    mobilePaymentSub: 'Choose any payment method · Instant official receipt',
    mobileProceedWith: 'Continue · {amount}',
    mobilePayNowWith: 'Continue to Pay · {amount}',
    mobileContactSection: 'Contact Info',
    mobileLocationSection: 'Location',
    mobileConsentSection: 'Confirmation',
    mobileCallNow: 'Call Desk',
  },
  hi: {
    step1Label: '01. लंगर एवं नियाज़',
    step2Label: '02. स्पॉन्सर विवरण',
    step3Label: '03. भुगतान एवं पुष्टि',
    chooseTierHeading: 'राशि या स्पॉन्सरशिप श्रेणी चुनें',
    chooseTierSub: 'नीचे किसी भी विकल्प पर टैप करें — राशि अपने आप भर जाएगी, या ₹1 से शुरू कर कोई भी राशि लिखें।',
    step1ReceiptNote:
      'हर योगदान के साथ आधिकारिक सत्यापित रसीद और प्रशंसा प्रमाणपत्र मिलता है।',
    ashuraOccasionOption: '10 मुहर्रम – यौम-ए-आशूरा / हुसैनी नियाज़',
    tierShortHints: {
      main_patron: 'विशाल हुसैनी लंगर रसोई और भोजन सेवा का मुख्य संरक्षण।',
      grand_sponsor: 'बहु-सत्र लंगर पकाई, शुद्ध अनाज और वितरण व्यवस्था का सहयोग।',
      associate_sponsor: 'हज़ारों ज़ायरीन के लिए प्रमुख राशन व देग पकाई का खर्च।',
      supporting_sponsor: 'शुद्ध पकाई सामग्री और स्वच्छ लंगर काउंटर की व्यवस्था।',
      food_seva_sponsor: 'इमाम हुसैन (अ.स.) की याद में थोक राशन और ताज़ा भोजन सेवा।',
      langar_contributor: 'दैनिक लंगर राशन और पीने के पानी के लिए पारिवारिक सहयोग।',
      individual_contributor: 'इंसानियत और मेहमाननवाज़ी के सामूहिक दस्तरख्वान में योगदान।',
      special: 'अपनी क्षमता के अनुसार ₹1 से शुरू कर कोई भी राशि दान करें।',
    } as Record<string, string>,
    require80gLabel: '',
    panLabel: 'PAN नंबर (वैकल्पिक)',
    panPlaceholder: 'ABCDE1234F (वैकल्पिक)',
    errPan: 'कृपया वैध 10-अक्षरों का PAN नंबर दर्ज करें (जैसे ABCDE1234F)।',
    continueToPaymentBtn: 'भुगतान के लिए आगे बढ़ें',
    backToDetailsBtn: 'स्पॉन्सर विवरण पर वापस जाएँ',
    paymentHeading: 'अपना हुसैनी लंगर दान पूर्ण करें',
    paymentIntro:
      'UPI QR, डायरेक्ट बैंक ट्रांसफर, ऑनलाइन गेटवे (कार्ड / नेटबैंकिंग), या मौलाई ग्रोह फाउंडेशन में ऑफ़लाइन नकद चुनें। सत्यापित दान ₹15,00,000 ट्रैकर में स्वतः जुड़ते हैं।',
    upiLimitNote:
      'नोट: अधिकांश UPI ऐप्स की एकल सीमा ₹1,00,000 है। ₹1,00,000 से अधिक के योगदान के लिए डायरेक्ट बैंक ट्रांसफर (NEFT / RTGS) या नेटबैंकिंग की सलाह दी जाती है।',
    bankRecommendedNote:
      'मुख्य लंगर संरक्षकों, ग्रैंड स्पॉन्सर और संस्थागत योगदान के लिए अनुशंसित। IMPS / NEFT / RTGS से ट्रांसफर करने के लिए नीचे दिए गए सत्यापित बैंक विवरण कॉपी करें।',
    payeeNameLabel: 'प्राप्तकर्ता का नाम',
    amountLabelShort: 'दान राशि',
    manualBankToggle: 'क्या आपने NEFT / RTGS / IMPS से ट्रांसफर कर दिया है? UTR रेफरेंस दर्ज करें',
    manualBankSubmitBtn: 'बैंक ट्रांसफर दर्ज करें और रेफरेंस प्राप्त करें',
    manualBankSubmittingBtn: 'बैंक ट्रांसफर दर्ज किया जा रहा है...',
    offlineTabLabel: 'ऑफ़लाइन नकद',
    offlineBannerHeading: 'मौलाई ग्रोह फ़ाउंडेशन कार्यालय में ऑफ़लाइन नकद दान',
    offlineBannerBodyBeforeStatus: 'अपनी हुसैनी लंगर स्पॉन्सरशिप अभी दर्ज करें (स्थिति: ',
    offlineStatusBadge: 'नकद भुगतान लंबित',
    offlineBannerBodyAfterStatus:
      ') और नकद योगदान पूर्ण करने हेतु मौलाई ग्रोह फ़ाउंडेशन कार्यालय पधारें। फ़ाउंडेशन के अधिकृत कर्मचारियों द्वारा नकद भुगतान सत्यापित किए जाने के पश्चात ही आपकी राशि लाइव ट्रैकर में जोड़ी जाएगी।',
    visitDateLabel: 'आप फ़ाउंडेशन में नकद भुगतान किस तिथि को करेंगे?',
    visitDateHelper:
      'आज या आने वाली वह तिथि चुनें जब आप मौलाई ग्रोह फ़ाउंडेशन कार्यालय आकर नकद राशि जमा करना चाहते हैं।',
    errVisitDateRequired: 'कृपया नकद भुगतान हेतु अपनी निर्धारित आगमन तिथि चुनें।',
    errVisitDatePast: 'बीती हुई तिथियाँ मान्य नहीं हैं। कृपया आज या आने वाली तिथि चुनें।',
    officialAddressHeading: 'फ़ाउंडेशन का आधिकारिक पता',
    officialAddressText: 'होटल ख़्वाजा महल, लंगर ख़ाना स्ट्रीट, अजमेर, राजस्थान 305001, भारत',
    expectedCashAmountLabel: 'अपेक्षित नकद राशि:',
    openMapsBtn: 'गूगल मैप्स में खोलें',
    viewMapsBtn: 'गूगल मैप्स पर देखें',
    offlineSubmittingBtn: 'ऑफ़लाइन नकद अनुरोध दर्ज किया जा रहा है...',
    offlineConfirmBtn: 'ऑफ़लाइन नकद स्पॉन्सरशिप अनुरोध की पुष्टि करें',
    pendingCashKicker: 'ऑफ़लाइन भुगतान लंबित · नकद सत्यापन शेष',
    pendingCashTitle: 'हुसैनी लंगर स्पॉन्सरशिप दर्ज हो गई (नकद लंबित)',
    pendingCashSubtitle:
      'जज़ाकल्लाह खैर, {name}। आपका हुसैनी लंगर स्पॉन्सरशिप अनुरोध दर्ज कर लिया गया है। कृपया नकद योगदान पूर्ण करने हेतु अपनी चुनी हुई तिथि पर मौलाई ग्रोह फ़ाउंडेशन कार्यालय पधारें।',
    expectedCashPendingLabel: 'अपेक्षित नकद राशि (लंबित)',
    cashStatusBoxHeading: 'नकद भुगतान स्थिति: सत्यापन लंबित (कार्यालय सत्यापन शेष)',
    cashStatusBoxBody:
      'फ़ाउंडेशन के अधिकृत कर्मचारियों द्वारा व्यक्तिगत रूप से नकद भुगतान सत्यापित किए जाने के पश्चात ही आपका योगदान भुगतान पूर्ण चिह्नित किया जाएगा और लाइव ₹15,00,000 हुसैनी लंगर ट्रैकर में दिखाई देगा।',
    plannedVisitDateHeading: 'नकद भुगतान हेतु निर्धारित आगमन तिथि',
    foundationAddressHeading: 'मौलाई ग्रोह फ़ाउंडेशन का पता',
    verifiedKicker: 'भुगतान सत्यापित · आधिकारिक हुसैनी लंगर रसीद',
    verifiedTitle: 'धन्यवाद — स्पॉन्सरशिप की पुष्टि हो गई',
    verifiedSubtitle:
      'जज़ाकल्लाह खैर, {name}। हुसैनी लंगर (10 मुहर्रम – यौम-ए-आशूरा) के लिए आपका सत्यापित योगदान दर्ज कर लिया गया है और लाइव फंडरेजिंग खाते में जुड़ गया है।',
    donationReceiptNoLabel: 'आधिकारिक रसीद संख्या',
    txnRefLabel: 'भुगतान / ट्रांज़ैक्शन आईडी',
    sendWhatsappBtn: 'व्हाट्सएप पर पुष्टि भेजें',
    openWhatsappSummaryBtn: 'व्हाट्सएप पर स्पॉन्सरशिप सारांश खोलें',
    helplineHeading: 'स्पॉन्सर समन्वय एवं हेल्पलाइन',
    helplineDesc:
      'संस्थागत ट्रांसफर, NEFT/RTGS पुष्टि या रसीद सहायता के लिए हमारे आधिकारिक डेस्क से सीधे संपर्क करें।',
    helplineWhatsappBtn: 'व्हाट्सएप पर चैट करें',
    securityBadgeNote: '256-बिट SSL एन्क्रिप्टेड · सत्यापित फ़ाउंडेशन भुगतान माध्यम · ऑडिटेड खाता',
    mobileStep1: 'राशि',
    mobileStep2: 'विवरण',
    mobileStep3: 'भुगतान',
    mobileStepOf: 'चरण {n} / 3',
    mobileEdit: 'बदलें',
    mobileCustomSub: '₹1 से शुरू कर कोई भी राशि दर्ज करें',
    mobileQuickSelect: 'तुरंत चुनें',
    mobileCeremonyToggle: 'दुआ / फ़ातिहा के नाम व नियत जोड़ें',
    mobileOptionalTag: 'वैकल्पिक',
    mobileNotesToggle: 'विशेष नोट जोड़ें (वैकल्पिक)',
    mobileOrScanQr: 'या QR स्कैन करें / UPI ID कॉपी करें',
    mobileUpiSub: 'GPay · PhonePe',
    mobileBankSub: 'NEFT · IMPS',
    mobileOnlineSub: 'कार्ड · नेटबैंक',
    mobileCashSub: 'अजमेर कार्यालय',
    mobilePaymentSub: 'कोई भी तरीका चुनें · तुरंत आधिकारिक रसीद पाएं',
    mobileProceedWith: 'आगे बढ़ें · {amount}',
    mobilePayNowWith: 'भुगतान करें · {amount}',
    mobileContactSection: 'संपर्क जानकारी',
    mobileLocationSection: 'स्थान',
    mobileConsentSection: 'पुष्टि',
    mobileCallNow: 'कॉल करें',
  },
  ur: {
    step1Label: '01. لنگر و نیاز',
    step2Label: '02. اسپانسر تفصیلات',
    step3Label: '03. ادائیگی اور تصدیق',
    chooseTierHeading: 'رقم یا اسپانسرشپ درجہ منتخب کریں',
    chooseTierSub: 'نیچے کسی بھی آپشن پر کلک کریں — رقم خودکار بھر جائے گی، یا ₹1 سے شروع کر کے کوئی بھی رقم درج کریں۔',
    step1ReceiptNote:
      'ہر تعاون کے ساتھ باضابطہ تصدیق شدہ رسید اور توصیفی سند فراہم کی جاتی ہے۔',
    ashuraOccasionOption: '10 محرم – یومِ عاشورہ / حسینی نیاز',
    tierShortHints: {
      main_patron: 'عظیم حسینی لنگر کے مطبخ اور طعام کی مرکزی سرپرستی۔',
      grand_sponsor: 'مکمل لنگر تیاری، عمدہ اجناس اور باوقار تقسیم کا اہتمام۔',
      associate_sponsor: 'ہزاروں زائرین کے لیے بنیادی راشن اور دیگوں کی تیاری۔',
      supporting_sponsor: 'خالص پکوان سامان اور صاف ستھرے لنگر کاؤنٹر کا تعاون۔',
      food_seva_sponsor: 'امام حسین (ع) کی یاد میں تھوک راشن اور تازہ طعام کی خدمت۔',
      langar_contributor: 'روزانہ لنگر راشن اور سبیلِ آب کے لیے خاندانی تعاون۔',
      individual_contributor: 'انسانیت اور میزبانی کے اجتماعی دسترخوان میں مخلص نذرانہ۔',
      special: 'اپنی استطاعت کے مطابق ₹1 سے شروع کر کے کوئی بھی رقم عطیہ کریں۔',
    } as Record<string, string>,
    require80gLabel: '',
    panLabel: 'PAN نمبر (اختیاری)',
    panPlaceholder: 'ABCDE1234F (اختیاری)',
    errPan: 'براہِ کرم درست 10 حروف کا PAN نمبر درج کریں (مثلاً ABCDE1234F)۔',
    continueToPaymentBtn: 'ادائیگی کے لیے آگے بڑھیں',
    backToDetailsBtn: 'اسپانسر تفصیلات پر واپس جائیں',
    paymentHeading: 'اپنا حسینی لنگر عطیہ مکمل کریں',
    paymentIntro:
      'UPI QR، براہِ راست بینک ٹرانسفر، آن لائن گیٹ وے (کارڈ / نیٹ بینکنگ)، یا مولائی گروہ فاؤنڈیشن میں نقد ادائیگی منتخب کریں۔ تصدیق شدہ عطیات ₹15,00,000 ٹریکر میں خودکار شامل ہو جاتے ہیں۔',
    upiLimitNote:
      'نوٹ: زیادہ تر UPI ایپس کی یکمشت حد ₹1,00,000 ہے۔ ₹1,00,000 سے زائد تعاون کے لیے براہِ راست بینک ٹرانسفر (NEFT / RTGS) یا نیٹ بینکنگ کا مشورہ دیا جاتا ہے۔',
    bankRecommendedNote:
      'مرکزی لنگر سرپرستوں، گرینڈ اسپانسرز اور ادارہ جاتی تعاون کے لیے تجویز کردہ۔ IMPS / NEFT / RTGS کے ذریعے رقم بھیجنے کے لیے نیچے دی گئی تصدیق شدہ بینک تفصیلات کاپی کریں۔',
    payeeNameLabel: 'وصول کنندہ کا نام',
    amountLabelShort: 'عطیہ کی رقم',
    manualBankToggle: 'کیا آپ NEFT / RTGS / IMPS سے رقم بھیج چکے ہیں؟ UTR ریفرنس درج کریں',
    manualBankSubmitBtn: 'بینک ٹرانسفر درج کریں اور ریفرنس حاصل کریں',
    manualBankSubmittingBtn: 'بینک ٹرانسفر درج کیا جا رہا ہے...',
    offlineTabLabel: 'نقد ادائیگی',
    offlineBannerHeading: 'مولائی گروہ فاؤنڈیشن میں نقد عطیہ',
    offlineBannerBodyBeforeStatus: 'اپنی حسینی لنگر اسپانسرشپ ابھی درج کروائیں (حیثیت: ',
    offlineStatusBadge: 'نقد ادائیگی زیرِ التواء',
    offlineBannerBodyAfterStatus:
      ') اور نقد تعاون مکمل کرنے کے لیے مولائی گروہ فاؤنڈیشن تشریف لائیں۔ فاؤنڈیشن کے مجاز عملے کی جانب سے نقد ادائیگی کی تصدیق کے بعد ہی آپ کی رقم لائیو ٹریکر میں شامل کی جائے گی۔',
    visitDateLabel: 'آپ فاؤنڈیشن میں نقد ادائیگی کس تاریخ کو کریں گے؟',
    visitDateHelper:
      'آج یا آنے والی وہ تاریخ منتخب کریں جب آپ مولائی گروہ فاؤنڈیشن تشریف لا کر نقد رقم جمع کرانا چاہتے ہیں۔',
    errVisitDateRequired: 'براہِ کرم نقد ادائیگی کے لیے اپنی مقررہ تاریخِ آمد منتخب کریں۔',
    errVisitDatePast: 'گزری ہوئی تاریخوں کی اجازت نہیں ہے۔ براہِ کرم آج یا آنے والی تاریخ منتخب کریں۔',
    officialAddressHeading: 'فاؤنڈیشن کا باضابطہ پتہ',
    officialAddressText: 'ہوٹل خواجہ محل، لنگر خانہ اسٹریٹ، اجمیر، راجستھان 305001، بھارت',
    expectedCashAmountLabel: 'متوقع نقد رقم:',
    openMapsBtn: 'گوگل میپس پر کھولیں',
    viewMapsBtn: 'گوگل میپس پر دیکھیں',
    offlineSubmittingBtn: 'نقد ادائیگی کی درخواست درج کی جا رہی ہے...',
    offlineConfirmBtn: 'نقد ادائیگی اسپانسرشپ درخواست کی تصدیق کریں',
    pendingCashKicker: 'نقد ادائیگی زیرِ التواء · دفتری تصدیق باقی',
    pendingCashTitle: 'حسینی لنگر اسپانسرشپ درج ہو گئی (نقد ادائیگی باقی)',
    pendingCashSubtitle:
      'جزاک اللہ خیر، {name}۔ آپ کی حسینی لنگر اسپانسرشپ کی درخواست درج کر لی گئی ہے۔ براہِ کرم نقد تعاون مکمل کرنے کے لیے مقررہ تاریخ پر مولائی گروہ فاؤنڈیشن تشریف لائیں۔',
    expectedCashPendingLabel: 'متوقع نقد رقم (زیرِ التواء)',
    cashStatusBoxHeading: 'نقد ادائیگی کی حیثیت: زیرِ التواء (دفتری تصدیق باقی)',
    cashStatusBoxBody:
      'فاؤنڈیشن کے مجاز عملے کی جانب سے بالمشافہ نقد ادائیگی کی تصدیق کے بعد ہی آپ کے تعاون کو ادا شدہ قرار دیا جائے گا اور لائیو ₹15,00,000 حسینی لنگر ٹریکر میں شامل کیا جائے گا۔',
    plannedVisitDateHeading: 'نقد ادائیگی کے لیے مقررہ تاریخِ آمد',
    foundationAddressHeading: 'مولائی گروہ فاؤنڈیشن کا پتہ',
    verifiedKicker: 'ادائیگی تصدیق شدہ · باضابطہ حسینی لنگر رسید',
    verifiedTitle: 'شکریہ — اسپانسرشپ کی تصدیق ہو گئی',
    verifiedSubtitle:
      'جزاک اللہ خیر، {name}۔ حسینی لنگر (10 محرم الحرام – یومِ عاشورہ) کے لیے آپ کا تصدیق شدہ تعاون درج کر لیا گیا ہے اور لائیو فنڈ ریزنگ کھاتے میں شامل ہو گیا ہے۔',
    donationReceiptNoLabel: 'باضابطہ رسید نمبر',
    txnRefLabel: 'ادائیگی / ٹرانزیکشن آئی ڈی',
    sendWhatsappBtn: 'واٹس ایپ پر تصدیق بھیجیں',
    openWhatsappSummaryBtn: 'واٹس ایپ پر اسپانسرشپ خلاصہ کھولیں',
    helplineHeading: 'اسپانسر رابطہ و ہیلپ لائن',
    helplineDesc:
      'ادارہ جاتی ٹرانسفر، NEFT/RTGS تصدیق یا رسید معاونت کے لیے ہمارے باضابطہ دفتر سے براہِ راست رابطہ کریں۔',
    helplineWhatsappBtn: 'واٹس ایپ پر رابطہ کریں',
    securityBadgeNote: '256 بٹ SSL محفوظ · تصدیق شدہ فاؤنڈیشن ادائیگی ذرائع · آڈٹ شدہ کھاتہ',
    mobileStep1: 'رقم',
    mobileStep2: 'تفصیلات',
    mobileStep3: 'ادائیگی',
    mobileStepOf: 'مرحلہ {n} از 3',
    mobileEdit: 'بدلیں',
    mobileCustomSub: '₹1 سے شروع کر کے کوئی بھی رقم',
    mobileQuickSelect: 'فوری انتخاب',
    mobileCeremonyToggle: 'دعا / فاتحہ کے نام اور نیت شامل کریں',
    mobileOptionalTag: 'اختیاری',
    mobileNotesToggle: 'خصوصی نوٹ شامل کریں (اختیاری)',
    mobileOrScanQr: 'یا QR اسکین کریں / UPI ID کاپی کریں',
    mobileUpiSub: 'GPay · PhonePe',
    mobileBankSub: 'NEFT · IMPS',
    mobileOnlineSub: 'کارڈ · نیٹ بینک',
    mobileCashSub: 'اجمیر دفتر',
    mobilePaymentSub: 'کوئی بھی طریقہ منتخب کریں · فوری سرکاری رسید',
    mobileProceedWith: 'آگے بڑھیں · {amount}',
    mobilePayNowWith: 'ادائیگی کریں · {amount}',
    mobileContactSection: 'رابطہ کی تفصیلات',
    mobileLocationSection: 'مقام',
    mobileConsentSection: 'تصدیق',
    mobileCallNow: 'کال کریں',
  },
  ro: {
    step1Label: '01. Langar aur Niyaz',
    step2Label: '02. Sponsor Tafseelat',
    step3Label: '03. Payment aur Tasdeeq',
    chooseTierHeading: 'Raqam ya Sponsorship Darja Chunein',
    chooseTierSub: 'Neeche kisi bhi option par tap karein — raqam khud bhar jayegi, ya ₹1 se shuru karke koi bhi raqam darj karein.',
    step1ReceiptNote:
      'Har taawun ke saath Official Tasdeeq-shuda Receipt aur Appreciation Certificate milta hai.',
    ashuraOccasionOption: '10 Muharram – Youm-e-Ashura / Hussaini Niyaz',
    tierShortHints: {
      main_patron: 'Azeem Hussaini Langar kitchen aur khane ki khidmat ki markazi sarparasti.',
      grand_sponsor: 'Mukammal Langar pakwai, behtareen anaj aur ba-waqar taqseem ka intezaam.',
      associate_sponsor: 'Hazaaron zaireen ke liye buniyadi rashan aur degon ki pakwai ka kharch.',
      supporting_sponsor: 'Khalis pakwan ka samaan aur saaf-suthre Langar counters ka taawun.',
      food_seva_sponsor: 'Imam Hussain (AS) ki yaad mein thok rashan aur taaza khane ki khidmat.',
      langar_contributor: 'Rozana Langar rashan aur peene ke paani ke liye khandani ya fardi taawun.',
      individual_contributor: 'Insaniyat aur mehmaan-nawazi ke is dastarkhwan mein mukhlis nazrana.',
      special: 'Apni hasiyat ke mutabiq ₹1 se shuru karke koi bhi raqam taawun karein — koi shart nahi.',
    } as Record<string, string>,
    require80gLabel: '',
    panLabel: 'PAN Number (Optional)',
    panPlaceholder: 'ABCDE1234F (Optional)',
    errPan: 'Barae karam sahih 10-character PAN number darj karein (jaise ABCDE1234F).',
    continueToPaymentBtn: 'Payment ke Liye Aage Badhein',
    backToDetailsBtn: 'Sponsor Tafseelat par Wapas Jayein',
    paymentHeading: 'Apna Hussaini Langar Taawun Mukammal Karein',
    paymentIntro:
      'UPI QR, Direct Bank Transfer, Online Gateway (Card / NetBanking), ya Maulai Growh Foundation mein Offline Cash chunein. Tasdeeq-shuda taawun ₹15,00,000 tracker mein khud jud jaate hain.',
    upiLimitNote:
      'Note: Zyadatar UPI apps mein ek baar ki limit ₹1,00,000 hoti hai. ₹1,00,000 se zyada ke taawun ke liye Direct Bank Transfer (NEFT / RTGS) ya NetBanking behtar rahega.',
    bankRecommendedNote:
      'Main Langar Patrons, Grand Sponsors aur idara-jati taawun ke liye behtareen. IMPS / NEFT / RTGS se bhejne ke liye neeche di gayi tasdeeq-shuda bank tafseelat copy karein.',
    payeeNameLabel: 'Wasool Karne Wale ka Naam',
    amountLabelShort: 'Taawun ki Raqam',
    manualBankToggle: 'Kya aapne NEFT / RTGS / IMPS se bhej diya hai? UTR Reference darj karein',
    manualBankSubmitBtn: 'Bank Transfer Darj Karein aur Reference Paayein',
    manualBankSubmittingBtn: 'Bank Transfer darj kiya ja raha hai...',
    offlineTabLabel: 'Offline Cash',
    offlineBannerHeading: 'Maulai Growh Foundation Office mein Offline Cash Taawun',
    offlineBannerBodyBeforeStatus: 'Apni Hussaini Langar sponsorship abhi darj karwayein (status: ',
    offlineStatusBadge: 'CASH PAYMENT PENDING',
    offlineBannerBodyAfterStatus:
      ') aur cash taawun mukammal karne ke liye Maulai Growh Foundation office tashreef layein. Foundation ke staff ki jaanib se cash tasdeeq hone ke baad hi aapki raqam live tracker mein shamil hogi.',
    visitDateLabel: 'Aap Foundation mein cash payment kis date ko karenge?',
    visitDateHelper:
      'Aaj ya aane wali woh tareekh chunein jab aap Maulai Growh Foundation aakar cash jama karwana chahte hain.',
    errVisitDateRequired: 'Barae karam cash payment ke liye apni aane ki tareekh chunein.',
    errVisitDatePast: 'Guzri hui tareekh qabil-e-qubool nahi hai. Barae karam aaj ya aane wali tareekh chunein.',
    officialAddressHeading: 'Foundation ka Official Pata',
    officialAddressText: OFFICIAL_FOUNDATION_ADDRESS,
    expectedCashAmountLabel: 'Mutawaqqa Cash Raqam:',
    openMapsBtn: 'Google Maps mein Kholein',
    viewMapsBtn: 'Google Maps par Dekhein',
    offlineSubmittingBtn: 'Offline Cash darkhwast darj ho rahi hai...',
    offlineConfirmBtn: 'Offline Cash Sponsorship Darkhwast Confirm Karein',
    pendingCashKicker: 'OFFLINE PAYMENT PENDING · CASH TASDEEQ BAAQI',
    pendingCashTitle: 'Hussaini Langar Sponsorship Darj Ho Gayi (Cash Baaqi)',
    pendingCashSubtitle:
      'JazakAllah Khair, {name}. Aapki Hussaini Langar sponsorship darkhwast darj kar li gayi hai. Barae karam cash taawun mukammal karne ke liye chuni hui tareekh par Maulai Growh Foundation tashreef layein.',
    expectedCashPendingLabel: 'Mutawaqqa Cash Raqam (Pending)',
    cashStatusBoxHeading: 'Cash Payment Status: Tasdeeq Baaqi (OFFLINE_PAYMENT_PENDING)',
    cashStatusBoxBody:
      'Foundation ke staff dwara rubaru cash tasdeeq kiye jaane ke baad hi aapka taawun PAID mark hoga aur live ₹15,00,000 Hussaini Langar tracker mein shamil hoga.',
    plannedVisitDateHeading: 'Cash Payment ke Liye Muqarrar Tareekh',
    foundationAddressHeading: 'Maulai Growh Foundation ka Pata',
    verifiedKicker: 'PAYMENT TASDEEQ-SHUDA · OFFICIAL HUSSAINI LANGAR RECEIPT',
    verifiedTitle: 'Shukriya — Sponsorship Confirm Ho Gayi',
    verifiedSubtitle:
      'JazakAllah Khair, {name}. Hussaini Langar (10 Muharram – Youm-e-Ashura) ke liye aapka tasdeeq-shuda taawun darj ho chuka hai aur live ledger mein shamil ho gaya hai.',
    donationReceiptNoLabel: 'Official Receipt No.',
    txnRefLabel: 'Payment / Transaction ID',
    sendWhatsappBtn: 'WhatsApp par Tasdeeq Bhejein',
    openWhatsappSummaryBtn: 'WhatsApp par Sponsorship Khulasa Kholein',
    helplineHeading: 'Sponsor Raabta aur Helpline',
    helplineDesc:
      'Institutional transfers, NEFT/RTGS tasdeeq ya receipt madad ke liye humare official desk se seedha raabta karein.',
    helplineWhatsappBtn: 'WhatsApp par Baat Karein',
    securityBadgeNote: '256-bit SSL mehfooz · Tasdeeq-shuda Foundation payment channels · Audited ledger',
    mobileStep1: 'Raqam',
    mobileStep2: 'Tafseel',
    mobileStep3: 'Payment',
    mobileStepOf: 'Marhala {n} / 3',
    mobileEdit: 'Badlein',
    mobileCustomSub: '₹1 se shuru karke koi bhi raqam darj karein',
    mobileQuickSelect: 'Fauri Intekhab',
    mobileCeremonyToggle: 'Dua / Fatiha ke Naam aur Niyyat Shamil Karein',
    mobileOptionalTag: 'Optional',
    mobileNotesToggle: 'Khaas Note Shamil Karein (Optional)',
    mobileOrScanQr: 'Ya QR Scan karein / UPI ID Copy karein',
    mobileUpiSub: 'GPay · PhonePe',
    mobileBankSub: 'NEFT · IMPS',
    mobileOnlineSub: 'Card · NetBank',
    mobileCashSub: 'Ajmer Office',
    mobilePaymentSub: 'Koi bhi tariqa chunein · Fauri official receipt paayein',
    mobileProceedWith: 'Aage Badhein · {amount}',
    mobilePayNowWith: 'Payment Karein · {amount}',
    mobileContactSection: 'Raabta Tafseelat',
    mobileLocationSection: 'Maqam',
    mobileConsentSection: 'Tasdeeq',
    mobileCallNow: 'Call Karein',
  },
} as const;

export function LangarRegistrationForm({
  selectedCategory,
  onCategoryChange,
  config,
  onSubmitted,
}: LangarRegistrationFormProps) {
  const { language } = useLanguage();
  const lt = langarTranslations[language] || langarTranslations.en;
  const lf = lt.form;
  const dt = donationTranslations[language] || donationTranslations.en;
  const bt = degBookingTranslations[language] || degBookingTranslations.en;
  const ui = LANGAR_DONATION_UI_COPY[language] || LANGAR_DONATION_UI_COPY.en;
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const fontHeading = isUrdu ? 'font-urdu' : isHindi ? 'font-hindi' : 'font-serif';

  const getCategoryCopy = (cat: SponsorshipCategory) =>
    lt.categories[cat.id] || {
      title: cat.title,
      displayAmount: cat.displayAmount,
      tierLabel: cat.tierLabel,
      description: cat.description,
      acknowledgement: cat.acknowledgement,
    };

  const getLocalizedCategoryTitle = (categoryLabel: string) => {
    const matched = SPONSORSHIP_CATEGORIES.find((c) => c.title === categoryLabel);
    if (matched && lt.categories[matched.id]) return lt.categories[matched.id].title;
    return categoryLabel;
  };

  // Wizard Step (1: Langar & Niyaz, 2: Sponsor Details, 3: Payment & Booking, 4: Official Receipt)
  const [step, setStep] = useState<FormStep>(1);
  const [paymentTab, setPaymentTab] = useState<PaymentTab>('upi');

  // Step 1 – Niyaz & Ceremony Details (matching Deg Booking Form)
  const [occasion, setOccasion] = useState<OccasionKey>('urs');
  const [duaNames, setDuaNames] = useState('');
  const [mediaUpdates, setMediaUpdates] = useState(true);
  const [step1Error, setStep1Error] = useState('');
  const [showMobileCeremony, setShowMobileCeremony] = useState(false);
  const [showMobileNotes, setShowMobileNotes] = useState(false);

  // Step 2 – Sponsor Information (matching Deg Booking Form details)
  const [sponsorName, setSponsorName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [emailSuggestion, setEmailSuggestion] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [require80G, setRequire80G] = useState(false);
  const [pan, setPan] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const citySuggestions = useMemo(() => getCitiesForCountry(country), [country]);
  const mobileMaxLen = useMemo(() => getMobileMaxLength(countryCode), [countryCode]);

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

  const getFormattedMobile = () => {
    const cleanDigits = mobile.replace(/\D/g, '');
    return cleanDigits ? `${countryCode} ${cleanDigits}` : mobile.trim();
  };

  // Section B – Sponsorship Details
  const [committedAmount, setCommittedAmount] = useState(
    selectedCategory.amount ? String(selectedCategory.amount) : ''
  );
  const [contributionType, setContributionType] = useState(CONTRIBUTION_TYPES[0]);
  const [specialMessage, setSpecialMessage] = useState('');

  // Section C – Confirmation & Consent (Recognition Wall completely removed)
  const [consentDeclaration, setConsentDeclaration] = useState(false);
  const [consentPrivacy, setConsentPrivacy] = useState(false);

  // Live Foundation Payment Config (same endpoint & defaults as Deg Booking Form)
  const [paymentConfig, setPaymentConfig] = useState<FoundationPaymentConfig>(
    DEFAULT_PAYMENT_CONFIG
  );

  // Live Razorpay Auto-QR State (same as Deg Booking Form)
  const [liveQr, setLiveQr] = useState<{
    qrId: string;
    imageUrl: string;
    closeBy: number;
    receiptNumber: string;
    statusToken: string;
  } | null>(null);
  const liveQrRef = useRef<{
    qrId: string;
    imageUrl: string;
    closeBy: number;
    receiptNumber: string;
    statusToken: string;
  } | null>(null);
  const [liveQrLoading, setLiveQrLoading] = useState(false);
  const [liveQrExpired, setLiveQrExpired] = useState(false);
  const [liveQrFallback, setLiveQrFallback] = useState(false);
  const [liveQrRemainingSec, setLiveQrRemainingSec] = useState(0);
  const [qrLoadError, setQrLoadError] = useState(false);

  // Manual Bank NEFT/RTGS UTR Option inside Bank Transfer Tab
  const [showManualBankForm, setShowManualBankForm] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [proofFile, setProofFile] = useState<{
    name: string;
    mimeType: string;
    dataBase64: string;
    sizeKb: number;
  } | null>(null);
  const [proofError, setProofError] = useState('');
  const [isSubmittingBank, setIsSubmittingBank] = useState(false);

  // Offline Cash Payment State (same as Deg Booking Form)
  const [cashPaymentVisitDate, setCashPaymentVisitDate] = useState('');
  const [cashVisitDateError, setCashVisitDateError] = useState('');
  const [isSubmittingCash, setIsSubmittingCash] = useState(false);

  // General Processing, Errors & Receipt State
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [completedReceipt, setCompletedReceipt] = useState<CompletedLangarReceipt | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [resendEmailFeedback, setResendEmailFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const createSubmissionKey = () =>
    `hl_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  const submissionKeyRef = useRef<string>(createSubmissionKey());
  const submitLockRef = useRef<boolean>(false);

  const prevCategoryIdRef = useRef<string>(selectedCategory.id);
  const stepRef = useRef<FormStep>(step);
  stepRef.current = step;

  useEffect(() => {
    if (prevCategoryIdRef.current === selectedCategory.id) return;
    prevCategoryIdRef.current = selectedCategory.id;
    const presetAmounts = new Set(
      SPONSORSHIP_CATEGORIES.map((c) => (c.amount ? String(c.amount) : '')).filter(Boolean)
    );
    if (selectedCategory.amount) {
      setCommittedAmount(String(selectedCategory.amount));
    } else {
      setCommittedAmount((prev) => (presetAmounts.has(prev) ? '' : prev));
    }
    setFieldErrors((p) => ({ ...p, committedAmount: '' }));
    setStep1Error('');
    if (stepRef.current === 3) {
      closeActiveLiveQr();
      setStep(1);
    }
  }, [selectedCategory]);

  // Load live foundation payment config (exact same endpoint as Deg Form & General Donations)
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
            vpa:
              (config.upi.configured && config.upi.id) ||
              data.upi?.id ||
              data.upi?.vpa ||
              DEFAULT_PAYMENT_CONFIG.upi.vpa,
            payeeName:
              (config.upi.configured && config.upi.payeeName) ||
              data.upi?.payeeName ||
              DEFAULT_PAYMENT_CONFIG.upi.payeeName,
          },
          bank: {
            accountName:
              (config.bank.configured && config.bank.accountHolder) ||
              data.bank?.accountHolder ||
              data.bank?.accountName ||
              DEFAULT_PAYMENT_CONFIG.bank.accountName,
            accountNumber:
              (config.bank.configured && config.bank.accountNumber) ||
              data.bank?.accountNumber ||
              DEFAULT_PAYMENT_CONFIG.bank.accountNumber,
            ifsc:
              (config.bank.configured && config.bank.ifsc) ||
              data.bank?.ifsc ||
              DEFAULT_PAYMENT_CONFIG.bank.ifsc,
            bankName:
              (config.bank.configured && config.bank.bankName) ||
              data.bank?.bankName ||
              DEFAULT_PAYMENT_CONFIG.bank.bankName,
            accountType:
              (config.bank.configured && config.bank.accountType) ||
              data.bank?.accountType ||
              DEFAULT_PAYMENT_CONFIG.bank.accountType,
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
  }, [config]);

  const numericAmount = Number(String(committedAmount || '').replace(/[^0-9]/g, '')) || 0;

  const closeActiveLiveQr = () => {
    const activeQr = liveQrRef.current;
    liveQrRef.current = null;
    setLiveQr(null);
    setLiveQrExpired(false);
    setLiveQrRemainingSec(0);
    if (activeQr?.qrId && activeQr?.statusToken) {
      fetch(`/api/razorpay/close-qr/${encodeURIComponent(activeQr.qrId)}`, {
        method: 'POST',
        headers: { 'x-qr-token': activeQr.statusToken },
      }).catch(() => {});
    }
  };

  useEffect(() => {
    return () => {
      const activeQr = liveQrRef.current;
      if (activeQr?.qrId && activeQr?.statusToken) {
        fetch(`/api/razorpay/close-qr/${encodeURIComponent(activeQr.qrId)}`, {
          method: 'POST',
          headers: { 'x-qr-token': activeQr.statusToken },
          keepalive: true,
        }).catch(() => {});
      }
    };
  }, []);

  const upiUri = useMemo(() => {
    const note = `Hussaini Langar - ${selectedCategory.title} - ${sponsorName.trim() || 'Sponsor'}`;
    const params = new URLSearchParams({
      pa: paymentConfig.upi.vpa,
      pn: paymentConfig.upi.payeeName,
      am: String(numericAmount > 0 ? numericAmount : ''),
      cu: 'INR',
      tn: note.slice(0, 60),
    });
    return `upi://pay?${params.toString()}`;
  }, [paymentConfig.upi.vpa, paymentConfig.upi.payeeName, numericAmount, selectedCategory.title, sponsorName]);

  const qrImageUrl = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=12&data=${encodeURIComponent(
      upiUri
    )}`;
  }, [upiUri]);

  const getOccasionLabel = (key: OccasionKey): string =>
    key === 'urs' ? ui.ashuraOccasionOption : bt.occasions[key];

  const buildCauseLabel = () =>
    `Hussaini Langar (10th Muharram - Ashura) | ${selectedCategory.title} | ${contributionType}`;

  const buildStructuredPrayerNote = (prefix?: string): string => {
    const parts: string[] = [];
    if (prefix) parts.push(prefix);
    parts.push(`Niyyat: ${getOccasionLabel(occasion)}`);
    if (duaNames.trim()) parts.push(`Dua / Fatiha Names: ${duaNames.trim()}`);
    parts.push(`WhatsApp Photo/Video Proof: ${mediaUpdates ? 'Yes' : 'No'}`);
    if (specialMessage.trim()) parts.push(`Notes: ${specialMessage.trim()}`);
    return parts.join(' | ').slice(0, 600);
  };

  const scrollToFormTop = () => {
    const anchor = document.getElementById('langar-sponsor-form-anchor');
    if (anchor) {
      anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleContinueFromStep1 = () => {
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setFieldErrors((p) => ({ ...p, committedAmount: lf.errAmount }));
      setStep1Error(lf.errAmount);
      return;
    }
    setStep1Error('');
    setFieldErrors((p) => ({ ...p, committedAmount: '' }));
    setStep(2);
    scrollToFormTop();
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard permission failure
    }
  };

  const handleProofSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProofError('');
    const file = e.target.files?.[0];
    if (!file) {
      setProofFile(null);
      return;
    }
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type.toLowerCase())) {
      setProofError(lf.errProofType);
      e.target.value = '';
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setProofError(lf.errProofSize);
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setProofFile({
        name: file.name,
        mimeType: file.type.toLowerCase(),
        dataBase64: result,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      });
    };
    reader.readAsDataURL(file);
  };

  // Step 1 validation -> proceed to Step 2 (Payment) — matches Deg Form donor validation
  const handleContinueToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    let suggestion = '';

    const nameErr = validateFullName(sponsorName);
    if (nameErr) errs.sponsorName = mapFieldError(nameErr);

    const mobileRes = validateMobileNumber(countryCode, mobile);
    if (mobileRes.errorCode) errs.mobile = mapFieldError(mobileRes.errorCode);

    const emailRes = validateEmailAddress(email);
    if (emailRes.errorCode) {
      errs.email = mapFieldError(emailRes.errorCode, emailRes.suggestion);
      if (emailRes.suggestion) suggestion = emailRes.suggestion;
    }

    const countryErr = validateLocationText(country);
    if (countryErr) errs.country = mapFieldError(countryErr);

    const cityErr = validateLocationText(city);
    if (cityErr) errs.city = mapFieldError(cityErr);

    const panErr = validatePanNumber(pan, require80G);
    if (panErr) errs.pan = mapFieldError(panErr);

    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      errs.committedAmount = lf.errAmount;
    }
    if (!consentDeclaration) {
      errs.consentDeclaration = lf.errDeclaration;
    }
    if (!consentPrivacy) {
      errs.consentPrivacy = lf.errPrivacy;
    }

    setEmailSuggestion(suggestion);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setFormError(lf.errFormReview);
      return;
    }

    setFormError('');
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
          const serverErrors: Record<string, string> = {};
          if (srv.fullName || srv.donorName) {
            serverErrors.sponsorName = String(srv.fullName || srv.donorName);
          }
          if (srv.email || srv.donorEmail) serverErrors.email = String(srv.email || srv.donorEmail);
          if (srv.mobile) serverErrors.mobile = String(srv.mobile);
          if (srv.country) serverErrors.country = String(srv.country);
          if (srv.city) serverErrors.city = String(srv.city);
          if (srv.pan) serverErrors.pan = String(srv.pan);
          if (Object.keys(serverErrors).length > 0) {
            setFieldErrors(serverErrors);
            setFormError(data.error || lf.errFormReview);
            setIsValidating(false);
            return;
          }
        }
      }
    } catch {
      // Fallback: client-side validation already passed
    } finally {
      setIsValidating(false);
    }

    setPaymentError('');
    setLiveQrFallback(false);
    setLiveQrExpired(false);
    setQrLoadError(false);
    setStep(3);
    scrollToFormTop();
  };

  // Record verified Razorpay/QR donation into /api/langar-portal/sponsors so the ₹15L tracker updates live
  const finalizeVerifiedPayment = async (verifiedDonation: any, mode: PaymentTab) => {
    const combinedMobile = getFormattedMobile();
    const finalPaymentId = String(
      verifiedDonation?.paymentId || verifiedDonation?.utrNumber || verifiedDonation?.orderId || ''
    );
    const donationReceiptNumber = String(verifiedDonation?.receiptNumber || '');
    const mappedMethod: 'UPI' | 'Bank Transfer' | 'Online Gateway' =
      mode === 'bank' ? 'Bank Transfer' : mode === 'gateway' ? 'Online Gateway' : 'UPI';

    let acknowledgement: SponsorAcknowledgement | null = null;
    let portalPdfAccessToken: string | undefined;
    let portalPdfStatus: string | undefined;
    let portalDonorEmailStatus: CompletedLangarReceipt['donorEmailStatus'];
    let portalDonorPdfAttached = false;
    try {
      const res = await fetch('/api/langar-portal/sponsors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sponsorName: sponsorName.trim(),
          mobile: combinedMobile,
          email: email.trim(),
          city: city.trim(),
          country: country.trim(),
          address: '',
          categoryId: selectedCategory.id,
          categoryLabel: selectedCategory.title,
          committedAmount: numericAmount,
          contributionType,
          specialMessage: buildStructuredPrayerNote(),
          language,
          occasion: getOccasionLabel(occasion),
          duaNames: duaNames.trim(),
          specialNotes: specialMessage.trim(),
          pan: pan.trim().toUpperCase(),
          require80G,
          idempotencyKey: submissionKeyRef.current,
          paymentStatus: 'Paid',
          paymentMethod: mappedMethod,
          utrNumber: finalPaymentId.toUpperCase(),
          verifiedReceiptNumber: donationReceiptNumber,
          verifiedPaymentId: finalPaymentId,
          consentDeclaration: true,
          consentPrivacy: true,
          consentRecognition: false,
          consentShowAmount: false,
          isAnonymous: false,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data?.acknowledgement) {
          acknowledgement = data.acknowledgement;
        }
        portalPdfAccessToken = data?.pdfAccessToken || undefined;
        portalPdfStatus = data?.pdfStatus || undefined;
        portalDonorEmailStatus = data?.donorEmailStatus || undefined;
        portalDonorPdfAttached = Boolean(data?.donorPdfAttached);
        if (typeof data?.donorAccessToken === 'string' && data.donorAccessToken) {
          try {
            window.localStorage.setItem(LANGAR_DONOR_ACCESS_TOKEN_KEY, data.donorAccessToken);
          } catch {
            // Ignore storage restriction
          }
        }
      }
    } catch {
      // Fall back to client-constructed verified acknowledgement if portal sync fails transiently
    }

    const fallbackAck: SponsorAcknowledgement = acknowledgement || {
      referenceNumber: donationReceiptNumber || `MGF-HL-${Date.now()}`,
      sponsorName: sponsorName.trim(),
      categoryId: selectedCategory.id,
      categoryLabel: selectedCategory.title,
      committedAmount: numericAmount,
      receivedAmount: Number(verifiedDonation?.amount || numericAmount),
      contributionType,
      declaredPaymentStatus: 'Paid',
      verificationStatus: 'VERIFIED',
      paymentMethod: mappedMethod,
      utrNumber: finalPaymentId.toUpperCase(),
      city: city.trim(),
      country: country.trim(),
      hasProof: false,
      createdAt: new Date().toISOString(),
    };

    setCompletedReceipt({
      acknowledgement: fallbackAck,
      mode,
      status: 'SUCCESS',
      paymentId: finalPaymentId,
      donationReceiptNumber,
      receiptAccessToken: verifiedDonation?.receiptAccessToken || undefined,
      receiptStatus: verifiedDonation?.receiptStatus || undefined,
      pdfAccessToken: portalPdfAccessToken,
      pdfStatus: portalPdfStatus,
      donorEmailStatus: portalDonorEmailStatus,
      donorPdfAttached: portalDonorPdfAttached,
      sponsorEmail: email.trim(),
      sponsorMobile: combinedMobile,
      occasionLabel: getOccasionLabel(occasion),
      duaNames: duaNames.trim(),
      mediaUpdates,
      specialNotes: specialMessage.trim(),
    });
    setResendEmailFeedback(null);
    setIsProcessing(false);
    setStep(4);
    onSubmitted();
    scrollToFormTop();
  };

  // Generate Live Auto-Verify Razorpay QR (only when Razorpay UI is enabled)
  const createLiveLangarQr = async () => {
    if (!IS_RAZORPAY_UI_ENABLED) {
      setLiveQrFallback(true);
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount < 1) return;
    closeActiveLiveQr();
    setLiveQrLoading(true);
    setLiveQrExpired(false);
    setLiveQrFallback(false);
    setPaymentError('');
    try {
      const cleanDigits = mobile.replace(/\D/g, '');
      const combinedMobile = getFormattedMobile();
      const res = await fetch('/api/razorpay/create-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: numericAmount,
          currency: 'INR',
          donorName: sponsorName.trim(),
          donorEmail: email.trim(),
          countryCode,
          mobile: cleanDigits,
          donorMobile: combinedMobile,
          donorType: country.toLowerCase() === 'india' ? 'indian' : 'international',
          frequency: 'once',
          country: country.trim(),
          city: city.trim(),
          pan: pan.trim().toUpperCase(),
          require80G,
          prayerRequest: buildStructuredPrayerNote(),
          paymentMethod: paymentTab === 'bank' ? 'bank_transfer' : 'upi',
          cause: buildCauseLabel(),
          receiptPrefix: 'MGF-HL',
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

  useEffect(() => {
    if (!IS_RAZORPAY_UI_ENABLED) return;
    if (step !== 3 || (paymentTab !== 'upi' && paymentTab !== 'bank')) return;
    if (liveQr || liveQrLoading || liveQrExpired || liveQrFallback) return;
    if (!paymentConfig.autoQrEnabled && !paymentConfig.razorpayEnabled) {
      setLiveQrFallback(true);
      return;
    }
    createLiveLangarQr();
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
          await finalizeVerifiedPayment(data.donation, paymentTab);
          return;
        }
        if (res.ok && data?.qrStatus === 'closed' && data?.closeReason !== 'paid') {
          setLiveQrExpired(true);
        }
      } catch {
        // Retry on next poll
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
      if (document.visibilityState === 'visible') checkStatus();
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

  // Poll official email receipt delivery status on Step 4 (same as Deg Form)
  useEffect(() => {
    if (
      step !== 4 ||
      !completedReceipt ||
      completedReceipt.status !== 'SUCCESS' ||
      !completedReceipt.receiptAccessToken ||
      !completedReceipt.donationReceiptNumber
    ) {
      return;
    }
    if (
      completedReceipt.receiptStatus === 'EMAIL_SENT' ||
      completedReceipt.receiptStatus === 'EMAIL_FAILED'
    ) {
      return;
    }

    let cancelled = false;
    let polls = 0;
    const maxPolls = 6;
    const recNo = completedReceipt.donationReceiptNumber;
    const accessToken = completedReceipt.receiptAccessToken;

    const checkEmailStatus = async () => {
      if (cancelled || polls >= maxPolls) return;
      polls += 1;
      try {
        const res = await fetch(
          `/api/donations/receipt-email-status/${encodeURIComponent(
            recNo
          )}?token=${encodeURIComponent(accessToken)}`
        );
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return;
        const data = await res.json();
        if (cancelled) return;
        if (data?.receiptStatus) {
          setCompletedReceipt((prev) =>
            prev && prev.donationReceiptNumber === recNo
              ? { ...prev, receiptStatus: data.receiptStatus }
              : prev
          );
          if (data.receiptStatus === 'EMAIL_SENT' || data.receiptStatus === 'EMAIL_FAILED') {
            window.clearInterval(intervalId);
          }
        }
      } catch {
        // Ignore transient status failures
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
    completedReceipt?.donationReceiptNumber,
    completedReceipt?.receiptAccessToken,
    completedReceipt?.receiptStatus,
    completedReceipt?.status,
  ]);

  const razorpayMethods = [
    { id: 'upi', name: dt.methods.upi, icon: <Smartphone size={18} />, sub: dt.methods.upiSub },
    { id: 'card', name: dt.methods.card, icon: <CreditCard size={18} />, sub: dt.methods.cardSub },
    {
      id: 'netbanking',
      name: dt.methods.netbanking,
      icon: <Landmark size={18} />,
      sub: dt.methods.netbankingSub,
    },
    { id: 'wallet', name: dt.methods.wallet, icon: <Wallet size={18} />, sub: dt.methods.walletSub },
    ...(paymentConfig.internationalEnabled || country.toLowerCase() !== 'india'
      ? [
          {
            id: 'applepay',
            name: dt.methods.applepay,
            icon: <Smartphone size={18} />,
            sub: dt.methods.applepaySub,
          },
          {
            id: 'int_card',
            name: dt.methods.int_card,
            icon: <CreditCard size={18} />,
            sub: dt.methods.int_cardSub,
          },
        ]
      : []),
  ];

  // Razorpay Online Gateway Flow (identical to Deg Form, crimson theme)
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
      const combinedMobile = getFormattedMobile();
      const causeText = buildCauseLabel();
      const amountInPaise = Math.round(numericAmount * 100);

      const orderResult = await fetchJsonWithFallback(
        ['/api/razorpay/create-order', '/.netlify/functions/razorpay-create-order'],
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: numericAmount,
            currency: 'INR',
            donorName: sponsorName.trim(),
            donorEmail: email.trim(),
            countryCode,
            mobile: cleanDigits,
            donorMobile: combinedMobile,
            donorType: country.toLowerCase() === 'india' ? 'indian' : 'international',
            frequency: 'once',
            country: country.trim(),
            city: city.trim(),
            pan: pan.trim().toUpperCase(),
            require80G,
            prayerRequest: buildStructuredPrayerNote(),
            paymentMethod: `razorpay_${methodId}`,
            cause: causeText,
            receiptPrefix: 'MGF-HL',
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
                  preferences: { show_default_blocks: true },
                },
              },
            }
          : {}),
        notes: {
          cause: causeText.slice(0, 200),
          donor_name: sponsorName.trim(),
          category: selectedCategory.title,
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
                  amount: numericAmount,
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
              await finalizeVerifiedPayment(result.donation, 'gateway');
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
          contact: combinedMobile,
        },
        theme: {
          color: '#cc0000',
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

  // Direct UTR / Proof submission for UPI QR or Bank Transfer
  const handleSubmitManualUtr = async (method: 'UPI' | 'Bank Transfer' = 'Bank Transfer') => {
    if (submitLockRef.current || isSubmittingBank) return;
    setPaymentError('');
    if (utrNumber.trim().length < 4) {
      setPaymentError(lf.errUtr);
      return;
    }
    submitLockRef.current = true;
    setIsSubmittingBank(true);
    try {
      const combinedMobile = getFormattedMobile();
      const res = await fetch('/api/langar-portal/sponsors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sponsorName: sponsorName.trim(),
          mobile: combinedMobile,
          email: email.trim(),
          city: city.trim(),
          country: country.trim(),
          address: '',
          categoryId: selectedCategory.id,
          categoryLabel: selectedCategory.title,
          committedAmount: numericAmount,
          contributionType,
          specialMessage: buildStructuredPrayerNote(),
          language,
          occasion: getOccasionLabel(occasion),
          duaNames: duaNames.trim(),
          specialNotes: specialMessage.trim(),
          pan: pan.trim().toUpperCase(),
          require80G,
          idempotencyKey: submissionKeyRef.current,
          paymentStatus: 'Paid',
          paymentMethod: method,
          utrNumber: utrNumber.trim().toUpperCase(),
          proofFile: proofFile
            ? { mimeType: proofFile.mimeType, dataBase64: proofFile.dataBase64 }
            : null,
          consentDeclaration: true,
          consentPrivacy: true,
          consentRecognition: false,
          consentShowAmount: false,
          isAnonymous: false,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setPaymentError(lf.errServerUnavailable);
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success || !data.acknowledgement) {
        setPaymentError(data?.error || lf.errSubmitFailed);
        return;
      }
      closeActiveLiveQr();
      setCompletedReceipt({
        acknowledgement: data.acknowledgement,
        mode: method === 'UPI' ? 'upi' : 'bank',
        status: 'PENDING_VERIFICATION',
        paymentId: utrNumber.trim().toUpperCase(),
        pdfAccessToken: data.pdfAccessToken || undefined,
        pdfStatus: data.pdfStatus || undefined,
        donorEmailStatus: data.donorEmailStatus,
        donorEmailError: data.donorEmailError || undefined,
        donorPdfAttached: Boolean(data.donorPdfAttached),
        sponsorEmail: email.trim(),
        sponsorMobile: combinedMobile,
        occasionLabel: getOccasionLabel(occasion),
        duaNames: duaNames.trim(),
        mediaUpdates,
        specialNotes: specialMessage.trim(),
      });
      setStep(4);
      onSubmitted();
      scrollToFormTop();
    } catch {
      setPaymentError(lf.errNetwork);
    } finally {
      submitLockRef.current = false;
      setIsSubmittingBank(false);
    }
  };

  // Offline Cash Payment at Maulai Growh Foundation (matching Deg Form)
  const handleSubmitOfflineCash = async () => {
    if (submitLockRef.current || isSubmittingCash) return;
    setCashVisitDateError('');
    setPaymentError('');
    const selectedVisitDate = cashPaymentVisitDate.trim();
    const todayIso = getTodayIsoDate();
    if (!selectedVisitDate) {
      setCashVisitDateError(ui.errVisitDateRequired);
      return;
    }
    if (selectedVisitDate < todayIso) {
      setCashVisitDateError(ui.errVisitDatePast);
      return;
    }

    submitLockRef.current = true;
    setIsSubmittingCash(true);
    try {
      const combinedMobile = getFormattedMobile();
      const cashNotePrefix = `[Offline Cash Planned Visit Date: ${selectedVisitDate}]`;
      const combinedMessage = buildStructuredPrayerNote(cashNotePrefix);

      const res = await fetch('/api/langar-portal/sponsors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sponsorName: sponsorName.trim(),
          mobile: combinedMobile,
          email: email.trim(),
          city: city.trim(),
          country: country.trim(),
          address: '',
          categoryId: selectedCategory.id,
          categoryLabel: selectedCategory.title,
          committedAmount: numericAmount,
          contributionType,
          specialMessage: combinedMessage,
          language,
          cashPaymentVisitDate: selectedVisitDate,
          occasion: getOccasionLabel(occasion),
          duaNames: duaNames.trim(),
          specialNotes: specialMessage.trim(),
          pan: pan.trim().toUpperCase(),
          require80G,
          idempotencyKey: submissionKeyRef.current,
          paymentStatus: 'Pending',
          paymentMethod: 'Offline Cash',
          utrNumber: '',
          proofFile: null,
          consentDeclaration: true,
          consentPrivacy: true,
          consentRecognition: false,
          consentShowAmount: false,
          isAnonymous: false,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setPaymentError(lf.errServerUnavailable);
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success || !data.acknowledgement) {
        setPaymentError(data?.error || lf.errSubmitFailed);
        return;
      }

      closeActiveLiveQr();
      setCompletedReceipt({
        acknowledgement: data.acknowledgement,
        mode: 'cash',
        status: 'OFFLINE_PAYMENT_PENDING',
        paymentId: '',
        pdfAccessToken: data.pdfAccessToken || undefined,
        pdfStatus: data.pdfStatus || undefined,
        donorEmailStatus: data.donorEmailStatus,
        donorEmailError: data.donorEmailError || undefined,
        donorPdfAttached: Boolean(data.donorPdfAttached),
        cashPaymentVisitDate: selectedVisitDate,
        sponsorEmail: email.trim(),
        sponsorMobile: combinedMobile,
        occasionLabel: getOccasionLabel(occasion),
        duaNames: duaNames.trim(),
        mediaUpdates,
        specialNotes: specialMessage.trim(),
      });
      setStep(4);
      onSubmitted();
      scrollToFormTop();
    } catch {
      setPaymentError(lf.errNetwork);
    } finally {
      submitLockRef.current = false;
      setIsSubmittingCash(false);
    }
  };

  const handleDownloadVerifiedPdf = async (rec: CompletedLangarReceipt) => {
    setIsDownloadingPdf(true);
    try {
      // 1. Verified Online / QR payments download the Official Verified Donation Receipt PDF
      if (rec.status === 'SUCCESS' && rec.donationReceiptNumber && rec.receiptAccessToken) {
        const res = await fetch(
          `/api/donations/receipt-pdf/${encodeURIComponent(
            rec.donationReceiptNumber
          )}?token=${encodeURIComponent(rec.receiptAccessToken)}`
        );
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `Hussaini-Langar-Receipt-${rec.donationReceiptNumber}.pdf`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          return;
        }
      }

      // 2. All Hussaini Langar registrations download the Official Server-Generated Sponsorship PDF
      if (rec.pdfAccessToken && rec.acknowledgement.referenceNumber) {
        const res = await fetch(
          `/api/langar-portal/sponsorship-pdf/${encodeURIComponent(
            rec.acknowledgement.referenceNumber
          )}?token=${encodeURIComponent(rec.pdfAccessToken)}`
        );
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `Maulai-Growh-Foundation-Hussaini-Langar-${rec.acknowledgement.referenceNumber}.pdf`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          return;
        }
      }
    } catch {
      // Fallback to official HTML acknowledgement download if network fails
    } finally {
      setIsDownloadingPdf(false);
    }
    downloadOfficialReceipt(rec.acknowledgement);
  };

  const handleResendReceiptEmail = async (rec: CompletedLangarReceipt) => {
    if (!rec.donationReceiptNumber || !rec.receiptAccessToken) return;
    setIsResendingEmail(true);
    setResendEmailFeedback(null);
    try {
      const res = await fetch('/api/donations/resend-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiptNumber: rec.donationReceiptNumber,
          token: rec.receiptAccessToken,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setResendEmailFeedback({ type: 'success', text: dt.resendSuccessMsg });
        setCompletedReceipt((prev) =>
          prev ? { ...prev, receiptStatus: 'EMAIL_SENT' } : prev
        );
      } else {
        setResendEmailFeedback({ type: 'error', text: data?.error || dt.resendFailedMsg });
      }
    } catch {
      setResendEmailFeedback({ type: 'error', text: dt.resendFailedMsg });
    } finally {
      setIsResendingEmail(false);
    }
  };

  const buildWhatsappConfirmUrl = (rec: CompletedLangarReceipt) => {
    const ack = rec.acknowledgement;
    const ceremonyLines = [
      `Purpose / Niyyat: ${rec.occasionLabel}`,
      ...(rec.duaNames ? [`Dua / Fatiha Names: ${rec.duaNames}`] : []),
      `WhatsApp Photo/Video Proof: ${rec.mediaUpdates ? 'Yes' : 'No'}`,
      ...(rec.specialNotes ? [`Special Notes: ${rec.specialNotes}`] : []),
    ];

    if (rec.status === 'OFFLINE_PAYMENT_PENDING') {
      const lines = [
        'Assalamu Alaikum — Hussaini Langar Sponsorship (Offline Cash Request)',
        `Reference No.: ${ack.referenceNumber}`,
        `Occasion: 10th Muharram – Youm-e-Ashura`,
        `Venue: Jhalra Sharif, Ajmer Sharif Dargah`,
        `Category: ${ack.categoryLabel}`,
        `Expected Cash Amount: ${formatInr(ack.committedAmount)}`,
        `Cash Payment Status: Pending (OFFLINE_PAYMENT_PENDING)`,
        `Planned Cash Visit Date: ${rec.cashPaymentVisitDate || ''}`,
        ...ceremonyLines,
        `Sponsor: ${ack.sponsorName}`,
        `Mobile: ${rec.sponsorMobile}`,
        `Location: ${ack.city}, ${ack.country}`,
        `Foundation Address: ${OFFICIAL_FOUNDATION_ADDRESS}`,
        `Google Maps: ${OFFICIAL_FOUNDATION_MAPS_URL}`,
      ];
      return `https://wa.me/${paymentConfig.whatsappNumber}?text=${encodeURIComponent(
        lines.join('\n')
      )}`;
    }
    const lines = [
      'Assalamu Alaikum — Hussaini Langar Sponsorship Contribution',
      `Reference No.: ${ack.referenceNumber}`,
      ...(rec.donationReceiptNumber ? [`Receipt No.: ${rec.donationReceiptNumber}`] : []),
      `Occasion: 10th Muharram – Youm-e-Ashura`,
      `Venue: Jhalra Sharif, Ajmer Sharif Dargah`,
      `Category: ${ack.categoryLabel}`,
      `Contribution Amount: ${formatInr(ack.committedAmount)}`,
      `Payment Method: ${ack.paymentMethod}`,
      `Status: ${rec.status === 'SUCCESS' ? 'Verified Paid' : 'Pending Audit Verification'}`,
      ...(rec.paymentId ? [`Payment / UTR Ref: ${rec.paymentId}`] : []),
      ...ceremonyLines,
      `Sponsor: ${ack.sponsorName}`,
      `Mobile: ${rec.sponsorMobile}`,
      `Location: ${ack.city}, ${ack.country}`,
    ];
    return `https://wa.me/${paymentConfig.whatsappNumber}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
  };

  const handleReset = () => {
    closeActiveLiveQr();
    setCompletedReceipt(null);
    setStep(1);
    setPaymentTab('upi');
    setOccasion('urs');
    setDuaNames('');
    setMediaUpdates(true);
    setStep1Error('');
    setContributionType(CONTRIBUTION_TYPES[0]);
    setSponsorName('');
    setCountryCode('+91');
    setMobile('');
    setEmail('');
    setEmailSuggestion('');
    setCity('');
    setCountry('India');
    setPan('');
    setRequire80G(false);
    setSpecialMessage('');
    setUtrNumber('');
    setProofFile(null);
    setShowManualBankForm(false);
    setCashPaymentVisitDate('');
    setCashVisitDateError('');
    setConsentDeclaration(false);
    setConsentPrivacy(false);
    setFieldErrors({});
    setFormError('');
    setPaymentError('');
    setResendEmailFeedback(null);
    submissionKeyRef.current = createSubmissionKey();
    submitLockRef.current = false;
  };

  const inputBase =
    'w-full min-h-[48px] rounded-xl lg:rounded-none bg-[#0d0202] lg:bg-[#050000] border px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none transition-colors';
  const ForwardArrow = isUrdu ? ArrowLeft : ArrowRight;
  const BackArrow = isUrdu ? ArrowRight : ArrowLeft;
  const selectedCatCopy = getCategoryCopy(selectedCategory);

  // =========================================================================
  // STEP 4: OFFICIAL RECEIPT & CONFIRMATION SCREEN (IDENTICAL TO DEG FORM)
  // =========================================================================
  if (step === 4 && completedReceipt) {
    const ack = completedReceipt.acknowledgement;
    const isCashPending = completedReceipt.status === 'OFFLINE_PAYMENT_PENDING';
    const isVerified = completedReceipt.status === 'SUCCESS';
    const ackPaymentMethod =
      lt.paymentMethods[ack.paymentMethod as keyof typeof lt.paymentMethods] || ack.paymentMethod;

    return (
      <div className="max-w-3xl mx-auto relative rounded-2xl lg:rounded-none bg-[#0a0000] border border-[#550000] p-4 sm:p-8 lg:p-10 shadow-[0_0_45px_rgba(120,0,0,0.22)]">
        <div className="hidden lg:block absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#ff0000]" />
        <div className="hidden lg:block absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#ff0000]" />
        <div className="hidden lg:block absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#ff0000]" />
        <div className="hidden lg:block absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#ff0000]" />

        <div className="text-center border-b border-[#3a0000] pb-6 sm:pb-8 mb-6 sm:mb-8">
          <div
            className={`w-14 h-14 mx-auto mb-4 sm:mb-5 rounded-2xl lg:rounded-none flex items-center justify-center border ${
              isCashPending
                ? 'bg-amber-500/10 text-amber-300 border-amber-400/50'
                : isVerified
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/50'
                : 'bg-[#ff0000]/10 text-[#ff3333] border-[#ff0000]/50 shadow-[0_0_20px_rgba(255,0,0,0.2)]'
            }`}
          >
            {isCashPending ? <Clock size={28} /> : <CheckCircle2 size={28} />}
          </div>
          <p
            className={`text-xs uppercase tracking-[0.2em] font-semibold mb-2 ${
              isCashPending
                ? 'text-amber-300'
                : isVerified
                ? 'text-emerald-400'
                : 'text-[#ff4444]'
            }`}
          >
            {isCashPending
              ? ui.pendingCashKicker
              : isVerified
              ? ui.verifiedKicker
              : lf.ackEyebrow}
          </p>
          <h3 className={`${fontHeading} text-xl sm:text-3xl font-bold text-white mb-2`}>
            {isCashPending
              ? ui.pendingCashTitle
              : isVerified
              ? ui.verifiedTitle
              : `${lf.ackGreetingPrefix} ${ack.sponsorName}`}
          </h3>
          <p className="text-xs sm:text-sm text-stone-300 max-w-xl mx-auto leading-relaxed">
            {isCashPending
              ? ui.pendingCashSubtitle.replace('{name}', ack.sponsorName)
              : isVerified
              ? ui.verifiedSubtitle.replace('{name}', ack.sponsorName)
              : lf.ackBody}
          </p>
        </div>

        {/* Key Ledger Boxes */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 mb-6 sm:mb-8">
          <div className="rounded-xl lg:rounded-none bg-[#120000] border border-[#440000] p-3.5 sm:p-4">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-stone-400 font-semibold">
              {lf.ackRefNumber}
            </p>
            <p dir="ltr" className="text-sm sm:text-lg font-mono font-bold text-[#ff4444] mt-1 break-all">
              {ack.referenceNumber}
            </p>
          </div>
          <div className="rounded-xl lg:rounded-none bg-[#120000] border border-[#440000] p-3.5 sm:p-4">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-stone-400 font-semibold">
              {isCashPending ? ui.expectedCashPendingLabel : lf.ackCommitted}
            </p>
            <p dir="ltr" className="text-base sm:text-lg font-bold text-white tabular-nums mt-1">
              {formatInr(ack.committedAmount)}
            </p>
          </div>
        </div>

        {/* Offline Cash Pending Verification Box + Foundation Address */}
        {isCashPending && (
          <div className="mb-8 rounded-2xl lg:rounded-none border border-amber-500/40 bg-amber-950/20 p-4 sm:p-5 space-y-4">
            <div className="flex items-start gap-3">
              <Banknote size={20} className="text-amber-300 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <p className="langar-urdu-heading text-xs font-bold text-amber-300">{ui.cashStatusBoxHeading}</p>
                <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                  {ui.cashStatusBoxBody}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-amber-500/25 pt-4">
              <div className="rounded-xl lg:rounded-none bg-[#0a0000] border border-[#440000] p-3.5">
                <div className="langar-urdu-heading flex items-center gap-1.5 text-[11px] text-[#ff5555] font-semibold mb-1">
                  <Calendar size={13} />
                  <span>{ui.plannedVisitDateHeading}</span>
                </div>
                <p className="text-sm font-bold text-white">
                  {formatVisitDateForLang(completedReceipt.cashPaymentVisitDate, language)}
                </p>
              </div>

              <div className="rounded-xl lg:rounded-none bg-[#0a0000] border border-[#440000] p-3.5">
                <div className="langar-urdu-heading flex items-center gap-1.5 text-[11px] text-[#ff5555] font-semibold mb-1">
                  <MapPin size={13} />
                  <span>{ui.foundationAddressHeading}</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-100 leading-snug">
                  {ui.officialAddressText}
                </p>
                <a
                  href={OFFICIAL_FOUNDATION_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#ff5555] hover:underline"
                >
                  <span>{ui.openMapsBtn}</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>

            {completedReceipt.donorEmailStatus === 'SENT' && completedReceipt.sponsorEmail && (
              <div className="flex items-start gap-2 text-xs text-emerald-300 border-t border-amber-500/20 pt-3">
                <Mail size={15} className="shrink-0 mt-0.5" />
                <p>
                  {language === 'ur' ? (
                    <>
                      آپ کی باضابطہ <strong>پی ڈی ایف بکنگ تصدیقی سلپ</strong> (جس میں نقد ادائیگی کی تاریخِ آمد، فاؤنڈیشن کا مکمل پتہ اور گوگل میپس کیو آر کوڈ شامل ہے) آپ کے ای میل{' '}
                      <span dir="ltr" className="font-mono text-white">
                        {completedReceipt.sponsorEmail}
                      </span>{' '}
                      پر ارسال کر دی گئی ہے۔
                    </>
                  ) : language === 'hi' ? (
                    <>
                      आपकी आधिकारिक <strong>पीडीएफ बुकिंग पुष्टिकरण पर्ची</strong> (जिसमें नकद भुगतान की आगमन तिथि, फ़ाउंडेशन का पूर्ण पता और गूगल मैप्स क्यूआर कोड शामिल है) आपके ईमेल{' '}
                      <span dir="ltr" className="font-mono text-white">
                        {completedReceipt.sponsorEmail}
                      </span>{' '}
                      पर भेज दी गई है।
                    </>
                  ) : language === 'ro' ? (
                    <>
                      Aapki official <strong>PDF Booking Tasdeeq Slip</strong> (jismein cash payment ki tareekh, Maulai Growh Foundation ka pata aur Google Maps QR code shamil hai) aapke email{' '}
                      <span dir="ltr" className="font-mono text-white">
                        {completedReceipt.sponsorEmail}
                      </span>{' '}
                      par bhej di gayi hai.
                    </>
                  ) : (
                    <>
                      Your official <strong>PDF Booking Confirmation Slip</strong> (containing your
                      planned cash payment visit date, Maulai Growh Foundation address, and Google
                      Maps QR code) has been emailed to{' '}
                      <span dir="ltr" className="font-mono text-white">
                        {completedReceipt.sponsorEmail}
                      </span>
                      .
                    </>
                  )}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Detailed Sponsorship Ledger */}
        <dl className="divide-y divide-[#330000] border-y border-[#440000] text-sm mb-8">
          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
            <dt className="text-stone-400">{lf.ackCategory}</dt>
            <dd className="sm:col-span-2 font-semibold text-stone-100">
              {getLocalizedCategoryTitle(ack.categoryLabel)}
            </dd>
          </div>
          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
            <dt className="text-stone-400">{lf.summaryOccasion}</dt>
            <dd className="sm:col-span-2 font-medium text-red-200">{lt.occasionShort}</dd>
          </div>
          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
            <dt className="text-stone-400">{bt.summaryOccasionLabel}</dt>
            <dd className="sm:col-span-2 font-medium text-stone-100">
              {completedReceipt.occasionLabel}
            </dd>
          </div>
          {completedReceipt.duaNames && (
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-stone-400">{bt.summaryDuaLabel}</dt>
              <dd className="sm:col-span-2 font-medium text-stone-100">
                {completedReceipt.duaNames}
              </dd>
            </div>
          )}
          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
            <dt className="text-stone-400">{bt.slipMediaProofLabel}</dt>
            <dd className="sm:col-span-2 font-medium text-stone-100">
              {completedReceipt.mediaUpdates ? bt.slipRequested : bt.slipNotRequested}
            </dd>
          </div>
          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
            <dt className="text-stone-400">{lf.summaryVenue}</dt>
            <dd className="sm:col-span-2 font-medium text-stone-100">{lt.venueShort}</dd>
          </div>
          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
            <dt className="text-stone-400">{lf.ackPaymentMethod}</dt>
            <dd className="sm:col-span-2 font-medium text-stone-100">{ackPaymentMethod}</dd>
          </div>
          {completedReceipt.donationReceiptNumber && (
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-stone-400">{ui.donationReceiptNoLabel}</dt>
              <dd dir="ltr" className="sm:col-span-2 font-mono font-semibold text-red-200">
                {completedReceipt.donationReceiptNumber}
              </dd>
            </div>
          )}
          {completedReceipt.paymentId && (
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-stone-400">{ui.txnRefLabel}</dt>
              <dd dir="ltr" className="sm:col-span-2 font-mono font-medium text-red-200">
                {completedReceipt.paymentId}
              </dd>
            </div>
          )}
          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
            <dt className="text-stone-400">{lf.ackVerificationStatus}</dt>
            <dd
              className={`sm:col-span-2 font-semibold ${
                isVerified ? 'text-emerald-400' : isCashPending ? 'text-amber-300' : 'text-[#ff4444]'
              }`}
            >
              {isVerified
                ? dt.statusVerified
                : isCashPending
                ? ui.offlineStatusBadge
                : lf.ackVerificationPendingValue}
            </dd>
          </div>
        </dl>

        {/* Automatic Email Receipt Status Banner (for Verified Online/QR payments) */}
        {isVerified && completedReceipt.receiptAccessToken && (
          <div
            className={`mb-6 rounded-xl lg:rounded-none border px-4 py-3.5 flex items-start gap-3 ${
              completedReceipt.receiptStatus === 'EMAIL_SENT'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : completedReceipt.receiptStatus === 'EMAIL_FAILED'
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                : 'bg-[#ff0000]/10 border-[#ff0000]/30 text-red-200'
            }`}
          >
            <Mail size={18} className="shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm leading-relaxed">
              {completedReceipt.receiptStatus === 'EMAIL_SENT'
                ? dt.emailReceiptSentBanner
                : completedReceipt.receiptStatus === 'EMAIL_FAILED'
                ? dt.emailReceiptFailedBanner
                : dt.emailReceiptSendingBanner}
            </p>
          </div>
        )}

        {/* Acknowledgement Email Confirmation Banner (for Manual Bank Transfer UTR pending verification) */}
        {completedReceipt.status === 'PENDING_VERIFICATION' &&
          completedReceipt.donorEmailStatus === 'SENT' &&
          completedReceipt.sponsorEmail && (
            <div className="mb-6 rounded-xl lg:rounded-none border px-4 py-3.5 flex items-start gap-3 bg-emerald-500/10 border-emerald-500/30 text-emerald-300">
              <Mail size={18} className="shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm leading-relaxed">
                {language === 'ur' ? (
                  <>
                    آپ کی حسینی لنگر اسپانسرشپ کی تصدیقی ای میل (منسلک سرکاری پی ڈی ایف کے ساتھ){' '}
                    <span dir="ltr" className="font-mono text-white">
                      {completedReceipt.sponsorEmail}
                    </span>{' '}
                    پر ارسال کر دی گئی ہے۔ فاؤنڈیشن کی جانب سے ادائیگی کی تصدیق مکمل ہوتے ہی آپ کی باضابطہ تصدیق شدہ رسید خودکار ای میل کر دی جائے گی۔
                  </>
                ) : language === 'hi' ? (
                  <>
                    आपकी हुसैनी लंगर प्रायोजन पुष्टिकरण ईमेल (आधिकारिक पीडीएफ संलग्नक सहित){' '}
                    <span dir="ltr" className="font-mono text-white">
                      {completedReceipt.sponsorEmail}
                    </span>{' '}
                    पर भेज दी गई है। फ़ाउंडेशन द्वारा भुगतान सत्यापन पूरा होते ही आपकी आधिकारिक सत्यापित रसीद स्वतः ईमेल कर दी जाएगी।
                  </>
                ) : language === 'ro' ? (
                  <>
                    Aapki Hussaini Langar Sponsorship Tasdeeq Email (official Acknowledgement PDF ke saath){' '}
                    <span dir="ltr" className="font-mono text-white">
                      {completedReceipt.sponsorEmail}
                    </span>{' '}
                    par bhej di gayi hai. Foundation ki jaanib se payment tasdeeq mukammal hote hi aapki official receipt khud-ba-khud email kar di jayegi.
                  </>
                ) : (
                  <>
                    Your official Sponsorship Confirmation Email (with the Acknowledgement PDF
                    attached) has been sent to{' '}
                    <span dir="ltr" className="font-mono text-white">
                      {completedReceipt.sponsorEmail}
                    </span>
                    . Your official verified payment receipt will be emailed automatically once our
                    Foundation accounts team verifies the contribution.
                  </>
                )}
              </p>
            </div>
          )}

        {/* Honest Email Delivery Fallback / Failure Notice (Never simulate email success) */}
        {!isVerified &&
          completedReceipt.sponsorEmail &&
          (completedReceipt.donorEmailStatus === 'FAILED' ||
            completedReceipt.donorEmailStatus === 'NOT_CONFIGURED') && (
            <div className="mb-6 rounded-xl lg:rounded-none border px-4 py-3.5 flex items-start gap-3 bg-amber-500/10 border-amber-500/35 text-amber-200">
              <Mail size={18} className="shrink-0 mt-0.5 text-amber-300" />
              <p className="text-xs sm:text-sm leading-relaxed">
                {language === 'ur' ? (
                  <>
                    آپ کا حسینی لنگر اندراج محفوظ ہو چکا ہے، لیکن اس وقت{' '}
                    <span dir="ltr" className="font-mono text-white">
                      {completedReceipt.sponsorEmail}
                    </span>{' '}
                    پر ای میل ارسال نہیں ہو سکی۔ براہِ کرم نیچے موجود بٹن سے اپنی باضابطہ اسپانسرشپ پی ڈی ایف براہِ راست ڈاؤن لوڈ کر لیں۔
                  </>
                ) : language === 'hi' ? (
                  <>
                    आपका हुसैनी लंगर पंजीकरण सुरक्षित रूप से दर्ज हो गया है, किंतु अभी{' '}
                    <span dir="ltr" className="font-mono text-white">
                      {completedReceipt.sponsorEmail}
                    </span>{' '}
                    पर ईमेल नहीं भेजा जा सका। कृपया नीचे दिए गए बटन से अपना आधिकारिक प्रायोजन पीडीएफ सीधे डाउनलोड कर लें।
                  </>
                ) : language === 'ro' ? (
                  <>
                    Aapki Hussaini Langar sponsorship mehfooz tarike se darj ho chuki hai, lekin is waqt{' '}
                    <span dir="ltr" className="font-mono text-white">
                      {completedReceipt.sponsorEmail}
                    </span>{' '}
                    par email nahi bheji ja saki. Barae karam neeche diye gaye button se apna official Sponsorship PDF seedha download kar lein aur Registration ID sambhal kar rakhein.
                  </>
                ) : (
                  <>
                    Your Hussaini Langar sponsorship has been securely recorded, but the confirmation
                    email to{' '}
                    <span dir="ltr" className="font-mono text-white">
                      {completedReceipt.sponsorEmail}
                    </span>{' '}
                    could not be delivered right now. Please download your official Sponsorship
                    Acknowledgement PDF directly using the button below and keep your Registration
                    ID for reference.
                  </>
                )}
              </p>
            </div>
          )}

        {/* Honest PDF Generation Failure Notice */}
        {completedReceipt.pdfStatus === 'FAILED' && (
          <div className="mb-6 rounded-xl lg:rounded-none border px-4 py-3.5 flex items-start gap-3 bg-amber-500/10 border-amber-500/35 text-amber-200">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-amber-300" />
            <p className="text-xs sm:text-sm leading-relaxed">
              Your sponsorship registration was saved securely, but automatic PDF generation
              encountered a temporary issue. Please note your Registration ID (
              <span dir="ltr" className="font-mono text-white">
                {ack.referenceNumber}
              </span>
              ) — our Foundation team can regenerate and email your PDF from the Admin Dashboard.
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

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 mb-6">
          <a
            href={buildWhatsappConfirmUrl(completedReceipt)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] lg:min-h-0 rounded-xl lg:rounded-none flex items-center justify-center gap-2.5 px-5 py-3.5 bg-[#1f8a4c] hover:bg-[#19723f] active:scale-[0.98] text-white font-bold text-xs sm:text-sm transition-all"
          >
            <MessageCircle size={18} />
            <span>{isCashPending ? ui.openWhatsappSummaryBtn : ui.sendWhatsappBtn}</span>
          </a>

          <button
            type="button"
            disabled={isDownloadingPdf}
            onClick={() => handleDownloadVerifiedPdf(completedReceipt)}
            className="min-h-[50px] lg:min-h-0 rounded-xl lg:rounded-none flex items-center justify-center gap-2 px-5 py-3.5 bg-[#cc0000] hover:bg-[#ff0000] active:scale-[0.98] text-white border border-[#ff3333]/40 shadow-[0_0_20px_rgba(255,0,0,0.3)] font-bold text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-60"
          >
            <Download size={16} />
            <span>
              {isVerified && completedReceipt.receiptAccessToken
                ? dt.btnDownloadPdf
                : lf.ackDownloadReceipt}
            </span>
          </button>

          {!isCashPending && (
            <button
              type="button"
              onClick={() => downloadAppreciationCertificate(ack)}
              className="sm:col-span-2 min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none flex items-center justify-center gap-2 px-5 py-3.5 border border-[#ff0000]/45 bg-[#ff0000]/10 hover:bg-[#cc0000] text-[#ff5555] hover:text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <Award size={16} />
              <span>{lf.ackDownloadCertificate}</span>
            </button>
          )}

          {isVerified && completedReceipt.receiptAccessToken && (
            <button
              type="button"
              disabled={isResendingEmail}
              onClick={() => handleResendReceiptEmail(completedReceipt)}
              className="sm:col-span-2 min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none flex items-center justify-center gap-2 px-5 py-3 border border-[#550000] bg-[#120000] hover:border-[#ff0000] text-stone-200 hover:text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <Mail size={16} />
              <span>{isResendingEmail ? dt.btnResendingReceipt : dt.btnResendReceipt}</span>
            </button>
          )}
        </div>

        <div className="text-center pt-4 border-t border-[#330000]">
          <button
            type="button"
            onClick={handleReset}
            className="text-sm text-[#ff4444] hover:text-red-200 font-semibold underline underline-offset-4 cursor-pointer"
          >
            {lf.ackRegisterAnother}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* MOBILE STEPPER (< sm): Clean connected 3-step visual progress — zero truncation, zero redundancy */}
      <div className="sm:hidden rounded-2xl bg-gradient-to-b from-[#170303] to-[#0a0000] border border-[#4a0c0c] px-4 py-3.5 shadow-[0_10px_28px_rgba(90,0,0,0.18)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#ff5555]">
            {ui.mobileStepOf.replace('{n}', String(step))}
          </span>
          {numericAmount > 0 && (
            <span dir="ltr" className="text-xs font-bold text-stone-200 tabular-nums">
              {formatInr(numericAmount)}
            </span>
          )}
        </div>
        <div className="relative grid grid-cols-3 gap-2">
          {/* Background connecting rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 inset-x-[16.66%] h-[2px] bg-[#2f0808]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 start-[16.66%] h-[2px] bg-[#ff2a2a] transition-all duration-300"
            style={{ width: step === 1 ? '0%' : step === 2 ? '33.33%' : '66.66%' }}
          />
          {[
            { num: 1 as FormStep, label: ui.mobileStep1 },
            { num: 2 as FormStep, label: ui.mobileStep2 },
            { num: 3 as FormStep, label: ui.mobileStep3 },
          ].map((item) => {
            const isCurrent = step === item.num;
            const isDone = step > item.num;
            const canJumpBack = isDone;
            return (
              <button
                key={item.num}
                type="button"
                disabled={!canJumpBack}
                onClick={() => {
                  if (!canJumpBack) return;
                  if (step === 3) closeActiveLiveQr();
                  setStep(item.num);
                  scrollToFormTop();
                }}
                className={`relative z-10 flex flex-col items-center gap-1.5 text-center transition-opacity ${
                  canJumpBack ? 'cursor-pointer active:scale-95' : 'cursor-default'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center tabular-nums border-2 transition-all ${
                    isCurrent
                      ? 'bg-[#cc0000] border-[#ff5252] text-white shadow-[0_0_14px_rgba(255,30,30,0.55)]'
                      : isDone
                      ? 'bg-emerald-600 border-emerald-400 text-white'
                      : 'bg-[#0a0000] border-[#3d0c0c] text-stone-500'
                  }`}
                >
                  {isDone ? <Check size={13} strokeWidth={3} /> : item.num}
                </span>
                <span
                  className={`langar-urdu-heading text-xs font-semibold leading-tight ${
                    isCurrent ? 'text-white' : isDone ? 'text-emerald-400' : 'text-stone-500'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TABLET (Segmented Dock) & DESKTOP (Sharp Rail) 3-Step Donation Progress Bar (sm+) */}
      <div className="hidden sm:grid grid-cols-3 rounded-2xl lg:rounded-none p-1.5 lg:p-0 gap-1.5 lg:gap-0 border border-[#4a0c0c] lg:border-[#550000] bg-[#0b0101] lg:bg-[#0a0000] shadow-[0_8px_24px_rgba(80,0,0,0.16)] lg:shadow-none">
        {[
          { num: 1 as FormStep, label: ui.step1Label },
          { num: 2 as FormStep, label: ui.step2Label },
          { num: 3 as FormStep, label: ui.step3Label },
        ].map((item) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          const canJumpBack = isDone;
          return (
            <button
              key={item.num}
              type="button"
              disabled={!canJumpBack}
              onClick={() => {
                if (!canJumpBack) return;
                if (step === 3) closeActiveLiveQr();
                setStep(item.num);
                scrollToFormTop();
              }}
              className={`langar-urdu-heading min-h-[48px] lg:min-h-0 px-3 py-2.5 lg:py-3 rounded-xl lg:rounded-none border lg:border-0 lg:border-e lg:last:border-e-0 flex items-center justify-center gap-2 text-sm font-semibold transition-all ${
                isCurrent
                  ? 'bg-gradient-to-b from-[#2b0505] to-[#170202] lg:bg-none lg:bg-[#cc0000]/22 border-[#ff3333]/60 lg:border-[#3a0000] text-white lg:border-b-2 lg:border-b-[#ff0000]'
                  : isDone
                  ? 'bg-[#120303] lg:bg-[#120000] border-[#380c0c] lg:border-[#3a0000] text-emerald-400 hover:bg-[#1a0000] cursor-pointer'
                  : 'border-transparent lg:border-[#3a0000] text-stone-500 cursor-default'
              }`}
            >
              <span
                className={`w-6 h-6 lg:w-5 lg:h-5 rounded-full lg:rounded-none text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums border ${
                  isCurrent
                    ? 'bg-[#cc0000] border-[#ff3333] text-white'
                    : isDone
                    ? 'bg-emerald-600 border-emerald-400 text-white'
                    : 'border-stone-700 text-stone-500'
                }`}
              >
                {isDone ? <Check size={12} strokeWidth={3} /> : item.num}
              </span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Compact Mobile & Tablet Live Selection Strip (Shown on Steps 2 & 3 only — keeps Step 1 clean & focused) */}
      {step > 1 && (
        <div className="lg:hidden rounded-2xl bg-gradient-to-r from-[#220404] via-[#130202] to-[#0b0000] border border-[#ff2a2a]/40 px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between gap-3 shadow-[0_8px_24px_rgba(100,0,0,0.2)]">
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[#ff6666] font-semibold">
              {lf.summaryEyebrow}
            </div>
            <div className={`langar-urdu-heading text-sm ${fontHeading} font-bold text-white truncate mt-0.5`}>
              {selectedCatCopy.title}
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <div dir="ltr" className={`text-lg ${fontHeading} font-bold text-[#ff4d4d] tabular-nums`}>
              {numericAmount > 0 ? formatInr(numericAmount) : '₹0'}
            </div>
            <button
              type="button"
              onClick={() => {
                if (step === 3) closeActiveLiveQr();
                setStep(1);
                scrollToFormTop();
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#ff3333]/45 bg-[#240404] text-xs font-semibold text-red-100 active:scale-95 transition-transform cursor-pointer"
            >
              {ui.mobileEdit}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-start">
        {/* Left 8 Columns: Step 1 (Langar & Niyaz) | Step 2 (Sponsor Details) | Step 3 (Payment) */}
        <div className="lg:col-span-8">
          {/* =================================================================
              STEP 1: LANGAR TIER / AMOUNT + NIYAZ & CEREMONY DETAILS (DEG FORM)
             ================================================================= */}
          {step === 1 && (
            <div className="space-y-4 sm:space-y-6">
              {/* Card 1A: Fast, Visual & Easy-to-Understand Sponsorship Tiers */}
              <section className="relative rounded-2xl lg:rounded-none bg-gradient-to-b from-[#110202] to-[#080000] lg:bg-none lg:bg-[#0a0000] border border-[#4a0c0c] lg:border-[#440000] p-4 sm:p-6 lg:p-7 space-y-4 sm:space-y-5 shadow-[0_12px_35px_rgba(80,0,0,0.18)]">
                <div className="border-b border-[#330808] lg:border-[#330000] pb-3 sm:pb-4">
                  <div className="flex items-center gap-2.5">
                    <Award size={18} className="text-[#ff3333] shrink-0" />
                    <h3 className={`${fontHeading} text-lg sm:text-xl font-bold text-white`}>
                      {ui.chooseTierHeading}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-400 mt-1 leading-relaxed">
                    {ui.chooseTierSub}
                  </p>
                </div>

                {/* Balanced 1 + 6 + 1 Grid on Mobile (Premier Hero Full-Width, 3 Clean Pairs, Custom Full-Width) + 2-Col on sm+ */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:gap-3">
                  {SPONSORSHIP_CATEGORIES.map((cat, idx) => {
                    const isSelected = selectedCategory.id === cat.id;
                    const catCopy = getCategoryCopy(cat);
                    const isHeroMobile = idx === 0;
                    const isCustomMobile = cat.id === 'special' || cat.amount === null;
                    const isFullRowMobile = isHeroMobile || isCustomMobile;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => onCategoryChange(cat)}
                        aria-pressed={isSelected}
                        className={`text-start rounded-2xl lg:rounded-none border transition-all active:scale-[0.98] cursor-pointer group ${
                          isFullRowMobile
                            ? 'col-span-2 sm:col-span-1 p-3.5 sm:p-4 lg:p-3.5 flex flex-row sm:flex-col items-center sm:items-stretch justify-between gap-3 sm:gap-2'
                            : 'min-h-[86px] sm:min-h-[104px] lg:min-h-0 p-3.5 sm:p-4 lg:p-3.5 flex flex-col justify-between gap-2'
                        } ${
                          isSelected
                            ? 'bg-gradient-to-br from-[#340505] via-[#1f0202] to-[#110101] border-[#ff2a2a] shadow-[0_6px_22px_rgba(220,0,0,0.28)] ring-1 ring-[#ff4444]/45'
                            : 'bg-[#0b0202] lg:bg-[#050000] border-[#380a0a] lg:border-[#3d0000] hover:border-[#ff0000]/75 hover:bg-[#140303]'
                        }`}
                      >
                        {isFullRowMobile ? (
                          <>
                            {/* Mobile Full-Row Horizontal Layout (Hero Patron & Custom Amount) */}
                            <div className="sm:hidden flex items-center justify-between gap-3 w-full">
                              <div className="min-w-0 space-y-0.5">
                                <div className={`langar-urdu-heading text-sm ${fontHeading} font-bold text-white leading-snug`}>
                                  {catCopy.title}
                                </div>
                                <p className="text-[11px] text-stone-400 leading-snug line-clamp-1">
                                  {isCustomMobile
                                    ? ui.mobileCustomSub
                                    : ui.tierShortHints[cat.id] || catCopy.description}
                                </p>
                              </div>
                              <div className="flex items-center gap-2.5 shrink-0">
                                <div
                                  dir={cat.amount !== null ? 'ltr' : undefined}
                                  className={`text-base ${fontHeading} font-bold tabular-nums ${
                                    isSelected ? 'text-[#ff5252]' : 'text-white'
                                  }`}
                                >
                                  {isCustomMobile ? '₹1+' : catCopy.displayAmount}
                                </div>
                                <span
                                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                    isSelected
                                      ? 'border-[#ff4444] bg-[#cc0000] text-white'
                                      : 'border-[#551111]'
                                  }`}
                                >
                                  {isSelected && <Check className="w-3 h-3" strokeWidth={3} />}
                                </span>
                              </div>
                            </div>

                            {/* Desktop/Tablet Standard Card Layout (sm+) */}
                            <div className="hidden sm:flex items-center justify-between gap-2 w-full pb-2 border-b border-[#3a0000]">
                              <div
                                dir={cat.amount !== null ? 'ltr' : undefined}
                                className={`text-lg ${fontHeading} font-bold tabular-nums leading-tight ${
                                  isSelected ? 'text-[#ff4d4d]' : 'text-white group-hover:text-red-100'
                                }`}
                              >
                                {catCopy.displayAmount}
                              </div>
                              <span
                                className={`w-5 h-5 lg:w-4.5 lg:h-4.5 rounded-full lg:rounded-none border flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'border-[#ff3333] bg-[#cc0000] text-white'
                                    : 'border-[#550000] group-hover:border-[#ff3333]/70'
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3" strokeWidth={3} />}
                              </span>
                            </div>
                            <div className="hidden sm:block space-y-1">
                              <div className={`langar-urdu-heading text-sm ${fontHeading} font-bold text-white leading-snug`}>
                                {catCopy.title}
                              </div>
                              <p className="text-xs text-stone-400 leading-snug">
                                {ui.tierShortHints[cat.id] || catCopy.description}
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center justify-between gap-1.5 sm:gap-2 w-full sm:pb-2 sm:border-b sm:border-[#3a0000]">
                              <div
                                dir="ltr"
                                className={`text-base sm:text-lg ${fontHeading} font-bold tabular-nums leading-tight ${
                                  isSelected ? 'text-[#ff5252]' : 'text-white group-hover:text-red-100'
                                }`}
                              >
                                {catCopy.displayAmount}
                              </div>
                              <span
                                className={`w-5 h-5 lg:w-4.5 lg:h-4.5 rounded-full lg:rounded-none border flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'border-[#ff4444] bg-[#cc0000] text-white'
                                    : 'border-[#551111] lg:border-[#550000] group-hover:border-[#ff3333]/70'
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3" strokeWidth={3} />}
                              </span>
                            </div>

                            <div className="space-y-1">
                              <div
                                className={`langar-urdu-heading text-xs sm:text-sm ${fontHeading} font-semibold sm:font-bold leading-snug ${
                                  isSelected ? 'text-white' : 'text-stone-200 sm:text-white'
                                }`}
                              >
                                {catCopy.title}
                              </div>
                              <p className="hidden sm:block text-[11px] sm:text-xs text-stone-400 leading-snug">
                                {ui.tierShortHints[cat.id] || catCopy.description}
                              </p>
                            </div>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Contribution Amount Input + Mobile/Tablet Quick Chips (shown when Special Contribution is selected) */}
                {(selectedCategory.id === 'special' || selectedCategory.amount === null) && (
                  <div className="rounded-2xl lg:rounded-none bg-[#090101] lg:bg-transparent border border-[#4a0c0c] lg:border-0 lg:border-t lg:border-[#330000] p-3.5 sm:p-4 lg:p-0 lg:pt-3 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="hl-amount"
                        className="block text-xs text-stone-200 font-semibold"
                      >
                        {lf.amountLabel} <span className="text-[#ff3333]">*</span>
                      </label>
                      <span className="lg:hidden text-[11px] text-stone-400">{ui.mobileQuickSelect}</span>
                    </div>

                    {/* Quick Tap Presets on Mobile & Tablet for instant custom amount entry */}
                    <div className="grid grid-cols-4 gap-2 sm:gap-2.5 lg:hidden" dir="ltr">
                      {[500, 1100, 2100, 3100].map((preset) => {
                        const isPresetActive = numericAmount === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              setCommittedAmount(String(preset));
                              setFieldErrors((p) => ({ ...p, committedAmount: '' }));
                              setStep1Error('');
                            }}
                            className={`min-h-[42px] rounded-xl border text-xs font-bold tabular-nums active:scale-95 transition-all cursor-pointer ${
                              isPresetActive
                                ? 'bg-[#cc0000] border-[#ff4444] text-white'
                                : 'bg-[#140303] border-[#3d0c0c] text-stone-200 hover:border-[#ff3333]/60'
                            }`}
                          >
                            ₹{preset.toLocaleString('en-IN')}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative" dir="ltr">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#ff4444] font-bold text-lg lg:text-base">
                        ₹
                      </span>
                      <input
                        id="hl-amount"
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        value={committedAmount}
                        onChange={(e) => {
                          setCommittedAmount(e.target.value.replace(/[^0-9]/g, '').slice(0, 8));
                          setFieldErrors((p) => ({ ...p, committedAmount: '' }));
                          setStep1Error('');
                        }}
                        placeholder={lf.amountPlaceholder}
                        className={`w-full min-h-[52px] sm:min-h-[50px] lg:min-h-[48px] rounded-xl lg:rounded-none bg-[#050000] border pl-9 pr-4 py-3 text-lg lg:text-sm font-bold lg:font-semibold text-stone-100 placeholder:text-stone-500 focus:outline-none tabular-nums transition-colors ${
                          fieldErrors.committedAmount
                            ? 'border-amber-400'
                            : 'border-[#4a0c0c] lg:border-[#440000] focus:border-[#ff0000]'
                        }`}
                      />
                    </div>
                    {fieldErrors.committedAmount && (
                      <p className="text-xs text-amber-300">{fieldErrors.committedAmount}</p>
                    )}
                    <div className="hidden sm:flex items-center gap-2 text-xs text-stone-400 pt-1">
                      <ShieldCheck className="w-4 h-4 text-[#ff3333] shrink-0" />
                      <span>{ui.step1ReceiptNote}</span>
                    </div>
                  </div>
                )}

                {/* Clean Selected Tier Explanation & Receipt Assurance on Mobile */}
                <div className="sm:hidden rounded-xl bg-[#160303] border border-[#3a0a0a] px-3.5 py-2.5 space-y-1.5">
                  <p className="text-xs text-stone-200 leading-relaxed">
                    <strong className="text-[#ff5555]">{selectedCatCopy.title}:</strong>{' '}
                    {ui.tierShortHints[selectedCategory.id] || selectedCatCopy.description}
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] text-stone-400 pt-1 border-t border-[#2c0606]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#ff4444] shrink-0" />
                    <span>{ui.step1ReceiptNote}</span>
                  </div>
                </div>

                {/* Prominent ₹15 Lakh Target Assurance Notice (Other Khidmat / Refund Choice & Email/WhatsApp Update) */}
                <div className="relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-b from-[#160000] via-[#0c0000] to-[#060000] border border-[#520c0c] lg:border-[#660000] p-3.5 sm:p-4 lg:p-5 space-y-2.5 shadow-[0_10px_28px_rgba(95,0,0,0.2)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#ff2a2a]/70 to-transparent"
                  />
                  <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-3 h-3 border-t border-l border-[#ff2a2a]" />
                  <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#ff2a2a]" />
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#ff3333] shrink-0 mt-0.5" />
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#ff4d4d] font-bold">
                        {lt.targetAssuranceEyebrow}
                      </div>
                      <h4 className={`langar-urdu-heading text-sm sm:text-base ${fontHeading} font-bold text-white leading-snug`}>
                        {lt.targetAssuranceTitle}
                      </h4>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs sm:text-[13px] text-stone-200 leading-relaxed border-t border-[#3a0000] pt-2.5">
                    <p>{lt.targetAssuranceNotMet}</p>
                    <p className="text-red-200 font-medium flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#ff4444] shrink-0 mt-0.5" />
                      <span>{lt.targetAssuranceMet}</span>
                    </p>
                  </div>
                </div>
              </section>

              {/* Card 1B: Niyaz & Ceremony Details (Collapsible Optional Drawer on Mobile, Always Expanded on sm+) */}
              <section className="relative rounded-2xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#3f0b0b] lg:border-[#440000] p-4 sm:p-6 lg:p-7 space-y-4 sm:space-y-5 shadow-[0_12px_35px_rgba(80,0,0,0.18)]">
                {/* Mobile Collapsible Header */}
                <button
                  type="button"
                  onClick={() => setShowMobileCeremony((v) => !v)}
                  className="sm:hidden w-full flex items-center justify-between gap-3 text-start cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Sparkles size={17} className="text-[#ff4444] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`langar-urdu-heading ${fontHeading} text-sm font-bold text-white`}>
                          {ui.mobileCeremonyToggle}
                        </span>
                        <span className="text-[11px] text-stone-400">· {ui.mobileOptionalTag}</span>
                      </div>
                      <p className="text-[11px] text-stone-400 truncate mt-0.5">
                        {getOccasionLabel(occasion)}
                        {duaNames.trim() ? ` · ${duaNames.trim()}` : ''}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`text-[#ff4444] shrink-0 transition-transform duration-200 ${
                      showMobileCeremony ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Desktop/Tablet Always-Visible Header */}
                <div className="hidden sm:flex items-center gap-2.5 border-b border-[#330000] pb-4">
                  <Sparkles size={18} className="text-[#ff3333] shrink-0" />
                  <h3 className={`${fontHeading} text-xl font-bold text-white`}>
                    {bt.ceremonyDetailsHeading}
                  </h3>
                </div>

                {/* Collapsible Body on Mobile, Always Open on sm+ */}
                <div
                  className={`${
                    showMobileCeremony ? 'block pt-3 border-t border-[#2f0808]' : 'hidden sm:block'
                  } space-y-4 sm:space-y-5`}
                >
                  {/* Purpose / Niyyat */}
                  <div>
                    <label
                      htmlFor="hl-occasion"
                      className="block text-xs text-stone-300 font-medium mb-2"
                    >
                      {bt.occasionLabel}
                    </label>
                    <select
                      id="hl-occasion"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value as OccasionKey)}
                      className="w-full min-h-[48px] rounded-xl lg:rounded-none bg-[#050000] border border-[#440c0c] lg:border-[#440000] focus:border-[#ff0000] focus:outline-none px-4 py-3 text-base sm:text-sm text-stone-100 transition-colors"
                    >
                      {OCCASION_KEYS.map((key) => (
                        <option key={key} value={key} className="bg-[#120000] text-stone-100">
                          {getOccasionLabel(key)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Dua & Fatiha Names */}
                  <div>
                    <label
                      htmlFor="hl-dua-names"
                      className="block text-xs text-stone-300 font-medium mb-2"
                    >
                      {bt.duaNamesLabel}
                    </label>
                    <textarea
                      id="hl-dua-names"
                      rows={3}
                      value={duaNames}
                      onChange={(e) => setDuaNames(e.target.value)}
                      placeholder={bt.duaNamesPlaceholder}
                      className="w-full rounded-xl lg:rounded-none bg-[#050000] border border-[#440c0c] lg:border-[#440000] focus:border-[#ff0000] focus:outline-none px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 resize-none transition-colors"
                    />
                    <p className="mt-1.5 text-[11px] sm:text-xs text-stone-400 leading-relaxed">
                      {bt.duaNamesHint}
                    </p>
                  </div>

                  {/* WhatsApp Photo & Video Proof Updates */}
                  <label className="flex items-start gap-3.5 cursor-pointer rounded-xl lg:rounded-none bg-[#140303] lg:bg-[#120000]/75 border border-[#440c0c] lg:border-[#440000] hover:border-[#ff0000]/60 p-3.5 sm:p-4 transition-colors">
                    <input
                      type="checkbox"
                      checked={mediaUpdates}
                      onChange={(e) => setMediaUpdates(e.target.checked)}
                      className="mt-0.5 w-5 h-5 lg:w-4 lg:h-4 accent-[#dc0000] shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-white font-semibold">
                        <Camera size={15} className="text-[#ff3333] shrink-0" />
                        <span>{bt.mediaProofLabel}</span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-stone-400 mt-1 leading-relaxed">
                        {bt.mediaProofDesc}
                      </p>
                    </div>
                  </label>
                </div>

                {step1Error && (
                  <div className="flex items-start gap-2.5 rounded-xl lg:rounded-none text-amber-200 bg-amber-950/35 border border-amber-400/50 px-4 py-3 text-xs sm:text-sm">
                    <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-300" />
                    <span>{step1Error}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleContinueFromStep1}
                  className="w-full min-h-[54px] lg:min-h-[52px] rounded-2xl lg:rounded-none py-3.5 sm:py-4 px-6 bg-gradient-to-r from-[#b80000] via-[#d90000] to-[#b80000] lg:bg-none lg:bg-[#cc0000] hover:bg-[#ff0000] active:scale-[0.98] text-white border border-[#ff3d3d]/50 shadow-[0_8px_26px_rgba(220,0,0,0.35)] hover:shadow-[0_0_34px_rgba(255,0,0,0.55)] font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="sm:hidden">
                    {numericAmount >= 1
                      ? ui.mobileProceedWith.replace('{amount}', formatInr(numericAmount))
                      : bt.continueToSponsorBtn}
                  </span>
                  <span className="hidden sm:inline">{bt.continueToSponsorBtn}</span>
                  <ForwardArrow size={17} />
                </button>
              </section>
            </div>
          )}

          {/* =================================================================
              STEP 2: SPONSOR DETAILS (EXACT DEG BOOKING FORM STRUCTURE)
             ================================================================= */}
          {step === 2 && (
            <form onSubmit={handleContinueToPayment} className="space-y-5 sm:space-y-6">
              <section className="relative rounded-2xl lg:rounded-none bg-gradient-to-b from-[#110202] to-[#080000] lg:bg-none lg:bg-[#0a0000] border border-[#4a0c0c] lg:border-[#440000] p-4 sm:p-6 lg:p-7 space-y-5 sm:space-y-6 shadow-[0_12px_35px_rgba(80,0,0,0.18)]">
                <div className="flex items-center gap-2.5 border-b border-[#330808] lg:border-[#330000] pb-3.5 sm:pb-4">
                  <UserCheck size={18} className="text-[#ff3333] shrink-0" />
                  <h3 className={`${fontHeading} text-lg sm:text-xl font-bold text-white`}>
                    {bt.sponsorDetailsHeading}
                  </h3>
                </div>

                <div className="sm:hidden text-[11px] font-bold uppercase tracking-[0.16em] text-[#ff5555]">
                  {ui.mobileContactSection}
                </div>

                {/* Full Name */}
                <div>
                  <label
                    htmlFor="hl-name"
                    className="block text-xs text-stone-300 font-medium mb-2"
                  >
                    {bt.fullNameLabel} <span className="text-[#ff3333]">*</span>
                  </label>
                  <input
                    id="hl-name"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
                    value={sponsorName}
                    onChange={(e) => {
                      setSponsorName(e.target.value);
                      setFieldErrors((p) => ({ ...p, sponsorName: '' }));
                    }}
                    placeholder={bt.fullNamePlaceholder}
                    className={`w-full min-h-[50px] lg:min-h-[48px] rounded-xl lg:rounded-none bg-[#0d0202] lg:bg-[#050000] border px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none transition-colors ${
                      fieldErrors.sponsorName
                        ? 'border-amber-400'
                        : 'border-[#3f0c0c] lg:border-[#440000] focus:border-[#ff0000]'
                    }`}
                  />
                  {fieldErrors.sponsorName && (
                    <p className="mt-1.5 text-xs text-amber-300">{fieldErrors.sponsorName}</p>
                  )}
                </div>

                {/* Mobile + Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label
                      htmlFor="hl-mobile"
                      className="block text-xs text-stone-300 font-medium mb-2"
                    >
                      {bt.mobileLabel} <span className="text-[#ff3333]">*</span>
                    </label>
                    <div className="flex" dir="ltr">
                      <select
                        aria-label="Country dial code"
                        value={countryCode}
                        onChange={(e) => handleDialCodeChange(e.target.value)}
                        className="min-h-[50px] lg:min-h-[48px] rounded-s-xl lg:rounded-none bg-[#170404] lg:bg-[#120000] border border-r-0 border-[#3f0c0c] lg:border-[#440000] px-2.5 py-3 text-sm sm:text-xs text-stone-200 focus:outline-none focus:border-[#ff0000] max-w-[92px] sm:max-w-[96px]"
                      >
                        {WORLD_LOCATIONS.map((loc) => (
                          <option
                            key={`${loc.iso}-${loc.dialCode}`}
                            value={loc.dialCode}
                            className="bg-[#120000] text-stone-100"
                          >
                            {loc.flag} {loc.dialCode}
                          </option>
                        ))}
                      </select>
                      <input
                        id="hl-mobile"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        enterKeyHint="next"
                        maxLength={mobileMaxLen + 2}
                        value={mobile}
                        onChange={(e) => {
                          setMobile(e.target.value.replace(/[^\d\s-]/g, ''));
                          setFieldErrors((p) => ({ ...p, mobile: '' }));
                        }}
                        placeholder={bt.mobilePlaceholder}
                        className={`w-full min-w-0 flex-1 min-h-[50px] lg:min-h-[48px] rounded-e-xl lg:rounded-none bg-[#0d0202] lg:bg-[#050000] border px-3.5 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none tabular-nums transition-colors ${
                          fieldErrors.mobile
                            ? 'border-amber-400'
                            : 'border-[#3f0c0c] lg:border-[#440000] focus:border-[#ff0000]'
                        }`}
                      />
                    </div>
                    {fieldErrors.mobile && (
                      <p className="mt-1.5 text-xs text-amber-300">{fieldErrors.mobile}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="hl-email"
                      className="block text-xs text-stone-300 font-medium mb-2"
                    >
                      {bt.emailLabel} <span className="text-[#ff3333]">*</span>
                    </label>
                    <input
                      id="hl-email"
                      type="email"
                      autoComplete="email"
                      enterKeyHint="next"
                      dir="ltr"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailSuggestion('');
                        setFieldErrors((p) => ({ ...p, email: '' }));
                      }}
                      placeholder={bt.emailPlaceholder}
                      className={`w-full min-h-[50px] lg:min-h-[48px] rounded-xl lg:rounded-none bg-[#0d0202] lg:bg-[#050000] border px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none transition-colors ${
                        fieldErrors.email
                          ? 'border-amber-400'
                          : 'border-[#3f0c0c] lg:border-[#440000] focus:border-[#ff0000]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-amber-300">
                        <span>{fieldErrors.email}</span>
                        {emailSuggestion && (
                          <button
                            type="button"
                            onClick={() => {
                              setEmail(emailSuggestion);
                              setEmailSuggestion('');
                              setFieldErrors((p) => ({ ...p, email: '' }));
                            }}
                            className="text-[#ff5555] underline font-medium cursor-pointer"
                          >
                            {bt.didYouMean} {emailSuggestion}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Country + City */}
                <div className="pt-2 border-t border-[#2a0606] sm:border-0 sm:pt-0 space-y-4">
                  <div className="sm:hidden text-[11px] font-bold uppercase tracking-[0.16em] text-[#ff5555]">
                    {ui.mobileLocationSection}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div>
                      <label
                        htmlFor="hl-country"
                        className="block text-xs text-stone-300 font-medium mb-2"
                      >
                        {bt.countryLabel} <span className="text-[#ff3333]">*</span>
                      </label>
                      <select
                        id="hl-country"
                        value={country}
                        onChange={(e) => handleCountryChange(e.target.value)}
                        className={`w-full min-h-[50px] lg:min-h-[48px] rounded-xl lg:rounded-none bg-[#0d0202] lg:bg-[#050000] border focus:outline-none px-4 py-3 text-base sm:text-sm text-stone-100 transition-colors ${
                          fieldErrors.country
                            ? 'border-amber-400'
                            : 'border-[#3f0c0c] lg:border-[#440000] focus:border-[#ff0000]'
                        }`}
                      >
                        {WORLD_LOCATIONS.map((loc) => (
                          <option
                            key={loc.iso}
                            value={loc.name}
                            className="bg-[#120000] text-stone-100"
                          >
                            {loc.flag} {loc.name}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.country && (
                        <p className="mt-1.5 text-xs text-amber-300">{fieldErrors.country}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="hl-city"
                        className="block text-xs text-stone-300 font-medium mb-2"
                      >
                        {bt.cityLabel} <span className="text-[#ff3333]">*</span>
                      </label>
                      <input
                        id="hl-city"
                        type="text"
                        autoComplete="address-level2"
                        enterKeyHint="next"
                        list="hl-city-suggestions"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value);
                          setFieldErrors((p) => ({ ...p, city: '' }));
                        }}
                        placeholder={bt.cityPlaceholder}
                        className={`w-full min-h-[50px] lg:min-h-[48px] rounded-xl lg:rounded-none bg-[#0d0202] lg:bg-[#050000] border px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none transition-colors ${
                          fieldErrors.city
                            ? 'border-amber-400'
                            : 'border-[#3f0c0c] lg:border-[#440000] focus:border-[#ff0000]'
                        }`}
                      />
                      <datalist id="hl-city-suggestions">
                        {citySuggestions.map((cityName) => (
                          <option key={cityName} value={cityName} />
                        ))}
                      </datalist>
                      {fieldErrors.city && (
                        <p className="mt-1.5 text-xs text-amber-300">{fieldErrors.city}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Optional PAN */}
                <div className="space-y-3 border-t border-[#2a0606] lg:border-[#330000] pt-4 sm:pt-5">
                  <div>
                    <label
                      htmlFor="hl-pan"
                      className="block text-xs text-stone-300 font-medium mb-2"
                    >
                      {ui.panLabel}
                    </label>
                    <input
                      id="hl-pan"
                      type="text"
                      dir="ltr"
                      maxLength={10}
                      value={pan}
                      onChange={(e) => {
                        setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                        setFieldErrors((p) => ({ ...p, pan: '' }));
                      }}
                      placeholder={bt.panPlaceholder}
                      className={`w-full min-h-[50px] lg:min-h-[48px] rounded-xl lg:rounded-none bg-[#0d0202] lg:bg-[#050000] border px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none uppercase font-mono transition-colors ${
                        fieldErrors.pan
                          ? 'border-amber-400'
                          : 'border-[#3f0c0c] lg:border-[#440000] focus:border-[#ff0000]'
                      }`}
                    />
                    {fieldErrors.pan && (
                      <p className="mt-1.5 text-xs text-amber-300">{fieldErrors.pan}</p>
                    )}
                  </div>
                </div>

                {/* Special Notes (Collapsible optional toggle on mobile, always open on sm+) */}
                <div>
                  {!showMobileNotes && !specialMessage.trim() && (
                    <button
                      type="button"
                      onClick={() => setShowMobileNotes(true)}
                      className="sm:hidden w-full min-h-[44px] rounded-xl border border-dashed border-[#4a1212] bg-[#0b0202] px-4 py-2.5 text-xs font-semibold text-stone-300 flex items-center justify-between cursor-pointer"
                    >
                      <span>{ui.mobileNotesToggle}</span>
                      <span className="text-[#ff4444] text-base leading-none">+</span>
                    </button>
                  )}
                  <div className={showMobileNotes || specialMessage.trim() ? 'block' : 'hidden sm:block'}>
                    <label
                      htmlFor="hl-message"
                      className="block text-xs text-stone-300 font-medium mb-2"
                    >
                      {bt.specialNotesLabel}
                    </label>
                    <textarea
                      id="hl-message"
                      rows={2}
                      value={specialMessage}
                      onChange={(e) => setSpecialMessage(e.target.value)}
                      placeholder={bt.specialNotesPlaceholder}
                      className="w-full rounded-xl lg:rounded-none bg-[#0d0202] lg:bg-[#050000] border border-[#3f0c0c] lg:border-[#440000] focus:border-[#ff0000] focus:outline-none px-4 py-3 text-base sm:text-sm text-stone-100 placeholder:text-stone-500 resize-none transition-colors"
                    />
                  </div>
                </div>

                {/* Declaration & Privacy Consent (Visual Tappable Confirmation Cards on Mobile & Tablet) */}
                <div className="space-y-3 border-t border-[#2a0606] lg:border-[#330000] pt-4 text-xs sm:text-sm text-stone-300">
                  <div className="sm:hidden text-[11px] font-bold uppercase tracking-[0.16em] text-[#ff5555]">
                    {ui.mobileConsentSection}
                  </div>
                  <label
                    className={`flex items-start gap-3 cursor-pointer rounded-xl lg:rounded-none border lg:border-0 p-3.5 lg:p-0 transition-colors ${
                      consentDeclaration
                        ? 'bg-[#1a0303] lg:bg-transparent border-[#ff3333]/60'
                        : 'bg-[#0d0202] lg:bg-transparent border-[#380a0a]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={consentDeclaration}
                      onChange={(e) => {
                        setConsentDeclaration(e.target.checked);
                        setFieldErrors((p) => ({ ...p, consentDeclaration: '' }));
                      }}
                      className="w-5 h-5 lg:w-4 lg:h-4 mt-0.5 lg:mt-1 shrink-0 accent-[#dc0000]"
                    />
                    <span className="leading-relaxed">
                      <strong className="text-stone-100">{lf.declarationStrong}</strong>{' '}
                      {lf.declarationText} <span className="text-[#ff3333]">*</span>
                    </span>
                  </label>
                  {fieldErrors.consentDeclaration && (
                    <p className="text-xs text-amber-300 ps-2 lg:ps-7">{fieldErrors.consentDeclaration}</p>
                  )}

                  <label
                    className={`flex items-start gap-3 cursor-pointer rounded-xl lg:rounded-none border lg:border-0 p-3.5 lg:p-0 transition-colors ${
                      consentPrivacy
                        ? 'bg-[#1a0303] lg:bg-transparent border-[#ff3333]/60'
                        : 'bg-[#0d0202] lg:bg-transparent border-[#380a0a]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={consentPrivacy}
                      onChange={(e) => {
                        setConsentPrivacy(e.target.checked);
                        setFieldErrors((p) => ({ ...p, consentPrivacy: '' }));
                      }}
                      className="w-5 h-5 lg:w-4 lg:h-4 mt-0.5 lg:mt-1 shrink-0 accent-[#dc0000]"
                    />
                    <span className="leading-relaxed">
                      <strong className="text-stone-100">{lf.privacyStrong}</strong>{' '}
                      {lf.privacyText} <span className="text-[#ff3333]">*</span>
                    </span>
                  </label>
                  {fieldErrors.consentPrivacy && (
                    <p className="text-xs text-amber-300 ps-2 lg:ps-7">{fieldErrors.consentPrivacy}</p>
                  )}
                </div>

                {formError && (
                  <div className="flex items-start gap-2.5 rounded-xl lg:rounded-none border border-amber-400/50 bg-amber-950/40 text-amber-200 px-4 py-3 text-xs sm:text-sm">
                    <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-300" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Thumb-First Split Navigation: Primary CTA First on Mobile, Back (1/3) + Continue (2/3) on sm+ */}
                <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      scrollToFormTop();
                    }}
                    className="sm:w-1/3 min-h-[48px] sm:min-h-[50px] rounded-2xl lg:rounded-none py-3 sm:py-3.5 px-5 border border-[#4a0c0c] lg:border-[#550000] hover:border-[#ff0000] active:scale-[0.98] text-stone-200 hover:text-white text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <BackArrow size={15} />
                    <span>{bt.backBtn}</span>
                  </button>
                  <button
                    type="submit"
                    disabled={isValidating}
                    className="sm:w-2/3 min-h-[54px] lg:min-h-[50px] rounded-2xl lg:rounded-none py-3.5 px-6 bg-gradient-to-r from-[#b80000] via-[#d90000] to-[#b80000] lg:bg-none lg:bg-[#cc0000] hover:bg-[#ff0000] active:scale-[0.98] disabled:opacity-60 text-white border border-[#ff3d3d]/50 shadow-[0_8px_26px_rgba(220,0,0,0.35)] hover:shadow-[0_0_34px_rgba(255,0,0,0.55)] font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="sm:hidden">
                      {isValidating
                        ? bt.validatingText
                        : numericAmount > 0
                        ? ui.mobilePayNowWith.replace('{amount}', formatInr(numericAmount))
                        : ui.continueToPaymentBtn}
                    </span>
                    <span className="hidden sm:inline">
                      {isValidating ? bt.validatingText : ui.continueToPaymentBtn}
                    </span>
                    {!isValidating && <ForwardArrow size={16} />}
                  </button>
                </div>
              </section>
            </form>
          )}

          {/* =================================================================
              STEP 3: OFFICIAL DONATION PAYMENT SYSTEM (IDENTICAL TO DEG FORM)
             ================================================================= */}
          {step === 3 && (
            <section className="relative rounded-2xl lg:rounded-none bg-gradient-to-b from-[#110202] to-[#080000] lg:bg-none lg:bg-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6 shadow-[0_12px_40px_rgba(100,0,0,0.22)]">
              <div className="border-b border-[#330808] lg:border-[#3a0000] pb-3.5 sm:pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
                <div>
                  <div className="flex items-center gap-2.5 mb-1">
                    <Landmark size={18} className="text-[#ff3333] shrink-0" />
                    <h3 className={`${fontHeading} text-lg sm:text-2xl font-bold text-white`}>
                      {ui.paymentHeading}
                    </h3>
                  </div>
                  <p className="sm:hidden text-xs text-stone-400 leading-relaxed">
                    {ui.mobilePaymentSub}
                  </p>
                  <p className="hidden sm:block text-sm text-stone-400 leading-relaxed">
                    {ui.paymentIntro}
                  </p>
                </div>
                <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full lg:rounded-none px-3 py-1.5 bg-green-500/10 border border-green-500/25 text-green-400 text-[11px] font-bold uppercase tracking-wider shrink-0 self-center">
                  <ShieldCheck size={14} />
                  <span>{dt.encrypted100}</span>
                </div>
              </div>

              {isProcessing ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-14 h-14 border-4 border-white/10 border-t-[#ff3333] rounded-full animate-spin mb-5" />
                  <h4 className={`${fontHeading} text-lg sm:text-xl text-white font-bold mb-2`}>
                    {dt.processingPayment}
                  </h4>
                  <p className="text-stone-400 text-xs sm:text-sm">{dt.processingWait}</p>
                </div>
              ) : (
                <>
                  {/* ₹15 Lakh Target Assurance Reminder right before Payment */}
                  <div className="relative overflow-hidden rounded-xl lg:rounded-none bg-gradient-to-b from-[#160000] to-[#080000] border border-[#520c0c] lg:border-[#660000] px-3.5 py-3 sm:px-4 sm:py-3.5 space-y-1.5 text-xs sm:text-[13px] text-stone-200 leading-relaxed">
                    <div className="flex items-center gap-2 text-[#ff4d4d] font-bold text-[11px] sm:text-xs">
                      <ShieldCheck className="w-4 h-4 text-[#ff3333] shrink-0" />
                      <span>{lt.targetAssuranceTitle}</span>
                    </div>
                    <p>{lt.targetAssuranceNotMet}</p>
                    <p className="text-red-200 font-medium flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#ff4444] shrink-0 mt-0.5" />
                      <span>{lt.targetAssuranceMet}</span>
                    </p>
                  </div>

                  {/* Payment Method Switcher — 3-column bar when Razorpay UI is hidden */}
                  <div
                    className={`grid ${
                      IS_RAZORPAY_UI_ENABLED
                        ? 'grid-cols-2 sm:grid-cols-4'
                        : 'grid-cols-3'
                    } gap-2 p-2 lg:p-0 lg:gap-0 rounded-2xl lg:rounded-none border border-[#4a0c0c] lg:border-[#550000] bg-[#070000] lg:bg-[#050000]`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentTab('upi');
                        setPaymentError('');
                      }}
                      className={`langar-urdu-heading min-h-[64px] sm:min-h-[68px] lg:min-h-0 rounded-xl lg:rounded-none px-2.5 sm:px-3 py-2.5 lg:py-3 text-xs font-semibold flex flex-col lg:flex-row items-center justify-center gap-1 lg:gap-2 border lg:border-0 lg:border-e border-[#3d0a0a] lg:border-[#440000] active:scale-[0.98] transition-all cursor-pointer ${
                        paymentTab === 'upi'
                          ? 'bg-[#cc0000] text-white border-[#ff4444] shadow-[0_4px_16px_rgba(204,0,0,0.35)] lg:shadow-none'
                          : 'bg-[#110303] lg:bg-transparent text-stone-200 lg:text-stone-300 hover:text-white'
                      }`}
                    >
                      <QrCode size={16} className="shrink-0" />
                      <span>{dt.tabUpi}</span>
                      <span className={`lg:hidden text-[10px] font-normal ${paymentTab === 'upi' ? 'text-red-100' : 'text-stone-400'}`}>
                        {ui.mobileUpiSub}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentTab('bank');
                        setPaymentError('');
                      }}
                      className={`langar-urdu-heading min-h-[64px] sm:min-h-[68px] lg:min-h-0 rounded-xl lg:rounded-none px-2.5 sm:px-3 py-2.5 lg:py-3 text-xs font-semibold flex flex-col lg:flex-row items-center justify-center gap-1 lg:gap-2 border lg:border-0 lg:border-e border-[#3d0a0a] lg:border-[#440000] active:scale-[0.98] transition-all cursor-pointer ${
                        paymentTab === 'bank'
                          ? 'bg-[#cc0000] text-white border-[#ff4444] shadow-[0_4px_16px_rgba(204,0,0,0.35)] lg:shadow-none'
                          : 'bg-[#110303] lg:bg-transparent text-stone-200 lg:text-stone-300 hover:text-white'
                      }`}
                    >
                      <Building2 size={16} className="shrink-0" />
                      <span>{dt.tabBank}</span>
                      <span className={`lg:hidden text-[10px] font-normal ${paymentTab === 'bank' ? 'text-red-100' : 'text-stone-400'}`}>
                        {ui.mobileBankSub}
                      </span>
                    </button>

                    {IS_RAZORPAY_UI_ENABLED && (
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentTab('gateway');
                          setPaymentError('');
                        }}
                        className={`langar-urdu-heading min-h-[64px] sm:min-h-[68px] lg:min-h-0 rounded-xl lg:rounded-none px-2.5 sm:px-3 py-2.5 lg:py-3 text-xs font-semibold flex flex-col lg:flex-row items-center justify-center gap-1 lg:gap-2 border lg:border-0 lg:border-e border-[#3d0a0a] lg:border-[#440000] active:scale-[0.98] transition-all cursor-pointer ${
                          paymentTab === 'gateway'
                            ? 'bg-[#cc0000] text-white border-[#ff4444] shadow-[0_4px_16px_rgba(204,0,0,0.35)] lg:shadow-none'
                            : 'bg-[#110303] lg:bg-transparent text-stone-200 lg:text-stone-300 hover:text-white'
                        }`}
                      >
                        <CreditCard size={16} className="shrink-0" />
                        <span>{dt.tabOnline}</span>
                        <span className={`lg:hidden text-[10px] font-normal ${paymentTab === 'gateway' ? 'text-red-100' : 'text-stone-400'}`}>
                          {ui.mobileOnlineSub}
                        </span>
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
                      className={`langar-urdu-heading min-h-[64px] sm:min-h-[68px] lg:min-h-0 rounded-xl lg:rounded-none px-2.5 sm:px-3 py-2.5 lg:py-3 text-xs font-semibold flex flex-col lg:flex-row items-center justify-center gap-1 lg:gap-2 border lg:border-0 border-[#3d0a0a] lg:border-[#440000] active:scale-[0.98] transition-all cursor-pointer ${
                        paymentTab === 'cash'
                          ? 'bg-[#cc0000] text-white border-[#ff4444] shadow-[0_4px_16px_rgba(204,0,0,0.35)] lg:shadow-none'
                          : 'bg-[#110303] lg:bg-transparent text-stone-200 lg:text-stone-300 hover:text-white'
                      }`}
                    >
                      <Banknote size={16} className="shrink-0" />
                      <span>{ui.offlineTabLabel}</span>
                      <span className={`lg:hidden text-[10px] font-normal ${paymentTab === 'cash' ? 'text-red-100' : 'text-stone-400'}`}>
                        {ui.mobileCashSub}
                      </span>
                    </button>
                  </div>

                  {/* TAB 1: UPI QR / APPS */}
                  {paymentTab === 'upi' && (
                    <div className="space-y-4 sm:space-y-5">
                      {numericAmount > 100000 && (
                        <p className="rounded-xl lg:rounded-none text-xs text-amber-200 bg-amber-950/35 border border-amber-500/30 px-4 py-3 leading-relaxed">
                          {ui.upiLimitNote}
                        </p>
                      )}

                      {/* Direct One-Tap UPI App Launch on Mobile (Most Convenient on Phones) */}
                      <a
                        href={upiUri}
                        className="sm:hidden inline-flex items-center justify-center gap-2.5 w-full min-h-[54px] rounded-2xl px-5 py-3.5 bg-gradient-to-r from-[#b80000] via-[#d90000] to-[#b80000] active:scale-[0.98] text-white border border-[#ff4444]/50 shadow-[0_8px_24px_rgba(220,0,0,0.35)] text-sm font-bold transition-all"
                      >
                        <Smartphone size={17} />
                        <span>{dt.openUpiApp}</span>
                        <ExternalLink size={14} />
                      </a>

                      <div className="sm:hidden flex items-center gap-3 text-[11px] text-stone-400">
                        <span className="h-[1px] flex-1 bg-[#330808]" />
                        <span>{ui.mobileOrScanQr}</span>
                        <span className="h-[1px] flex-1 bg-[#330808]" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-center rounded-2xl lg:rounded-none border border-[#440c0c] lg:border-[#440000] bg-[#080101] lg:bg-[#050000] p-4 sm:p-5">
                        <div className="sm:col-span-5 flex justify-center">
                          {IS_RAZORPAY_UI_ENABLED && liveQrExpired ? (
                            <div className="w-[180px] h-[180px] rounded-xl lg:rounded-none flex flex-col items-center justify-center gap-2.5 text-center px-3 bg-stone-100 border border-[#ff0000]/40">
                              <Clock size={26} className="text-[#cc0000]" />
                              <button
                                type="button"
                                onClick={createLiveLangarQr}
                                className="px-3 py-1.5 rounded-lg lg:rounded-none bg-[#cc0000] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-black transition-colors cursor-pointer"
                              >
                                <RefreshCw size={13} />
                                <span>{dt.qrRefreshBtn}</span>
                              </button>
                            </div>
                          ) : !qrLoadError ? (
                            <div className="bg-white p-2.5 rounded-xl lg:rounded-none border border-[#ff0000]/40">
                              <img
                                src={(IS_RAZORPAY_UI_ENABLED ? liveQr?.imageUrl : '') || qrImageUrl}
                                alt={lf.upiQrAlt}
                                width={180}
                                height={180}
                                onError={() => setQrLoadError(true)}
                                className="w-[168px] h-[168px] sm:w-[176px] sm:h-[176px] object-contain"
                              />
                            </div>
                          ) : (
                            <div className="w-[180px] h-[180px] rounded-xl lg:rounded-none border border-[#440000] bg-[#120000] flex flex-col items-center justify-center p-4 text-center text-xs text-stone-300">
                              <QrCode size={32} className="text-[#ff3333] mb-2" />
                              <span dir="ltr">{paymentConfig.upi.vpa}</span>
                            </div>
                          )}
                        </div>

                        <div className="sm:col-span-7 space-y-3">
                          <div className="rounded-xl lg:rounded-none bg-[#120303] lg:bg-transparent border border-[#330808] lg:border-0 p-3 lg:p-0">
                            <div className="text-[11px] text-stone-400">{dt.upiIdLabel}</div>
                            <div className="flex items-center justify-between gap-2 mt-1">
                              <span dir="ltr" className="text-sm font-mono font-semibold text-white break-all">
                                {paymentConfig.upi.vpa}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy('upi', paymentConfig.upi.vpa)}
                                className="shrink-0 min-h-[40px] lg:min-h-0 rounded-xl lg:rounded-none inline-flex items-center gap-1.5 px-3 lg:px-2.5 py-2 lg:py-1 border border-[#ff3333]/50 bg-[#1f0404] lg:bg-transparent text-xs text-[#ff5555] hover:border-[#ff0000] active:scale-95 transition-all cursor-pointer"
                              >
                                {copiedKey === 'upi' ? <Check size={13} /> : <Copy size={13} />}
                                <span>{copiedKey === 'upi' ? dt.copiedLabel : dt.copyLabel}</span>
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-1 gap-3">
                            <div>
                              <div className="text-[11px] text-stone-400">{ui.payeeNameLabel}</div>
                              <div dir="ltr" className="text-xs sm:text-sm text-stone-200 font-medium leading-snug mt-0.5">
                                {paymentConfig.upi.payeeName}
                              </div>
                            </div>

                            <div>
                              <div className="text-[11px] text-stone-400">{ui.amountLabelShort}</div>
                              <div dir="ltr" className="text-lg font-bold text-[#ff4d4d] tabular-nums mt-0.5">
                                {formatInr(numericAmount)}
                              </div>
                            </div>
                          </div>

                          <a
                            href={upiUri}
                            className="hidden sm:inline-flex items-center justify-center gap-2 w-full min-h-[44px] lg:min-h-0 rounded-xl lg:rounded-none px-4 py-2.5 border border-[#ff3333] text-[#ff4d4d] hover:bg-[#cc0000] hover:text-white text-xs font-semibold transition-colors"
                          >
                            <span>{dt.openUpiApp}</span>
                            <ExternalLink size={14} />
                          </a>
                        </div>
                      </div>

                      {IS_RAZORPAY_UI_ENABLED ? (
                        liveQrExpired ? (
                          <div className="space-y-3">
                            <p className="rounded-xl lg:rounded-none text-amber-300 text-xs sm:text-sm bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-center">
                              {dt.qrExpiredTitle}
                            </p>
                            <button
                              type="button"
                              onClick={createLiveLangarQr}
                              className="w-full min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#cc0000] text-white hover:bg-[#ff0000] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                            >
                              <RefreshCw size={15} />
                              <span>{dt.qrRefreshBtn}</span>
                            </button>
                          </div>
                        ) : (
                          <div className="rounded-xl lg:rounded-none bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 flex items-start justify-between gap-3">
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
                                className="rounded-lg lg:rounded-none font-mono text-xs font-bold text-[#ff5555] bg-black/50 border border-[#550000] px-2.5 py-1 shrink-0"
                              >
                                {String(Math.floor(liveQrRemainingSec / 60)).padStart(2, '0')}:
                                {String(liveQrRemainingSec % 60).padStart(2, '0')}
                              </span>
                            )}
                          </div>
                        )
                      ) : (
                        <div className={`rounded-2xl lg:rounded-none overflow-hidden border border-[#440c0c] lg:border-[#440000] bg-[#070000] p-4 sm:p-5 space-y-4 ${isUrdu ? 'text-right' : 'text-left'}`}>
                          <div>
                            <p className="text-xs sm:text-sm font-bold text-[#ff5555]">{dt.utrStepTitle}</p>
                            <p className="text-xs text-stone-400 mt-1 leading-relaxed">{dt.utrHelper}</p>
                          </div>

                          <div>
                            <label htmlFor="hl-upi-utr" className="block text-xs font-semibold text-stone-200 mb-1.5">
                              {dt.utrLabel} <span className="text-[#ff3333]">*</span>
                            </label>
                            <input
                              id="hl-upi-utr"
                              type="text"
                              dir="ltr"
                              value={utrNumber}
                              onChange={(e) => {
                                setUtrNumber(e.target.value.toUpperCase());
                                setPaymentError('');
                              }}
                              placeholder={dt.utrPlaceholder}
                              className={`${inputBase} font-mono border-[#3f0c0c] lg:border-[#440000] focus:border-[#ff0000]`}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-stone-200 mb-1.5">
                              {lf.proofUploadLabel}{' '}
                              <span className="text-stone-500 font-normal">{lf.proofUploadHint}</span>
                            </label>
                            {!proofFile ? (
                              <label className="rounded-xl lg:rounded-none flex items-center justify-center gap-2.5 border border-dashed border-[#ff0000]/40 bg-[#050000] hover:bg-[#ff0000]/5 px-4 py-4 cursor-pointer transition-colors">
                                <Upload size={16} className="text-[#ff3333]" />
                                <span className="text-xs text-stone-300 font-medium">
                                  {lf.proofDropzoneText}
                                </span>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp,application/pdf"
                                  onChange={handleProofSelect}
                                  className="sr-only"
                                />
                              </label>
                            ) : (
                              <div className="rounded-xl lg:rounded-none flex items-center justify-between gap-3 border border-[#ff0000]/45 bg-[#ff0000]/10 px-4 py-2.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <FileText size={15} className="text-[#ff4444] shrink-0" />
                                  <span dir="ltr" className="text-xs font-medium text-stone-100 truncate">
                                    {proofFile.name} ({proofFile.sizeKb} KB)
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setProofFile(null)}
                                  className="text-stone-400 hover:text-white p-1 cursor-pointer"
                                  aria-label={lf.removeProofAria}
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            )}
                            {proofError && <p className="mt-1 text-xs text-amber-300">{proofError}</p>}
                          </div>

                          <button
                            type="button"
                            disabled={isSubmittingBank}
                            onClick={() => handleSubmitManualUtr('UPI')}
                            className="w-full min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none py-3.5 px-5 bg-[#cc0000] hover:bg-[#ff0000] disabled:opacity-60 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                          >
                            {isSubmittingBank ? ui.manualBankSubmittingBtn : ui.manualBankSubmitBtn}
                          </button>
                        </div>
                      )}

                      {paymentError && (
                        <div className="rounded-xl lg:rounded-none flex items-start gap-2 text-red-300 bg-red-950/40 border border-red-500/40 px-4 py-3 text-xs sm:text-sm">
                          <AlertCircle size={16} className="shrink-0 mt-0.5" />
                          <span>{paymentError}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: DIRECT BANK TRANSFER */}
                  {paymentTab === 'bank' && (
                    <div className="space-y-4 sm:space-y-5">
                      <p className="rounded-xl lg:rounded-none text-xs text-red-200/90 bg-[#ff0000]/5 border border-[#550000] px-4 py-3 leading-relaxed">
                        {ui.bankRecommendedNote}
                      </p>

                      <div className="rounded-2xl lg:rounded-none overflow-hidden divide-y divide-[#330808] lg:divide-[#330000] border border-[#440c0c] lg:border-[#440000] bg-[#080101] lg:bg-[#050000]">
                        {[
                          { key: 'accName', label: dt.bankAccHolder, value: paymentConfig.bank.accountName },
                          { key: 'bankName', label: dt.bankNameLabel, value: paymentConfig.bank.bankName },
                          {
                            key: 'accNo',
                            label: dt.bankAccNo,
                            value: paymentConfig.bank.accountNumber,
                            mono: true,
                          },
                          { key: 'ifsc', label: dt.bankIfsc, value: paymentConfig.bank.ifsc, mono: true },
                          { key: 'accType', label: dt.bankAccType, value: paymentConfig.bank.accountType },
                        ].map((row) => (
                          <div key={row.key} className="px-4 py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-[11px] text-stone-400">{row.label}</div>
                              <div
                                dir="ltr"
                                className={`text-sm font-semibold text-white break-words sm:truncate ${
                                  row.mono ? 'font-mono tracking-wider text-[#ff5555]' : ''
                                }`}
                              >
                                {row.value}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopy(row.key, row.value)}
                              className="shrink-0 min-h-[40px] lg:min-h-0 rounded-xl lg:rounded-none inline-flex items-center gap-1.5 px-3.5 lg:px-3 py-2 lg:py-1.5 border border-[#ff3333]/45 bg-[#1b0404] lg:bg-transparent hover:border-[#ff0000] active:scale-95 text-xs text-[#ff5555] transition-all cursor-pointer"
                            >
                              {copiedKey === row.key ? <Check size={13} /> : <Copy size={13} />}
                              <span>{copiedKey === row.key ? dt.copiedLabel : dt.copyLabel}</span>
                            </button>
                          </div>
                        ))}
                      </div>

                      {IS_RAZORPAY_UI_ENABLED && (
                        liveQrExpired ? (
                          <div className="space-y-3">
                            <p className="rounded-xl lg:rounded-none text-amber-300 text-xs sm:text-sm bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-center">
                              {dt.qrExpiredTitle}
                            </p>
                            <button
                              type="button"
                              onClick={createLiveLangarQr}
                              className="w-full min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#cc0000] text-white hover:bg-[#ff0000] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                            >
                              <RefreshCw size={15} />
                              <span>{dt.qrRefreshBtn}</span>
                            </button>
                          </div>
                        ) : (
                          <div className="rounded-xl lg:rounded-none bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 flex items-start justify-between gap-3">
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
                                className="rounded-lg lg:rounded-none font-mono text-xs font-bold text-[#ff5555] bg-black/50 border border-[#550000] px-2.5 py-1 shrink-0"
                              >
                                {String(Math.floor(liveQrRemainingSec / 60)).padStart(2, '0')}:
                                {String(liveQrRemainingSec % 60).padStart(2, '0')}
                              </span>
                            )}
                          </div>
                        )
                      )}

                      {/* Direct NEFT / RTGS / IMPS UTR Reference Form (always expanded when Razorpay UI is disabled) */}
                      <div className="rounded-2xl lg:rounded-none overflow-hidden border border-[#440c0c] lg:border-[#440000] bg-[#070000]">
                        {IS_RAZORPAY_UI_ENABLED ? (
                          <button
                            type="button"
                            onClick={() => {
                              setShowManualBankForm((v) => !v);
                              setPaymentError('');
                            }}
                            className="w-full min-h-[48px] lg:min-h-0 px-4 py-3 flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-red-200 hover:bg-[#ff0000]/5 transition-colors cursor-pointer"
                          >
                            <span>{ui.manualBankToggle}</span>
                            <span className="text-[#ff4444] font-bold">{showManualBankForm ? '−' : '+'}</span>
                          </button>
                        ) : (
                          <div className={`px-4 pt-4 pb-1 ${isUrdu ? 'text-right' : 'text-left'}`}>
                            <p className="text-xs sm:text-sm font-bold text-[#ff5555]">{dt.utrStepTitle}</p>
                            <p className="text-xs text-stone-400 mt-1 leading-relaxed">{dt.utrDirectNote}</p>
                          </div>
                        )}

                        {(!IS_RAZORPAY_UI_ENABLED || showManualBankForm) && (
                          <div className={`p-4 ${IS_RAZORPAY_UI_ENABLED ? 'border-t border-[#330808] lg:border-[#330000]' : ''} space-y-4`}>
                            <div>
                              <label htmlFor="hl-bank-utr" className="block text-xs font-semibold text-stone-200 mb-1.5">
                                {dt.bankUtrLabel} <span className="text-[#ff3333]">*</span>
                              </label>
                              <input
                                id="hl-bank-utr"
                                type="text"
                                dir="ltr"
                                value={utrNumber}
                                onChange={(e) => {
                                  setUtrNumber(e.target.value.toUpperCase());
                                  setPaymentError('');
                                }}
                                placeholder={dt.bankUtrPlaceholder}
                                className={`${inputBase} font-mono border-[#3f0c0c] lg:border-[#440000] focus:border-[#ff0000]`}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-stone-200 mb-1.5">
                                {lf.proofUploadLabel}{' '}
                                <span className="text-stone-500 font-normal">{lf.proofUploadHint}</span>
                              </label>
                              {!proofFile ? (
                                <label className="rounded-xl lg:rounded-none flex items-center justify-center gap-2.5 border border-dashed border-[#ff0000]/40 bg-[#050000] hover:bg-[#ff0000]/5 px-4 py-4 cursor-pointer transition-colors">
                                  <Upload size={16} className="text-[#ff3333]" />
                                  <span className="text-xs text-stone-300 font-medium">
                                    {lf.proofDropzoneText}
                                  </span>
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,application/pdf"
                                    onChange={handleProofSelect}
                                    className="sr-only"
                                  />
                                </label>
                              ) : (
                                <div className="rounded-xl lg:rounded-none flex items-center justify-between gap-3 border border-[#ff0000]/45 bg-[#ff0000]/10 px-4 py-2.5">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <FileText size={15} className="text-[#ff4444] shrink-0" />
                                    <span dir="ltr" className="text-xs font-medium text-stone-100 truncate">
                                      {proofFile.name} ({proofFile.sizeKb} KB)
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setProofFile(null)}
                                    className="text-stone-400 hover:text-white p-1 cursor-pointer"
                                    aria-label={lf.removeProofAria}
                                  >
                                    <X size={15} />
                                  </button>
                                </div>
                              )}
                              {proofError && <p className="mt-1 text-xs text-amber-300">{proofError}</p>}
                            </div>

                            <button
                              type="button"
                              disabled={isSubmittingBank}
                              onClick={() => handleSubmitManualUtr('Bank Transfer')}
                              className="w-full min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none py-3.5 px-5 bg-[#cc0000] hover:bg-[#ff0000] disabled:opacity-60 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                            >
                              {isSubmittingBank ? ui.manualBankSubmittingBtn : ui.manualBankSubmitBtn}
                            </button>
                          </div>
                        )}
                      </div>

                      {paymentError && (
                        <div className="rounded-xl lg:rounded-none flex items-start gap-2 text-red-300 bg-red-950/40 border border-red-500/40 px-4 py-3 text-xs sm:text-sm">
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
                        <div className="rounded-xl lg:rounded-none space-y-3 text-amber-200 bg-amber-500/10 border border-amber-500/35 p-3.5 text-xs sm:text-sm">
                          <div className="flex items-start gap-2">
                            <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-300" />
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
                                className="min-h-[40px] lg:min-h-0 rounded-xl lg:rounded-none px-3.5 py-2 bg-[#cc0000] text-white text-xs font-bold hover:bg-[#ff0000] transition-colors cursor-pointer"
                              >
                                {dt.switchToUpiBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPaymentTab('bank');
                                  setPaymentError('');
                                }}
                                className="min-h-[40px] lg:min-h-0 rounded-xl lg:rounded-none px-3.5 py-2 border border-[#ff0000]/50 text-[#ff5555] hover:bg-[#ff0000]/10 text-xs font-bold transition-colors cursor-pointer"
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
                            className={`rounded-2xl lg:rounded-none flex items-start gap-3.5 p-4 border border-[#440c0c] lg:border-[#440000] bg-[#0b0202] lg:bg-[#050000] hover:bg-[#ff0000]/5 hover:border-[#ff0000]/60 active:scale-[0.985] transition-all ${
                              isUrdu ? 'text-right' : 'text-left'
                            } group cursor-pointer`}
                          >
                            <div className="p-2.5 lg:p-2 rounded-xl lg:rounded-none bg-white/5 text-stone-300 group-hover:text-[#ff4444] group-hover:bg-[#ff0000]/10 transition-colors shrink-0">
                              {method.icon}
                            </div>
                            <div className="min-w-0">
                              <h4 className={`${fontHeading} text-sm font-bold text-white mb-0.5`}>
                                {method.name}
                              </h4>
                              <p className="text-xs text-stone-400 leading-snug">{method.sub}</p>
                            </div>
                          </button>
                        ))}
                      </div>

                      <div className="rounded-xl lg:rounded-none bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 flex items-start justify-between gap-3">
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
                    <div className="space-y-4 sm:space-y-5">
                      <div className="rounded-2xl lg:rounded-none border border-[#4a0c0c] lg:border-[#550000] bg-[#140202] lg:bg-[#140000] p-4 space-y-1.5">
                        <div className="langar-urdu-heading flex items-center gap-2 text-[#ff5555] text-xs font-bold">
                          <Banknote size={15} className="shrink-0" />
                          <span>{ui.offlineBannerHeading}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                          {ui.offlineBannerBodyBeforeStatus}
                          <strong className="text-amber-300">{ui.offlineStatusBadge}</strong>
                          {ui.offlineBannerBodyAfterStatus}
                        </p>
                      </div>

                      {/* Required Cash Payment Visit Date */}
                      <div className="rounded-2xl lg:rounded-none border border-[#440c0c] lg:border-[#440000] bg-[#080101] lg:bg-[#050000] p-4 sm:p-5 space-y-2.5">
                        <label
                          htmlFor="hl-cash-visit-date"
                          className="langar-urdu-heading block text-sm font-semibold text-white"
                        >
                          {ui.visitDateLabel} <span className="text-[#ff3333]">*</span>
                        </label>
                        <EasyDatePicker
                          id="hl-cash-visit-date"
                          required
                          min={getTodayIsoDate()}
                          value={cashPaymentVisitDate}
                          onChange={(val) => {
                            setCashPaymentVisitDate(val);
                            setCashVisitDateError('');
                            setPaymentError('');
                          }}
                          language={language}
                          theme="crimson"
                          presetMode="future"
                          showInlinePresets
                          hasError={Boolean(cashVisitDateError)}
                        />
                        <p className="text-[11px] sm:text-xs text-stone-400 leading-relaxed">
                          {ui.visitDateHelper}
                        </p>
                        {cashVisitDateError && (
                          <p className="text-xs text-amber-300 font-medium">{cashVisitDateError}</p>
                        )}
                      </div>

                      {/* Official Maulai Growh Foundation Address + Google Maps */}
                      <div className="rounded-2xl lg:rounded-none border border-[#440c0c] lg:border-[#440000] bg-[#080101] lg:bg-[#050000] p-4 sm:p-5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div className="space-y-1">
                            <div className="langar-urdu-heading flex items-center gap-1.5 text-xs font-bold text-[#ff5555]">
                              <MapPin size={14} className="shrink-0" />
                              <span>{ui.officialAddressHeading}</span>
                            </div>
                            <p className="text-sm text-stone-100 font-medium leading-relaxed">
                              {ui.officialAddressText}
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
                            className="self-start shrink-0 min-h-[40px] lg:min-h-0 rounded-xl lg:rounded-none inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#ff3333]/40 text-xs text-[#ff5555] hover:border-[#ff0000] cursor-pointer"
                          >
                            {copiedKey === 'address' ? <Check size={12} /> : <Copy size={12} />}
                            <span>{copiedKey === 'address' ? dt.copiedLabel : dt.copyLabel}</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#330808] lg:border-[#330000]">
                          <span className="text-xs text-stone-400">
                            {ui.expectedCashAmountLabel}{' '}
                            <strong dir="ltr" className="text-[#ff5555] font-bold">
                              {formatInr(numericAmount)}
                            </strong>
                          </span>
                          <a
                            href={OFFICIAL_FOUNDATION_MAPS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[40px] lg:min-h-0 rounded-xl lg:rounded-none inline-flex items-center gap-1.5 px-3.5 py-2 lg:py-1.5 border border-[#ff3333]/45 text-[#ff5555] hover:bg-[#cc0000] hover:text-white text-xs font-semibold transition-colors"
                          >
                            <MapPin size={13} />
                            <span>{ui.openMapsBtn}</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>

                      {paymentError && (
                        <div className="rounded-xl lg:rounded-none flex items-start gap-2 text-red-300 bg-red-950/40 border border-red-500/40 px-4 py-3 text-xs sm:text-sm">
                          <AlertCircle size={16} className="shrink-0 mt-0.5" />
                          <span>{paymentError}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={isSubmittingCash}
                        onClick={handleSubmitOfflineCash}
                        className="w-full min-h-[54px] lg:min-h-[50px] rounded-2xl lg:rounded-none flex items-center justify-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-[#b80000] via-[#d90000] to-[#b80000] lg:bg-none lg:bg-[#cc0000] hover:bg-[#ff0000] active:scale-[0.98] disabled:opacity-60 text-white border border-[#ff3d3d]/50 shadow-[0_8px_24px_rgba(220,0,0,0.35)] font-bold text-sm transition-all cursor-pointer"
                      >
                        <Banknote size={18} />
                        <span>{isSubmittingCash ? ui.offlineSubmittingBtn : ui.offlineConfirmBtn}</span>
                      </button>
                    </div>
                  )}

                  {/* Back to Step 2 (Sponsor Details) Button */}
                  <div className="pt-3 border-t border-[#330808] lg:border-[#330000]">
                    <button
                      type="button"
                      onClick={() => {
                        closeActiveLiveQr();
                        setStep(2);
                        scrollToFormTop();
                      }}
                      className="w-full sm:w-auto min-h-[48px] lg:min-h-0 rounded-2xl lg:rounded-none inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-[#4a0c0c] lg:border-[#550000] text-stone-200 hover:border-[#ff0000] hover:text-white active:scale-[0.98] text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                    >
                      <BackArrow size={15} />
                      <span>{ui.backToDetailsBtn}</span>
                    </button>
                  </div>
                </>
              )}
            </section>
          )}
        </div>

        {/* Right 4 Columns: Clean Sticky Sponsorship Summary & Official Helpline (Deg Form Parity) */}
        <aside className="lg:col-span-4 space-y-4 sm:space-y-5 lg:space-y-6 lg:sticky lg:top-28">
          {/* Selected Summary Card (Always shown on Desktop; on Mobile/Tablet shown on Step 3 since Live Strip sits at top) */}
          <div className={`${step === 3 ? 'block' : 'hidden lg:block'} relative rounded-2xl lg:rounded-none bg-gradient-to-b from-[#1c0000] to-[#0a0000] border border-[#ff0000]/45 p-4 sm:p-6 shadow-[0_0_30px_rgba(255,0,0,0.12)]`}>
            <div className="hidden lg:block absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-[#ff0000]" />
            <div className="hidden lg:block absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-[#ff0000]" />
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#ff4444] font-semibold mb-1">
              {lf.summaryEyebrow}
            </p>
            <h4 className={`${fontHeading} text-lg sm:text-xl font-bold text-white mb-3 sm:mb-4`}>
              {selectedCatCopy.title}
            </h4>
            <div className="flex items-baseline justify-between border-y border-[#440000] py-3 mb-4">
              <span className="text-xs uppercase tracking-[0.15em] text-stone-400">
                {lf.summaryCommitted}
              </span>
              <span dir="ltr" className={`text-xl sm:text-2xl ${fontHeading} font-bold text-[#ff4d4d] tabular-nums`}>
                {numericAmount > 0 ? formatInr(numericAmount) : '₹0'}
              </span>
            </div>
            <dl className="space-y-2.5 text-xs border-b border-[#330000] pb-4 mb-4">
              <div className="flex justify-between gap-2">
                <dt className="text-stone-400 shrink-0">{lf.summaryOccasion}</dt>
                <dd className="text-red-200 font-semibold text-end">{lt.occasionShort}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-stone-400 shrink-0">{bt.summaryOccasionLabel}</dt>
                <dd className="text-stone-100 font-medium text-end">{getOccasionLabel(occasion)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-stone-400 shrink-0">{bt.summaryDuaLabel}</dt>
                <dd className="text-stone-200 text-end truncate max-w-[175px]">
                  {duaNames.trim() || bt.notSpecified}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-stone-400 shrink-0">{bt.slipMediaProofLabel}</dt>
                <dd className="text-stone-100 font-medium text-end">
                  {mediaUpdates ? bt.slipRequested : bt.slipNotRequested}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-stone-400 shrink-0">{lf.summaryVenue}</dt>
                <dd className="text-stone-100 font-semibold text-end">{lt.venueShort}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-stone-400 shrink-0">{lf.summaryLocation}</dt>
                <dd className="text-stone-300 text-end">{lt.locationFull}</dd>
              </div>
            </dl>
            <p className="text-xs text-stone-300 leading-relaxed">{lf.summaryAuditNote}</p>
          </div>

          {/* Official Helpline & Coordination Card (Quick 2-Button Call + WhatsApp on Mobile & Tablet, Full Desk Card on lg+) */}
          <div className="rounded-2xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#3f0b0b] lg:border-[#440000] p-4 sm:p-6 space-y-3.5 sm:space-y-4">
            <div className="flex items-center gap-2 border-b border-[#2e0707] lg:border-[#330000] pb-2.5 sm:pb-3">
              <Phone size={16} className="text-[#ff3333] shrink-0" />
              <h4 className={`${fontHeading} text-base sm:text-lg font-bold text-white`}>
                {ui.helplineHeading}
              </h4>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">{ui.helplineDesc}</p>

            {/* Mobile & Tablet 1-Tap 2-Column Action Bar (Call + WhatsApp) */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:hidden">
              <a
                href={`tel:${config.contact.phone.replace(/\s+/g, '')}`}
                className="min-h-[46px] rounded-xl inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#180404] border border-[#ff3333]/40 text-stone-100 text-xs font-bold active:scale-95 transition-transform"
              >
                <Phone size={15} className="text-[#ff4444]" />
                <span>{ui.mobileCallNow}</span>
              </a>
              <a
                href={`https://wa.me/${paymentConfig.whatsappNumber}?text=${encodeURIComponent(
                  `Assalamu Alaikum, I would like assistance with Hussaini Langar Sponsorship (${selectedCategory.title}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] rounded-xl inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#1f8a4c] text-white text-xs font-bold active:scale-95 transition-transform"
              >
                <MessageCircle size={15} />
                <span>WhatsApp</span>
              </a>
            </div>

            {/* Desktop Contact Links */}
            <div className="hidden lg:block space-y-2.5 text-xs">
              <a
                href={`tel:${config.contact.phone.replace(/\s+/g, '')}`}
                dir="ltr"
                className="flex items-center gap-2 text-stone-100 font-semibold hover:text-[#ff4444] transition-colors"
              >
                <Phone size={14} className="text-[#ff3333] shrink-0" />
                <span>{config.contact.phone}</span>
              </a>
              <a
                href={`mailto:${config.contact.email}`}
                dir="ltr"
                className="flex items-center gap-2 text-stone-300 hover:text-white transition-colors break-all"
              >
                <Mail size={14} className="text-[#ff3333] shrink-0" />
                <span>{config.contact.email}</span>
              </a>
            </div>
            <a
              href={`https://wa.me/${paymentConfig.whatsappNumber}?text=${encodeURIComponent(
                `Assalamu Alaikum, I would like assistance with Hussaini Langar Sponsorship (${selectedCategory.title}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 bg-[#1f8a4c] hover:bg-[#19723f] text-white text-xs font-bold transition-all"
            >
              <MessageCircle size={16} />
              <span>{ui.helplineWhatsappBtn}</span>
            </a>
            <div className="flex items-start gap-2 pt-3 border-t border-[#2e0707] lg:border-[#330000] text-[11px] text-stone-400">
              <ShieldCheck size={14} className="text-[#ff3333] shrink-0 mt-0.5" />
              <span>{ui.securityBadgeNote}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
