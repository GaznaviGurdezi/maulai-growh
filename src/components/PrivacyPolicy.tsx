import { motion } from 'motion/react';
import {
  ShieldCheck,
  Database,
  Lock,
  CreditCard,
  Share2,
  UserCheck,
  Cookie,
  Mail,
  Phone,
  MapPin,
  FileText,
  ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { IS_RAZORPAY_UI_ENABLED } from '../config/paymentFeatures';

interface PolicySection {
  id: string;
  icon: 'database' | 'file' | 'card' | 'share' | 'user' | 'cookie' | 'lock';
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

interface PrivacyContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
  introNote: string;
  sections: PolicySection[];
  contactTitle: string;
  contactDesc: string;
  orgName: string;
  address: string;
  phoneLabel: string;
  emailLabel: string;
  backHome: string;
  donateCta: string;
}

const privacyTranslations: Record<'en' | 'ur' | 'hi', PrivacyContent> = {
  en: {
    eyebrow: 'Trust, Transparency & Donor Protection',
    title: 'Privacy Policy',
    subtitle:
      'Maulai Growh Foundation respects the dignity and privacy of every donor, supporter, and visitor who joins our mission of humanitarian service (Khidmat).',
    lastUpdatedLabel: 'Last Updated',
    lastUpdatedDate: 'December 2026',
    introNote:
      'This Privacy Policy explains how Maulai Growh Foundation ("we", "our", or "the Foundation") collects, uses, safeguards, and handles your personal information when you visit our website (maulaigrowhfoundation.com), make a contribution (Nazar-o-Niyaz, Khums, or charitable donation), submit a prayer request, or contact us.',
    sections: [
      {
        id: 'information-we-collect',
        icon: 'database',
        title: '1. Information We Collect',
        paragraphs: [
          'We only collect information that you voluntarily share with us when donating, requesting a receipt, or reaching out to the Foundation:'
        ],
        bullets: [
          'Personal & Contact Information: Full name, email address, mobile number (with country code), country, and city.',
          'Donation & Receipt Details: Contribution amount, donation frequency (one-time or monthly), chosen humanitarian cause (such as Hussaini Langar, Fatimi Langar, or general welfare), and optional PAN number if provided for donor records.',
          'Prayer / Dua Requests: Any personal intentions or names you optionally share for prayers.',
          'Transaction Reference Metadata: Official Receipt Number, Order ID, payment method, and UTR / Transaction Reference ID provided for payment verification.',
          'Basic Website Preferences: Your chosen language setting (English, Urdu, or Hindi) stored locally in your browser for a smooth reading experience.'
        ]
      },
      {
        id: 'how-we-use',
        icon: 'file',
        title: '2. How We Use Your Information',
        paragraphs: [
          'Every detail you entrust to Maulai Growh Foundation is treated as a sacred trust (Amanat) and used strictly for charitable administration and donor support:'
        ],
        bullets: [
          'To process your contributions and allocate funds to your selected humanitarian or Langar initiative.',
          'To generate and deliver official donation receipts and verify receipt authenticity.',
          'To acknowledge your support, honor optional Prayer / Dua requests, and respond to questions submitted through our Contact page or WhatsApp.',
          'To maintain accurate accounting, audit, and regulatory records in accordance with Indian charitable and taxation laws.'
        ]
      },
      {
        id: 'payment-security',
        icon: 'card',
        title: IS_RAZORPAY_UI_ENABLED
          ? '3. Payment Gateway & Financial Security'
          : '3. Payment Channels & Financial Security',
        paragraphs: IS_RAZORPAY_UI_ENABLED
          ? [
              'Online donations via Credit/Debit Cards, Net Banking, Wallets, and UPI Gateway are processed through trusted, PCI-DSS compliant payment processors such as Razorpay using encrypted HTTPS connections.',
              'Maulai Growh Foundation does NOT collect, view, or store your credit/debit card numbers, CVV codes, UPI PINs, or net banking passwords on our servers.'
            ]
          : [
              'Contributions are accepted through Direct UPI QR, Direct Bank Transfer (IMPS / NEFT / RTGS), or in-person Offline Cash at our Ajmer Sharif office over encrypted HTTPS pages.',
              'Maulai Growh Foundation NEVER asks for, collects, views, or stores your UPI PIN, net banking passwords, OTPs, or bank login credentials on our servers.'
            ],
        bullets: [
          'For direct UPI QR or Bank Transfer (IMPS / NEFT / RTGS) donations, we only record the UTR / Transaction Reference ID you submit so our accounts team can verify and issue your official receipt.',
          'Public receipt verification on our Donate page displays only non-sensitive receipt confirmation details and never exposes your email address, phone number, or PAN.'
        ]
      },
      {
        id: 'data-sharing',
        icon: 'share',
        title: '4. Data Confidentiality & Limited Sharing',
        paragraphs: [
          'We NEVER sell, rent, trade, or exchange donor lists or personal information with any commercial entity, advertiser, or unrelated third party.',
          'Information is shared only under strict, necessary circumstances:'
        ],
        bullets: [
          IS_RAZORPAY_UI_ENABLED
            ? 'Authorized payment gateway partners (such as Razorpay) and banking institutions strictly to complete and verify your transaction.'
            : 'Authorized banking institutions strictly to reconcile and verify direct UPI QR or Bank Transfer contributions.',
          'Essential technical or email delivery services used solely to send your donation receipt or respond to your inquiry.',
          'Government, legal, or regulatory authorities when required by applicable Indian law or statutory audit obligations.'
        ]
      },
      {
        id: 'retention-security',
        icon: 'lock',
        title: '5. Data Security & Retention',
        paragraphs: [
          'We implement reasonable administrative, technical, and organizational safeguards to protect your personal data against unauthorized access, alteration, disclosure, or loss.',
          'Donation and financial records are retained for the period required under Indian accounting and charitable trust laws so you can verify or re-obtain receipts whenever needed.'
        ]
      },
      {
        id: 'donor-rights',
        icon: 'user',
        title: '6. Your Privacy Rights & Choices',
        paragraphs: [
          'You remain in control of your personal information. At any time, you may contact Maulai Growh Foundation to:'
        ],
        bullets: [
          'Request access to or correction of inaccurate personal contact details on your donation record.',
          'Request deletion of optional personal details (such as prayer notes or contact messages) that are not legally required for statutory financial records.',
          'Opt out of receiving non-essential Foundation event updates or communications.'
        ]
      },
      {
        id: 'cookies-links',
        icon: 'cookie',
        title: '7. Cookies, External Links & Policy Updates',
        paragraphs: [
          'Our website uses minimal browser storage solely to remember essential preferences such as your selected language. We do not use intrusive third-party advertising trackers.',
          'Links to our official WhatsApp, Instagram, and YouTube channels lead to external platforms governed by their respective privacy policies. We encourage you to review them when visiting those services.',
          'We may update this Privacy Policy periodically to reflect legal or operational improvements. Any revisions will be posted on this page with an updated effective date.'
        ]
      }
    ],
    contactTitle: 'Privacy & Grievance Contact',
    contactDesc:
      'If you have any questions about this Privacy Policy, your donation records, or data protection practices, please reach out to our Foundation office:',
    orgName: 'Maulai Growh Foundation',
    address: 'Hotel Khwaja Mahal, Langar Khana Street, Ajmer Sharif Markaz, Rajasthan 305001, India',
    phoneLabel: 'Phone / WhatsApp',
    emailLabel: 'Official Email',
    backHome: 'Return to Home',
    donateCta: 'Support Our Mission'
  },

  ur: {
    eyebrow: 'اعتماد، شفافیت اور معطی کا تحفظ',
    title: 'پرائیویسی پالیسی',
    subtitle:
      'مولائی گروہ فاؤنڈیشن ہر اس معطی، معاون اور زائر کی عزت اور رازداری کا مکمل احترام کرتی ہے جو انسانیت کی خدمت کے ہمارے مشن میں شریک ہوتا ہے۔',
    lastUpdatedLabel: 'آخری تجدید',
    lastUpdatedDate: 'دسمبر 2026',
    introNote:
      'یہ پرائیویسی پالیسی واضح کرتی ہے کہ مولائی گروہ فاؤنڈیشن آپ کی ذاتی معلومات کو کیسے جمع کرتی ہے، استعمال کرتی ہے اور محفوظ رکھتی ہے جب آپ ہماری ویب سائٹ (maulaigrowhfoundation.com) استعمال کرتے ہیں، نذر و نیاز یا خمس/عطیہ پیش کرتے ہیں، دعا کی درخواست بھیجتے ہیں یا ہم سے رابطہ کرتے ہیں۔',
    sections: [
      {
        id: 'information-we-collect',
        icon: 'database',
        title: '1. ہم کون سی معلومات جمع کرتے ہیں',
        paragraphs: [
          'ہم صرف وہی معلومات جمع کرتے ہیں جو آپ عطیہ کرتے وقت، رسید حاصل کرتے وقت یا ہم سے رابطہ کرتے وقت خود فراہم کرتے ہیں:'
        ],
        bullets: [
          'ذاتی و رابطہ معلومات: پورا نام، ای میل ایڈریس، موبائل نمبر (کنٹری کوڈ کے ساتھ)، ملک اور شہر۔',
          'عطیہ اور رسید کی تفصیلات: عطیہ کی رقم، نوعیت (ایک بار یا ماہانہ)، منتخب مقصد (حسینی لنگر، فاطمی لنگر یا فلاحی خدمات) اور معطی کے ریکارڈ کے لیے اختیاری PAN نمبر۔',
          'دعا / التماسِ دعا: وہ نام یا دعائیہ نیتیں جو آپ اپنی مرضی سے درج فرماتے ہیں۔',
          'ادائیگی کا حوالہ: سرکاری رسید نمبر، آرڈر آئی ڈی، ادائیگی کا طریقہ اور تصدیق کے لیے درج کیا گیا UTR / ٹرانزیکشن نمبر۔',
          'ویب سائٹ کی ترجیحات: آپ کی منتخب کردہ زبان (انگریزی، اردو یا ہندی) تاکہ ویب سائٹ بہتر انداز میں کھلے۔'
        ]
      },
      {
        id: 'how-we-use',
        icon: 'file',
        title: '2. آپ کی معلومات کا استعمال',
        paragraphs: [
          'آپ کی جانب سے دی گئی ہر معلومات ہمارے پاس امانت ہے اور اسے صرف فلاحی انتظام اور معطی کی سہولت کے لیے استعمال کیا جاتا ہے:'
        ],
        bullets: [
          'آپ کے عطیات کو محفوظ طریقے سے وصول کرنے اور منتخب کردہ لنگر یا فلاحی مقصد میں خرچ کرنے کے لیے۔',
          'سرکاری عطیہ رسید جاری کرنے اور رسید کی تصدیق کی سہولت فراہم کرنے کے لیے۔',
          'آپ کی دعائیہ درخواستوں کو شامل کرنے اور رابطہ فارم یا واٹس ایپ پیغامات کا جواب دینے کے لیے۔',
          'ہندوستانی خیراتی اور مالیاتی قوانین کے مطابق شفاف حساب کتاب اور ریکارڈ برقرار رکھنے کے لیے۔'
        ]
      },
      {
        id: 'payment-security',
        icon: 'card',
        title: IS_RAZORPAY_UI_ENABLED
          ? '3. آن لائن ادائیگی اور مالی تحفظ'
          : '3. ادائیگی کے ذرائع اور مالی تحفظ',
        paragraphs: IS_RAZORPAY_UI_ENABLED
          ? [
              'کریڈٹ/ڈیبٹ کارڈ، نیٹ بینکنگ، والیٹس اور UPI گیٹ وے کے ذریعے تمام آن لائن ادائیگیاں معتبر اور PCI-DSS مصدقہ گیٹ وے (جیسے Razorpay) کے ذریعے انکرپٹڈ HTTPS کنکشن پر مکمل ہوتی ہیں۔',
              'مولائی گروہ فاؤنڈیشن کبھی بھی آپ کا کارڈ نمبر، CVV، UPI پن یا نیٹ بینکنگ پاس ورڈ جمع نہیں کرتی اور نہ ہی اپنے سرور پر محفوظ کرتی ہے۔'
            ]
          : [
              'عطیات براہِ راست UPI QR، براہِ راست بینک ٹرانسفر (IMPS / NEFT / RTGS) یا ہمارے اجمیر شریف دفتر میں نقد ادائیگی کے ذریعے انکرپٹڈ HTTPS ویب سائٹ پر قبول کیے جاتے ہیں۔',
              'مولائی گروہ فاؤنڈیشن کبھی بھی آپ کا UPI پن، OTP یا بینکنگ پاس ورڈ طلب نہیں کرتی اور نہ ہی اپنے سرور پر محفوظ کرتی ہے۔'
            ],
        bullets: [
          'براہِ راست UPI QR یا بینک ٹرانسفر (IMPS / NEFT / RTGS) کی صورت میں ہم صرف آپ کا درج کردہ UTR / ریفرنس نمبر ریکارڈ کرتے ہیں تاکہ اکاؤنٹس ٹیم تصدیق کے بعد رسید جاری کر سکے۔',
          'ویب سائٹ پر عوامی رسید تصدیق (Verify Receipt) میں کبھی بھی آپ کا ای میل، موبائل نمبر یا PAN ظاہر نہیں کیا جاتا۔'
        ]
      },
      {
        id: 'data-sharing',
        icon: 'share',
        title: '4. معلومات کی رازداری اور محدود اشتراک',
        paragraphs: [
          'ہم کبھی بھی معطیین کی فہرست یا ذاتی معلومات کسی تجارتی ادارے، اشتہاری کمپنی یا غیر متعلقہ فریق کو فروخت، کرایہ یا شیئر نہیں کرتے۔',
          'معلومات صرف درج ذیل ناگزیر صورتوں میں محدود طور پر استعمال ہوتی ہیں:'
        ],
        bullets: [
          IS_RAZORPAY_UI_ENABLED
            ? 'مستند پیمنٹ گیٹ وے (جیسے Razorpay) اور بینکنگ شراکت داروں کے ساتھ صرف ادائیگی مکمل اور تصدیق کرنے کے لیے۔'
            : 'متعلقہ بینکنگ اداروں کے ساتھ صرف براہِ راست UPI QR یا بینک ٹرانسفر کی تصدیق کرنے کے لیے۔',
          'رسید ارسال کرنے یا آپ کے استفسار کا جواب دینے کے لیے ضروری تکنیکی سروسز کے ساتھ۔',
          'قانونی تقاضے یا سرکاری آڈٹ کے تحت صرف مجاز حکام کے طلب کرنے پر۔'
        ]
      },
      {
        id: 'retention-security',
        icon: 'lock',
        title: '5. ڈیٹا کی حفاظت اور مدتِ محفوظیت',
        paragraphs: [
          'ہم آپ کی ذاتی معلومات کو غیر مجاز رسائی، تبدیلی یا نقصان سے بچانے کے لیے مناسب انتظامی اور تکنیکی حفاظتی اقدامات اختیار کرتے ہیں۔',
          'عطیات کا مالی ریکارڈ ہندوستانی ٹرسٹ اور ٹیکس قوانین کے مطابق مقررہ مدت تک محفوظ رکھا جاتا ہے تاکہ آپ بوقتِ ضرورت اپنی رسید کی تصدیق کر سکیں۔'
        ]
      },
      {
        id: 'donor-rights',
        icon: 'user',
        title: '6. آپ کے حقوق اور اختیارات',
        paragraphs: [
          'آپ کسی بھی وقت مولائی گروہ فاؤنڈیشن سے رابطہ کر کے درج ذیل درخواست کر سکتے ہیں:'
        ],
        bullets: [
          'اپنے عطیہ ریکارڈ میں رابطہ کی تفصیلات کی جانچ یا درستگی کی درخواست۔',
          'غیر قانونی طور پر لازمی اختیاری معلومات (مثلاً رابطہ پیغامات یا دعائیہ نوٹ) کو حذف کروانے کی درخواست۔',
          'فاؤنڈیشن کی غیر ضروری اطلاعات یا اپ ڈیٹس بند کروانے کا اختیار۔'
        ]
      },
      {
        id: 'cookies-links',
        icon: 'cookie',
        title: '7. کوکیز، بیرونی روابط اور پالیسی میں تبدیلی',
        paragraphs: [
          'ہماری ویب سائٹ صرف بنیادی سہولت (جیسے آپ کی منتخب کردہ زبان یاد رکھنے) کے لیے کم سے کم براؤزر اسٹوریج استعمال کرتی ہے۔ ہم کسی اشتہاری ٹریکر کا استعمال نہیں کرتے۔',
          'ہمارے آفیشل واٹس ایپ، انسٹاگرام اور یوٹیوب کے روابط متعلقہ پلیٹ فارمز کی اپنی پرائیویسی پالیسی کے تابع ہیں۔',
          'ضرورت کے مطابق اس پالیسی میں وقتاً فوقتاً تجدید کی جا سکتی ہے، اور تازہ ترین ورژن تاریخ کے ساتھ اسی صفحے پر شائع کیا جائے گا۔'
        ]
      }
    ],
    contactTitle: 'پرائیویسی اور شکایت کے لیے رابطہ',
    contactDesc:
      'اگر آپ کو اس پرائیویسی پالیسی یا اپنے عطیہ ریکارڈ کے متعلق کوئی سوال ہو تو براہِ کرم ہمارے دفتر سے رابطہ فرمائیں:',
    orgName: 'مولائی گروہ فاؤنڈیشن',
    address: 'Hotel Khwaja Mahal, Langar Khana Street, Ajmer Sharif Markaz, Rajasthan 305001, India',
    phoneLabel: 'فون / واٹس ایپ',
    emailLabel: 'آفیشل ای میل',
    backHome: 'مرکزی صفحہ پر واپس جائیں',
    donateCta: 'ہمارے مشن میں شامل ہوں'
  },

  hi: {
    eyebrow: 'विश्वास, पारदर्शिता और दानकर्ता सुरक्षा',
    title: 'गोपनीयता नीति (Privacy Policy)',
    subtitle:
      'मौलाई ग्रोह फाउंडेशन हर दानकर्ता, समर्थक और आगंतुक की निजता व सम्मान की रक्षा के लिए प्रतिबद्ध है जो मानवता की सेवा (खिदमत) के हमारे मिशन से जुड़ता है।',
    lastUpdatedLabel: 'अंतिम अद्यतन',
    lastUpdatedDate: 'दिसंबर 2026',
    introNote:
      'यह गोपनीयता नीति बताती है कि मौलाई ग्रोह फाउंडेशन ("हम" या "फाउंडेशन") आपकी व्यक्तिगत जानकारी को कैसे एकत्र, उपयोग और सुरक्षित रखता है जब आप हमारी वेबसाइट (maulaigrowhfoundation.com) पर आते हैं, योगदान (नज़्र-ओ-नियाज़, ख़ुम्स या दान) करते हैं, दुआ का निवेदन भेजते हैं या हमसे संपर्क करते हैं।',
    sections: [
      {
        id: 'information-we-collect',
        icon: 'database',
        title: '1. हम कौन-सी जानकारी एकत्र करते हैं',
        paragraphs: [
          'हम केवल वही जानकारी एकत्र करते हैं जो आप दान करते समय, रसीद प्राप्त करते समय या हमसे संपर्क करते समय स्वेच्छा से प्रदान करते हैं:'
        ],
        bullets: [
          'व्यक्तिगत एवं संपर्क विवरण: पूरा नाम, ईमेल पता, मोबाइल नंबर (देश कोड सहित), देश और शहर।',
          'दान एवं रसीद विवरण: दान की राशि, आवृत्ति (एक बार या मासिक), चुना गया उद्देश्य (हुसैनी लंगर, फ़ातिमी लंगर या जनकल्याण), और दानकर्ता रिकॉर्ड के लिए वैकल्पिक PAN नंबर।',
          'दुआ / प्रार्थना निवेदन: वे नाम या भावनाएं जिन्हें आप स्वेच्छा से प्रार्थना के लिए साझा करते हैं।',
          'लेन-देन संदर्भ विवरण: आधिकारिक रसीद संख्या, ऑर्डर आईडी, भुगतान का माध्यम और सत्यापन के लिए दर्ज UTR / लेन-देन संदर्भ संख्या।',
          'वेबसाइट प्राथमिकताएं: आपकी चुनी हुई भाषा (अंग्रेज़ी, उर्दू या हिंदी) ताकि वेबसाइट सुगमता से दिखे।'
        ]
      },
      {
        id: 'how-we-use',
        icon: 'file',
        title: '2. आपकी जानकारी का उपयोग',
        paragraphs: [
          'मौलाई ग्रोह फाउंडेशन को सौंपी गई आपकी हर जानकारी हमारे लिए एक पवित्र अमानत है और इसका उपयोग केवल सेवा कार्य व दानकर्ता सहायता के लिए किया जाता है:'
        ],
        bullets: [
          'आपके योगदान को सुरक्षित रूप से प्रोसेस करने और चुने गए लंगर या मानवतावादी कार्य में लगाने के लिए।',
          'आधिकारिक दान रसीद जारी करने और रसीद सत्यापन सुविधा प्रदान करने के लिए।',
          'आपके दुआ निवेदनों को सम्मिलित करने और संपर्क फ़ॉर्म या व्हाट्सएप संदेशों का उत्तर देने के लिए।',
          'भारतीय धर्मार्थ ट्रस्ट और कर कानूनों के अनुसार पारदर्शी लेखा-जोखा और वैधानिक रिकॉर्ड बनाए रखने के लिए।'
        ]
      },
      {
        id: 'payment-security',
        icon: 'card',
        title: IS_RAZORPAY_UI_ENABLED
          ? '3. भुगतान गेटवे और वित्तीय सुरक्षा'
          : '3. भुगतान माध्यम और वित्तीय सुरक्षा',
        paragraphs: IS_RAZORPAY_UI_ENABLED
          ? [
              'क्रेडिट/डेबिट कार्ड, नेट बैंकिंग, वॉलेट और UPI गेटवे से होने वाले सभी ऑनलाइन दान विश्वसनीय और PCI-DSS प्रमाणित पेमेंट गेटवे (जैसे Razorpay) द्वारा एन्क्रिप्टेड HTTPS कनेक्शन पर सुरक्षित रूप से प्रोसेस किए जाते हैं।',
              'मौलाई ग्रोह फाउंडेशन कभी भी आपका क्रेडिट/डेबिट कार्ड नंबर, CVV, UPI पिन या नेट बैंकिंग पासवर्ड अपने सर्वर पर एकत्र या सेव नहीं करता।'
            ]
          : [
              'दान सीधे UPI QR, सीधे बैंक ट्रांसफर (IMPS / NEFT / RTGS) या हमारे अजमेर शरीफ कार्यालय में ऑफ़लाइन नकद के माध्यम से सुरक्षित HTTPS वेबसाइट पर स्वीकार किए जाते हैं।',
              'मौलाई ग्रोह फाउंडेशन कभी भी आपका UPI पिन, OTP या नेट बैंकिंग पासवर्ड नहीं मांगता और न ही अपने सर्वर पर सेव करता है।'
            ],
        bullets: [
          'सीधे UPI QR या बैंक ट्रांसफर (IMPS / NEFT / RTGS) के मामले में हम केवल आपके द्वारा दर्ज UTR / संदर्भ संख्या रिकॉर्ड करते हैं ताकि हमारी अकाउंट्स टीम सत्यापन के बाद रसीद जारी कर सके।',
          'वेबसाइट पर सार्वजनिक रसीद सत्यापन (Verify Receipt) में आपका ईमेल, मोबाइल नंबर या PAN कभी प्रदर्शित नहीं किया जाता।'
        ]
      },
      {
        id: 'data-sharing',
        icon: 'share',
        title: '4. डेटा गोपनीयता और सीमित साझाकरण',
        paragraphs: [
          'हम दानकर्ताओं की सूची या व्यक्तिगत जानकारी को कभी भी किसी व्यावसायिक संस्था, विज्ञापनदाता या असंबद्ध तीसरे पक्ष को बेचते, किराए पर देते या साझा नहीं करते।',
          'जानकारी केवल अत्यंत आवश्यक परिस्थितियों में सीमित रूप से साझा की जाती है:'
        ],
        bullets: [
          IS_RAZORPAY_UI_ENABLED
            ? 'अधिकृत पेमेंट गेटवे पार्टनर (जैसे Razorpay) और बैंकों के साथ केवल आपके लेन-देन को पूर्ण व सत्यापित करने हेतु।'
            : 'संबंधित बैंकिंग संस्थानों के साथ केवल सीधे UPI QR या बैंक ट्रांसफर लेन-देन को सत्यापित करने हेतु।',
          'आधिकारिक रसीद भेजने या आपकी पूछताछ का उत्तर देने के लिए आवश्यक ईमेल/तकनीकी सेवाओं हेतु।',
          'यदि भारतीय कानून या वैधानिक ऑडिट के तहत सरकारी अथवा विधिक प्राधिकरण द्वारा अनिवार्य रूप से मांगा जाए।'
        ]
      },
      {
        id: 'retention-security',
        icon: 'lock',
        title: '5. डेटा सुरक्षा और संरक्षण अवधि',
        paragraphs: [
          'हम आपकी व्यक्तिगत जानकारी को अनधिकृत पहुंच, परिवर्तन या क्षति से बचाने के लिए उचित प्रशासनिक और तकनीकी सुरक्षा उपाय अपनाते हैं।',
          'दान और वित्तीय रिकॉर्ड भारतीय लेखा व धर्मार्थ ट्रस्ट कानूनों के अनुसार आवश्यक अवधि तक सुरक्षित रखे जाते हैं ताकि आप कभी भी अपनी रसीद सत्यापित कर सकें।'
        ]
      },
      {
        id: 'donor-rights',
        icon: 'user',
        title: '6. आपके गोपनीयता अधिकार',
        paragraphs: [
          'आप किसी भी समय मौलाई ग्रोह फाउंडेशन से संपर्क करके निम्नलिखित अनुरोध कर सकते हैं:'
        ],
        bullets: [
          'अपने दान रिकॉर्ड में दर्ज संपर्क विवरण की जांच या सुधार का अनुरोध।',
          'ऐसी वैकल्पिक जानकारी (जैसे संपर्क संदेश या प्रार्थना नोट) को हटाने का अनुरोध जो वैधानिक वित्तीय रिकॉर्ड के लिए अनिवार्य नहीं है।',
          'फाउंडेशन के गैर-आवश्यक अपडेट या संदेश बंद करने का विकल्प।'
        ]
      },
      {
        id: 'cookies-links',
        icon: 'cookie',
        title: '7. कुकीज़, बाहरी लिंक और नीति में अपडेट',
        paragraphs: [
          'हमारी वेबसाइट केवल आवश्यक सुविधा (जैसे आपकी चुनी हुई भाषा याद रखना) के लिए न्यूनतम ब्राउज़र स्टोरेज का उपयोग करती है। हम किसी विज्ञापन ट्रैकर का उपयोग नहीं करते।',
          'हमारे आधिकारिक व्हाट्सएप, इंस्टाग्राम और यूट्यूब लिंक बाहरी प्लेटफॉर्म पर जाते हैं, जो उन प्लेटफॉर्म की अपनी गोपनीयता नीति के अधीन होते हैं।',
          'कानूनी या परिचालन सुधारों के लिए इस गोपनीयता नीति को समय-समय पर अपडेट किया जा सकता है। नया संस्करण अद्यतन तिथि के साथ इसी पृष्ठ पर प्रकाशित किया जाएगा।'
        ]
      }
    ],
    contactTitle: 'गोपनीयता एवं सहायता संपर्क',
    contactDesc:
      'यदि इस गोपनीयता नीति, आपकी दान रसीद या डेटा सुरक्षा के बारे में आपका कोई प्रश्न है, तो कृपया हमारे फाउंडेशन कार्यालय से संपर्क करें:',
    orgName: 'मौलाई ग्रोह फाउंडेशन',
    address: 'होटल ख्वाजा महल, लंगर खाना स्ट्रीट, अजमेर शरीफ मरकज़, राजस्थान 305001, भारत',
    phoneLabel: 'फोन / व्हाट्सएप',
    emailLabel: 'आधिकारिक ईमेल',
    backHome: 'होमपेज पर वापस जाएं',
    donateCta: 'हमारे मिशन में सहयोग करें'
  }
};

function SectionIcon({ type }: { type: PolicySection['icon'] }) {
  switch (type) {
    case 'database':
      return <Database size={20} />;
    case 'file':
      return <FileText size={20} />;
    case 'card':
      return <CreditCard size={20} />;
    case 'share':
      return <Share2 size={20} />;
    case 'lock':
      return <Lock size={20} />;
    case 'user':
      return <UserCheck size={20} />;
    case 'cookie':
      return <Cookie size={20} />;
  }
}

export function PrivacyPolicy() {
  const { t, language } = useLanguage();
  const policyLang: 'en' | 'ur' | 'hi' = language === 'ur' || language === 'hi' ? language : 'en';
  const content = privacyTranslations[policyLang] || privacyTranslations.en;
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const bodyFont = isUrdu ? 'font-urdu leading-loose' : isHindi ? 'font-hindi leading-relaxed' : 'font-sans leading-relaxed';

  return (
    <div
      id="privacy-policy-page"
      dir={isUrdu ? 'rtl' : 'ltr'}
      className="relative bg-brand-black min-h-screen pt-28 md:pt-36 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Subtle heritage radial glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-brand-gold/[0.06] blur-[120px] rounded-full" />

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 pb-10 border-b border-brand-gold/20"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-gold/10 border border-brand-gold/30 text-brand-gold mb-5 shadow-[0_0_24px_rgba(212,175,55,0.12)]">
            <ShieldCheck size={28} />
          </div>

          <p
            className={`text-xs sm:text-sm uppercase tracking-[0.25em] text-brand-gold/85 font-semibold mb-3 ${
              isUrdu ? 'font-urdu tracking-normal text-base' : isHindi ? 'font-hindi tracking-normal text-sm' : ''
            }`}
          >
            {content.eyebrow}
          </p>

          <h1
            className={`text-3xl sm:text-4xl md:text-5xl text-white font-bold mb-4 ${t.fontClassSerif}`}
          >
            {content.title}
          </h1>

          <p className={`text-gray-300 text-base sm:text-lg max-w-2xl mx-auto mb-6 ${bodyFont}`}>
            {content.subtitle}
          </p>

          <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-brand-gold/90 bg-[#12100b] border border-brand-gold/25 px-4 py-1.5 rounded-md">
            <span className="uppercase tracking-wider font-semibold">{content.lastUpdatedLabel}:</span>
            <span className="text-gray-200">{content.lastUpdatedDate}</span>
          </div>
        </motion.div>

        {/* Intro Statement Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="bg-[#0e0d0a] border border-brand-gold/25 rounded-2xl p-6 sm:p-8 mb-8 shadow-[0_0_30px_rgba(0,0,0,0.45)]"
        >
          <p className={`text-gray-200 text-sm sm:text-base ${bodyFont}`}>{content.introNote}</p>
        </motion.div>

        {/* Policy Sections */}
        <div className="space-y-6">
          {content.sections.map((section, idx) => (
            <motion.section
              key={section.id}
              id={section.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.2) }}
              className="bg-[#0c0c0c] border border-white/10 hover:border-brand-gold/30 transition-colors rounded-2xl p-6 sm:p-8"
            >
              <div className="flex items-start gap-3.5 mb-4">
                <div className="w-10 h-10 rounded-xl bg-brand-gold/10 border border-brand-gold/25 text-brand-gold flex items-center justify-center shrink-0 mt-0.5">
                  <SectionIcon type={section.icon} />
                </div>
                <h2
                  className={`text-xl sm:text-2xl text-brand-gold font-bold pt-1 ${t.fontClassSerif}`}
                >
                  {section.title}
                </h2>
              </div>

              <div className={`space-y-3 text-gray-300 text-sm sm:text-[15.5px] ${bodyFont}`}>
                {section.paragraphs.map((para, pIdx) => (
                  <p key={pIdx}>{para}</p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 && (
                <ul className={`mt-4 space-y-2.5 text-gray-300 text-sm sm:text-[15px] ${bodyFont}`}>
                  {section.bullets.map((item, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-gold shrink-0 mt-2.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.section>
          ))}
        </div>

        {/* Official Contact / Grievance Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-10 bg-gradient-to-br from-[#14110a] via-[#0d0d0d] to-[#120909] border border-brand-gold/35 rounded-2xl p-6 sm:p-8 shadow-[0_0_40px_rgba(212,175,55,0.08)]"
        >
          <h2 className={`text-xl sm:text-2xl text-brand-gold font-bold mb-2 ${t.fontClassSerif}`}>
            {content.contactTitle}
          </h2>
          <p className={`text-gray-300 text-sm sm:text-base mb-6 ${bodyFont}`}>
            {content.contactDesc}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-black/50 border border-white/10 rounded-xl p-4 flex items-start gap-3">
              <MapPin size={18} className="text-brand-gold shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-semibold mb-1">{content.orgName}</p>
                <p
                  className={`text-gray-400 text-xs sm:text-sm ${isUrdu ? 'font-sans leading-relaxed text-right' : bodyFont}`}
                  dir={isUrdu ? 'ltr' : undefined}
                >
                  {content.address}
                </p>
              </div>
            </div>

            <div className="bg-black/50 border border-white/10 rounded-xl p-4 flex items-start gap-3">
              <Phone size={18} className="text-brand-gold shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-semibold mb-1">{content.phoneLabel}</p>
                <a
                  href="tel:+919680872049"
                  className="text-brand-gold hover:text-white transition-colors font-mono text-sm"
                  dir="ltr"
                >
                  +91 9680872049
                </a>
              </div>
            </div>

            <div className="bg-black/50 border border-white/10 rounded-xl p-4 flex items-start gap-3">
              <Mail size={18} className="text-brand-gold shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-white font-semibold mb-1">{content.emailLabel}</p>
                <a
                  href="mailto:syedgggurdezi@gmail.com"
                  className="block text-brand-gold hover:text-white transition-colors text-xs sm:text-sm break-all"
                  dir="ltr"
                >
                  syedgggurdezi@gmail.com
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-brand-gold transition-colors font-semibold"
            >
              <ArrowLeft size={16} className={isUrdu ? 'rotate-180' : ''} />
              <span>{content.backHome}</span>
            </Link>
            <Link
              to="/donate"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-brand-gold text-black font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-white transition-colors"
            >
              {content.donateCta}
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
