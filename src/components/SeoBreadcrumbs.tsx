import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { getRouteSeo } from "../seo/seoConfig";
import { Language, useLanguage } from "../context/LanguageContext";

const BREADCRUMB_TRANSLATIONS: Record<string, { hi: string; ur: string; ro: string }> = {
  // Breadcrumb items
  Home: { hi: "होम", ur: "مرکزی صفحہ", ro: "Home" },
  About: { hi: "हमारे बारे में", ur: "ہمارے بارے میں", ro: "Humare Baare Mein" },
  "Hussaini Langar": { hi: "हुसैनी लंगर", ur: "حسینی لنگر", ro: "Hussaini Langar" },
  "Sponsorship Form": { hi: "प्रायोजन फॉर्म", ur: "اسپانسرشپ فارم", ro: "Sponsorship Form" },
  "Deg & Niyaz Services": { hi: "देग एवं नियाज़ सेवाएँ", ur: "دیگ اور نیاز خدمات", ro: "Deg aur Niyaz Khidmat" },
  "Deg Booking": { hi: "देग बुकिंग", ur: "دیگ بکنگ", ro: "Deg Booking" },
  "Social Welfare": { hi: "समाज कल्याण", ur: "سماجی بہبود", ro: "Samaji Khidmat" },
  Contact: { hi: "संपर्क करें", ur: "رابطہ کریں", ro: "Rabta Karein" },
  "Khwaja Garib Nawaz Heritage": {
    hi: "ख्वाजा गरीब नवाज़ की विरासत",
    ur: "خواجہ غریب نوازؒ کی میراث",
    ro: "Khwaja Garib Nawaz (A.S.) Ki Virasat",
  },
  Leadership: { hi: "नेतृत्व", ur: "قیادت", ro: "Qiyadat aur Virasat" },
  "Chairman Message": { hi: "मुख्य संरक्षक का संदेश", ur: "سرپرستِ اعلیٰ کا پیغام", ro: "Chairman Ka Paigham" },
  Events: { hi: "कार्यक्रम", ur: "تقریبات", ro: "Taqreebat" },
  Gallery: { hi: "गैलरी", ur: "گیلری", ro: "Gallery" },
  "News & Updates": { hi: "समाचार और अपडेट", ur: "خبریں اور اپ ڈیٹس", ro: "Khabrein aur Updates" },
  Donate: { hi: "दान करें", ur: "عطیات", ro: "Taawun Karein" },
  "Privacy Policy": { hi: "गोपनीयता नीति", ur: "رازداری کی پالیسی", ro: "Privacy Policy" },
  "Terms & Refund Policy": {
    hi: "नियम एवं रिफंड नीति",
    ur: "شرائط و ریفنڈ پالیسی",
    ro: "Terms & Refund Policy",
  },

  // Related / Explore links
  "Hussaini Langar Ajmer": { hi: "हुसैनी लंगर अजमेर", ur: "حسینی لنگر اجمیر", ro: "Hussaini Langar Ajmer" },
  "Ajmer Deg & Niyaz Services": {
    hi: "अजमेर देग एवं नियाज़ सेवाएँ",
    ur: "اجمیر دیگ اور نیاز خدمات",
    ro: "Ajmer Deg aur Niyaz Khidmat",
  },
  "Social Welfare in Ajmer": {
    hi: "अजमेर में समाज कल्याण",
    ur: "اجمیر میں سماجی بہبود",
    ro: "Ajmer Mein Samaji Khidmat",
  },
  "Contact Ajmer Office": {
    hi: "अजमेर कार्यालय से संपर्क करें",
    ur: "اجمیر دفتر سے رابطہ کریں",
    ro: "Ajmer Office Se Rabta Karein",
  },
  "Hussaini Langar Sponsorship Form": {
    hi: "हुसैनी लंगर प्रायोजन फॉर्म",
    ur: "حسینی لنگر اسپانسرشپ فارم",
    ro: "Hussaini Langar Sponsorship Form",
  },
  "Donate Now": { hi: "अभी दान करें", ur: "ابھی عطیہ کریں", ro: "Abhi Taawun Karein" },
  "About Hussaini Langar": {
    hi: "हुसैनी लंगर के बारे में",
    ur: "حسینی لنگر کے بارے میں",
    ro: "Hussaini Langar Ke Baare Mein",
  },
  "Ajmer Deg & Niyaz Booking": {
    hi: "अजमेर देग एवं नियाज़ बुकिंग",
    ur: "اجمیر دیگ اور نیاز بکنگ",
    ro: "Ajmer Deg aur Niyaz Booking",
  },
  "General Donation": { hi: "सामान्य दान", ur: "عمومی عطیہ", ro: "Aam Taawun" },
  "Book Sacred Deg Niyaz": {
    hi: "पवित्र देग नियाज़ बुक करें",
    ur: "مقدس دیگ نیاز بک کریں",
    ro: "Shahi Deg Niyaz Book Karein",
  },
  "Deg & Niyaz Details": {
    hi: "देग एवं नियाज़ विवरण",
    ur: "دیگ اور نیاز کی تفصیلات",
    ro: "Deg aur Niyaz Tafseel",
  },
  "Hussaini Langar Form": { hi: "हुसैनी लंगर फॉर्म", ur: "حسینی لنگر فارم", ro: "Hussaini Langar Form" },
  "About Maulai Growh Foundation": {
    hi: "मौलाई ग्रोह फाउंडेशन के बारे में",
    ur: "مولائی گروہ فاؤنڈیشن کے بارے میں",
    ro: "Maulai Growh Foundation Ke Baare Mein",
  },
  "Support Our Mission": {
    hi: "हमारे मिशन का सहयोग करें",
    ur: "ہمارے مشن کی حمایت کریں",
    ro: "Humare Mission Ka Saath Dein",
  },
  "About the Foundation": {
    hi: "फाउंडेशन के बारे में",
    ur: "فاؤنڈیشن کے بارے میں",
    ro: "Foundation Ke Baare Mein",
  },
  "Leadership & Heritage": { hi: "नेतृत्व और विरासत", ur: "قیادت اور میراث", ro: "Qiyadat aur Virasat" },
  "Photo & Video Gallery": {
    hi: "फ़ोटो और वीडियो गैलरी",
    ur: "تصاویر اور ویڈیو گیلری",
    ro: "Photo aur Video Gallery",
  },
  "Ajmer Sharif Guides": {
    hi: "अजमेर शरीफ़ गाइड",
    ur: "اجمیر شریف گائیڈز",
    ro: "Ajmer Sharif Guides",
  },
  "Ajmer Sharif Dargah Guide": {
    hi: "अजमेर शरीफ़ दरगाह गाइड",
    ur: "اجمیر شریف درگاہ گائیڈ",
    ro: "Ajmer Sharif Dargah Guide",
  },
  "Khwaja Garib Nawaz & Urs Guide": {
    hi: "ख्वाजा ग़रीब नवाज़ व उर्स गाइड",
    ur: "خواجہ غریب نوازؒ و عرس گائیڈ",
    ro: "Khwaja Garib Nawaz aur Urs Guide",
  },
  "Bari & Chhoti Deg Guide": {
    hi: "बड़ी व छोटी देग गाइड",
    ur: "بڑی و چھوٹی دیگ گائیڈ",
    ro: "Bari aur Chhoti Deg Guide",
  },
  "Langar & Niyaz Guide": {
    hi: "लंगर व नियाज़ गाइड",
    ur: "لنگر و نیاز گائیڈ",
    ro: "Langar aur Niyaz Guide",
  },
  "Khuddam-e-Khwaja Contact": {
    hi: "खुद्दाम-ए-ख्वाजा संपर्क",
    ur: "خدامِ خواجہ رابطہ",
    ro: "Khuddam-e-Khwaja Rabta",
  },
};

const BREADCRUMB_UI_COPY: Record<
  Language,
  { ariaLabel: string; exploreLabel: string }
> = {
  en: { ariaLabel: "Breadcrumb", exploreLabel: "Explore:" },
  hi: { ariaLabel: "ब्रेडक्रम्ब नेविगेशन", exploreLabel: "और देखें:" },
  ur: { ariaLabel: "صفحہ راستہ", exploreLabel: "مزید دیکھیں:" },
  ro: { ariaLabel: "Safha Rasta", exploreLabel: "Aur Dekhein:" },
};

function translateBreadcrumbLabel(text: string, language: Language): string {
  if (language === "en") {
    return text;
  }
  return BREADCRUMB_TRANSLATIONS[text]?.[language] ?? text;
}

/**
 * Guarantees every indexable route has exactly one semantic <h1> at the top
 * of the main content region without modifying visual <h2> elements bound to
 * Focus Mode CSS selectors.
 */
export function SeoRouteHeading() {
  const { pathname } = useLocation();
  const seo = getRouteSeo(pathname);

  if (seo.hasOwnH1) {
    return null;
  }

  return <h1 className="sr-only">{seo.h1}</h1>;
}

/**
 * Renders an unobtrusive obsidian-and-gold breadcrumb trail and contextual
 * internal links above the footer on inner pages to strengthen site
 * architecture, crawlability, and BreadcrumbList parity.
 */
export function SeoBreadcrumbs() {
  const { pathname } = useLocation();
  const { language, t } = useLanguage();
  const seo = getRouteSeo(pathname);

  if (seo.breadcrumbs.length <= 1) {
    return null;
  }

  const isUrdu = language === "ur";
  const isHindi = language === "hi";
  const uiCopy = BREADCRUMB_UI_COPY[language];
  const SeparatorIcon = isUrdu ? ChevronLeft : ChevronRight;

  const containerTypography = isUrdu
    ? `${t.fontClassSans} text-[14px] leading-[1.9]`
    : isHindi
      ? "font-['Noto_Sans_Devanagari',system-ui,-apple-system,sans-serif] text-[13px] leading-[1.6]"
      : "text-xs";

  const itemTracking = isUrdu || isHindi ? "tracking-normal" : "tracking-wide";

  const exploreTypography = isUrdu
    ? "text-[13px] tracking-normal text-gray-400"
    : isHindi
      ? "text-[12px] tracking-normal text-gray-400"
      : "text-[11px] uppercase tracking-[0.18em] text-gray-500";

  return (
    <nav
      dir={t.dir}
      aria-label={uiCopy.ariaLabel}
      className="relative z-30 bg-[#050505] border-t border-brand-gold/15"
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 ${containerTypography}`}
      >
        <ol className="flex flex-wrap items-center gap-1.5 text-gray-400">
          {seo.breadcrumbs.map((crumb, idx) => {
            const isLast = idx === seo.breadcrumbs.length - 1;
            const localizedName = translateBreadcrumbLabel(crumb.name, language);
            return (
              <li key={crumb.path} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <SeparatorIcon
                    size={13}
                    aria-hidden="true"
                    className="text-brand-gold/50 shrink-0"
                  />
                )}
                {isLast ? (
                  <span
                    aria-current="page"
                    className={`text-brand-gold font-medium ${itemTracking}`}
                  >
                    {localizedName}
                  </span>
                ) : (
                  <Link
                    to={crumb.path}
                    className={`text-gray-400 hover:text-brand-gold transition-colors ${itemTracking}`}
                  >
                    {localizedName}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>

        {seo.relatedLinks.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className={exploreTypography}>{uiCopy.exploreLabel}</span>
            {seo.relatedLinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-gray-300 hover:text-brand-gold transition-colors ${itemTracking}`}
              >
                {translateBreadcrumbLabel(item.label, language)}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

