import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Phone, MapPin, BookOpen } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import {
  AJMER_GUIDES,
  GUIDES_HUB_COPY,
  getGuideLangKey,
  type GuideCategory,
} from "../data/ajmerGuidesData";

type FilterValue = "all" | GuideCategory;

export function AjmerGuidesHub() {
  const { language, t } = useLanguage();
  const langKey = getGuideLangKey(language);
  const copy = GUIDES_HUB_COPY[langKey];
  const isUrdu = langKey === "ur";
  const isHindi = langKey === "hi";

  const [activeCategory, setActiveCategory] = useState<FilterValue>("all");

  const filterOptions: { value: FilterValue; label: string }[] = [
    { value: "all", label: copy.filterAll },
    { value: "ziarat", label: copy.filterZiarat },
    { value: "khwaja", label: copy.filterKhwaja },
    { value: "deg", label: copy.filterDeg },
    { value: "langar", label: copy.filterLangar },
    { value: "khuddam", label: copy.filterKhuddam },
  ];

  const visibleGuides =
    activeCategory === "all"
      ? AJMER_GUIDES
      : AJMER_GUIDES.filter((g) => g.category === activeCategory);

  const leadGuide = visibleGuides[0] ?? AJMER_GUIDES[0];
  const secondaryGuides = visibleGuides.slice(1);

  const headingFont = isUrdu
    ? `${t.fontClassSerif} leading-[1.65]`
    : isHindi
      ? `${t.fontClassSerif} leading-snug`
      : "font-serif tracking-tight leading-[1.15]";

  const bodyFont = isUrdu
    ? `${t.fontClassSans} leading-[2.05] text-[16px]`
    : isHindi
      ? `${t.fontClassSans} leading-[1.8] text-[15.5px]`
      : "font-sans leading-[1.75] text-[15.5px] tracking-[0.01em]";

  return (
    <article
      dir={t.dir}
      className="relative z-20 pt-28 sm:pt-32 pb-20 bg-[#050505] text-[#e6e1d6] min-h-screen"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Masthead */}
        <header className="pb-10 border-b border-[#d4af37]/20">
          <p
            className={`text-[#d4af37]/85 mb-4 ${
              isUrdu
                ? "text-sm tracking-normal"
                : isHindi
                  ? "text-xs tracking-normal"
                  : "text-xs tracking-[0.18em] font-sans"
            }`}
          >
            {copy.kicker}
          </p>

          <h1
            className={`text-[#f6efe0] text-[clamp(2rem,4vw,3.35rem)] font-bold text-balance max-w-4xl ${headingFont}`}
          >
            {copy.title}
          </h1>

          <p className={`mt-5 text-[#c8c0b2] max-w-3xl ${bodyFont}`}>
            {copy.subtitle}
          </p>

          {/* Operational Utility Ribbon */}
          <dl className="mt-8 pt-6 border-t border-[#d4af37]/15 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin size={16} className="text-[#d4af37] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <dt className="text-[#9e9687] text-xs">{copy.utilityLocationLabel}</dt>
                <dd className="text-[#f0eadc] mt-0.5">{copy.utilityLocationValue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone size={16} className="text-[#d4af37] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <dt className="text-[#9e9687] text-xs">{copy.utilityHelplineLabel}</dt>
                <dd className="text-[#f0eadc] mt-0.5 tabular-nums" dir="ltr">
                  <a href="tel:+919680872049" className="hover:text-[#d4af37] transition-colors">
                    {copy.utilityHelplineValue}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <BookOpen size={16} className="text-[#d4af37] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <dt className="text-[#9e9687] text-xs">{copy.utilityFocusLabel}</dt>
                <dd className="text-[#f0eadc] mt-0.5">{copy.utilityFocusValue}</dd>
              </div>
            </div>
          </dl>
        </header>

        {/* Functional Topic Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter Ajmer Sharif Guides"
          className="mt-8 flex flex-wrap items-center gap-2 pb-2"
        >
          {filterOptions.map((opt) => {
            const isActive = activeCategory === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(opt.value)}
                className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-md border transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] ${
                  isActive
                    ? "bg-[#d4af37] text-[#050505] border-[#d4af37]"
                    : "bg-[#0d0c0a] text-[#cfc7b8] border-[#d4af37]/20 hover:border-[#d4af37]/60 hover:text-[#f6efe0]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Tier 1: Lead Featured Monograph (Asymmetric Split, items-stretch) */}
        {leadGuide && (
          <section className="mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#0d0c0a] border border-[#d4af37]/20 rounded-xl overflow-hidden">
              <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[380px] bg-gradient-to-br from-[#17130c] to-[#080705]">
                <img
                  src={leadGuide.image}
                  alt={leadGuide[langKey].imageAlt}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#b8ae9c]">
                    <span className="text-[#d4af37] font-medium">{copy.featuredLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadGuide[langKey].kicker}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadGuide[langKey].readingTime}</span>
                  </div>

                  <h2 className={`mt-4 text-2xl sm:text-3xl font-bold text-[#f6efe0] text-balance ${headingFont}`}>
                    <Link
                      to={leadGuide.slug}
                      className="hover:text-[#d4af37] transition-colors focus-visible:outline-none focus-visible:underline"
                    >
                      {leadGuide[langKey].title}
                    </Link>
                  </h2>

                  <p className={`mt-4 text-[#c8c0b2] ${bodyFont}`}>
                    {leadGuide[langKey].subtitle}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-[#d4af37]/15 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to={leadGuide.slug}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#d4af37] text-[#050505] font-semibold text-sm rounded-md hover:bg-[#e8ca64] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{copy.readGuideLabel}</span>
                    <ArrowRight size={16} className={isUrdu ? "rotate-180" : ""} aria-hidden="true" />
                  </Link>

                  <Link
                    to={leadGuide[langKey].primaryCta.to}
                    className="inline-flex items-center gap-1.5 text-sm text-[#d4af37] hover:text-[#f6efe0] transition-colors whitespace-nowrap"
                  >
                    <span>{leadGuide[langKey].primaryCta.label}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tier 2: Secondary Feature Grid */}
        {secondaryGuides.length > 0 && (
          <section className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            {secondaryGuides.map((guide) => {
              const content = guide[langKey];
              return (
                <div
                  key={guide.slug}
                  className="bg-[#0d0c0a] border border-[#d4af37]/20 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-200 hover:border-[#d4af37]/45"
                >
                  <div>
                    <Link
                      to={guide.slug}
                      className="block relative aspect-[16/10] bg-gradient-to-br from-[#17130c] to-[#080705] overflow-hidden"
                    >
                      <img
                        src={guide.image}
                        alt={content.imageAlt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    </Link>

                    <div className="p-6 sm:p-7">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#b8ae9c]">
                        <span className={guide.accentCrimson ? "text-[#ef4444]" : "text-[#d4af37]"}>
                          {content.kicker}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{content.readingTime}</span>
                      </div>

                      <h2 className={`mt-3 text-xl sm:text-2xl font-bold text-[#f6efe0] text-balance ${headingFont}`}>
                        <Link
                          to={guide.slug}
                          className="hover:text-[#d4af37] transition-colors"
                        >
                          {content.title}
                        </Link>
                      </h2>

                      <p className={`mt-3 text-[#c8c0b2] ${bodyFont}`}>
                        {content.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-[#d4af37]/15 flex items-center justify-between gap-4">
                    <Link
                      to={guide.slug}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#d4af37] hover:text-[#f6efe0] transition-colors whitespace-nowrap"
                    >
                      <span>{copy.readGuideLabel}</span>
                      <ArrowRight size={15} className={isUrdu ? "rotate-180" : ""} aria-hidden="true" />
                    </Link>
                    <Link
                      to={content.primaryCta.to}
                      className="text-xs text-[#a8a090] hover:text-[#d4af37] transition-colors whitespace-nowrap"
                    >
                      {content.primaryCta.label}
                    </Link>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Tier 3: Complete Reference Index (Always renders all 5 guides for full crawlability) */}
        <section className="mt-16 pt-12 border-t border-[#d4af37]/20">
          <h2 className={`text-xl sm:text-2xl font-bold text-[#f6efe0] mb-6 ${headingFont}`}>
            {copy.archiveHeading}
          </h2>

          <div className="divide-y divide-[#d4af37]/15 border-y border-[#d4af37]/15">
            {AJMER_GUIDES.map((guide) => {
              const content = guide[langKey];
              return (
                <Link
                  key={guide.slug}
                  to={guide.slug}
                  className="group py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#0d0c0a] px-3 -mx-3 rounded-md transition-colors"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono text-xs text-[#d4af37]/80 tabular-nums shrink-0">
                      {guide.orderNumber}.
                    </span>
                    <div className="min-w-0">
                      <h3 className={`text-base sm:text-lg font-semibold text-[#f0eadc] group-hover:text-[#d4af37] transition-colors ${headingFont}`}>
                        {content.title}
                      </h3>
                      <p className="text-xs text-[#9e9687] mt-1">
                        {content.kicker} · {content.readingTime}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#d4af37] whitespace-nowrap shrink-0">
                    {copy.readGuideLabel}
                    <ArrowRight size={14} className={isUrdu ? "rotate-180" : ""} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </article>
  );
}
