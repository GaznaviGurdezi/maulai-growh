import { motion } from "motion/react";
import { Phone, MapPin, Mail, Globe, Heart, ChevronRight, Instagram, Youtube, ArrowUpRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { footerTranslations } from "../context/FooterTranslations";
import { Link } from "react-router-dom";
import { LocalQrImage } from "./LocalQrCode";

export function ContactFooter() {
  const { t, language } = useLanguage();
  const ft = footerTranslations[language];
  const isHindi = language === 'hi';
  const isUrdu = language === 'ur';
  const isRoman = language === 'ro';
  const termsLabel = isUrdu
    ? 'شرائط و ریفنڈ پالیسی'
    : isHindi
      ? 'नियम एवं रिफंड नीति'
      : isRoman
        ? 'Sharaait aur Refund Policy'
        : 'Terms & Refund Policy';

  const quickLinks = [
    { name: ft.linkHome, path: '/' },
    { name: ft.linkAbout, path: '/about' },
    { name: ft.linkMission, path: '/mission' },
    { name: isUrdu ? 'حسینی لنگر' : isHindi ? 'हुसैनी लंगर' : 'Hussaini Langar', path: '/langar' },
    { name: isUrdu ? 'مقدس دیگیں' : isHindi ? 'पवित्र देग व नियाज़' : isRoman ? 'Shahi Deg aur Niyaz' : 'Deg & Niyaz Services', path: '/activities' },
    { name: ft.linkLeadership, path: '/leadership' },
    { name: ft.linkGallery, path: '/gallery' },
    { name: isUrdu ? 'رابطہ کریں' : isHindi ? 'संपर्क करें' : isRoman ? 'Rabta Karein' : 'Contact Us', path: '/contact' },
  ];

  return (
    <footer id="contact" className="relative z-40 bg-[#000000] border-t border-brand-gold/20 pt-20 pb-0 overflow-hidden">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-30">
        
        {/* Main Highlight Message */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          dir={isUrdu ? "rtl" : "ltr"}
          className="relative max-w-4xl mx-auto mb-10 sm:mb-12 lg:mb-14 overflow-hidden rounded-2xl border border-[#d4af37]/30 bg-gradient-to-b from-[#130f09] via-[#0a0805] to-[#060503] px-5 py-5 sm:px-8 sm:py-6 lg:px-10 lg:py-7 text-center shadow-[0_20px_50px_-24px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(243,229,171,0.14)]"
        >
          {/* Ambient gold crest glow & subtle hairline highlights */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-36 w-64 sm:w-80 lg:w-96 rounded-full bg-[#d4af37]/[0.09] blur-3xl"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[1px] w-2/3 sm:w-1/2 bg-gradient-to-r from-transparent via-[#d4af37]/80 to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[1px] w-1/2 sm:w-1/3 bg-gradient-to-r from-transparent via-[#d4af37]/40 to-transparent"
          />

          {/* Subtle inner architectural corner ornaments */}
          <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 sm:w-3.5 sm:h-3.5 border-t border-l border-[#d4af37]/45" />
          <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 sm:w-3.5 sm:h-3.5 border-t border-r border-[#d4af37]/45" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 sm:w-3.5 sm:h-3.5 border-b border-l border-[#d4af37]/45" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 sm:w-3.5 sm:h-3.5 border-b border-r border-[#d4af37]/45" />

          {/* Compact Header Emblem & Kicker */}
          <div className="relative z-10 flex flex-col items-center mb-3.5 sm:mb-4">
            <div className="flex items-center justify-center gap-3 w-full max-w-[200px] sm:max-w-[260px] mb-2.5">
              <span aria-hidden="true" className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#d4af37]/35 to-[#d4af37]/75" />
              <div className="relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 shrink-0">
                <span aria-hidden="true" className="absolute inset-0 rotate-45 rounded-[2px] border border-[#d4af37]/55 bg-[#0e0a05] shadow-[0_0_16px_rgba(212,175,55,0.2)]" />
                <Heart className="relative z-10 text-[#b91c1c]" size={13} fill="currentColor" />
              </div>
              <span aria-hidden="true" className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#d4af37]/35 to-[#d4af37]/75" />
            </div>

            <p
              className={`text-[#e4c362] font-semibold ${
                isUrdu
                  ? 'font-["Noto_Naskh_Arabic","Noto_Nastaliq_Urdu",serif] text-[14px] sm:text-[15px] lg:text-[16px] tracking-normal leading-[1.7]'
                  : isHindi
                  ? 'font-sans text-[12.5px] sm:text-[13.5px] lg:text-[14px] tracking-normal leading-snug'
                  : 'font-serif text-[10.5px] sm:text-[11.5px] lg:text-[12px] uppercase tracking-[0.26em]'
              }`}
            >
              {isUrdu ? "ہمارا مقدس عہد" : isHindi ? "हमारा पावन संकल्प" : isRoman ? "Humara Muqaddas Ahd" : "Our Sacred Pledge"}
            </p>
          </div>

          {/* All Three Pledge Lines Inside One Compact Box */}
          <div
            className={`relative z-10 flex flex-col items-center text-[#f6f0e2] ${
              isUrdu
                ? 'space-y-1 sm:space-y-1.5 font-["Jameel_Noori_Nastaleeq","Noto_Naskh_Arabic",serif] text-[20px] sm:text-[22px] lg:text-[25px] leading-[1.9] tracking-normal font-normal'
                : isHindi
                ? 'space-y-1.5 sm:space-y-2 font-sans text-[14.5px] sm:text-[16px] lg:text-[17.5px] leading-[1.55] tracking-normal font-medium'
                : 'space-y-1 sm:space-y-1.5 font-sans text-[15px] sm:text-[16.5px] lg:text-[18.5px] leading-[1.5] tracking-[0.005em] font-medium'
            }`}
          >
            <p className="text-balance">{ft.noOneHungry}</p>
            <p className="text-balance">{ft.everyChildLearns}</p>
            <p className="text-balance">{ft.healthcareAll}</p>
          </div>

          {/* Compact Ornamental Bottom Divider */}
          <div aria-hidden="true" className="relative z-10 mt-4 sm:mt-4.5 flex items-center justify-center gap-2">
            <span className="h-[1px] w-10 sm:w-12 bg-gradient-to-r from-transparent to-[#d4af37]/55" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#991b1b] ring-1 ring-[#d4af37]/45" />
            <span className="h-[1px] w-10 sm:w-12 bg-gradient-to-l from-transparent to-[#d4af37]/55" />
          </div>
        </motion.div>

        {/* 4 Column Layout */}
        <div
          dir={isUrdu ? "rtl" : "ltr"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 xl:gap-10 mb-12 items-start"
        >
          
          {/* Column 1: About Maulai Growh Foundation */}
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.8, delay: 0.1 }}
             className={`flex flex-col lg:col-span-2 w-full ${isUrdu ? 'pl-0 lg:pl-8' : 'pr-0 lg:pr-8'}`}
          >
            <div className="flex items-center gap-4 mb-5 w-full">
              <div className="w-14 h-14 rounded-full border border-brand-gold/50 flex items-center justify-center p-1.5 bg-black shrink-0 shadow-[0_0_15px_rgba(212,175,55,0.2)]">
                <img src="/logo.png" alt="Maulai Growh Foundation Ajmer Sharif Emblem" loading="lazy" decoding="async" className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(212,175,55,0.5)]" />
              </div>
              <h3 className="text-brand-gold font-serif text-[17px] sm:text-[20px] uppercase tracking-widest font-bold leading-tight flex-1">
                {ft.foundationName}
              </h3>
            </div>
            <p className="text-gray-300 text-[15px] md:text-[16px] leading-relaxed text-justify">
              {ft.foundationDesc}
            </p>
          </motion.div>

           {/* Column 2: Quick Links */}
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.8, delay: 0.2 }}
             className="flex flex-col"
          >
            <h3 className="text-white font-serif text-[16px] md:text-[17px] uppercase tracking-widest mb-6 relative inline-block self-start">
              {ft.quickLinks}
              <span className={`absolute -bottom-2 ${isUrdu ? 'right-0' : 'left-0'} w-12 h-0.5 bg-brand-gold`}></span>
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link, idx) => (
                <li key={idx}>
                  <Link
                    to={link.path}
                    className="group flex items-center text-gray-300 hover:text-brand-gold transition-all duration-300"
                    onClick={() => {
                      if (!link.path.includes('#')) {
                        window.scrollTo(0, 0);
                      }
                    }}
                  >
                    <ChevronRight
                      size={16}
                      className={`text-brand-gold/50 group-hover:text-brand-gold transition-all duration-300 shrink-0 transform ${
                        isUrdu
                          ? 'ml-2 rotate-180 group-hover:-translate-x-1'
                          : 'mr-2 group-hover:translate-x-1'
                      }`}
                    />
                    <span className="uppercase text-[13px] md:text-[14px] tracking-widest">{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 3: Support Our Mission */}
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.8, delay: 0.3 }}
             className="flex flex-col items-start"
          >
             <h3 className="text-white font-serif text-[16px] md:text-[17px] uppercase tracking-widest mb-6 relative inline-block self-start">
              {ft.supportHumanity}
              <span className={`absolute -bottom-2 ${isUrdu ? 'right-0' : 'left-0'} w-12 h-0.5 bg-brand-gold`}></span>
            </h3>
            <Link to="/donate" className="bg-white/5 backdrop-blur-sm border border-brand-gold/20 p-4 rounded-xl flex flex-col items-center group hover:bg-white/10 transition-colors cursor-pointer shadow-[0_0_20px_rgba(212,175,55,0.05)] hover:shadow-[0_0_30px_rgba(212,175,55,0.15)] w-full max-w-[180px]">
               <div className="w-28 h-28 bg-white p-2 border border-brand-gold/30 rounded-lg mb-3">
                 <LocalQrImage
                   value="upi://pay?pa=syedgggurdezi@okicici&pn=Shah%20Sufi%20Syed%20Gous%20Gaznavi%20Gurdezi"
                   alt="UPI Donation QR Code for Maulai Growh Foundation Ajmer Sharif"
                   size={150}
                   className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                 />
               </div>
               <span className="text-brand-gold text-[11px] md:text-[12px] uppercase tracking-widest font-bold text-center">
                 {isUrdu ? (
                   <>
                     <span className="md:hidden">اسکین کریں</span>
                     <span className="hidden md:inline">{ft.scanToDonate}</span>
                   </>
                 ) : isHindi ? (
                   <>
                     <span className="md:hidden">स्कैन करें</span>
                     <span className="hidden md:inline">{ft.scanToDonate}</span>
                   </>
                 ) : (
                   ft.scanToDonate
                 )}
               </span>
            </Link>
          </motion.div>

          {/* Column 4: Contact Information */}
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.8, delay: 0.4 }}
             className="flex flex-col min-w-0"
          >
            <h3 className="text-white font-serif text-[16px] md:text-[17px] uppercase tracking-widest mb-6 relative inline-block self-start">
              {ft.contactInfo}
              <span className={`absolute -bottom-2 ${isUrdu ? 'right-0' : 'left-0'} w-12 h-0.5 bg-brand-gold`}></span>
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3 text-gray-300">
                <MapPin className="text-[#991b1b] shrink-0 mt-0.5" size={18} />
                <span className="text-[13px] md:text-[14px]">{ft.address}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <Phone className="text-[#991b1b] shrink-0" size={18} />
                <a href="tel:+919680872049" dir="ltr" className="text-[13px] md:text-[14px] hover:text-brand-gold transition-colors">+91 9680872049</a>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <Mail className="text-[#991b1b] shrink-0" size={18} />
                <a href="mailto:syedgggurdezi@gmail.com" dir="ltr" className="text-[13px] md:text-[14px] hover:text-brand-gold transition-colors break-all">syedgggurdezi@gmail.com</a>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <Globe className="text-[#991b1b] shrink-0" size={18} />
                <a href="https://maulaigrowhfoundation.com/" dir="ltr" className="text-[13px] md:text-[14px] hover:text-brand-gold transition-colors break-all">maulaigrowhfoundation.com</a>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-brand-gold/20">
              <p className={`text-[11px] text-brand-gold/80 uppercase tracking-[0.2em] font-semibold mb-3 ${isUrdu ? 'font-["Noto_Naskh_Arabic"] tracking-normal text-sm' : isHindi ? 'hi-font-arial tracking-normal text-xs' : 'font-serif'}`}>
                {isUrdu ? 'ہم سے جڑیں' : isHindi ? 'हमसे जुड़ें' : isRoman ? 'Humse Judein' : 'Follow Us'}
              </p>
              <div className="flex flex-col gap-2.5">
                <a
                  href="https://www.instagram.com/maulai_growh"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram (@maulai_growh)"
                  className="group/social flex items-center justify-between gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#0d0b08] border border-brand-gold/25 hover:border-brand-gold/75 hover:bg-[#15120c] shadow-[inset_0_1px_0_rgba(243,229,171,0.08)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-md bg-brand-gold/10 border border-brand-gold/25 flex items-center justify-center text-brand-gold group-hover/social:bg-brand-gold group-hover/social:text-black transition-colors duration-200 shrink-0">
                      <Instagram size={15} />
                    </span>
                    <span className="text-[12px] font-semibold tracking-widest uppercase text-gray-200 group-hover/social:text-brand-gold transition-colors duration-200 whitespace-nowrap truncate">
                      Instagram
                    </span>
                  </span>
                  <ArrowUpRight size={14} className="text-brand-gold/50 group-hover/social:text-brand-gold group-hover/social:translate-x-0.5 group-hover/social:-translate-y-0.5 transition-transform duration-200 shrink-0" />
                </a>

                <a
                  href="https://youtube.com/@maulai_growh"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube (@maulai_growh)"
                  className="group/social flex items-center justify-between gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#0d0b08] border border-brand-gold/25 hover:border-brand-gold/75 hover:bg-[#15120c] shadow-[inset_0_1px_0_rgba(243,229,171,0.08)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-md bg-[#991b1b]/20 border border-[#991b1b]/50 flex items-center justify-center text-brand-gold group-hover/social:bg-[#991b1b] group-hover/social:text-white group-hover/social:border-[#991b1b] transition-colors duration-200 shrink-0">
                      <Youtube size={15} />
                    </span>
                    <span className="text-[12px] font-semibold tracking-widest uppercase text-gray-200 group-hover/social:text-brand-gold transition-colors duration-200 whitespace-nowrap truncate">
                      YouTube
                    </span>
                  </span>
                  <ArrowUpRight size={14} className="text-brand-gold/50 group-hover/social:text-brand-gold group-hover/social:translate-x-0.5 group-hover/social:-translate-y-0.5 transition-transform duration-200 shrink-0" />
                </a>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Ajmer Sharif Guides & Ziarat Reference Strip */}
        <div
          dir={isUrdu ? "rtl" : "ltr"}
          className="pt-8 pb-10 border-t border-brand-gold/15"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <span className={`text-brand-gold/90 font-serif font-semibold shrink-0 ${isUrdu ? 'font-["Noto_Naskh_Arabic"] text-sm tracking-normal' : isHindi ? 'text-xs tracking-normal' : 'text-xs uppercase tracking-[0.2em]'}`}>
              {isUrdu
                ? 'اجمیر شریف رہنمائی'
                : isHindi
                  ? 'अजमेर शरीफ़ मार्गदर्शिका'
                  : 'Ajmer Sharif Guides'}
            </span>
            <nav
              aria-label="Ajmer Sharif Guides"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] sm:text-[13px]"
            >
              {[
                {
                  path: '/ajmer-sharif-guides',
                  label: isUrdu ? 'تمام گائیڈز' : isHindi ? 'सभी गाइड' : 'All Guides',
                },
                {
                  path: '/ajmer-sharif-dargah-guide',
                  label: isUrdu ? 'درگاہ زیارت و اوقات' : isHindi ? 'दरगाह ज़ियारत व समय' : 'Dargah Timings & Ziarat',
                },
                {
                  path: '/khwaja-garib-nawaz-ajmer',
                  label: isUrdu ? 'خواجہ غریب نوازؒ و عرس' : isHindi ? 'ख्वाजा ग़रीब नवाज़ व उर्स' : 'Khwaja Garib Nawaz & Urs',
                },
                {
                  path: '/bari-deg-chhoti-deg-ajmer',
                  label: isUrdu ? 'بڑی و چھوٹی دیگ' : isHindi ? 'बड़ी व छोटी देग' : 'Bari & Chhoti Deg',
                },
                {
                  path: '/ajmer-sharif-langar-niyaz',
                  label: isUrdu ? 'حسینی لنگر و نیاز' : isHindi ? 'हुसैनी लंगर व नियाज़' : 'Langar & Niyaz',
                },
                {
                  path: '/khuddam-e-khwaja-ajmer-contact',
                  label: isUrdu ? 'خدامِ خواجہ رابطہ' : isHindi ? 'खुद्दाम-ए-ख्वाजा संपर्क' : 'Khuddam-e-Khwaja Contact',
                },
              ].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => window.scrollTo(0, 0)}
                  className="text-gray-300 hover:text-brand-gold transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

      </div>

      {/* Extreme Bottom Bar */}
      <div className="mgf-footer-bottom-bar relative z-30 bg-[#0a0a0a] border-t border-brand-gold/10 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] md:text-[12px] font-sans tracking-wide">
          <div className="text-gray-500 text-center md:text-left flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1">
            <span>{ft.copyRight}</span>
            <span className="text-brand-gold/30">•</span>
            <Link
              to="/privacy-policy"
              className="text-gray-400 hover:text-brand-gold underline underline-offset-4 transition-colors"
              onClick={() => window.scrollTo(0, 0)}
            >
              {ft.linkPrivacyPolicy}
            </Link>
            <span className="text-brand-gold/30">•</span>
            <Link
              to="/terms-and-refund-policy"
              className="text-gray-400 hover:text-brand-gold underline underline-offset-4 transition-colors"
              onClick={() => window.scrollTo(0, 0)}
            >
              {termsLabel}
            </Link>
          </div>
          <div dir="ltr" className="text-brand-gold/85 text-center tracking-widest uppercase leading-relaxed">
            {ft.designedFor}
          </div>
          <div className="text-gray-500 text-center md:text-right hidden lg:block">
            {ft.slogan}
          </div>
        </div>
      </div>
    </footer>
  );
}
