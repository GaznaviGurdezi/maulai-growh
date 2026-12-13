import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronDown, Phone, MessageCircle } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import {
  AJMER_GUIDES,
  AJMER_GUIDES_BY_SLUG,
  GUIDES_HUB_COPY,
  getGuideLangKey,
} from "../data/ajmerGuidesData";

interface AjmerGuidePageProps {
  slug: string;
}

export function AjmerGuidePage({ slug }: AjmerGuidePageProps) {
  const { language, t } = useLanguage();
  const langKey = getGuideLangKey(language);
  const hubCopy = GUIDES_HUB_COPY[langKey];
  const isUrdu = langKey === "ur";
  const isHindi = langKey === "hi";

  const guide = AJMER_GUIDES_BY_SLUG[slug] ?? AJMER_GUIDES[0];
  const content = guide[langKey];
  const relatedGuides = AJMER_GUIDES.filter((item) => item.slug !== guide.slug);

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [activeChapterId, setActiveChapterId] = useState<string>(
    content.chapters[0]?.id ?? ""
  );

  const headingFont = isUrdu
    ? `${t.fontClassSerif} leading-[1.65]`
    : isHindi
      ? `${t.fontClassSerif} leading-snug`
      : "font-serif tracking-tight leading-[1.18]";

  const bodyFont = isUrdu
    ? `${t.fontClassSans} leading-[2.1] text-[16.5px]`
    : isHindi
      ? `${t.fontClassSans} leading-[1.85] text-[16px]`
      : "font-sans leading-[1.8] text-[16px] tracking-[0.01em]";

  const handleChapterJump = (chapterId: string) => {
    setActiveChapterId(chapterId);
    const target = document.getElementById(chapterId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <article
      dir={t.dir}
      className="relative z-20 pt-28 sm:pt-32 pb-20 bg-[#050505] text-[#e6e1d6] min-h-screen"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Back Link */}
        <div className="mb-6">
          <Link
            to="/ajmer-sharif-guides"
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#b8ae9c] hover:text-[#d4af37] transition-colors"
          >
            <ArrowLeft size={15} className={isUrdu ? "rotate-180" : ""} aria-hidden="true" />
            <span>{hubCopy.allGuidesBackLabel}</span>
          </Link>
        </div>

        {/* Editorial Monograph Header */}
        <header className="pb-8 border-b border-[#d4af37]/20">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#b8ae9c] mb-4">
            <span className={guide.accentCrimson ? "text-[#ef4444] font-medium" : "text-[#d4af37] font-medium"}>
              {content.kicker}
            </span>
            <span aria-hidden="true">·</span>
            <span>{content.readingTime}</span>
          </div>

          <h1
            className={`text-[#f6efe0] text-[clamp(1.9rem,3.8vw,3.15rem)] font-bold text-balance max-w-4xl ${headingFont}`}
          >
            {content.title}
          </h1>

          <p className={`mt-5 text-[#c8c0b2] max-w-3xl ${bodyFont}`}>
            {content.subtitle}
          </p>

          {/* Operational Utility Ribbon (Definition List) */}
          <dl className="mt-8 pt-6 border-t border-[#d4af37]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {content.utilityFacts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-xs text-[#9e9687]">{fact.label}</dt>
                <dd className="mt-1 text-sm font-medium text-[#f0eadc] tabular-nums">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Framed Editorial Hero Figure */}
        <figure className="mt-8">
          <div className="relative aspect-[16/8.5] sm:aspect-[16/7.5] rounded-xl overflow-hidden border border-[#d4af37]/20 bg-gradient-to-br from-[#17130c] to-[#080705]">
            <img
              src={guide.image}
              alt={content.imageAlt}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </div>
          <figcaption className="mt-2.5 text-xs italic text-[#9e9687] font-serif">
            {content.imageCaption}
          </figcaption>
        </figure>

        {/* Asymmetric 70/30 Reading Canvas */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Main Editorial Reading Column (70% -> 8 cols, prose measure 65-75ch) */}
          <div className="lg:col-span-8 max-w-3xl space-y-12">
            {content.chapters.map((chapter, chapterIdx) => (
              <section
                key={chapter.id}
                id={chapter.id}
                className="scroll-mt-28 pb-10 border-b border-[#d4af37]/15 last:border-b-0"
              >
                <h2 className={`text-xl sm:text-2xl lg:text-[28px] font-bold text-[#f6efe0] text-balance mb-5 ${headingFont}`}>
                  <span className="font-mono text-sm text-[#d4af37]/85 mr-2.5 tabular-nums">
                    {chapter.indexLabel}.
                  </span>
                  {chapter.heading}
                </h2>

                <div className={`space-y-5 text-[#ddd6c8] ${bodyFont}`}>
                  {chapter.paragraphs.map((paragraph, pIdx) => (
                    <p
                      key={pIdx}
                      className={
                        chapterIdx === 0 && pIdx === 0 && !isUrdu && !isHindi
                          ? "first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-[#d4af37] first-letter:float-left first-letter:mr-3 first-letter:leading-none first-letter:mt-1"
                          : ""
                      }
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                {chapter.keyPoints && chapter.keyPoints.length > 0 && (
                  <ul className={`mt-6 space-y-3 pt-5 border-t border-[#d4af37]/10 text-[#d4cdc0] ${bodyFont}`}>
                    {chapter.keyPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1.5 w-1.5 rotate-45 bg-[#d4af37] shrink-0"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Reverent Editorial Pull Quote (Hairline top/bottom, NO left stripe) */}
            <blockquote className="my-10 py-8 border-y border-[#d4af37]/30 text-center px-4 sm:px-8">
              <p className={`text-xl sm:text-2xl italic text-[#f6efe0] text-balance ${headingFont}`}>
                “{content.pullQuote.text}”
              </p>
              <footer className="mt-4 text-xs text-[#d4af37]/90 tracking-wide">
                — {content.pullQuote.attribution}
              </footer>
            </blockquote>

            {/* Interactive Verified FAQ Accordion (1:1 parity with FAQPage JSON-LD) */}
            <section id="guide-faqs" className="scroll-mt-28 pt-4">
              <h2 className={`text-2xl sm:text-3xl font-bold text-[#f6efe0] text-balance ${headingFont}`}>
                {hubCopy.faqHeading}
              </h2>
              <p className={`mt-2 text-[#b8ae9c] text-sm ${bodyFont}`}>
                {hubCopy.faqSubheading}
              </p>

              <div className="mt-6 divide-y divide-[#d4af37]/20 border-y border-[#d4af37]/20">
                {content.faqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={faq.question} className="py-1">
                      <h3 className="m-0">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full py-4 flex items-center justify-between gap-4 text-start min-h-[48px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] rounded-sm"
                        >
                          <span className={`text-base sm:text-lg font-semibold text-[#f3ece0] ${headingFont}`}>
                            {faq.question}
                          </span>
                          <ChevronDown
                            size={18}
                            aria-hidden="true"
                            className={`text-[#d4af37] shrink-0 transition-transform duration-200 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      </h3>
                      <div
                        className={`overflow-hidden transition-opacity duration-200 ${
                          isOpen ? "pb-5 opacity-100" : "max-h-0 opacity-0"
                        }`}
                      >
                        <p className={`text-[#cfc7b8] ${bodyFont}`}>
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Sticky Right Margin Rail (30% -> 4 cols) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-8">
            {/* Chapter Navigation */}
            <nav
              aria-label={hubCopy.tableOfContentsLabel}
              className="bg-[#0d0c0a] border border-[#d4af37]/20 rounded-xl p-6"
            >
              <h2 className={`text-sm font-semibold text-[#d4af37] mb-4 ${headingFont}`}>
                {hubCopy.tableOfContentsLabel}
              </h2>
              <ol className="space-y-2.5">
                {content.chapters.map((chapter) => {
                  const isActive = activeChapterId === chapter.id;
                  return (
                    <li key={chapter.id}>
                      <button
                        type="button"
                        onClick={() => handleChapterJump(chapter.id)}
                        className={`w-full text-start text-sm py-1.5 transition-colors cursor-pointer flex items-baseline gap-2.5 ${
                          isActive
                            ? "text-[#f6efe0] font-semibold"
                            : "text-[#b8ae9c] hover:text-[#d4af37]"
                        }`}
                      >
                        <span className="font-mono text-xs text-[#d4af37]/75 tabular-nums shrink-0">
                          {chapter.indexLabel}.
                        </span>
                        <span>{chapter.heading}</span>
                      </button>
                    </li>
                  );
                })}
                <li>
                  <button
                    type="button"
                    onClick={() => handleChapterJump("guide-faqs")}
                    className={`w-full text-start text-sm py-1.5 transition-colors cursor-pointer flex items-baseline gap-2.5 ${
                      activeChapterId === "guide-faqs"
                        ? "text-[#f6efe0] font-semibold"
                        : "text-[#b8ae9c] hover:text-[#d4af37]"
                    }`}
                  >
                    <span className="font-mono text-xs text-[#d4af37]/75 tabular-nums shrink-0">
                      0{content.chapters.length + 1}.
                    </span>
                    <span>{hubCopy.faqHeading}</span>
                  </button>
                </li>
              </ol>
            </nav>

            {/* Official Ajmer Sharif Assistance & Action Card */}
            <div className="bg-[#0d0c0a] border border-[#d4af37]/25 rounded-xl p-6">
              <h2 className={`text-lg font-bold text-[#f6efe0] ${headingFont}`}>
                {hubCopy.assistanceTitle}
              </h2>
              <p className="mt-2.5 text-sm text-[#c8c0b2] leading-relaxed">
                {hubCopy.assistanceDesc}
              </p>

              <div className="mt-5 flex flex-col gap-3">
                <Link
                  to={content.primaryCta.to}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#d4af37] text-[#050505] font-semibold text-sm rounded-md hover:bg-[#e8ca64] transition-colors whitespace-nowrap"
                >
                  <span>{content.primaryCta.label}</span>
                  <ArrowRight size={15} className={isUrdu ? "rotate-180" : ""} aria-hidden="true" />
                </Link>

                <Link
                  to={content.secondaryCta.to}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] border border-[#d4af37]/40 text-[#f0eadc] font-medium text-sm rounded-md hover:border-[#d4af37] hover:text-[#d4af37] transition-colors whitespace-nowrap"
                >
                  <span>{content.secondaryCta.label}</span>
                </Link>

                <a
                  href="https://wa.me/919680872049"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] border border-[#2a2620] text-[#d4cdc0] text-sm rounded-md hover:border-[#d4af37]/50 hover:text-[#f6efe0] transition-colors whitespace-nowrap"
                >
                  <MessageCircle size={15} className="text-[#d4af37]" aria-hidden="true" />
                  <span>{hubCopy.whatsappCta}</span>
                </a>
              </div>

              <div className="mt-5 pt-4 border-t border-[#d4af37]/15 flex items-center gap-2 text-xs text-[#a8a090]">
                <Phone size={13} className="text-[#d4af37] shrink-0" aria-hidden="true" />
                <a href="tel:+919680872049" dir="ltr" className="hover:text-[#d4af37] tabular-nums">
                  +91 96808 72049
                </a>
              </div>
            </div>

            {/* Related Guides List */}
            <div className="pt-2">
              <h2 className={`text-sm font-semibold text-[#d4af37] mb-4 ${headingFont}`}>
                {hubCopy.relatedGuidesLabel}
              </h2>
              <ul className="divide-y divide-[#d4af37]/15 border-y border-[#d4af37]/15">
                {relatedGuides.map((rel) => (
                  <li key={rel.slug}>
                    <Link
                      to={rel.slug}
                      className="group py-3.5 flex items-start justify-between gap-3 text-sm text-[#d4cdc0] hover:text-[#d4af37] transition-colors"
                    >
                      <span>{rel[langKey].title}</span>
                      <ArrowRight
                        size={14}
                        aria-hidden="true"
                        className={`text-[#d4af37]/70 shrink-0 mt-1 ${isUrdu ? "rotate-180" : ""}`}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
