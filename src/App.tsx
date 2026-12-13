/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Outlet, useLocation, Link } from 'react-router-dom';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { AboutChairman } from './components/AboutChairman';
import { KhuddamEKhwaja } from './components/KhuddamEKhwaja';
import { SpiritOfKhidmat } from './components/SpiritOfKhidmat';
import { ChairmanMessage } from './components/ChairmanMessage';
import { Mission } from './components/Mission';
import { Activities } from './components/Activities';
import { SacredDegs } from "./components/SacredDegs";
import { Events } from './components/Events';
import { Gallery } from './components/Gallery';
import { News } from './components/News';
import { ContactFooter } from './components/ContactFooter';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { MasoomeenBackground } from './components/MasoomeenBackground';
import { LeadershipHeritage } from './components/LeadershipHeritage';
import { KhwajaMoinuddin } from './components/KhwajaMoinuddin';
import { DonationPage } from "./components/DonationPage";
import { DegBookingPage } from "./components/DegBookingPage";
import { ShahiDegAdminDashboard } from "./components/ShahiDegAdminDashboard";
import { HussainiLangar } from './components/HussainiLangar';
import { HussainiLangarPortal } from './components/HussainiLangarPortal';
import { SeoManager } from './components/SeoManager';
import { SeoBreadcrumbs, SeoRouteHeading } from './components/SeoBreadcrumbs';
import { useEffect } from 'react';

import { ContactUs } from './components/ContactUs';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { TermsRefundPolicy } from './components/TermsRefundPolicy';
import { AjmerGuidesHub } from './components/AjmerGuidesHub';
import { AjmerGuidePage } from './components/AjmerGuidePage';

function NotFoundPage() {
  return (
    <section className="pt-36 pb-28 px-4 sm:px-6 lg:px-8 min-h-[75vh] flex items-center justify-center bg-brand-black">
      <div className="max-w-2xl mx-auto text-center border border-brand-gold/25 bg-[#0a0907]/90 rounded-2xl p-8 sm:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
        <p className="text-brand-gold/80 text-xs uppercase tracking-[0.3em] mb-3 font-sans">
          404 • Ajmer Sharif Markaz
        </p>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-brand-gold mb-4">
          Page Not Found
        </h1>
        <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-8">
          The page you are looking for may have moved or is no longer available. Explore the official services and spiritual heritage of Maulai Growh Foundation below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="px-6 py-2.5 bg-brand-gold text-black font-semibold text-xs uppercase tracking-[0.18em] rounded-sm hover:bg-[#fff1a0] transition-colors"
          >
            Return Home
          </Link>
          <Link
            to="/langar"
            className="px-5 py-2.5 border border-brand-gold/40 text-brand-gold text-xs uppercase tracking-[0.15em] rounded-sm hover:bg-brand-gold/10 transition-colors"
          >
            Hussaini Langar
          </Link>
          <Link
            to="/activities"
            className="px-5 py-2.5 border border-brand-gold/40 text-brand-gold text-xs uppercase tracking-[0.15em] rounded-sm hover:bg-brand-gold/10 transition-colors"
          >
            Deg &amp; Niyaz Services
          </Link>
          <Link
            to="/contact"
            className="px-5 py-2.5 border border-brand-gold/40 text-brand-gold text-xs uppercase tracking-[0.15em] rounded-sm hover:bg-brand-gold/10 transition-colors"
          >
            Contact Ajmer Office
          </Link>
        </div>
      </div>
    </section>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    if (hash) {
      const targetId = hash.slice(1);
      const scrollToTarget = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return true;
        }
        return false;
      };
      if (!scrollToTarget()) {
        const timer = setTimeout(scrollToTarget, 120);
        return () => clearTimeout(timer);
      }
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function Layout() {
  const { language } = useLanguage();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const isRoman = language === 'ro';

  const whatsappCopy = isUrdu
    ? {
        title: 'واٹس ایپ رہنمائی',
        subtitle: 'اجمیر شریف دفتر',
        aria: 'مولائی گروہ فاؤنڈیشن سے واٹس ایپ پر رابطہ کریں',
      }
    : isHindi
    ? {
        title: 'व्हाट्सएप सहायता',
        subtitle: 'अजमेर शरीफ़ कार्यालय',
        aria: 'मौलाई ग्रोह फ़ाउंडेशन से व्हाट्सएप पर संपर्क करें',
      }
    : isRoman
    ? {
        title: 'WhatsApp Madad',
        subtitle: 'Ajmer Sharif Office',
        aria: 'Maulai Growh Foundation se WhatsApp par rabta karein',
      }
    : {
        title: 'WhatsApp Desk',
        subtitle: 'Ajmer Sharif Office',
        aria: 'Chat with Maulai Growh Foundation on WhatsApp',
      };

  return (
    <div className="relative flex flex-col min-h-screen bg-brand-black text-gray-200 selection:bg-brand-crimson selection:text-white">
      <ScrollToTop />
      <SeoManager />
      <MasoomeenBackground />
      <Navbar />
      <div className="flex-grow" role="main">
        <SeoRouteHeading />
        <Outlet />
        <SeoBreadcrumbs />
      </div>
      <ContactFooter />
      
      {/* Floating WhatsApp Concierge Control */}
      <a 
        href="https://wa.me/919680872049" 
        target="_blank" 
        rel="noopener noreferrer"
        dir={isUrdu ? 'rtl' : 'ltr'}
        className={`mgf-whatsapp-fab ${
          isUrdu ? 'mgf-whatsapp-fab--ur' : isHindi ? 'mgf-whatsapp-fab--hi' : 'mgf-whatsapp-fab--en'
        }`}
        title={whatsappCopy.aria}
        aria-label={whatsappCopy.aria}
      >
        <span className="mgf-whatsapp-fab__emblem" aria-hidden="true">
          <svg className="mgf-whatsapp-fab__icon" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.489-1.761-1.662-2.06-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </span>
        <span className="mgf-whatsapp-fab__content">
          <span className="mgf-whatsapp-fab__title">{whatsappCopy.title}</span>
          <span className="mgf-whatsapp-fab__subtitle">{whatsappCopy.subtitle}</span>
        </span>
        <svg
          className="mgf-whatsapp-fab__arrow"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 3.5L10.5 8L6 12.5" />
        </svg>
      </a>
    </div>
  );
}

export function AppRoutes() {
  return (
    <LanguageProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<><Hero /><About /><AboutChairman /><SpiritOfKhidmat /></>} />
          <Route path="about" element={<div className="pt-24 min-h-screen"><About /><KhuddamEKhwaja /><Mission /></div>} />
          <Route path="leadership" element={<div className="pt-24 min-h-screen"><LeadershipHeritage /></div>} />
          <Route path="chairman" element={<div className="pt-24 min-h-screen"><ChairmanMessage /></div>} />
          <Route path="mission" element={<div className="pt-24 min-h-screen"><KhuddamEKhwaja /><Mission /></div>} />
          <Route path="social-welfare" element={<div className="pt-24 min-h-screen"><KhuddamEKhwaja /><Mission /></div>} />
          <Route path="activities" element={<div className="pt-24 min-h-screen"><SacredDegs /></div>} />
          <Route path="langar" element={<div className="pt-24 min-h-screen"><HussainiLangar /></div>} />
          <Route path="events" element={<div className="pt-24 min-h-screen"><Events /></div>} />
          <Route path="gallery" element={<div className="pt-24 min-h-screen"><Gallery /></div>} />
          <Route path="news" element={<div className="pt-24 min-h-screen"><News /></div>} />
          <Route path="chishty" element={<div className="pt-24 min-h-screen"><KhwajaMoinuddin /></div>} />
          <Route path="contact" element={<ContactUs />} />
          <Route path="donate" element={<DonationPage />} />
          <Route path="deg-booking" element={<DegBookingPage />} />
          <Route path="shahi-deg-admin" element={<ShahiDegAdminDashboard />} />
          <Route path="hussaini-langar-portal" element={<HussainiLangarPortal />} />
          <Route path="hussaini-langar-admin" element={<HussainiLangarPortal initialView="admin" />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-and-refund-policy" element={<TermsRefundPolicy />} />
          <Route path="ajmer-sharif-guides" element={<AjmerGuidesHub />} />
          <Route path="ajmer-sharif-dargah-guide" element={<AjmerGuidePage slug="/ajmer-sharif-dargah-guide" />} />
          <Route path="khwaja-garib-nawaz-ajmer" element={<AjmerGuidePage slug="/khwaja-garib-nawaz-ajmer" />} />
          <Route path="bari-deg-chhoti-deg-ajmer" element={<AjmerGuidePage slug="/bari-deg-chhoti-deg-ajmer" />} />
          <Route path="ajmer-sharif-langar-niyaz" element={<AjmerGuidePage slug="/ajmer-sharif-langar-niyaz" />} />
          <Route path="khuddam-e-khwaja-ajmer-contact" element={<AjmerGuidePage slug="/khuddam-e-khwaja-ajmer-contact" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </LanguageProvider>
  );
}

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

