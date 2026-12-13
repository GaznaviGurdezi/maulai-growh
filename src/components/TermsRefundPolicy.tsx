import { motion } from 'motion/react';
import {
  ShieldCheck,
  FileText,
  CreditCard,
  RefreshCcw,
  Scale,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
  HeartHandshake,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { IS_RAZORPAY_UI_ENABLED } from '../config/paymentFeatures';

interface PolicySection {
  id: string;
  icon: 'heart' | 'card' | 'refund' | 'file' | 'scale';
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

interface TermsContent {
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
  privacyLinkLabel: string;
  donateCta: string;
}

const termsTranslations: Record<'en' | 'ur' | 'hi', TermsContent> = {
  en: {
    eyebrow: 'Transparency, Accountability & Donor Assurance',
    title: 'Terms & Refund Policy',
    subtitle:
      'Clear guidelines governing contributions, Sacred Deg & Niyaz bookings, Hussaini Langar sponsorships, cancellations, and refunds with Maulai Growh Foundation.',
    lastUpdatedLabel: 'Last Updated',
    lastUpdatedDate: 'December 2026',
    introNote:
      'These Terms of Service and Refund & Cancellation Policy apply to all visitors, donors, and sponsors using maulaigrowhfoundation.com, operated by Maulai Growh Foundation in Ajmer Sharif, Rajasthan, India. By making a contribution or submitting a booking request, you acknowledge and agree to these transparent terms.',
    sections: [
      {
        id: 'voluntary-contributions',
        icon: 'heart',
        title: '1. Voluntary Contributions & Charitable Purpose',
        paragraphs: [
          'All donations, Nazar-o-Niyaz offerings, Hussaini Langar sponsorships, and Sacred Deg bookings made through Maulai Growh Foundation are voluntary charitable and spiritual contributions dedicated to Khidmat-e-Khalq (service to humanity) in Ajmer Sharif.',
        ],
        bullets: [
          'Contributions are utilized strictly for the chosen initiative—such as Hussaini Langar meal distribution, Sacred Bari/Chhoti Deg preparation, General Non-Veg Deg Niyaz, food relief, education aid, or community welfare.',
          'Every verified contribution receives an official digital receipt with a unique Receipt Number that can be verified directly on our website.',
          'Please note that 80G tax-exemption certification is not currently active; all receipts are issued as official Maulai Growh Foundation contribution records.',
        ],
      },
      {
        id: 'payments-and-verification',
        icon: 'card',
        title: '2. Payment Methods & Receipt Verification',
        paragraphs: [
          IS_RAZORPAY_UI_ENABLED
            ? 'Contributions may be completed via Razorpay (Credit/Debit Cards, UPI, Net Banking, Wallets), direct UPI QR, Bank Transfer (IMPS/NEFT/RTGS), or in-person Cash at our Ajmer Sharif office.'
            : 'Contributions may be completed via direct UPI QR, Direct Bank Transfer (IMPS/NEFT/RTGS), or in-person Offline Cash at our Ajmer Sharif office.',
        ],
        bullets: [
          ...(IS_RAZORPAY_UI_ENABLED
            ? ['Online Razorpay payments are verified automatically via encrypted signatures and instant receipt generation.']
            : []),
          'Direct UPI and Bank Transfers are verified by our accounts desk against the submitted UTR / Transaction Reference ID before final confirmation.',
          'In-person Offline Cash reservations are recorded as pending until cash is received and verified at our Ajmer Sharif office desk.',
          'All prices and contribution amounts are stated transparently in Indian Rupees (INR) with no hidden website surcharges.',
        ],
      },
      {
        id: 'refund-cancellation',
        icon: 'refund',
        title: '3. Cancellation & Refund Policy',
        paragraphs: [
          'Because charitable contributions and Niyaz ingredients are allocated promptly towards meal preparation and humanitarian service, donations are generally non-refundable once utilized. However, we uphold strict fairness and Amanat (trust) in the following situations:',
        ],
        bullets: [
          'Duplicate Payments or Technical Errors: If you were accidentally charged twice or experienced a technical payment error, contact our Ajmer Sharif office within 7 days of the transaction with your Receipt Number / Payment ID / UTR. Verified errors are refunded within 7–10 working days to the original payment source.',
          'Sacred Deg Booking Rescheduling or Cancellation: If you wish to reschedule or cancel a Deg booking before ingredient procurement and cooking preparation begin, please contact our office at least 48 hours prior to the scheduled date.',
          'Hussaini Langar Ashura Target Assurance: If the ₹15,00,000 community target for 10th Muharram (Ashura) Hussaini Langar is not met in time, sponsors may choose to either allocate their contribution to another humanitarian Khidmat of Maulai Growh Foundation or request a full refund.',
        ],
      },
      {
        id: 'website-use',
        icon: 'file',
        title: '4. Website Usage & Accurate Information',
        paragraphs: [
          'Donors and visitors agree to provide truthful contact and transaction reference details so that receipts, prayer intentions, and booking schedules are recorded accurately.',
        ],
        bullets: [
          'Submitting fabricated UTR/reference numbers or misusing the receipt verification system is strictly prohibited.',
          'All text, photography, emblem artwork, and documentation published on maulaigrowhfoundation.com belong to Maulai Growh Foundation and may not be misused to impersonate the Foundation or solicit unauthorized funds.',
        ],
      },
      {
        id: 'governing-law',
        icon: 'scale',
        title: '5. Governing Law & Policy Updates',
        paragraphs: [
          'These terms are governed by the applicable laws of India, with jurisdiction in Ajmer, Rajasthan.',
          'We may update these Terms & Refund Policy periodically to keep our donor protections clear and current. Updates take effect when published on this page.',
        ],
      },
    ],
    contactTitle: 'Refund & Grievance Support Desk',
    contactDesc:
      'For any refund inquiry, duplicate transaction report, Deg rescheduling request, or clarification regarding these terms, contact our official Ajmer Sharif office:',
    orgName: 'Maulai Growh Foundation',
    address: 'Hotel Khwaja Mahal, Langar Khana Street, Ajmer Sharif Markaz, Rajasthan 305001, India',
    phoneLabel: 'Phone / WhatsApp',
    emailLabel: 'Official Email',
    backHome: 'Return to Home',
    privacyLinkLabel: 'View Privacy Policy',
    donateCta: 'Support Our Mission',
  },

  ur: {
    eyebrow: 'شفافیت، امانت اور معطی کا اطمینان',
    title: 'شرائط و ضوابط اور ریفنڈ پالیسی',
    subtitle:
      'مولائی گروہ فاؤنڈیشن کے ساتھ عطیات، مقدس دیگ و نیاز بکنگ، حسینی لنگر اسپانسرشپ، منسوخی اور رقم واپسی (ریفنڈ) کے واضح اصول۔',
    lastUpdatedLabel: 'آخری تجدید',
    lastUpdatedDate: 'دسمبر 2026',
    introNote:
      'یہ شرائط و ضوابط اور ریفنڈ پالیسی maulaigrowhfoundation.com کے تمام زائرین، معطیین اور اسپانسرز پر لاگو ہوتی ہے، جسے مولائی گروہ فاؤنڈیشن (اجمیر شریف، راجستھان، بھارت) کے تحت چلایا جاتا ہے۔',
    sections: [
      {
        id: 'voluntary-contributions',
        icon: 'heart',
        title: '1. رضاکارانہ عطیات اور فلاحی مقصد',
        paragraphs: [
          'مولائی گروہ فاؤنڈیشن کو پیش کیے جانے والے تمام عطیات، نذر و نیاز، حسینی لنگر اسپانسرشپ اور مقدس دیگ بکنگ مکمل طور پر رضاکارانہ ہیں اور اجمیر شریف میں خدمتِ خلق کے لیے وقف ہیں۔',
        ],
        bullets: [
          'ہر عطیہ صرف منتخب کردہ مقصد (حسینی لنگر، بڑی یا چھوٹی دیگ، جنرل نان ویج دیگ نیاز، غذائی امداد یا تعلیمی و سماجی فلاح) میں استعمال کیا جاتا ہے۔',
          'ہر مصدقہ عطیہ پر منفرد رسید نمبر کے ساتھ سرکاری ڈیجیٹل رسید جاری کی جاتی ہے جسے ویب سائٹ پر تصدیق کیا جا سکتا ہے۔',
          'فی الحال 80G ٹیکس استثنیٰ فعال نہیں ہے؛ تمام رسیدیں مولائی گروہ فاؤنڈیشن کے باضابطہ عطیہ ریکارڈ کے طور پر جاری کی جاتی ہیں۔',
        ],
      },
      {
        id: 'payments-and-verification',
        icon: 'card',
        title: '2. ادائیگی کے ذرائع اور رسید کی تصدیق',
        paragraphs: [
          IS_RAZORPAY_UI_ENABLED
            ? 'عطیات Razorpay (کارڈ، UPI، نیٹ بینکنگ، والیٹس)، براہِ راست UPI QR، بینک ٹرانسفر (IMPS/NEFT/RTGS) یا اجمیر شریف دفتر میں نقد جمع کرائے جا سکتے ہیں۔'
            : 'عطیات براہِ راست UPI QR، براہِ راست بینک ٹرانسفر (IMPS/NEFT/RTGS) یا اجمیر شریف دفتر میں نقد (Offline Cash) جمع کرائے جا سکتے ہیں۔',
        ],
        bullets: [
          ...(IS_RAZORPAY_UI_ENABLED
            ? ['Razorpay کے ذریعے آن لائن ادائیگیاں انکرپٹڈ تصدیق کے ساتھ فوراً مکمل اور رسید جاری ہو جاتی ہیں۔']
            : []),
          'براہِ راست UPI یا بینک ٹرانسفر کی تصدیق ہماری اکاؤنٹس ٹیم UTR / ٹرانزیکشن ریفرنس نمبر کی جانچ کے بعد کرتی ہے۔',
          'دفتر میں نقد ادائیگی کی بکنگ اجمیر شریف دفتر میں رقم کی وصولی اور تصدیق تک زیرِ التواء (Pending) رہتی ہے۔',
          'تمام رقوم بھارتی روپے (INR) میں واضح طور پر درج ہیں اور کوئی پوشیدہ فیس نہیں ہے۔',
        ],
      },
      {
        id: 'refund-cancellation',
        icon: 'refund',
        title: '3. منسوخی اور رقم واپسی (ریفنڈ) پالیسی',
        paragraphs: [
          'چونکہ عطیات اور نیاز کی رقم فوراً فلاحی انتظام اور اشیائے خوردونوش کی تیاری میں شامل ہو جاتی ہے، اس لیے استعمال ہو جانے کے بعد عطیہ عموماً ناقابلِ واپسی ہوتا ہے۔ تاہم درج ذیل صورتوں میں مکمل شفافیت اور امانت کا خیال رکھا جاتا ہے:',
        ],
        bullets: [
          'دوہری ادائیگی یا تکنیکی غلطی: اگر غلطی سے دو بار رقم کٹ گئی ہو یا کوئی تکنیکی خامی پیش آئی ہو تو 7 دن کے اندر رسید نمبر / UTR کے ساتھ ہمارے اجمیر شریف دفتر سے رابطہ کریں۔ تصدیق کے بعد 7 سے 10 کاروباری دنوں میں رقم اصل اکاؤنٹ میں واپس کر دی جائے گی۔',
          'مقدس دیگ بکنگ کی تاریخ میں تبدیلی یا منسوخی: اگر دیگ کی تیاری اور سامان کی خریداری سے پہلے تاریخ تبدیل یا منسوخ کرنی ہو تو مقررہ تاریخ سے کم از کم 48 گھنٹے قبل دفتر سے رابطہ فرمائیں۔',
          'حسینی لنگر 15 لاکھ ہدف کی امانت: اگر 10 محرم (یومِ عاشورہ) تک ₹15,00,000 کا ہدف مکمل نہ ہو سکے تو آپ کی مرضی کے مطابق آپ کا ہدیہ فاؤنڈیشن کی کسی اور فلاحی خدمت میں شامل کیا جائے گا یا مکمل رقم واپس کر دی جائے گی۔',
        ],
      },
      {
        id: 'website-use',
        icon: 'file',
        title: '4. ویب سائٹ کا درست استعمال',
        paragraphs: [
          'معطیین اور زائرین درست رابطہ اور ادائیگی کی تفصیلات فراہم کرنے کے پابند ہیں تاکہ رسیدیں اور دعائیہ درخواستیں درستگی کے ساتھ درج ہو سکیں۔',
        ],
        bullets: [
          'جعلی UTR نمبر درج کرنا یا رسید تصدیق نظام کا غلط استعمال سختی سے ممنوع ہے۔',
          'اس ویب سائٹ کا مواد، تصاویر اور لوگو مولائی گروہ فاؤنڈیشن کی ملکیت ہیں اور غیر مجاز چندہ جمع کرنے کے لیے ان کا استعمال ممنوع ہے۔',
        ],
      },
      {
        id: 'governing-law',
        icon: 'scale',
        title: '5. قانونی دائرہ اختیار اور پالیسی میں تجدید',
        paragraphs: [
          'یہ شرائط بھارت کے رائج قوانین کے تابع ہیں اور ان کا قانونی دائرہ اختیار اجمیر، راجستھان ہوگا۔',
          'شفافیت اور بہتری کے لیے ان شرائط میں وقتاً فوقتاً تجدید کی جا سکتی ہے، جو اسی صفحے پر شائع ہونے کے ساتھ نافذ العمل ہوگی۔',
        ],
      },
    ],
    contactTitle: 'ریفنڈ اور شکایت کے لیے رابطہ',
    contactDesc:
      'رقم واپسی، دوہری ادائیگی کی اطلاع، دیگ بکنگ کی تاریخ میں تبدیلی یا کسی بھی وضاحت کے لیے ہمارے اجمیر شریف دفتر سے رابطہ کریں:',
    orgName: 'مولائی گروہ فاؤنڈیشن',
    address: 'Hotel Khwaja Mahal, Langar Khana Street, Ajmer Sharif Markaz, Rajasthan 305001, India',
    phoneLabel: 'فون / واٹس ایپ',
    emailLabel: 'آفیشل ای میل',
    backHome: 'مرکزی صفحہ پر واپس جائیں',
    privacyLinkLabel: 'پرائیویسی پالیسی دیکھیں',
    donateCta: 'ہمارے مشن میں شامل ہوں',
  },

  hi: {
    eyebrow: 'पारदर्शिता, अमानत और दानकर्ता विश्वास',
    title: 'नियम, शर्तें एवं रिफंड नीति',
    subtitle:
      'मौलाई ग्रोह फाउंडेशन के साथ दान, पवित्र देग व नियाज़ बुकिंग, हुसैनी लंगर प्रायोजन, निरस्तीकरण (Cancellation) और रिफंड से जुड़े स्पष्ट नियम।',
    lastUpdatedLabel: 'अंतिम अद्यतन',
    lastUpdatedDate: 'दिसंबर 2026',
    introNote:
      'ये नियम व शर्तें और रिफंड नीति maulaigrowhfoundation.com के सभी आगंतुकों, दानकर्ताओं और प्रायोजकों पर लागू होती हैं, जिसका संचालन मौलाई ग्रोह फाउंडेशन, अजमेर शरीफ, राजस्थान, भारत द्वारा किया जाता है।',
    sections: [
      {
        id: 'voluntary-contributions',
        icon: 'heart',
        title: '1. स्वैच्छिक योगदान एवं धर्मार्थ उद्देश्य',
        paragraphs: [
          'मौलाई ग्रोह फाउंडेशन को दिए गए सभी दान, नज़्र-ओ-नियाज़, हुसैनी लंगर प्रायोजन और पवित्र देग बुकिंग पूर्णतः स्वैच्छिक हैं और अजमेर शरीफ में मानवता की सेवा (खिदमत-ए-ख़ल्क़) के लिए समर्पित हैं।',
        ],
        bullets: [
          'प्रत्येक योगदान केवल चुने गए उद्देश्य (हुसैनी लंगर, बड़ी/छोटी देग, जनरल नॉन-वेज देग नियाज़, भोजन वितरण, शिक्षा सहायता या जनकल्याण) में ही उपयोग किया जाता है।',
          'प्रत्येक सत्यापित योगदान पर एक अद्वितीय रसीद संख्या के साथ आधिकारिक डिजिटल रसीद जारी की जाती है, जिसे वेबसाइट पर सत्यापित किया जा सकता है।',
          'वर्तमान में 80G कर-छूट प्रमाणन सक्रिय नहीं है; सभी रसीदें मौलाई ग्रोह फाउंडेशन के आधिकारिक दान रिकॉर्ड के रूप में जारी की जाती हैं।',
        ],
      },
      {
        id: 'payments-and-verification',
        icon: 'card',
        title: '2. भुगतान माध्यम एवं रसीद सत्यापन',
        paragraphs: [
          IS_RAZORPAY_UI_ENABLED
            ? 'योगदान Razorpay (क्रेडिट/डेबिट कार्ड, UPI, नेट बैंकिंग, वॉलेट), सीधे UPI QR, बैंक ट्रांसफर (IMPS/NEFT/RTGS) या अजमेर शरीफ कार्यालय में नकद द्वारा किया जा सकता है।'
            : 'योगदान सीधे UPI QR, सीधे बैंक ट्रांसफर (IMPS/NEFT/RTGS) या हमारे अजमेर शरीफ कार्यालय में ऑफ़लाइन नकद द्वारा किया जा सकता है।',
        ],
        bullets: [
          ...(IS_RAZORPAY_UI_ENABLED
            ? ['Razorpay के माध्यम से ऑनलाइन भुगतान एन्क्रिप्टेड सत्यापन के साथ तुरंत पूर्ण होते हैं और तत्काल रसीद जारी होती है।']
            : []),
          'सीधे UPI और बैंक ट्रांसफर की पुष्टि हमारी अकाउंट्स टीम द्वारा UTR / ट्रांज़ैक्शन संदर्भ संख्या के सत्यापन के बाद की जाती है।',
          'अजमेर शरीफ कार्यालय में ऑफ़लाइन नकद आरक्षण तब तक लंबित रहता है जब तक कार्यालय में नकद प्राप्त कर सत्यापित न कर लिया जाए।',
          'सभी राशियाँ भारतीय रुपये (INR) में स्पष्ट रूप से दर्शाई गई हैं और वेबसाइट पर कोई छिपा हुआ शुल्क नहीं है।',
        ],
      },
      {
        id: 'refund-cancellation',
        icon: 'refund',
        title: '3. निरस्तीकरण (Cancellation) एवं रिफंड नीति',
        paragraphs: [
          'चूँकि दान और नियाज़ की राशि शीघ्र ही सामग्री व्यवस्था और जनकल्याण कार्यों में लगा दी जाती है, अतः उपयोग होने के बाद योगदान सामान्यतः गैर-वापसी योग्य होता है। हालांकि निम्नलिखित स्थितियों में पूर्ण पारदर्शिता के साथ सहायता की जाती है:',
        ],
        bullets: [
          'दोहरा भुगतान या तकनीकी त्रुटि: यदि गलती से दो बार राशि कट गई हो या तकनीकी त्रुटि हुई हो, तो लेन-देन के 7 दिनों के भीतर अपनी रसीद संख्या / Payment ID / UTR के साथ अजमेर शरीफ कार्यालय से संपर्क करें। सत्यापन के बाद 7–10 कार्य दिवसों में राशि मूल भुगतान माध्यम में वापस कर दी जाएगी।',
          'पवित्र देग बुकिंग में बदलाव या रद्दीकरण: यदि सामग्री खरीद और तैयारी शुरू होने से पहले तारीख बदलनी या बुकिंग रद्द करनी हो, तो कृपया निर्धारित तिथि से कम से कम 48 घंटे पहले कार्यालय से संपर्क करें।',
          'हुसैनी लंगर ₹15 लाख लक्ष्य आश्वासन: यदि 10 मुहर्रम (आशूरा) तक ₹15,00,000 का सामूहिक लक्ष्य पूरा नहीं हो पाता, तो आपकी इच्छा के अनुसार आपका योगदान मौलाई ग्रोह फाउंडेशन की किसी अन्य जनकल्याण सेवा में लगाया जाएगा या पूरी राशि वापस (रिफंड) कर दी जाएगी।',
        ],
      },
      {
        id: 'website-use',
        icon: 'file',
        title: '4. वेबसाइट उपयोग एवं सही जानकारी',
        paragraphs: [
          'आगंतुक और दानकर्ता सही संपर्क तथा लेन-देन संदर्भ विवरण देने के लिए सहमत होते हैं ताकि रसीद और दुआ/बुकिंग विवरण सटीक रूप से दर्ज हो सकें।',
        ],
        bullets: [
          'फर्जी UTR नंबर दर्ज करना या रसीद सत्यापन प्रणाली का दुरुपयोग करना सख्त वर्जित है।',
          'maulaigrowhfoundation.com पर प्रकाशित सभी सामग्री, फ़ोटो और प्रतीक चिह्न मौलाई ग्रोह फाउंडेशन की संपत्ति हैं और अनधिकृत चंदा एकत्र करने के लिए इनका उपयोग वर्जित है।',
        ],
      },
      {
        id: 'governing-law',
        icon: 'scale',
        title: '5. लागू कानून एवं नीति अद्यतन',
        paragraphs: [
          'ये शर्तें भारत के लागू कानूनों के अधीन हैं और इनका न्यायक्षेत्र अजमेर, राजस्थान होगा।',
          'पारदर्शिता बनाए रखने के लिए इन नियमों में समय-समय पर सुधार किया जा सकता है, जो इस पृष्ठ पर प्रकाशित होते ही प्रभावी होगा।',
        ],
      },
    ],
    contactTitle: 'रिफंड एवं सहायता संपर्क डेस्क',
    contactDesc:
      'रिफंड, दोहरे भुगतान की सूचना, देग बुकिंग तिथि परिवर्तन या किसी भी स्पष्टीकरण के लिए हमारे आधिकारिक अजमेर शरीफ कार्यालय से संपर्क करें:',
    orgName: 'मौलाई ग्रोह फाउंडेशन',
    address: 'होटल ख्वाजा महल, लंगर खाना स्ट्रीट, अजमेर शरीफ मरकज़, राजस्थान 305001, भारत',
    phoneLabel: 'फोन / व्हाट्सएप',
    emailLabel: 'आधिकारिक ईमेल',
    backHome: 'होमपेज पर वापस जाएं',
    privacyLinkLabel: 'गोपनीयता नीति देखें',
    donateCta: 'हमारे मिशन में सहयोग करें',
  },
};

function SectionIcon({ type }: { type: PolicySection['icon'] }) {
  switch (type) {
    case 'heart':
      return <HeartHandshake size={20} />;
    case 'card':
      return <CreditCard size={20} />;
    case 'refund':
      return <RefreshCcw size={20} />;
    case 'file':
      return <FileText size={20} />;
    case 'scale':
      return <Scale size={20} />;
  }
}

export function TermsRefundPolicy() {
  const { t, language } = useLanguage();
  const policyLang: 'en' | 'ur' | 'hi' = language === 'ur' || language === 'hi' ? language : 'en';
  const content = termsTranslations[policyLang] || termsTranslations.en;
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const bodyFont = isUrdu
    ? 'font-urdu leading-loose'
    : isHindi
      ? 'font-hindi leading-relaxed'
      : 'font-sans leading-relaxed';

  return (
    <div
      id="terms-refund-policy-page"
      dir={isUrdu ? 'rtl' : 'ltr'}
      className="relative bg-brand-black min-h-screen pt-28 md:pt-36 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-brand-gold/[0.06] blur-[120px] rounded-full" />

      <div className="relative z-10 max-w-4xl mx-auto">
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

          <h1 className={`text-3xl sm:text-4xl md:text-5xl text-white font-bold mb-4 ${t.fontClassSerif}`}>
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

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="bg-[#0e0d0a] border border-brand-gold/25 rounded-2xl p-6 sm:p-8 mb-8 shadow-[0_0_30px_rgba(0,0,0,0.45)]"
        >
          <p className={`text-gray-200 text-sm sm:text-base ${bodyFont}`}>{content.introNote}</p>
        </motion.div>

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
                <h2 className={`text-xl sm:text-2xl text-brand-gold font-bold pt-1 ${t.fontClassSerif}`}>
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
