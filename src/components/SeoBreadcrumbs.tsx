import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { getRouteSeo } from "../seo/seoConfig";
import { Language, useLanguage } from "../context/LanguageContext";

const BREADCRUMB_TRANSLATIONS: Record<string, { hi: string; ur: string }> = {
  // Breadcrumb items
  Home: { hi: "होम", ur: "مرکزی صفحہ" },
  About: { hi: "हमारे बारे में", ur: "ہمارے بارے میں" },
  "Hussaini Langar": { hi: "हुसैनी लंगर", ur: "حسینی لنگر" },
  "Sponsorship Form": { hi: "प्रायोजन फॉर्म", ur: "اسپانسرشپ فارم" },
  "Deg & Niyaz Services": { hi: "देग एवं नियाज़ सेवाएँ", ur: "دیگ اور نیاز خدمات" },
  "Deg Booking": { hi: "देग बुकिंग", ur: "دیگ بکنگ" },
  "Social Welfare": { hi: "समाज कल्याण", ur: "سماجی بہبود" },
  Contact: { hi: "संपर्क करें", ur: "رابطہ کریں" },
  "Khwaja Garib Nawaz Heritage": {
    hi: "ख्वाजा गरीब नवाज़ की विरासत",
    ur: "خواجہ غریب نوازؒ کی میراث",
  },
  Leadership: { hi: "नेतृत्व", ur: "قیادت" },
  "Chairman Message": { hi: "मुख्य संरक्षक का संदेश", ur: "سرپرستِ اعلیٰ کا پیغام" },
  Events: { hi: "कार्यक्रम", ur: "تقریبات" },
  Gallery: { hi: "गैलरी", ur: "گیلری" },
  "News & Updates": { hi: "समाचार और अपडेट", ur: "خبریں اور اپ ڈیٹس" },
  Donate: { hi: "दान करें", ur: "عطیات" },
  "Privacy Policy": { hi: "गोपनीयता नीति", ur: "رازداری کی پالیسی" },
  "Terms & Refund Policy": {
    hi: "नियम एवं रिफंड नीति",
    ur: "شرائط و ریفنڈ پالیسی",
  },

  // Related / Explore links
  "Hussaini Langar Ajmer": { hi: "हुसैनी लंगर अजमेर", ur: "حسینی لنگر اجمیر" },
  "Ajmer Deg & Niyaz Services": {
    hi: "अजमेर देग एवं नियाज़ सेवाएँ",
    ur: "اجمیر دیگ اور نیاز خدمات",
  },
  "Social Welfare in Ajmer": {
    hi: "अजमेर में समाज कल्याण",
    ur: "اجمیر میں سماجی بہبود",
  },
  "Contact Ajmer Office": {
    hi: "अजमेर कार्यालय से संपर्क करें",
    ur: "اجمیر دفتر سے رابطہ کریں",
  },
  "Hussaini Langar Sponsorship Form": {
    hi: "हुसैनी लंगर प्रायोजन फॉर्म",
    ur: "حسینی لنگر اسپانسرشپ فارم",
  },
  "Donate Now": { hi: "अभी दान करें", ur: "ابھی عطیہ کریں" },
  "About Hussaini Langar": {
    hi: "हुसैनी लंगर के बारे में",
    ur: "حسینی لنگر کے بارے میں",
  },
  "Ajmer Deg & Niyaz Booking": {
    hi: "अजमेर देग एवं नियाज़ बुकिंग",
    ur: "اجمیر دیگ اور نیاز بکنگ",
  },
  "General Donation": { hi: "सामान्य दान", ur: "عمومی عطیہ" },
  "Book Sacred Deg Niyaz": {
    hi: "पवित्र देग नियाज़ बुक करें",
    ur: "مقدس دیگ نیاز بک کریں",
  },
  "Deg & Niyaz Details": {
    hi: "देग एवं नियाज़ विवरण",
    ur: "دیگ اور نیاز کی تفصیلات",
  },
  "Hussaini Langar Form": { hi: "हुसैनी लंगर फॉर्म", ur: "حسینی لنگر فارم" },
  "About Maulai Growh Foundation": {
    hi: "मौलाई ग्रोह फाउंडेशन के बारे में",
    ur: "مولائی گروہ فاؤنڈیشن کے بارے میں",
  },
  "Support Our Mission": {
    hi: "हमारे मिशन का सहयोग करें",
    ur: "ہمارے مشن کی حمایت کریں",
  },
  "About the Foundation": {
    hi: "फाउंडेशन के बारे में",
    ur: "فاؤنڈیشن کے بارے میں",
  },
  "Leadership & Heritage": { hi: "नेतृत्व और विरासत", ur: "قیادت اور میراث" },
  "Photo & Video Gallery": {
    hi: "फ़ोटो और वीडियो गैलरी",
    ur: "تصاویر اور ویڈیو گیلری",
  },
};

const BREADCRUMB_UI_COPY: Record<
  Language,
  { ariaLabel: string; exploreLabel: string }
> = {
  en: { ariaLabel: "Breadcrumb", exploreLabel: "Explore:" },
  hi: { ariaLabel: "ब्रेडक्रम्ब नेविगेशन", exploreLabel: "और देखें:" },
  ur: { ariaLabel: "صفحہ راستہ", exploreLabel: "مزید دیکھیں:" },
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

