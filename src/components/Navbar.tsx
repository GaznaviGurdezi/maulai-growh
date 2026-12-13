import { useState, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { navbarTranslations } from "../context/NavbarTranslations";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Twitter,
  Facebook,
  Instagram,
  Youtube,
  MessageCircle,
  Search,
  Menu,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export function Navbar() {
  const { t, language } = useLanguage();
  const nt = navbarTranslations[language];
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [isDonateDropdownOpen, setIsDonateDropdownOpen] = useState(false);
  const [isMobileDonateOpen, setIsMobileDonateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          setIsScrolled((prev) => {
            if (!prev && currentY > 25) return true;
            if (prev && currentY < 15) return false;
            return prev;
          });
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = () => {
      setOpenDropdown(null);
      setIsDonateDropdownOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isScrolled) {
      setIsDonateDropdownOpen(false);
    }
  }, [isScrolled]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMobileDonateOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  const donatePortalOptions = [
    {
      name:
        language === "ur"
          ? "حسینی لنگر فارم"
          : language === "hi"
          ? "हुसैनी लंगर फॉर्म"
          : language === "ro"
          ? "Hussaini Langar Form"
          : "Hussaini Langar Form",
      subtitle:
        language === "ur"
          ? "10 محرم · اسپانسرشپ اور عطیہ"
          : language === "hi"
          ? "10 मुहर्रम · प्रायोजन एवं सहयोग"
          : language === "ro"
          ? "10 Muharram · Sponsorship aur Taawun"
          : "10th Muharram · Sponsorship & Contribution",
      href: "/hussaini-langar-portal",
    },
    {
      name:
        language === "ur"
          ? "دیگ عطیہ فارم"
          : language === "hi"
          ? "देग दान फॉर्म"
          : language === "ro"
          ? "Shahi Deg Niyaz Form"
          : "Deg Donation Form",
      subtitle:
        language === "ur"
          ? "مقدس دیگ نذر اور بکنگ"
          : language === "hi"
          ? "पवित्र देग नज़्र एवं बुकिंग"
          : language === "ro"
          ? "Muqaddas Deg Niyaz aur Booking"
          : "Sacred Deg Nazar & Booking",
      href: "/deg-booking",
    },
    {
      name:
        language === "ur"
          ? "عمومی عطیہ"
          : language === "hi"
          ? "सामान्य दान"
          : language === "ro"
          ? "Aam Taawun (Donation)"
          : "General Donation",
      subtitle: nt.navDonSub,
      href: "/donate",
    },
  ];

  const isCurrentPath = (path?: string) => {
    if (path === undefined || path === "#") return false;
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return location.pathname === normalizedPath;
  };

  const isActive = (path: string) => {
    return isCurrentPath(path)
      ? "text-brand-gold bg-[#d4af37]/10"
      : "text-gray-300 hover:text-brand-gold";
  };

  const isSectionActive = (item: { href: string; dropdown?: { href: string }[] }) => {
    if (isCurrentPath(item.href)) return true;
    if (item.dropdown) {
      return item.dropdown.some((sub) => isCurrentPath(sub.href));
    }
    return false;
  };

  const navLinks: Array<{
    name: string;
    href: string;
    dropdown?: Array<{ name: string; subtitle?: string; href: string }>;
  }> = [
    { name: nt.navHome, href: "/" },
    {
      name: nt.navAbout,
      href: "/about",
      dropdown: [
        { name: nt.navAboutSub1, href: "/about" },
        { name: nt.navAboutSub3, href: "/leadership" },
        { name: nt.navAboutSub4, href: "/chishty" },
      ],
    },
    {
      name: nt.navActivities,
      href: "/activities",
      dropdown: [
        { name: nt.navActDegs, href: "/activities" },
        { name: nt.navAct1, href: "/langar" },
      ],
    },

    {
      name: nt.navGallery,
      href: "/gallery",
    },
    {
      name: nt.navDonations,
      href: "/donate",
      dropdown: donatePortalOptions.map((opt) => ({
        name: opt.name,
        subtitle: opt.subtitle,
        href: opt.href,
      })),
    },

    { name: nt.navContact, href: "/contact" },
  ];

  // Flat array of links for search
  const allLinks = [
    ...navLinks.flatMap((link) => [
      ...(link.href !== undefined ? [{ name: link.name, href: link.href }] : []),
      ...(link.dropdown || []).map((sub) => ({ name: sub.name, href: sub.href })),
    ]),
    ...donatePortalOptions.map((opt) => ({ name: opt.name, href: opt.href })),
    { name: "Social Welfare & Mission", href: "/mission" },
  ];

  const searchResults = searchQuery
    ? allLinks.filter(
        (link, index, self) =>
          link.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          self.findIndex((other) => other.href === link.href && other.name === link.name) === index
      )
    : [];

  return (
    <>
      <motion.nav
        layout
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-50 flex flex-col"
      >
        <div 
          className={`absolute inset-0 transition-opacity duration-300 pointer-events-none -z-10 ${
            isScrolled || location.pathname !== "/"
              ? "bg-[#050505]/95 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.8)] border-b border-[#d4af37]/30 opacity-100"
              : "bg-gradient-to-b from-black/90 via-black/50 to-transparent opacity-100"
          }`}
        />
        <motion.div 
          layout
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className={`w-full max-w-[1600px] mx-auto flex px-3 sm:px-4 lg:px-8 py-2.5 sm:py-3 lg:py-4 gap-2 sm:gap-3 ${isScrolled ? "flex-row items-center justify-between" : "flex-row flex-nowrap lg:flex-wrap items-center justify-between"}`}
        >
          {/* Logo Section */}
          <motion.div 
            layout 
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={`flex items-center min-w-0 flex-1 lg:flex-initial ${isScrolled ? "order-1" : "order-1"}`}
          >
            <motion.div layout transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="min-w-0 max-w-full">
              <Link
                to="/"
                className="flex items-center gap-2 sm:gap-2.5 lg:gap-4 group min-w-0 max-w-full lg:shrink-0 relative z-10"
              >
                <div className={`relative flex-shrink-0 rounded-full border-2 border-brand-gold/60 shadow-[0_0_20px_rgba(212,175,55,0.3)] bg-black flex items-center justify-center overflow-hidden transition-all duration-500 ease-in-out ${isScrolled ? "w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12" : "w-9 h-9 min-[360px]:w-10 min-[360px]:h-10 sm:w-11 sm:h-11 min-[768px]:w-13 min-[768px]:h-13 lg:w-16 lg:h-16"}`}>
                  <img
                    src="/logo.png"
                    alt="Maulai Growh Foundation Ajmer Sharif Logo"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>
                <div className="flex flex-col min-w-0 transition-all duration-500 ease-in-out">
                  <span style={language === 'en' || language === 'ro' ? { fontFamily: 'Cinzel' } : {}} className={`font-bold bg-gradient-to-r from-[#d4af37] via-[#fff1a0] to-[#d4af37] text-transparent bg-clip-text tracking-[0.06em] sm:tracking-[0.08em] lg:tracking-widest leading-[1.18] block font-serif drop-shadow-md transition-all duration-500 ease-in-out ${isScrolled ? "text-[10px] min-[360px]:text-[11px] sm:text-[12.5px] min-[768px]:text-[15px] lg:text-lg xl:text-xl" : "text-[11px] min-[360px]:text-[12.5px] sm:text-[14px] min-[768px]:text-[16px] lg:text-xl xl:text-2xl"}`}>
                    <span className="block min-[768px]:inline whitespace-nowrap">MAULAI GROWH</span>
                    <span className="hidden min-[768px]:inline"> </span>
                    <span className="block min-[768px]:inline whitespace-nowrap">FOUNDATION</span>
                  </span>
                  <span className={`text-[#991b1b] font-bold tracking-[0.18em] sm:tracking-[0.22em] lg:tracking-[0.25em] font-sans uppercase whitespace-nowrap transition-all duration-500 ease-in-out ${isScrolled ? "text-[8.5px] min-[360px]:text-[9.5px] lg:text-[12px] xl:text-[14px]" : "text-[8.5px] min-[360px]:text-[9.5px] sm:text-[10px] lg:text-[15px] xl:text-[17px]"}`}>
                    Ajmer Sharif
                  </span>
                </div>
              </Link>
            </motion.div>

          </motion.div>
            
          {/* Right Area: Donate & Language */}
          <div 
             className={`flex items-center gap-1.5 sm:gap-2 min-[768px]:gap-3 shrink-0 order-2 relative z-30 ${isScrolled ? "lg:order-3" : "lg:order-2"}`}
          >
              <AnimatePresence initial={false}>
                {!isScrolled && (
                  <motion.div
                    initial={{ opacity: 0, width: 0, overflow: "hidden" }}
                    animate={{
                      opacity: 1,
                      width: "auto",
                      transitionEnd: { overflow: "visible" },
                    }}
                    exit={{ opacity: 0, width: 0, overflow: "hidden" }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center shrink-0 relative z-30"
                  >
                    <div className="flex items-center gap-1.5 sm:gap-2.5 min-[768px]:gap-4 lg:gap-6 shrink-0 lg:pr-1">
                      {/* Discreet Search Bar */}
                      <div className="hidden lg:flex items-center relative group/search">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                          <Search size={13} className="text-[#d4af37]/60 group-focus-within/search:text-[#d4af37] transition-colors" />
                        </div>
                        <input
                          type="text"
                          aria-label="Search Maulai Growh Foundation pages"
                          placeholder={language === "ur" ? "تلاش کریں..." : language === "hi" ? "खोजें..." : language === "ro" ? "Talaash karein..." : "Search..."}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onFocus={() => setIsSearchFocused(true)}
                          onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && searchResults.length > 0) {
                              const href = searchResults[0].href;
                              if (href !== undefined && href !== "#") {
                                navigate(href);
                              }
                              setIsSearchFocused(false);
                              setSearchQuery("");
                            }
                          }}
                          className="w-[120px] focus:w-[180px] xl:w-[160px] xl:focus:w-[220px] transition-all duration-300 bg-black/40 border border-[#d4af37]/20 hover:border-[#d4af37]/40 rounded-[2px] text-[10px] text-gray-300 placeholder-[#d4af37]/40 py-1.5 pl-8 pr-3 focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37]/30 font-sans backdrop-blur-sm"
                        />
                        
                        {/* Search Results Dropdown */}
                        <AnimatePresence>
                          {isSearchFocused && searchQuery && (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="absolute top-full right-0 mt-2 w-[240px] bg-[#0a0a0a]/95 backdrop-blur-xl border border-[#d4af37]/30 shadow-[0_20px_40px_rgba(0,0,0,0.8)] overflow-hidden rounded-[4px] z-50 rounded-b-[4px]"
                            >
                              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#d4af37] via-[#fff1a0] to-[#d4af37]"></div>
                              
                              <div className="max-h-[300px] overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-black/20 [&::-webkit-scrollbar-thumb]:bg-[#d4af37]/30 hover:[&::-webkit-scrollbar-thumb]:bg-[#d4af37]/50 py-2">
                                {searchResults.length > 0 ? (
                                  searchResults.map((result, idx) => (
                                    <Link
                                      key={idx}
                                      to={result.href}
                                      onClick={() => {
                                        setIsSearchFocused(false);
                                        setSearchQuery("");
                                      }}
                                      className="group/result flex items-center px-4 py-2.5 text-[10px] uppercase tracking-[0.1em] text-gray-400 hover:text-brand-gold transition-all duration-300 hover:bg-[#d4af37]/10"
                                    >
                                      <Search size={10} className="mr-2 opacity-50 group-hover/result:opacity-100" />
                                      <span className="font-sans font-medium">{result.name}</span>
                                    </Link>
                                  ))
                                ) : (
                                  <div className="px-4 py-4 text-[10px] text-gray-500 font-sans text-center">
                                    No results found
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div
                        className="relative shrink-0"
                        onMouseEnter={() =>
                          window.innerWidth >= 1024 && setIsDonateDropdownOpen(true)
                        }
                        onMouseLeave={() =>
                          window.innerWidth >= 1024 && setIsDonateDropdownOpen(false)
                        }
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-haspopup="menu"
                          aria-expanded={isDonateDropdownOpen}
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsDonateDropdownOpen((prev) => !prev);
                          }}
                          className={`flex relative overflow-hidden group px-2 min-[360px]:px-2.5 sm:px-3.5 min-[768px]:px-5 lg:px-6 py-1.5 sm:py-2 lg:py-2.5 items-center justify-center gap-1 sm:gap-1.5 rounded-[2px] shrink-0 cursor-pointer ${
                            isDonateDropdownOpen ? "z-[61]" : ""
                          }`}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-[#8a6d21] to-[#d4af37] opacity-80 group-hover:opacity-100 transition-opacity duration-300"></div>
                          <div className="absolute inset-[1px] bg-[#111] group-hover:bg-transparent transition-colors duration-300"></div>
                          <div className="absolute inset-0 opacity-0 group-hover:opacity-30 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] transition-opacity duration-500"></div>
                          <span className="relative z-10 text-[8.5px] min-[360px]:text-[9.5px] sm:text-[10px] lg:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.14em] lg:tracking-[0.2em] font-bold text-brand-gold group-hover:text-black transition-colors duration-300 whitespace-nowrap">
                            Donate Now
                          </span>
                          <ChevronDown
                            size={12}
                            className={`relative z-10 text-brand-gold group-hover:text-black transition-transform duration-300 shrink-0 ${
                              isDonateDropdownOpen ? "rotate-180" : ""
                            }`}
                          />
                          <div className="absolute inset-0 shadow-[0_0_25px_rgba(212,175,55,0.2)] group-hover:shadow-[0_0_35px_rgba(212,175,55,0.7)] transition-shadow duration-500 mix-blend-screen pointer-events-none"></div>
                        </button>

                        <AnimatePresence>
                          {isDonateDropdownOpen && (
                            <motion.div
                              key="donate-mobile-backdrop"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.18 }}
                              onClick={() => setIsDonateDropdownOpen(false)}
                              className="sm:hidden fixed inset-0 bg-black/55 backdrop-blur-[2px] z-[55]"
                              aria-hidden="true"
                            />
                          )}
                          {isDonateDropdownOpen && (
                            <motion.div
                              key="donate-dropdown-panel"
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 8 }}
                              transition={{ duration: 0.2, ease: "easeOut" }}
                              dir={language === "ur" ? "rtl" : "ltr"}
                              className="max-sm:fixed max-sm:left-3 max-sm:right-3 max-sm:top-[70px] max-sm:pt-0 max-sm:min-w-0 max-sm:max-w-none sm:absolute sm:top-full sm:right-0 sm:pt-2.5 sm:min-w-[300px] min-[1025px]:min-w-[345px] sm:max-w-[90vw] z-[60]"
                            >
                              <div className="relative bg-[#0a0a0a]/[0.98] sm:bg-[#0a0a0a]/95 backdrop-blur-2xl border border-[#d4af37]/40 sm:border-[#d4af37]/30 shadow-[0_20px_50px_rgba(0,0,0,0.92)] sm:shadow-[0_16px_40px_rgba(0,0,0,0.85)] overflow-hidden rounded-xl sm:rounded-[4px]">
                                <div className="absolute top-0 left-0 w-full h-[1.5px] sm:h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/90 sm:via-[#d4af37]/80 to-transparent shadow-[0_0_12px_rgba(212,175,55,0.8)]"></div>
                                <div
                                  className={`absolute inset-0 ${
                                    language === "ur"
                                      ? "bg-gradient-to-bl"
                                      : "bg-gradient-to-br"
                                  } from-[#d4af37]/10 to-transparent pointer-events-none opacity-60`}
                                ></div>
                                <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] pointer-events-none"></div>

                                {/* Mobile-only compact header bar */}
                                <div className="sm:hidden relative flex items-center justify-between px-4 py-2.5 border-b border-[#d4af37]/20 bg-[#d4af37]/[0.06]">
                                  <span
                                    className={`text-[#d4af37] font-semibold ${
                                      language === "ur"
                                        ? "font-['Lora','Noto_Naskh_Arabic',serif] text-[15px] tracking-normal"
                                        : language === "hi"
                                        ? "text-[13px] tracking-normal"
                                        : "text-[11px] uppercase tracking-[0.18em]"
                                    }`}
                                  >
                                    {language === "ur"
                                      ? "عطیہ اور نذر کے اختیارات"
                                      : language === "hi"
                                      ? "दान और सहयोग विकल्प"
                                      : language === "ro"
                                      ? "Taawun aur Niyaz ke Options"
                                      : "Select Donation Portal"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setIsDonateDropdownOpen(false)}
                                    aria-label="Close donate menu"
                                    className="flex items-center justify-center w-7 h-7 rounded-lg border border-[#d4af37]/25 bg-black/50 text-[#d4af37] active:scale-95 transition-transform"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>

                                <div className="relative p-2 sm:p-0 sm:py-2 space-y-1.5 sm:space-y-0">
                                  {donatePortalOptions.map((option) => {
                                    const activeOption = isCurrentPath(option.href);
                                    const MobileArrow = language === "ur" ? ChevronLeft : ChevronRight;
                                    return (
                                      <Link
                                        key={option.href}
                                        to={option.href}
                                        onClick={() => {
                                          setIsDonateDropdownOpen(false);
                                        }}
                                        className={`group/don w-full flex items-center sm:items-start justify-between gap-2.5 sm:gap-0 transition-all duration-300 relative overflow-hidden cursor-pointer rounded-lg sm:rounded-none border sm:border-0 sm:border-b sm:border-[#d4af37]/10 sm:last:border-b-0 active:scale-[0.99] sm:active:scale-100 ${
                                          activeOption
                                            ? "bg-[#d4af37]/15 border-[#d4af37]/45 text-[#f3e5ab] sm:bg-[#d4af37]/10 sm:text-[#d4af37]"
                                            : "bg-white/[0.03] border-[#d4af37]/15 sm:bg-transparent text-gray-100 sm:text-gray-200 hover:text-[#d4af37] active:bg-[#d4af37]/15"
                                        } ${
                                          language === "ur"
                                            ? "px-3.5 py-3 sm:px-5 sm:py-3 text-right"
                                            : "px-3.5 py-3 sm:px-5 sm:py-3.5 text-left"
                                        }`}
                                      >
                                        <div
                                          className={`hidden sm:block absolute ${
                                            language === "ur" ? "right-0" : "left-0"
                                          } top-0 bottom-0 w-[2px] bg-[#d4af37] scale-y-0 group-hover/don:scale-y-100 transition-transform duration-300 origin-center`}
                                        ></div>
                                        <div
                                          className={`absolute inset-0 ${
                                            language === "ur"
                                              ? "bg-gradient-to-l"
                                              : "bg-gradient-to-r"
                                          } from-[#d4af37]/15 via-[#d4af37]/5 to-transparent opacity-0 group-hover/don:opacity-100 transition-opacity duration-300 pointer-events-none`}
                                        ></div>

                                        <div className="flex items-start min-w-0 flex-1">
                                          <div
                                            className={`relative w-2 h-2 sm:w-1.5 sm:h-1.5 mt-1.5 ${
                                              language === "ur" ? "ml-3 sm:ml-3.5" : "mr-3 sm:mr-3.5"
                                            } flex-shrink-0`}
                                          >
                                            <div
                                              className={`absolute inset-0 rotate-45 border transition-colors duration-300 ${
                                                activeOption
                                                  ? "border-[#d4af37] bg-[#d4af37]"
                                                  : "border-[#d4af37]/60 sm:border-[#d4af37]/50 group-hover/don:border-[#d4af37] group-hover/don:bg-[#d4af37]"
                                              }`}
                                            ></div>
                                          </div>

                                          <div
                                            className={`relative z-10 flex flex-col min-w-0 transition-transform duration-300 ${
                                              language === "ur"
                                                ? "sm:group-hover/don:-translate-x-1"
                                                : "sm:group-hover/don:translate-x-1"
                                            }`}
                                          >
                                            <span
                                              className={`font-semibold leading-snug ${
                                                language === "ur"
                                                  ? "font-['Lora','Noto_Naskh_Arabic',serif] font-normal text-[17px] sm:text-[16px] min-[1025px]:text-[19px] tracking-normal leading-[1.5]"
                                                  : language === "hi"
                                                  ? "font-sans text-[14.5px] sm:text-[13px] min-[1025px]:text-[15px] tracking-normal"
                                                  : "font-sans text-[13px] sm:text-[12px] min-[1025px]:text-[15px] uppercase tracking-[0.08em] sm:tracking-[0.1em]"
                                              }`}
                                            >
                                              {option.name}
                                            </span>
                                            <span
                                              className={`text-gray-400 group-hover/don:text-gray-300 mt-0.5 leading-snug ${
                                                language === "ur"
                                                  ? "font-['Jameel_Noori_Nastaleeq','Noto_Nastaliq_Urdu','Noto_Naskh_Arabic',serif] text-[15.5px] sm:text-[13px] min-[1025px]:text-[15px] tracking-normal leading-[1.7]"
                                                  : language === "hi"
                                                  ? "text-[12px] sm:text-[11px] min-[1025px]:text-[14px] tracking-normal"
                                                  : "text-[11.5px] sm:text-[11px] min-[1025px]:text-[14px]"
                                              }`}
                                            >
                                              {option.subtitle}
                                            </span>
                                          </div>
                                        </div>

                                        <MobileArrow
                                          size={16}
                                          className="sm:hidden relative z-10 text-[#d4af37]/70 shrink-0"
                                        />
                                      </Link>
                                    );
                                  })}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="hidden sm:block shrink-0">
                <LanguageSwitcher inNavbar={true} />
              </div>

              {/* Mobile Animated Language Toggle: appears with smooth animation when scrolling down */}
              <AnimatePresence initial={false}>
                {isScrolled && (
                  <motion.div
                    key="mobile-nav-lang-toggle"
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ 
                      opacity: 1, 
                      width: "auto",
                      transitionEnd: { overflow: "visible" }
                    }}
                    exit={{ opacity: 0, width: 0, overflow: "hidden" }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden flex sm:hidden items-center shrink-0 relative z-50"
                  >
                    <div className="shrink-0 px-1 relative z-50">
                      <LanguageSwitcher inNavbar={true} mobile={true} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Hamburger Button for Mobile */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle Navigation Menu"
                className="flex lg:hidden items-center justify-center text-brand-gold w-8 h-8 sm:w-9 sm:h-9 min-[768px]:w-10 min-[768px]:h-10 border border-[#d4af37]/30 rounded-[2px] transition-colors z-50 relative ml-0.5 sm:ml-1 min-[768px]:ml-2 bg-black/50 backdrop-blur-sm shrink-0"
              >
                {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
          </div>

          {/* Nav Sections */}
          <motion.div 
            layout 
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={`hidden lg:flex ${isScrolled ? "order-2 flex-1 items-center px-4 lg:px-8" : "order-3 w-full pt-2 lg:pt-4 pb-1 relative items-center"}`}
          >
            <motion.ul 
              layout 
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={`flex flex-wrap ${isScrolled ? "justify-between w-full gap-x-2" : "items-center justify-center gap-x-3 md:gap-x-6 lg:gap-x-8 xl:gap-x-10 gap-y-3 w-full"}`}
            >
              {navLinks.map((item, index) => (
                <motion.li 
                  layout
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  key={index}
                  className="relative group flex items-center py-2"
                  onMouseEnter={() =>
                    window.innerWidth >= 1024 && setOpenDropdown(index)
                  }
                  onMouseLeave={() =>
                    window.innerWidth >= 1024 && setOpenDropdown(null)
                  }
                >
                  <Link
                    to={item.href}
                    onClick={(e) => {
                      if (item.dropdown && window.innerWidth < 1024) {
                        e.preventDefault();
                        e.stopPropagation();
                        setOpenDropdown(openDropdown === index ? null : index);
                      } else {
                        setOpenDropdown(null);
                      }
                    }}
                    className={`flex items-center gap-1 font-sans font-semibold text-[10px] md:text-[14px] lg:text-[15px] py-1 tracking-widest uppercase rounded whitespace-nowrap ${
                      isCurrentPath(item.href)
                        ? "text-brand-gold"
                        : "text-gray-200 group-hover:text-brand-gold transition-colors duration-300"
                    }`}
                    style={language === 'ur' ? { fontSize: '19px' } : undefined}
                  >
                    {item.name}
                    {item.dropdown && (
                      <ChevronDown
                        size={12}
                        className={`transition-transform duration-300 text-[#991b1b] group-hover:text-brand-gold ${
                          openDropdown === index ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </Link>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {item.dropdown && openDropdown === index && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        dir={language === "ur" ? "rtl" : "ltr"}
                        className={`absolute top-full ${language === "ur" ? "right-0 min-w-[270px]" : "left-0 min-w-[280px]"} max-w-[95vw] z-50 flex flex-col pt-3 max-lg:left-1/2 max-lg:right-auto max-lg:-translate-x-1/2`}
                      >
                        <div className="relative bg-[#0a0a0a]/85 backdrop-blur-2xl border border-[#d4af37]/20 shadow-[0_8px_32px_rgba(0,0,0,0.6)] overflow-hidden rounded-[4px]">
                          {/* Glow Accent Line */}
                          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/80 to-transparent shadow-[0_0_12px_rgba(212,175,55,0.8)]"></div>
                          
                          {/* Ambient Background Glow */}
                          <div className={`absolute inset-0 ${language === "ur" ? "bg-gradient-to-bl" : "bg-gradient-to-br"} from-[#d4af37]/10 to-transparent pointer-events-none opacity-50`}></div>
                          <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] pointer-events-none"></div>
                          
                          <div className={`relative ${language === "ur" ? "py-2.5" : "py-3"}`}>
                            {item.dropdown.map((sub, sIdx) => (
                              <Link
                                key={sIdx}
                                to={sub.href}
                                onClick={() => {
                                  setOpenDropdown(null);
                                }}
                                className={`group/link flex items-center text-gray-200 hover:text-[#d4af37] transition-all duration-300 relative overflow-hidden ${
                                  language === "ur"
                                    ? "px-5 py-3 text-right text-[17px] leading-[1.7] normal-case tracking-normal"
                                    : "px-6 py-3.5 text-[11px] md:text-[12px] lg:text-[13px] uppercase tracking-[0.1em]"
                                }`}
                              >
                                {/* Animated Active Indicator Line */}
                                <div className={`absolute ${language === "ur" ? "right-0" : "left-0"} top-0 bottom-0 w-[2px] bg-[#d4af37] scale-y-0 group-hover/link:scale-y-100 transition-transform duration-300 origin-center`}></div>
                                
                                {/* Hover Glow Behind Item */}
                                <div className={`absolute inset-0 ${language === "ur" ? "bg-gradient-to-l" : "bg-gradient-to-r"} from-[#d4af37]/15 via-[#d4af37]/5 to-transparent opacity-0 group-hover/link:opacity-100 transition-opacity duration-300 pointer-events-none`}></div>

                                {/* Stylized Diamond Icon */}
                                <div className={`relative w-1.5 h-1.5 ${language === "ur" ? "ml-3.5" : "mr-4"} flex-shrink-0`}>
                                  <div className="absolute inset-0 rotate-45 border border-[#d4af37]/40 group-hover/link:border-[#d4af37] group-hover/link:bg-[#d4af37] transition-colors duration-300 shadow-[0_0_0_rgba(212,175,55,0)] group-hover/link:shadow-[0_0_8px_rgba(212,175,55,0.8)]"></div>
                                </div>
                                
                                <div
                                  className={`relative z-10 flex flex-col min-w-0 transition-transform duration-300 ${
                                    language === "ur"
                                      ? "group-hover/link:-translate-x-1.5"
                                      : "group-hover/link:translate-x-1.5"
                                  }`}
                                >
                                  <span
                                    className={`whitespace-nowrap font-semibold ${
                                      language === "ur"
                                        ? "font-['Noto_Naskh_Arabic','Noto_Nastaliq_Urdu',serif] tracking-normal"
                                        : "font-sans"
                                    }`}
                                  >
                                    {sub.name}
                                  </span>
                                  {sub.subtitle && (
                                    <span
                                      className={`text-gray-400 group-hover/link:text-gray-300 mt-0.5 normal-case tracking-normal font-normal ${
                                        language === "ur"
                                          ? "font-['Jameel_Noori_Nastaleeq','Noto_Nastaliq_Urdu','Noto_Naskh_Arabic',serif] text-[14px] leading-[1.6]"
                                          : "text-[11px] leading-snug"
                                      }`}
                                    >
                                      {sub.subtitle}
                                    </span>
                                  )}
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              ))}
            </motion.ul>

            <AnimatePresence>
              {!isScrolled && (
                <motion.div
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="hidden min-[1025px]:flex items-center gap-2.5 absolute right-0 top-0 bottom-0 pt-2 lg:pt-4 pb-1"
                >
                  <span aria-hidden="true" className="hidden 2xl:block w-1.5 h-1.5 rotate-45 border border-[#d4af37]/60 bg-[#d4af37]/20 shrink-0" />
                  <div className="flex items-center p-[3px] rounded-[4px] bg-[#0a0906]/90 border border-[#d4af37]/30 shadow-[0_8px_24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(243,229,171,0.14)] backdrop-blur-md">
                    <a
                      href="https://www.instagram.com/maulai_growh"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      title="Instagram"
                      className="group/ig relative overflow-hidden flex items-center justify-center w-[36px] h-[36px] rounded-[3px] text-gray-200 hover:text-black transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#d4af37]"
                    >
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#b58d2c] via-[#f3e5ab] to-[#d4af37] opacity-0 group-hover/ig:opacity-100 transition-opacity duration-200" />
                      <Instagram size={17} className="relative z-10 text-[#d4af37] group-hover/ig:text-black transition-colors duration-200 shrink-0" />
                    </a>

                    <span aria-hidden="true" className="w-[1px] h-5 bg-[#d4af37]/25 mx-0.5 shrink-0" />

                    <a
                      href="https://youtube.com/@maulai_growh"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                      title="YouTube"
                      className="group/yt relative overflow-hidden flex items-center justify-center w-[36px] h-[36px] rounded-[3px] text-gray-200 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#d4af37]"
                    >
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#991b1b] to-[#b91c1c] opacity-0 group-hover/yt:opacity-100 transition-opacity duration-200" />
                      <Youtube size={18} className="relative z-10 text-[#d4af37] group-hover/yt:text-white transition-colors duration-200 shrink-0" />
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Mobile & Tablet Sections Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="lg:hidden nav-sections-drawer bg-[#0a0a0a]/95 backdrop-blur-3xl border-b border-[#d4af37]/30 overflow-hidden shadow-2xl relative z-40"
            >
              <div
                dir={language === "ur" ? "rtl" : "ltr"}
                className="nav-sections-panel px-4 py-4 md:px-8 md:py-6 max-h-[82dvh] overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-black/20 [&::-webkit-scrollbar-thumb]:bg-[#d4af37]/35"
              >
                {/* Header strip: quiet section title + quick social channels */}
                <div className="nav-sections-header flex items-center justify-between gap-3">
                  <span className="nav-sections-eyebrow">
                    {language === "ur"
                      ? "شعبہ جات"
                      : language === "hi"
                      ? "अनुभाग"
                      : language === "ro"
                      ? "Hisse (Sections)"
                      : "Sections"}
                  </span>
                  <div className="nav-sections-socials flex items-center gap-2">
                    <a
                      href="https://www.instagram.com/maulai_growh"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      title="Instagram"
                      className="nav-sections-social-btn"
                    >
                      <Instagram size={16} />
                    </a>
                    <a
                      href="https://youtube.com/@maulai_growh"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                      title="YouTube"
                      className="nav-sections-social-btn nav-sections-social-btn-yt"
                    >
                      <Youtube size={17} />
                    </a>
                  </div>
                </div>

                {/* Primary Sections List (1-col Mobile App Cards / 2-col Tablet Editorial Grid) */}
                <ul className="nav-sections-list">
                  {navLinks.map((item, index) => {
                    const activeSection = isSectionActive(item);
                    const isExpanded = Boolean(item.dropdown && openDropdown === index);
                    const DirectionArrow = language === "ur" ? ChevronLeft : ChevronRight;

                    return (
                      <li
                        key={index}
                        className={`nav-sections-item ${
                          activeSection ? "nav-sections-item-active" : ""
                        } ${isExpanded ? "nav-sections-item-open" : ""}`}
                      >
                        <div className="nav-sections-row">
                          <Link
                            to={item.href}
                            onClick={(e) => {
                              if (item.dropdown) {
                                e.preventDefault();
                                e.stopPropagation();
                                setOpenDropdown(openDropdown === index ? null : index);
                              } else {
                                setIsMobileMenuOpen(false);
                              }
                            }}
                            className={`nav-sections-link ${
                              activeSection ? "text-brand-gold" : "text-gray-100"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`nav-sections-diamond ${
                                activeSection || isExpanded ? "nav-sections-diamond-active" : ""
                              }`}
                            />
                            <span className="nav-sections-label">{item.name}</span>
                          </Link>

                          {item.dropdown ? (
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-label={`Toggle ${item.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenDropdown(openDropdown === index ? null : index);
                              }}
                              className={`nav-sections-chevron-btn ${
                                isExpanded ? "nav-sections-chevron-btn-open" : ""
                              }`}
                            >
                              <ChevronDown
                                size={16}
                                className={`transition-transform duration-200 ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          ) : (
                            <Link
                              to={item.href}
                              aria-label={item.name}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="nav-sections-arrow-link"
                            >
                              <DirectionArrow size={16} />
                            </Link>
                          )}
                        </div>

                        <AnimatePresence initial={false}>
                          {item.dropdown && isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                              className="nav-sections-submenu overflow-hidden"
                            >
                              <div className="nav-sections-submenu-inner">
                                {item.dropdown.map((sub, sIdx) => {
                                  const subActive = isCurrentPath(sub.href);
                                  return (
                                    <Link
                                      key={sIdx}
                                      to={sub.href}
                                      onClick={() => setIsMobileMenuOpen(false)}
                                      className={`nav-sections-sublink ${
                                        subActive ? "nav-sections-sublink-active" : ""
                                      }`}
                                    >
                                      <span
                                        aria-hidden="true"
                                        className={`nav-sections-sub-dot ${
                                          subActive ? "nav-sections-sub-dot-active" : ""
                                        }`}
                                      />
                                      <div className="nav-sections-sub-text flex flex-col min-w-0">
                                        <span>{sub.name}</span>
                                        {sub.subtitle && (
                                          <span className="nav-sections-donate-opt-sub mt-0.5">
                                            {sub.subtitle}
                                          </span>
                                        )}
                                      </div>
                                      <DirectionArrow
                                        size={14}
                                        className="nav-sections-sub-arrow shrink-0"
                                      />
                                    </Link>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ul>

                {/* Bottom Action Dock: Donate Portals + Language Switcher */}
                <div className="nav-sections-footer">
                  <div className="nav-sections-footer-bar">
                    <button
                      type="button"
                      aria-expanded={isMobileDonateOpen}
                      onClick={() => setIsMobileDonateOpen((prev) => !prev)}
                      className={`nav-sections-donate-btn ${
                        isMobileDonateOpen ? "nav-sections-donate-btn-open" : ""
                      }`}
                    >
                      <span className="nav-sections-donate-label">
                        {nt.donateNow}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`transition-transform duration-200 shrink-0 ${
                          isMobileDonateOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <div className="nav-sections-lang-card">
                      <span className="nav-sections-lang-title">
                        {language === "ur"
                          ? "زبان"
                          : language === "hi"
                          ? "भाषा"
                          : language === "ro"
                          ? "Zaban"
                          : "Language"}
                      </span>
                      <LanguageSwitcher inNavbar={true} />
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isMobileDonateOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        dir={language === "ur" ? "rtl" : "ltr"}
                        className="nav-sections-donate-panel overflow-hidden"
                      >
                        <div className="nav-sections-donate-grid">
                          {donatePortalOptions.map((option) => {
                            const activeOption = isCurrentPath(option.href);
                            const MobileArrow = language === "ur" ? ChevronLeft : ChevronRight;
                            return (
                              <Link
                                key={option.href}
                                to={option.href}
                                onClick={() => {
                                  setIsMobileDonateOpen(false);
                                  setIsMobileMenuOpen(false);
                                }}
                                className={`nav-sections-donate-option ${
                                  activeOption ? "nav-sections-donate-option-active" : ""
                                } ${language === "ur" ? "text-right" : "text-left"}`}
                              >
                                <div className="flex flex-col min-w-0 flex-1">
                                  <span className="nav-sections-donate-opt-title">
                                    {option.name}
                                  </span>
                                  <span className="nav-sections-donate-opt-sub">
                                    {option.subtitle}
                                  </span>
                                </div>
                                <MobileArrow
                                  size={15}
                                  className="nav-sections-donate-opt-arrow shrink-0"
                                />
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Tap-outside dimmed backdrop when mobile/tablet sections menu is open */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
            className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-[3px]"
          />
        )}
      </AnimatePresence>
    </>
  );
}
