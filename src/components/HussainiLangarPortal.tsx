import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Droplets,
  FileSearch,
  FileText,
  HandHeart,
  Home,
  Landmark,
  Lock,
  Mail,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
  Users,
  Utensils,
} from 'lucide-react';
import {
  LANGAR_DONOR_ACCESS_TOKEN_KEY,
  LANGAR_FUNDRAISING_TARGET,
  LangarConfig,
  LangarSummaryData,
  SPONSORSHIP_CATEGORIES,
  SponsorAcknowledgement,
  SponsorshipCategory,
  downloadAppreciationCertificate,
  downloadOfficialReceipt,
  formatInr,
} from './hussaini-langar/langarTypes';
import { LangarRegistrationForm } from './hussaini-langar/LangarRegistrationForm';
import { LangarAdminDashboard } from './hussaini-langar/LangarAdminDashboard';
import { RedRaysBackground } from './RedRaysBackground';
import { useLanguage } from '../context/LanguageContext';
import { langarTranslations } from './hussaini-langar/langarTranslations';

type PortalView =
  | 'home'
  | 'about'
  | 'sponsor'
  | 'transparency'
  | 'contact'
  | 'admin';

type PublicPortalView = Exclude<PortalView, 'admin'>;

const DEFAULT_CONFIG: LangarConfig = {
  targetAmount: LANGAR_FUNDRAISING_TARGET,
  upi: {
    configured: false,
    id: '',
    payeeName: 'Maulai Growh Foundation',
  },
  bank: {
    configured: false,
    accountHolder: '',
    bankName: '',
    accountType: '',
    accountNumber: '',
    ifsc: '',
    branch: '',
  },
  gateway: {
    configured: false,
  },
  contact: {
    phone: '+91 9680872049',
    email: 'syedgggurdezi@gmail.com',
  },
};

const DEFAULT_SUMMARY: LangarSummaryData = {
  verifiedFundsUnlocked: false,
  minPaidDonationForAccess: 5000,
  targetAmount: LANGAR_FUNDRAISING_TARGET,
  totalCommitted: 0,
  totalReceived: 0,
  pendingCommitments: 0,
  partialPaymentsTotal: 0,
  remainingTarget: LANGAR_FUNDRAISING_TARGET,
  progressPercent: 0,
  totalSponsors: 0,
  verifiedCount: 0,
  partialCount: 0,
  pendingCount: 0,
  transparency: {
    estimatedProjectBudget: LANGAR_FUNDRAISING_TARGET,
    totalCollected: null,
    totalUtilised: null,
    remainingBalance: null,
    budgetUtilisationPercent: null,
    hasDeficit: false,
    overrunCategoryCount: 0,
    categories: [
      {
        code: 'nahari_food_procurement',
        label: 'Nahari & Food Procurement',
        description:
          'Bulk procurement of prime ingredients, spices, ghee & essentials for 30 degs of Nahari serving 10,000 guests.',
        estimatedAmount: 600000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
      {
        code: 'deg_kitchen_arrangements',
        label: 'Deg & Kitchen Arrangements',
        description:
          '30 large degs, master bawarchis, fuel, cooking setup & complete kitchen operations at the Langar venue.',
        estimatedAmount: 125000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
      {
        code: 'tandoor_tandoori_roti',
        label: 'Tandoor & Tandoori Roti',
        description:
          'On-site tandoor setup directly at the Langar venue, flour, fuel & continuous fresh Tandoori Roti preparation.',
        estimatedAmount: 100000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
      {
        code: 'plates_katoriyan_dastarkhawan',
        label: 'Plates, Bowls & Dining Spread',
        description:
          'Floor dining spreads, plates & bowls for dignified seated serving across 10,000 guests.',
        estimatedAmount: 100000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
      {
        code: 'bisleri_cold_drinks_tissues',
        label: 'Bisleri, Cold Drinks & Tissues',
        description:
          'Chilled Bisleri water bottles, cold drinks & tissue packs served alongside the Hussaini Langar.',
        estimatedAmount: 150000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
      {
        code: 'tent_lighting_electricity',
        label: 'Tent, Lighting & Electricity',
        description:
          'Marquee tenting, shaded seated dining area, venue lighting & uninterrupted electricity/generator supply.',
        estimatedAmount: 150000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
      {
        code: 'serving_staff_20',
        label: 'Serving Staff – 50 Persons',
        description:
          'Dedicated 50-person serving team managing seated dining layout and respectful plate & bowl service.',
        estimatedAmount: 75000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
      {
        code: 'transport_security_safai',
        label: 'Transport, Security & Cleaning',
        description:
          'Supply transport, venue security arrangements & continuous cleaning and waste clearance.',
        estimatedAmount: 100000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
      {
        code: 'printing_signage',
        label: 'Printing & Signage',
        description:
          'Langar venue banners, directional boards & informational event signage.',
        estimatedAmount: 25000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
      {
        code: 'emergency_contingency_reserve',
        label: 'Emergency / Contingency Reserve',
        description:
          'Reserved strictly for unforeseen real venue or supply contingencies during the Langar.',
        estimatedAmount: 75000,
        actualSpent: null,
        progressPercent: null,
        isOverrun: false,
        overrunAmount: 0,
        expenses: [],
      },
    ],
  },
  recognitionWall: [],
};

const PORTAL_NAV_ITEMS: Array<{ id: PublicPortalView }> = [
  { id: 'home' },
  { id: 'about' },
  { id: 'sponsor' },
  { id: 'transparency' },
  { id: 'contact' },
];

const VALID_PORTAL_VIEWS: ReadonlyArray<PortalView> = [
  'home',
  'about',
  'sponsor',
  'transparency',
  'contact',
  'admin',
];

interface HussainiLangarPortalProps {
  initialView?: PortalView;
}

export const HussainiLangarPortal: React.FC<HussainiLangarPortalProps> = ({
  initialView,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language } = useLanguage();
  const lt = langarTranslations[language] || langarTranslations.en;
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const fontBody = isUrdu ? 'font-urdu' : isHindi ? 'font-hindi' : 'font-sans';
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

  const resolveInitialView = (): PortalView => {
    const tabParam = searchParams.get('tab') as PortalView | null;
    if (tabParam && VALID_PORTAL_VIEWS.includes(tabParam)) return tabParam;
    if (initialView && VALID_PORTAL_VIEWS.includes(initialView)) return initialView;
    return 'home';
  };

  const [activeView, setActiveView] = useState<PortalView>(resolveInitialView);

  useEffect(() => {
    const tabParam = searchParams.get('tab') as PortalView | null;
    if (tabParam && VALID_PORTAL_VIEWS.includes(tabParam)) {
      setActiveView(tabParam);
    } else if (initialView && VALID_PORTAL_VIEWS.includes(initialView)) {
      setActiveView(initialView);
    }
  }, [initialView, searchParams]);
  const [selectedCategory, setSelectedCategory] = useState<SponsorshipCategory>(
    SPONSORSHIP_CATEGORIES[0]
  );
  const [config, setConfig] = useState<LangarConfig>(DEFAULT_CONFIG);
  const [summary, setSummary] = useState<LangarSummaryData>(DEFAULT_SUMMARY);
  const [loading, setLoading] = useState(true);

  // Reference status lookup inside "Become a Sponsor" view
  const [lookupRef, setLookupRef] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<SponsorAcknowledgement | null>(null);

  // ₹5,000+ Paid Donor unlock for Live Verified Funds card
  const [showDonorUnlockForm, setShowDonorUnlockForm] = useState(false);
  const [donorUnlockInput, setDonorUnlockInput] = useState('');
  const [donorUnlockLoading, setDonorUnlockLoading] = useState(false);
  const [donorUnlockError, setDonorUnlockError] = useState('');

  const getStoredDonorToken = (): string => {
    try {
      return window.localStorage.getItem(LANGAR_DONOR_ACCESS_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  };

  const fetchPortalData = useCallback(async () => {
    try {
      const donorToken = getStoredDonorToken();
      const sumHeaders: Record<string, string> = {};
      if (donorToken) {
        sumHeaders['x-langar-donor-token'] = donorToken;
      }
      const [cfgRes, sumRes] = await Promise.all([
        fetch('/api/langar-portal/config'),
        fetch('/api/langar-portal/summary', { headers: sumHeaders }),
      ]);
      if (cfgRes.ok) {
        const cfgData: LangarConfig = await cfgRes.json();
        setConfig(cfgData);
      }
      if (sumRes.ok) {
        const sumData: LangarSummaryData = await sumRes.json();
        if (!sumData.verifiedFundsUnlocked && donorToken) {
          try {
            window.localStorage.removeItem(LANGAR_DONOR_ACCESS_TOKEN_KEY);
          } catch {
            // Ignore storage restriction
          }
        }
        setSummary(sumData);
      }
    } catch {
      // Keep honest default locked state if unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  const handleUnlockVerifiedFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    setDonorUnlockError('');
    const identifier = donorUnlockInput.trim();
    if (identifier.length < 4) {
      setDonorUnlockError(
        language === 'ur'
          ? 'براہ کرم ریفرنس آئی ڈی، رسید نمبر، موبائل نمبر یا ای میل درج کریں۔'
          : language === 'hi'
          ? 'कृपया रेफरेंस आईडी, रसीद नंबर, मोबाइल नंबर या ईमेल दर्ज करें।'
          : language === 'ro'
          ? 'Barae karam apna Reference ID, Receipt No., Mobile Number ya Email darj karein.'
          : 'Please enter your Reference ID, Receipt No., Mobile Number, or Email.'
      );
      return;
    }
    setDonorUnlockLoading(true);
    try {
      const res = await fetch('/api/langar-portal/verify-donor-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok || !data?.unlocked) {
        setDonorUnlockError(
          data?.error ||
            (language === 'ur'
              ? '₹5,000 یا اس سے زیادہ کی تصدیق شدہ (ادا) رقم کا ریکارڈ نہیں ملا۔'
              : language === 'hi'
              ? '₹5,000 या उससे अधिक का सत्यापित (भुगतान पूर्ण) दान रिकॉर्ड नहीं मिला।'
              : language === 'ro'
              ? 'In tafseelat par ₹5,000 ya is se zyada ka koi tasdeeq-shuda taawun record nahi mila.'
              : 'No verified paid donation of ₹5,000+ found for these details.')
        );
        return;
      }
      if (data.donorAccessToken) {
        try {
          window.localStorage.setItem(LANGAR_DONOR_ACCESS_TOKEN_KEY, data.donorAccessToken);
        } catch {
          // Ignore storage restriction
        }
      }
      if (data.summary) {
        setSummary(data.summary);
      } else {
        await fetchPortalData();
      }
      setDonorUnlockInput('');
      setShowDonorUnlockForm(false);
    } catch {
      setDonorUnlockError(
        language === 'ur'
          ? 'نیٹ ورک خرابی۔ براہ کرم دوبارہ کوشش کریں۔'
          : language === 'hi'
          ? 'नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।'
          : language === 'ro'
          ? 'Network kharabi. Barae karam dobara koshish karein.'
          : 'Network error while verifying donor access. Please try again.'
      );
    } finally {
      setDonorUnlockLoading(false);
    }
  };

  const handleLockVerifiedFunds = () => {
    try {
      window.localStorage.removeItem(LANGAR_DONOR_ACCESS_TOKEN_KEY);
    } catch {
      // Ignore storage restriction
    }
    setDonorUnlockError('');
    fetchPortalData();
  };

  useEffect(() => {
    fetchPortalData();
  }, [fetchPortalData]);

  const scrollToElementById = (id: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const navigateToSection = (view: PortalView, options?: { scrollToForm?: boolean }) => {
    setActiveView(view);
    if (searchParams.get('tab')) {
      const next = new URLSearchParams(searchParams);
      if (view === 'home') next.delete('tab');
      else next.set('tab', view);
      setSearchParams(next, { replace: true });
    }
    if (view === 'sponsor' && options?.scrollToForm) {
      scrollToElementById('langar-sponsor-form-anchor');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectCategoryAndRegister = (cat: SponsorshipCategory) => {
    setSelectedCategory(cat);
    navigateToSection('sponsor', { scrollToForm: true });
  };

  const handleLookupReference = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    const trimmed = lookupRef.trim();
    if (trimmed.length < 4) {
      setLookupError(lt.lookupErrorShort);
      return;
    }
    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/langar-portal/receipt/${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || lt.lookupErrorNotFound);
        return;
      }
      setLookupResult(data.acknowledgement);
      // Silently unlock Verified Funds if this looked-up sponsorship is already verified paid >= ₹5,000
      if (
        !summary.verifiedFundsUnlocked &&
        String(data.acknowledgement?.verificationStatus || '').toUpperCase() === 'VERIFIED' &&
        Number(data.acknowledgement?.receivedAmount || 0) >= 5000
      ) {
        try {
          const unlockRes = await fetch('/api/langar-portal/verify-donor-access', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: trimmed }),
          });
          if (unlockRes.ok) {
            const unlockData = await unlockRes.json();
            if (unlockData?.unlocked && unlockData?.donorAccessToken) {
              window.localStorage.setItem(LANGAR_DONOR_ACCESS_TOKEN_KEY, unlockData.donorAccessToken);
              if (unlockData.summary) setSummary(unlockData.summary);
            }
          }
        } catch {
          // Non-fatal auto-unlock attempt
        }
      }
    } catch {
      setLookupError(lt.lookupErrorNetwork);
    } finally {
      setLookupLoading(false);
    }
  };

  const progressWidth = Math.min(100, Math.max(0, summary.progressPercent));

  const BackArrow = isUrdu ? ArrowRight : ArrowLeft;
  const ForwardArrow = isUrdu ? ArrowLeft : ArrowRight;

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`langar-portal-page min-h-screen bg-black text-stone-100 pt-[96px] sm:pt-28 pb-20 sm:pb-24 relative overflow-x-hidden ${fontBody}`}
    >
      {/* Hussaini Langar Azadari Crimson & Obsidian atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,0,0,0.14)_0%,_rgba(0,0,0,0)_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 w-full h-[55vh] bg-gradient-to-b from-[#3a0000] via-[#110000] to-black opacity-85"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.04] mix-blend-screen"
      />

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 min-[1025px]:pt-[100px] relative z-10">
        {/* Top Institutional Context Bar */}
        <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-[#440000] pb-3.5 sm:pb-5">
          <Link
            to="/langar"
            className="inline-flex items-center gap-2 min-h-[40px] lg:min-h-0 text-stone-300 hover:text-[#ff3333] transition-colors text-xs sm:text-sm"
          >
            <BackArrow size={15} />
            <span>{lt.backToLangar}</span>
          </Link>

          <div className="flex items-center gap-3 lg:gap-4">
            <div className="hidden lg:flex items-center gap-2.5 text-xs text-[#ff5555] tracking-[0.14em] uppercase">
              <span>{lt.occasionShort}</span>
              <span aria-hidden="true" className="text-[#ff0000]/45">
                &middot;
              </span>
              <span>{lt.venueShort}</span>
              <span aria-hidden="true" className="text-[#ff0000]/45">
                &middot;
              </span>
              <span>{lt.targetLabelShort}</span>
            </div>

            <button
              type="button"
              onClick={() => navigateToSection('admin')}
              className={`min-h-[40px] lg:min-h-0 rounded-xl lg:rounded-none px-3.5 py-2 lg:py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider border flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeView === 'admin'
                  ? 'bg-[#cc0000] text-white border-[#ff3333] shadow-[0_0_16px_rgba(255,0,0,0.35)]'
                  : 'border-[#ff0000]/40 text-[#ff4d4d] hover:bg-[#ff0000]/10 hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              {lt.adminDashboard}
            </button>
          </div>
        </div>

        {/* Segmented Portal Section Navigation (3+2 Mobile Grid -> 5-Col Stacked-Icon Tablet Dock -> Original Desktop Bar on lg+) */}
        <nav
          aria-label={lt.navAriaLabel}
          className="mb-6 sm:mb-8 lg:mb-10 grid grid-cols-6 sm:grid-cols-5 gap-1.5 sm:gap-1.5 p-1.5 sm:p-2 lg:p-0 lg:gap-0 lg:flex lg:items-stretch lg:overflow-x-auto no-scrollbar rounded-2xl lg:rounded-none border border-[#4a0c0c] lg:border-[#550000] bg-[#0b0101] lg:bg-[#0a0000] shadow-[0_10px_28px_rgba(0,0,0,0.45)] lg:shadow-none"
        >
          {PORTAL_NAV_ITEMS.map((item, idx) => {
            const isActive = activeView === item.id;
            const NavIcon =
              item.id === 'home'
                ? Home
                : item.id === 'about'
                ? BookOpen
                : item.id === 'sponsor'
                ? HandHeart
                : item.id === 'transparency'
                ? Scale
                : Phone;
            const mobileColSpan = idx < 3 ? 'col-span-2 sm:col-span-1' : 'col-span-3 sm:col-span-1';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToSection(item.id)}
                className={`langar-urdu-heading relative ${mobileColSpan} lg:flex-1 min-h-[44px] sm:min-h-[58px] lg:min-h-0 rounded-xl lg:rounded-none px-2 sm:px-2 lg:px-4 py-2 sm:py-2.5 lg:py-3.5 text-[11px] sm:text-xs lg:text-sm font-semibold lg:whitespace-nowrap transition-all border lg:border-0 lg:border-e lg:last:border-e-0 lg:border-[#3a0000] flex sm:flex-col lg:flex-row items-center justify-center gap-1.5 sm:gap-1 lg:gap-2 text-center active:scale-[0.98] lg:active:scale-100 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-b from-[#2b0505] to-[#170202] lg:bg-none lg:bg-[#ff0000]/14 text-white lg:text-[#ff4d4d] border-[#ff2a2a]/65 shadow-[0_4px_14px_rgba(204,0,0,0.22)] lg:shadow-none'
                    : 'bg-[#110303]/80 lg:bg-transparent border-[#2d0707] text-stone-300 lg:text-stone-400 hover:text-stone-100 hover:bg-[#ff0000]/5'
                }`}
              >
                <NavIcon
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 lg:hidden shrink-0 ${
                    isActive ? 'text-[#ff4444]' : 'text-stone-400'
                  }`}
                />
                <span className="leading-tight max-sm:truncate sm:whitespace-normal sm:overflow-visible sm:leading-snug lg:whitespace-nowrap">
                  {lt.nav[item.id]}
                </span>
                {isActive && (
                  <span className="hidden lg:block absolute inset-x-0 bottom-0 h-[2px] bg-[#ff0000] shadow-[0_0_8px_rgba(255,0,0,0.7)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* =====================================================================
            VIEW 1: HOME / OVERVIEW
           ===================================================================== */}
        {activeView === 'home' && (
          <div className="space-y-6 sm:space-y-8 lg:space-y-14">
            {/* Hero + Official Sacred Charter (Public) / Live Verified Funds Tracker (₹5,000+ Paid Donors) */}
            <section className="relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-b from-[#160000] via-[#0a0000] to-[#050000] border border-[#4a0c0c] lg:border-[#550000] p-4 sm:p-7 lg:p-12 shadow-[0_14px_40px_rgba(95,0,0,0.22)] lg:shadow-[0_20px_60px_rgba(120,0,0,0.28)]">
              {/* Subtle Azadari red rays & top shimmer matching HussainiLangar.tsx */}
              <div aria-hidden="true" className="absolute inset-0 opacity-35 pointer-events-none">
                <RedRaysBackground />
              </div>
              <div
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-[2px] bg-gradient-to-r from-transparent via-[#ff0000] to-transparent"
              />

              {/* Signature Azadari corner brackets */}
              <div className="hidden lg:block absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#ff0000]" />
              <div className="hidden lg:block absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#ff0000]" />
              <div className="hidden lg:block absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#ff0000]" />
              <div className="hidden lg:block absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#ff0000]" />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 lg:gap-12 items-center">
                {/* Left Editorial Identity */}
                <div className="lg:col-span-7 space-y-4 sm:space-y-6">
                  <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#ff3333] font-bold">
                    <span className="h-[2px] w-7 sm:w-10 bg-gradient-to-r from-transparent to-[#ff0000]" />
                    <span>{lt.heroEyebrow}</span>
                  </div>

                  <h1 className={`text-3xl sm:text-5xl lg:text-6xl ${fontHeading} font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-tr from-[#aa0000] via-[#ff1a1a] to-[#770000] leading-[1.12] sm:leading-[1.08] [filter:drop-shadow(0_0_18px_rgba(255,0,0,0.55))]`}>
                    {language === 'en' ? lt.hussainiLangar.toUpperCase() : lt.hussainiLangar}
                  </h1>

                  <p className={`text-base sm:text-xl ${fontHeading} ${language === 'en' ? 'italic' : ''} text-red-200/95 leading-relaxed`}>
                    &ldquo;{lt.heroTagline}&rdquo;
                  </p>

                  {summary.verifiedFundsUnlocked && (
                    /* 2-Column Occasion & Venue Cards (shown on left only when right column displays Verified Funds) */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-1">
                      <div className="rounded-xl lg:rounded-none bg-[#120000]/90 border border-[#4a0c0c] lg:border-[#550000] px-3.5 sm:px-4 py-3 flex items-start gap-3">
                        <Calendar className="w-4 h-4 text-[#ff3333] shrink-0 mt-0.5" />
                        <div>
                          <div className="text-[10px] uppercase tracking-[0.2em] text-[#ff5555] font-semibold">
                            {lt.specialOccasionLabel}
                          </div>
                          <div className={`text-sm ${fontHeading} font-bold text-white mt-0.5`}>
                            {lt.occasionShort}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl lg:rounded-none bg-[#120000]/90 border border-[#4a0c0c] lg:border-[#550000] px-3.5 sm:px-4 py-3 flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-[#ff3333] shrink-0 mt-0.5" />
                        <div>
                          <div className="text-[10px] uppercase tracking-[0.2em] text-[#ff5555] font-semibold">
                            {lt.sacredVenueLabel}
                          </div>
                          <div className={`text-sm ${fontHeading} font-bold text-white mt-0.5`}>
                            {lt.venueShort}
                          </div>
                          <div className="text-[11px] text-stone-400">{lt.locationFull}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-2xl">
                    {lt.heroIntroBeforeVenue}{' '}
                    <strong className="text-white">{lt.venueShort}</strong>{' '}
                    {lt.heroIntroBetweenVenueOccasion}{' '}
                    <strong className="text-red-200">{lt.occasionShort}</strong>{' '}
                    {lt.heroIntroAfterOccasion}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5 sm:gap-3.5 lg:gap-4 pt-1 sm:pt-2">
                    <button
                      type="button"
                      onClick={() => navigateToSection('sponsor')}
                      className="min-h-[50px] lg:min-h-0 rounded-xl lg:rounded-none px-6 sm:px-7 py-3 sm:py-3.5 bg-[#cc0000] hover:bg-[#ff0000] active:scale-[0.98] lg:active:scale-100 text-white border border-[#ff3333]/40 shadow-[0_6px_22px_rgba(255,0,0,0.3)] lg:shadow-[0_0_22px_rgba(255,0,0,0.35)] hover:shadow-[0_0_32px_rgba(255,0,0,0.55)] font-bold text-xs sm:text-sm uppercase tracking-[0.14em] sm:tracking-[0.16em] transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {lt.ctaBecomeSponsor}
                      <ForwardArrow className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(
                          SPONSORSHIP_CATEGORIES[SPONSORSHIP_CATEGORIES.length - 1]
                        );
                        navigateToSection('sponsor', { scrollToForm: true });
                      }}
                      className="min-h-[48px] sm:min-h-[50px] lg:min-h-0 rounded-xl lg:rounded-none px-6 sm:px-7 py-3 sm:py-3.5 bg-[#160000] hover:bg-[#2a0000] active:scale-[0.98] lg:active:scale-100 text-red-100 border border-[#ff0000]/45 font-bold text-xs sm:text-sm uppercase tracking-[0.14em] sm:tracking-[0.16em] transition-colors text-center cursor-pointer"
                    >
                      {lt.ctaContributeNow}
                    </button>
                  </div>

                  <div className="pt-4 sm:pt-5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-x-6 sm:gap-y-2.5 text-[11px] sm:text-xs text-stone-400 border-t border-[#3a0000]">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#ff3333] shrink-0" />
                      {lt.trustAudited}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#ff3333] shrink-0" />
                      {lt.trustReceipt}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-[#ff3333] shrink-0" />
                      {lt.trustLedger}
                    </span>
                    {!summary.verifiedFundsUnlocked && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowDonorUnlockForm((prev) => !prev);
                          setDonorUnlockError('');
                        }}
                        className="inline-flex items-center gap-1.5 text-stone-400 hover:text-red-200 underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5 text-[#ff4444] shrink-0" />
                        <span>
                          {language === 'ur'
                            ? '₹5,000+ ادا شدہ ڈونر؟'
                            : language === 'hi'
                            ? '₹5,000+ भुगतान दानदाता?'
                            : language === 'ro'
                            ? '₹5,000+ Ada-shuda Donor?'
                            : 'Paid ₹5,000+ Donor?'}
                        </span>
                      </button>
                    )}
                  </div>

                  {!summary.verifiedFundsUnlocked && showDonorUnlockForm && (
                    <form
                      onSubmit={handleUnlockVerifiedFunds}
                      className="rounded-xl lg:rounded-none bg-[#0e0000] border border-[#4a0c0c] lg:border-[#4a0000] p-3.5 sm:p-4 max-w-xl space-y-2.5"
                    >
                      <div className="text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#ff4444] font-semibold">
                        {language === 'ur'
                          ? 'تصدیق شدہ فنڈز دیکھنے کے لیے اپنی ₹5,000+ ادا شدہ رسید کی تصدیق کریں'
                          : language === 'hi'
                          ? 'सत्यापित फंड्स देखने के लिए अपनी ₹5,000+ भुगतान रसीद सत्यापित करें'
                          : language === 'ro'
                          ? 'Live Tasdeeq-shuda Funds dekhne ke liye apni ₹5,000+ Receipt tasdeeq karein'
                          : 'Verify your ₹5,000+ Paid Donation to view Live Verified Funds'}
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={donorUnlockInput}
                          onChange={(e) => {
                            setDonorUnlockInput(e.target.value);
                            if (donorUnlockError) setDonorUnlockError('');
                          }}
                          placeholder={
                            language === 'ur'
                              ? 'ریفرنس آئی ڈی، رسید نمبر، موبائل یا ای میل'
                              : language === 'hi'
                              ? 'रेफरेंस आईडी, रसीद नंबर, मोबाइल या ईमेल'
                              : language === 'ro'
                              ? 'Reference ID, Receipt No., Mobile ya Email'
                              : 'Reference ID, Receipt No., Mobile, or Email'
                          }
                          className="flex-1 min-h-[46px] lg:min-h-0 rounded-xl lg:rounded-none px-3.5 lg:px-3 py-2 text-base lg:text-xs bg-[#050000] border border-[#4a0c0c] lg:border-[#4a0000] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff0000]"
                        />
                        <button
                          type="submit"
                          disabled={donorUnlockLoading}
                          className="min-h-[46px] lg:min-h-0 rounded-xl lg:rounded-none px-5 lg:px-4 py-2 bg-[#cc0000] hover:bg-[#ff0000] text-white text-xs font-bold uppercase tracking-wider shrink-0 disabled:opacity-60 cursor-pointer"
                        >
                          {donorUnlockLoading
                            ? language === 'ur'
                              ? 'تصدیق...'
                              : language === 'hi'
                              ? 'सत्यापन...'
                              : language === 'ro'
                              ? 'Tasdeeq ho rahi hai...'
                              : 'Verifying...'
                            : language === 'ur'
                            ? 'دیکھیں'
                            : language === 'hi'
                            ? 'अनलॉक करें'
                            : language === 'ro'
                            ? 'Unlock Karein'
                            : 'Unlock'}
                        </button>
                      </div>
                      {donorUnlockError && (
                        <p className="text-[11px] text-amber-300 leading-snug">
                          {donorUnlockError}
                        </p>
                      )}
                    </form>
                  )}
                </div>

                {/* Right Column: Live Verified Funds Card (ONLY for ₹5,000+ Paid Donors) OR Official Ceremonial Charter Panel */}
                {summary.verifiedFundsUnlocked ? (
                  <div className="lg:col-span-5">
                    <div className="rounded-2xl lg:rounded-none bg-[#050000]/95 border border-[#5a0d0d] lg:border-[#660000] p-4 sm:p-6 lg:p-7 space-y-5 sm:space-y-5 lg:space-y-6 shadow-[0_0_35px_rgba(120,0,0,0.22)]">
                      <div className="flex items-start justify-between gap-4 border-b border-[#3a0000] pb-3.5 sm:pb-4">
                        <div>
                          <div className="text-[11px] uppercase tracking-[0.22em] text-[#ff4444] font-semibold">
                            {lt.officialTargetEyebrow}
                          </div>
                          <div dir="ltr" className={`text-2xl sm:text-3xl lg:text-4xl ${fontHeading} font-bold text-white mt-1 tabular-nums`}>
                            {formatInr(summary.targetAmount)}
                          </div>
                          <div className="text-xs text-stone-400 mt-0.5">
                            {lt.campaignSubtitle}
                          </div>
                        </div>
                        <Landmark className="w-7 h-7 sm:w-8 sm:h-8 text-[#ff3333] shrink-0" />
                      </div>

                      {/* Dynamic Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between text-xs font-semibold">
                          <span className="uppercase tracking-wider text-[#ff4444]">
                            {lt.verifiedFundsRaised}
                          </span>
                          <span dir="ltr" className="text-white font-bold tabular-nums">
                            {summary.progressPercent.toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full h-2.5 sm:h-3 rounded-full lg:rounded-none bg-[#1a0000] overflow-hidden border border-[#550000]">
                          <div
                            className="h-full bg-gradient-to-r from-[#660000] via-[#cc0000] to-[#ff1a1a] shadow-[0_0_12px_rgba(255,0,0,0.6)] transition-all duration-700"
                            style={{ width: `${progressWidth}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-stone-400">
                          {loading ? lt.loadingLiveRecords : lt.liveProgressNote}
                        </p>
                      </div>

                      {/* Key Metrics Grid (2x2 on Mobile & Desktop Sidebar, 4-Across on Tablet) */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 sm:gap-3">
                        <div className="rounded-xl lg:rounded-none bg-[#120000] border border-[#3a0000] p-3 sm:p-3.5">
                          <div className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                            {lt.totalAmountRaised}
                          </div>
                          <div dir="ltr" className={`text-lg sm:text-xl ${fontHeading} font-bold text-[#ff4d4d] mt-1 tabular-nums`}>
                            {formatInr(summary.totalReceived)}
                          </div>
                        </div>

                        <div className="rounded-xl lg:rounded-none bg-[#120000] border border-[#3a0000] p-3 sm:p-3.5">
                          <div className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                            {lt.remainingAmount}
                          </div>
                          <div dir="ltr" className={`text-lg sm:text-xl ${fontHeading} font-bold text-white mt-1 tabular-nums`}>
                            {formatInr(summary.remainingTarget)}
                          </div>
                        </div>

                        <div className="rounded-xl lg:rounded-none bg-[#120000] border border-[#3a0000] p-3 sm:p-3.5">
                          <div className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                            {lt.totalSponsors}
                          </div>
                          <div dir="ltr" className={`text-lg sm:text-xl ${fontHeading} font-bold text-white mt-1 tabular-nums`}>
                            {summary.totalSponsors}
                          </div>
                        </div>

                        <div className="rounded-xl lg:rounded-none bg-[#120000] border border-[#3a0000] p-3 sm:p-3.5">
                          <div className="text-[10px] uppercase tracking-wider text-[#ff5555] font-semibold">
                            {lt.committedPledges}
                          </div>
                          <div dir="ltr" className={`text-lg sm:text-xl ${fontHeading} font-bold text-red-200 mt-1 tabular-nums`}>
                            {formatInr(summary.totalCommitted)}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl lg:rounded-none flex items-center justify-between gap-2 bg-emerald-950/35 border border-emerald-500/35 px-3 py-2 text-[11px] text-emerald-200">
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate">
                            {language === 'ur'
                              ? `تصدیق شدہ ₹5,000+ ڈونر رسائی${summary.donorAccessName ? ` · ${summary.donorAccessName}` : ''}`
                              : language === 'hi'
                              ? `सत्यापित ₹5,000+ दानदाता एक्सेस${summary.donorAccessName ? ` · ${summary.donorAccessName}` : ''}`
                              : language === 'ro'
                              ? `Tasdeeq-shuda ₹5,000+ Donor Access${summary.donorAccessName ? ` · ${summary.donorAccessName}` : ''}`
                              : `Verified ₹5,000+ Paid Donor Access${summary.donorAccessName ? ` · ${summary.donorAccessName}` : ''}`}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={handleLockVerifiedFunds}
                          className="text-[10px] uppercase tracking-wider text-stone-300 hover:text-white underline shrink-0 cursor-pointer"
                        >
                          {language === 'ur' ? 'لاک کریں' : language === 'hi' ? 'लॉक' : language === 'ro' ? 'Lock Karein' : 'Lock'}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigateToSection('sponsor')}
                        className="w-full min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none py-3 sm:py-3.5 px-5 bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 shadow-[0_0_20px_rgba(255,0,0,0.3)] font-bold text-xs uppercase tracking-[0.18em] transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {lt.ctaRegisterSponsorship}
                        <ForwardArrow className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="lg:col-span-5">
                    <div className="relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-b from-[#110000] via-[#070000] to-[#050000] border border-[#520c0c] lg:border-[#5c0000] p-4 sm:p-6 lg:p-7 shadow-[0_0_40px_rgba(120,0,0,0.24)]">
                      {/* Subtle atmospheric crimson top glow & inner corner accents */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-56 h-36 bg-[#ff0000]/16 blur-3xl rounded-full"
                      />
                      <div className="hidden lg:block absolute top-0 left-0 w-3.5 h-3.5 border-t border-l border-[#ff3333]/80" />
                      <div className="hidden lg:block absolute top-0 right-0 w-3.5 h-3.5 border-t border-r border-[#ff3333]/80" />
                      <div className="hidden lg:block absolute bottom-0 left-0 w-3.5 h-3.5 border-b border-l border-[#ff3333]/80" />
                      <div className="hidden lg:block absolute bottom-0 right-0 w-3.5 h-3.5 border-b border-r border-[#ff3333]/80" />

                      {/* Tablet 2-Column Split (Crest Left | Charter + CTA Right) -> Stacked on Mobile & Desktop Sidebar */}
                      <div className="relative z-10 flex flex-col sm:grid sm:grid-cols-12 sm:items-center sm:gap-6 lg:flex lg:flex-col lg:items-stretch space-y-4 sm:space-y-0 lg:space-y-5">
                        {/* Official Markaz Crest & Ya Aba Abdillah Calligraphy */}
                        <div className="sm:col-span-5 lg:col-span-12 flex flex-col items-center justify-center text-center space-y-2.5 sm:space-y-2 lg:space-y-3 pt-1 sm:border-e sm:border-[#2e0000] sm:pe-5 lg:border-e-0 lg:pe-0">
                          <img
                            src="/logo.png"
                            alt={lt.foundationName}
                            className="w-[80px] h-[80px] sm:w-28 sm:h-28 lg:w-[150px] lg:h-[150px] object-contain drop-shadow-[0_0_22px_rgba(255,40,40,0.32)]"
                          />
                          <div
                            aria-label="As-Salamu Alaika Ya Aba Abdillah"
                            className="w-[231px] h-[140px] max-sm:text-[17px] max-sm:!mt-[-45px] max-sm:pt-0 max-sm:!mb-[-50px] sm:w-[220px] sm:h-[125px] sm:!mt-[-34px] sm:!mb-[-38px] lg:h-[200px] lg:w-[270px] lg:!mt-[-65px] lg:ml-0 lg:!mb-[-80px] bg-gradient-to-r from-[#cc1111] via-[#ffd7b5] to-[#cc1111]"
                            style={{
                              WebkitMaskImage: "url('/aba-abdillah.png')",
                              WebkitMaskSize: 'contain',
                              WebkitMaskRepeat: 'no-repeat',
                              WebkitMaskPosition: 'center',
                              maskImage: "url('/aba-abdillah.png')",
                              maskSize: 'contain',
                              maskRepeat: 'no-repeat',
                              maskPosition: 'center',
                              filter: 'drop-shadow(0 0 12px rgba(255, 45, 45, 0.45))',
                            }}
                          />
                        </div>

                        {/* Ornamental Crimson Hairline Divider (Mobile & Desktop) */}
                        <div className="sm:hidden lg:flex items-center justify-center gap-3">
                          <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#660000]" />
                          <span className="w-1.5 h-1.5 rotate-45 bg-[#ff3333] shadow-[0_0_8px_rgba(255,0,0,0.8)]" />
                          <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#660000]" />
                        </div>

                        {/* Structured Sacred Event Charter + CTA */}
                        <div className="sm:col-span-7 lg:col-span-12 space-y-4 sm:space-y-4 lg:space-y-5">
                          <dl className="divide-y divide-[#2e0000]">
                            <div className="py-2.5 sm:py-2.5 lg:py-3 first:pt-0 flex items-start gap-3">
                              <Calendar className="w-4 h-4 text-[#ff3333] shrink-0 mt-1" />
                              <div className="min-w-0">
                                <dt className="text-[10px] uppercase tracking-[0.2em] text-[#ff5555] font-semibold">
                                  {lt.specialOccasionLabel}
                                </dt>
                                <dd className={`text-sm sm:text-base ${fontHeading} font-bold text-white mt-0.5`}>
                                  {lt.occasionShort}
                                </dd>
                              </div>
                            </div>

                            <div className="py-2.5 sm:py-2.5 lg:py-3 flex items-start gap-3">
                              <MapPin className="w-4 h-4 text-[#ff3333] shrink-0 mt-1" />
                              <div className="min-w-0">
                                <dt className="text-[10px] uppercase tracking-[0.2em] text-[#ff5555] font-semibold">
                                  {lt.sacredVenueLabel}
                                </dt>
                                <dd className={`text-sm sm:text-base ${fontHeading} font-bold text-white mt-0.5`}>
                                  {lt.venueShort}
                                </dd>
                                <dd className="text-[11px] text-stone-400 mt-0.5">{lt.locationFull}</dd>
                              </div>
                            </div>

                            <div className="py-2.5 sm:py-2.5 lg:py-3 last:pb-0 flex items-start gap-3">
                              <Landmark className="w-4 h-4 text-[#ff3333] shrink-0 mt-1" />
                              <div className="min-w-0">
                                <dt className="text-[10px] uppercase tracking-[0.2em] text-[#ff5555] font-semibold">
                                  {lt.fieldOrganiser}
                                </dt>
                                <dd className={`text-sm sm:text-base ${fontHeading} font-bold text-white mt-0.5`}>
                                  {lt.foundationName}
                                </dd>
                              </div>
                            </div>
                          </dl>

                          <button
                            type="button"
                            onClick={() => navigateToSection('sponsor')}
                            className="w-full min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none py-3 px-5 bg-[#160000] hover:bg-[#cc0000] active:scale-[0.98] lg:active:scale-100 text-red-100 hover:text-white border border-[#660000] hover:border-[#ff3333] font-bold text-xs uppercase tracking-[0.18em] transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {lt.ctaRegisterSponsorship}
                            <ForwardArrow className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Langar Seva Impact Highlights + Anchored ₹15,00,000 Official Target */}
            <section className="relative rounded-2xl lg:rounded-none bg-gradient-to-b from-[#0e0000] via-[#080000] to-[#050000] border border-[#4a0c0c] lg:border-[#550000] p-4 sm:p-7 lg:p-10 shadow-[0_0_40px_rgba(85,0,0,0.22)]">
              <div className="hidden lg:block absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#ff0000]" />
              <div className="hidden lg:block absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#ff0000]" />
              <div className="hidden lg:block absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#ff0000]" />
              <div className="hidden lg:block absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#ff0000]" />

              {/* Editorial Header Band + Anchored Official Target Callout */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5 lg:gap-6 border-b border-[#3a0000] pb-4 sm:pb-5 lg:pb-6 mb-5 sm:mb-6 lg:mb-7">
                <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="h-[2px] w-7 sm:w-10 bg-[#ff0000]" />
                    <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#ff4444] font-semibold">
                      {lt.sevaImpactEyebrow}
                    </span>
                  </div>
                  <h2 className={`text-xl sm:text-3xl ${fontHeading} font-bold text-white leading-tight`}>
                    {lt.sevaImpactHeading}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                    {lt.sevaImpactSubtitle}
                  </p>
                </div>

                {/* Anchored ₹15,00,000 Official Seva Target Badge (Public Institutional Benchmark) */}
                <div className="rounded-xl lg:rounded-none bg-gradient-to-b from-[#200000] to-[#0f0000] border border-[#ff0000]/45 px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-4 sm:gap-5 shrink-0 shadow-[0_0_24px_rgba(140,0,0,0.22)]">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.22em] text-[#ff5555] font-semibold">
                      {lt.sevaImpactTargetLabel}
                    </div>
                    <div
                      dir="ltr"
                      className={`text-2xl sm:text-3xl ${fontHeading} font-bold text-white mt-0.5 tabular-nums`}
                    >
                      {lt.targetAmountText}
                    </div>
                    <div className="text-[11px] text-red-200/80 mt-0.5">
                      {lt.targetWords}
                    </div>
                  </div>
                  <Landmark className="w-7 h-7 text-[#ff3333] shrink-0 opacity-90" />
                </div>
              </div>

              {/* 4-Column Architectural Hairline-Divided Seva Impact Grid (Elevated Rounded Cards on Mobile & Tablet) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-px lg:bg-[#3a0000] lg:border lg:border-[#3a0000]">
                {[
                  {
                    index: '01',
                    tag: lt.sevaImpact1Tag,
                    title: lt.sevaImpact1Title,
                    desc: lt.sevaImpact1Desc,
                    Icon: Utensils,
                  },
                  {
                    index: '02',
                    tag: lt.sevaImpact2Tag,
                    title: lt.sevaImpact2Title,
                    desc: lt.sevaImpact2Desc,
                    Icon: Droplets,
                  },
                  {
                    index: '03',
                    tag: lt.sevaImpact3Tag,
                    title: lt.sevaImpact3Title,
                    desc: lt.sevaImpact3Desc,
                    Icon: Users,
                  },
                  {
                    index: '04',
                    tag: lt.sevaImpact4Tag,
                    title: lt.sevaImpact4Title,
                    desc: lt.sevaImpact4Desc,
                    Icon: ShieldCheck,
                  },
                ].map(({ index, tag, title, desc, Icon }) => (
                  <div
                    key={index}
                    className="rounded-xl lg:rounded-none border border-[#3d0a0a] lg:border-0 bg-[#0d0202] lg:bg-[#0a0000] hover:bg-[#140000] transition-colors p-4 sm:p-5 lg:p-6 flex flex-col justify-between gap-3 sm:gap-4"
                  >
                    <div className="space-y-2 sm:space-y-2.5 lg:space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#ff5555] font-semibold">
                          <span dir="ltr" className="text-stone-500 me-1.5 font-mono">
                            {index}
                          </span>
                          {tag}
                        </span>
                        <Icon className="w-4 h-4 text-[#ff3333] shrink-0" />
                      </div>
                      <h3 className={`text-base sm:text-lg ${fontHeading} font-bold text-white leading-snug`}>
                        {title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-stone-300/90 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* ₹15 Lakh Target Amanat & Refund/Notification Assurance */}
              <div className="relative overflow-hidden mt-5 sm:mt-6 rounded-2xl lg:rounded-none bg-gradient-to-b from-[#160000] via-[#0c0000] to-[#060000] border border-[#520c0c] lg:border-[#660000] p-4 sm:p-5 space-y-2.5 shadow-[0_10px_28px_rgba(95,0,0,0.2)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#ff2a2a]/70 to-transparent"
                />
                <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-3 h-3 border-t border-l border-[#ff2a2a]" />
                <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#ff2a2a]" />
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#ff3333] shrink-0 mt-0.5" />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#ff4d4d] font-bold">
                      {lt.targetAssuranceEyebrow}
                    </div>
                    <h3 className={`langar-urdu-heading text-sm sm:text-base ${fontHeading} font-bold text-white leading-snug`}>
                      {lt.targetAssuranceTitle}
                    </h3>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs sm:text-sm text-stone-200 leading-relaxed border-t border-[#3a0000] pt-2.5">
                  <p>{lt.targetAssuranceNotMet}</p>
                  <p className="text-red-200 font-medium">{lt.targetAssuranceMet}</p>
                </div>
              </div>

              {/* Action Footer */}
              <div className="mt-5 sm:mt-6 lg:mt-7 pt-4 sm:pt-5 border-t border-[#2e0000] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
                <p className="text-xs text-stone-400 max-w-2xl leading-relaxed">
                  {lt.sevaImpactFooterNote}
                </p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 lg:gap-4 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigateToSection('transparency')}
                    className="min-h-[44px] lg:min-h-0 rounded-xl lg:rounded-none border border-[#440c0c] lg:border-0 bg-[#120303] lg:bg-transparent px-4 lg:px-0 text-xs font-semibold text-[#ff4444] hover:text-red-200 lg:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    {lt.sevaImpactCtaBudget}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToSection('sponsor')}
                    className="min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none px-5 py-2.5 bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/35 shadow-[0_0_16px_rgba(255,0,0,0.28)] font-bold text-xs uppercase tracking-[0.16em] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {lt.sevaImpactCtaSponsor}
                    <ForwardArrow className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </section>

            {/* Message of Imam Hussain (AS) & Ajmer Sharif Spiritual Heritage Visuals */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-6 grid grid-cols-2 gap-2.5 sm:gap-4 lg:gap-5">
                <div className="rounded-2xl lg:rounded-none bg-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] p-2 sm:p-2.5 group">
                  <div className="relative overflow-hidden rounded-xl lg:rounded-none">
                    <div className="absolute inset-0 bg-[#ff0000]/15 mix-blend-color z-10 group-hover:opacity-0 transition-opacity duration-500 pointer-events-none" />
                    <img
                      src="https://i.postimg.cc/65CzDfGz/Whats-App-Image-2026-11-15-at-10-20-08-PM.jpg"
                      alt={lt.heritageCaption1}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-36 sm:h-48 lg:h-56 object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-500"
                    />
                  </div>
                  <div className="pt-2.5 sm:pt-3 px-1 text-[11px] sm:text-xs text-[#ff5555] font-semibold uppercase tracking-wider">
                    {lt.heritageCaption1}
                  </div>
                </div>
                <div className="rounded-2xl lg:rounded-none bg-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] p-2 sm:p-2.5 lg:mt-8 group">
                  <div className="relative overflow-hidden rounded-xl lg:rounded-none">
                    <div className="absolute inset-0 bg-[#ff0000]/15 mix-blend-color z-10 group-hover:opacity-0 transition-opacity duration-500 pointer-events-none" />
                    <img
                      src="/langar-fatimiyyah.jpg"
                      alt={lt.heritageCaption2}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-36 sm:h-48 lg:h-56 object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-500"
                    />
                  </div>
                  <div className="pt-2.5 sm:pt-3 px-1 text-[11px] sm:text-xs text-stone-400 font-medium">
                    {lt.heritageCaption2}
                  </div>
                </div>
                <div className="rounded-2xl lg:rounded-none bg-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] p-2.5 col-span-2 group">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 items-center">
                    <div className="relative overflow-hidden rounded-xl lg:rounded-none">
                      <div className="absolute inset-0 bg-[#ff0000]/15 mix-blend-color z-10 group-hover:opacity-0 transition-opacity duration-500 pointer-events-none" />
                      <img
                        src="/langar.jpg"
                        alt={lt.heritageCardTitle}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-40 sm:h-44 object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-500"
                      />
                    </div>
                    <div className="px-1.5 sm:px-2 py-1 sm:py-2 space-y-1.5 sm:space-y-2">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-[#ff4444] font-semibold">
                        {lt.heritageCardEyebrow}
                      </div>
                      <h3 className={`${fontHeading} text-base font-bold text-white`}>
                        {lt.heritageCardTitle}
                      </h3>
                      <p className="text-xs text-stone-400 leading-relaxed">
                        {lt.heritageCardBody}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4 sm:space-y-5">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="h-[2px] w-8 sm:w-12 bg-[#ff0000]" />
                  <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#ff4444] font-semibold">
                    {lt.messageEyebrow}
                  </span>
                </div>
                <h2 className={`text-2xl sm:text-4xl ${fontHeading} font-bold text-white leading-tight`}>
                  {lt.messageHeading}
                </h2>
                <div className="relative rounded-2xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] p-4 sm:p-6">
                  <div className="hidden lg:block absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#ff0000]" />
                  <div className="hidden lg:block absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#ff0000]" />
                  <p className={`${fontHeading} ${language === 'en' ? 'italic' : ''} text-red-200/95 text-base sm:text-lg leading-relaxed`}>
                    &ldquo;{lt.messageQuote}&rdquo;
                  </p>
                </div>
                <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
                  {lt.messageBodyBeforeVenue}{' '}
                  <strong className="text-white">
                    {language === 'en' ? lt.venueShort : lt.hussainiLangar}
                  </strong>{' '}
                  {lt.messageBodyBetweenVenueOccasion}{' '}
                  <strong className="text-red-200">{lt.occasionShort}</strong>{' '}
                  {lt.messageBodyAfterOccasion}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5 lg:gap-4 pt-1 sm:pt-2">
                  <div className="rounded-xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#3d0a0a] lg:border-[#440000] p-3.5 sm:p-4">
                    <div className={`langar-urdu-heading ${fontHeading} font-bold text-[#ff4444] text-base`}>
                      {lt.pillar1Title}
                    </div>
                    <p className="text-xs text-stone-400 mt-1">
                      {lt.pillar1Desc}
                    </p>
                  </div>
                  <div className="rounded-xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#3d0a0a] lg:border-[#440000] p-3.5 sm:p-4">
                    <div className={`langar-urdu-heading ${fontHeading} font-bold text-[#ff4444] text-base`}>
                      {lt.pillar2Title}
                    </div>
                    <p className="text-xs text-stone-400 mt-1">
                      {lt.pillar2Desc}
                    </p>
                  </div>
                  <div className="rounded-xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#3d0a0a] lg:border-[#440000] p-3.5 sm:p-4">
                    <div className={`langar-urdu-heading ${fontHeading} font-bold text-[#ff4444] text-base`}>
                      {lt.pillar3Title}
                    </div>
                    <p className="text-xs text-stone-400 mt-1">
                      {lt.pillar3Desc}
                    </p>
                  </div>
                </div>

                <div className="pt-1 sm:pt-2 flex flex-wrap gap-3 lg:gap-5">
                  <button
                    type="button"
                    onClick={() => navigateToSection('about')}
                    className="min-h-[44px] lg:min-h-0 rounded-xl lg:rounded-none border border-[#440c0c] lg:border-0 bg-[#120303] lg:bg-transparent px-4 lg:px-0 text-xs sm:text-sm font-semibold text-[#ff4444] hover:text-red-200 lg:underline underline-offset-4 cursor-pointer"
                  >
                    {lt.linkReadMission}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToSection('transparency')}
                    className="min-h-[44px] lg:min-h-0 rounded-xl lg:rounded-none border border-[#440c0c] lg:border-0 bg-[#120303] lg:bg-transparent px-4 lg:px-0 text-xs sm:text-sm font-semibold text-[#ff4444] hover:text-red-200 lg:underline underline-offset-4 cursor-pointer"
                  >
                    {lt.linkInspectBudget}
                  </button>
                </div>
              </div>
            </section>

            {/* Featured Sponsorship Categories Preview */}
            <section className="border-t border-[#3a0000] pt-8 sm:pt-10 lg:pt-14 space-y-5 sm:space-y-6 lg:space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
                <div>
                  <div className="flex items-center gap-2.5 sm:gap-3 mb-1.5 sm:mb-2">
                    <div className="h-[2px] w-7 sm:w-10 bg-[#ff0000]" />
                    <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#ff4444] font-semibold">
                      {lt.tiersEyebrow}
                    </span>
                  </div>
                  <h2 className={`text-2xl sm:text-3xl ${fontHeading} font-bold text-white`}>
                    {lt.tiersHeading}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-2xl">
                    {lt.tiersSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateToSection('sponsor')}
                  className="min-h-[42px] lg:min-h-0 rounded-xl lg:rounded-none px-3.5 lg:px-0 border border-[#440c0c] lg:border-0 bg-[#120303] lg:bg-transparent text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#ff4444] hover:text-red-200 inline-flex items-center gap-1.5 shrink-0 self-start md:self-auto cursor-pointer"
                >
                  {lt.viewAll8Categories}
                  <ForwardArrow className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
                {SPONSORSHIP_CATEGORIES.slice(0, 4).map((cat) => {
                  const catCopy = getCategoryCopy(cat);
                  return (
                    <div
                      key={cat.id}
                      className={`rounded-2xl lg:rounded-none border p-3.5 sm:p-5 lg:p-6 flex flex-col justify-between transition-all ${
                        cat.featured
                          ? 'bg-gradient-to-b from-[#200000] to-[#0a0000] border-[#ff0000]/55 shadow-[0_0_25px_rgba(255,0,0,0.12)]'
                          : 'bg-[#0c0202] lg:bg-[#0a0000] border-[#440c0c] lg:border-[#440000] hover:border-[#ff0000]/50'
                      }`}
                    >
                      <div>
                        <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.2em] font-semibold text-[#ff5555]">
                          {catCopy.tierLabel}
                        </div>
                        <h3 className={`text-sm sm:text-lg lg:text-xl ${fontHeading} font-bold mt-1.5 sm:mt-2 text-white leading-snug`}>
                          {catCopy.title}
                        </h3>
                        <div dir="ltr" className={`text-base sm:text-2xl ${fontHeading} font-bold mt-2 sm:mt-3 pb-2 sm:pb-3 border-b border-[#3a0000] text-[#ff4d4d] tabular-nums`}>
                          {catCopy.displayAmount}
                        </div>
                        <p className="text-[11px] sm:text-xs leading-relaxed mt-2 sm:mt-3 text-stone-400 line-clamp-2 sm:line-clamp-none">
                          {catCopy.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectCategoryAndRegister(cat)}
                        className={`mt-3.5 sm:mt-5 lg:mt-6 w-full min-h-[42px] sm:min-h-[46px] lg:min-h-0 rounded-xl lg:rounded-none py-2 sm:py-2.5 px-3 sm:px-4 text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] sm:tracking-[0.15em] active:scale-[0.98] lg:active:scale-100 transition-all cursor-pointer ${
                          cat.featured
                            ? 'bg-[#cc0000] hover:bg-[#ff0000] text-white shadow-[0_0_16px_rgba(255,0,0,0.3)]'
                            : 'border border-[#ff0000]/40 bg-[#ff0000]/10 hover:bg-[#cc0000] hover:text-white text-[#ff4d4d]'
                        }`}
                      >
                        {lt.selectCategoryBtn}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Closing Spiritual Motto Banner */}
            <section className="relative rounded-2xl lg:rounded-none bg-gradient-to-b from-[#1a0000] to-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] px-4 py-7 sm:px-6 sm:py-9 lg:py-10 text-center shadow-[0_0_40px_rgba(120,0,0,0.2)]">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[2px] bg-gradient-to-r from-transparent via-[#ff0000] to-transparent" />
              <div className="text-[11px] sm:text-xs uppercase tracking-[0.28em] sm:tracking-[0.35em] text-[#ff3333] font-bold">
                {lt.mottoLabbaik}
              </div>
              <p className={`langar-urdu-heading ${fontHeading} text-xl sm:text-3xl text-white mt-2.5 sm:mt-3 max-w-2xl mx-auto`}>
                {lt.closingHeading}
              </p>
              <div className="mt-5 sm:mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateToSection('sponsor')}
                  className="w-full sm:w-auto min-h-[50px] lg:min-h-0 rounded-xl lg:rounded-none px-7 sm:px-8 lg:px-6 py-3 bg-[#cc0000] hover:bg-[#ff0000] active:scale-[0.98] lg:active:scale-100 text-white border border-[#ff3333]/40 shadow-[0_0_18px_rgba(255,0,0,0.32)] font-bold text-xs uppercase tracking-[0.16em] transition-all cursor-pointer"
                >
                  {lt.openSponsorshipFormBtn}
                </button>
              </div>
            </section>
          </div>
        )}

        {/* =====================================================================
            VIEW 2: ABOUT HUSSAINI LANGAR
           ===================================================================== */}
        {activeView === 'about' && (
          <section className="max-w-5xl mx-auto space-y-6 sm:space-y-10">
            <div className="border-b border-[#3a0808] lg:border-[#440000] pb-4 sm:pb-6">
              <div className="flex items-center gap-2.5 sm:gap-3 mb-1.5 sm:mb-2">
                <div className="h-[2px] w-7 sm:w-10 bg-[#ff0000]" />
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#ff4444] font-semibold">
                  {lt.aboutEyebrow}
                </span>
              </div>
              <h1 className={`text-2xl sm:text-4xl ${fontHeading} font-bold text-white mt-1 sm:mt-2`}>
                {lt.aboutHeading}
              </h1>
              <p className={`text-sm sm:text-base ${fontHeading} ${language === 'en' ? 'italic' : ''} text-red-200/90 mt-1.5 sm:mt-2`}>
                &ldquo;{lt.heroTagline}&rdquo;
              </p>
            </div>

            <div className="relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-br from-[#140000] via-[#080000] to-[#040000] border border-[#4a0c0c] lg:border-[#4c0000] shadow-[0_18px_48px_rgba(95,0,0,0.22)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(204,0,0,0.14),transparent_58%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#ff2a2a]/75 to-transparent"
              />

              <div className="relative grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-[#330000]">
                {/* Gallery Plate Column (5 Cols): Clean 3-Photo Editorial Showcase + Overflow-Proof Scale Ledger */}
                <div className="lg:col-span-5 p-4 sm:p-6 lg:p-7 bg-[#060000]/75 flex flex-col justify-start gap-4 sm:gap-5">
                  <div className="flex items-center justify-between gap-3 border-b border-[#2e0000] pb-2.5 sm:pb-3">
                    <span className="langar-urdu-heading uppercase tracking-[0.18em] text-[#ff4d4d] font-semibold text-[11px]">
                      {lt.venueShort}
                    </span>
                    <span dir="ltr" className="font-mono text-[10px] text-stone-500 tabular-nums shrink-0">
                      10 MUHARRAM
                    </span>
                  </div>

                  {/* All 3 Photos Cleanly Framed (Mobile: 1+2 · Tablet: 3-Across · Laptop: Clean Full-Width Trio) */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 sm:gap-3">
                    {[
                      {
                        src: '/1000002213.jpg',
                        alt: lt.venueShort,
                      },
                      {
                        src: 'https://i.postimg.cc/fzG5Vx9T/1000002207-jpg.jpg',
                        alt: lt.hussainiLangar,
                      },
                      {
                        src: '/langar-fatimiyyah.jpg',
                        alt: lt.heritageCaption2,
                      },
                    ].map((photo, idx) => (
                      <div
                        key={photo.src}
                        className={`relative overflow-hidden rounded-xl lg:rounded-none bg-[#050000] border border-[#4a0c0c] lg:border-[#4a0000] hover:border-[#ff3333]/70 transition-colors duration-200 shadow-[0_10px_26px_rgba(0,0,0,0.65)] group ${
                          idx === 0 ? 'col-span-2 sm:col-span-1 aspect-[16/10]' : 'aspect-[16/10]'
                        }`}
                      >
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Clean Overflow-Proof Horizontal Ledger (Zero Cramped 2-Col Wrapping in Urdu) */}
                  <div className="divide-y divide-[#2e0000] border-t border-b border-[#330000]">
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <span className="text-xs text-stone-400">
                        {isUrdu ? 'مہمانوں کی ضیافت' : language === 'hi' ? 'मेहमानों की ज़ियाफ़त' : language === 'ro' ? 'Mehmaanon ki Ziyafat' : 'Guests Served'}
                      </span>
                      <span
                        dir="ltr"
                        className={`text-base ${fontHeading} font-bold text-white tabular-nums shrink-0`}
                      >
                        10,000+
                      </span>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <span className="text-xs text-stone-400">
                        {lt.fieldFundraisingTarget}
                      </span>
                      <span
                        dir="ltr"
                        className={`text-base ${fontHeading} font-bold text-[#ff4d4d] tabular-nums shrink-0`}
                      >
                        {formatInr(summary.transparency.estimatedProjectBudget)}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-stone-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-stone-300">{lt.locationFull}</span>
                    <span aria-hidden="true" className="text-[#ff0000]/55">&middot;</span>
                    <span className="text-red-200/90">{lt.occasionShort}</span>
                  </div>
                </div>

                {/* Editorial Monograph Narrative Column (7 Cols) */}
                <div className="lg:col-span-7 p-4 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-7">
                  <div className="space-y-4 sm:space-y-6">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <span className="h-[2px] w-7 sm:w-8 bg-[#ff2a2a] shrink-0" />
                      <span className="langar-urdu-heading text-xs uppercase tracking-[0.22em] text-[#ff4d4d] font-semibold">
                        {lt.hussainiLangar}
                      </span>
                    </div>

                    <p className="text-sm sm:text-base text-stone-100/95 leading-relaxed text-justify">
                      {lt.aboutPara1}
                    </p>

                    <div
                      aria-hidden="true"
                      className="h-[1px] w-full bg-gradient-to-r from-[#ff2a2a]/55 via-[#3d0000] to-transparent rtl:bg-gradient-to-l"
                    />

                    <p className="text-sm sm:text-base text-stone-300/95 leading-relaxed text-justify">
                      {lt.aboutPara2}
                    </p>
                  </div>

                  <div className="pt-3.5 sm:pt-4 border-t border-[#2d0000] flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
                    <span className="text-stone-300 font-medium">{lt.sponsorStripOrganiser}</span>
                    <span className="text-[#ff5555]/90">{lt.mottoLabbaik}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
              <div className="rounded-2xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#440c0c] lg:border-[#440000] p-4 sm:p-5 lg:p-6 space-y-2">
                <Utensils className="w-5 h-5 sm:w-6 sm:h-6 text-[#ff3333]" />
                <h3 className={`${fontHeading} font-bold text-base sm:text-lg text-white`}>
                  {lt.aboutPillar1Title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                  {lt.aboutPillar1Desc}
                </p>
              </div>

              <div className="rounded-2xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#440c0c] lg:border-[#440000] p-4 sm:p-5 lg:p-6 space-y-2">
                <HandHeart className="w-5 h-5 sm:w-6 sm:h-6 text-[#ff3333]" />
                <h3 className={`${fontHeading} font-bold text-base sm:text-lg text-white`}>
                  {lt.aboutPillar2Title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                  {lt.aboutPillar2Desc}
                </p>
              </div>

              <div className="rounded-2xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#440c0c] lg:border-[#440000] p-4 sm:p-5 lg:p-6 space-y-2">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#ff3333]" />
                <h3 className={`${fontHeading} font-bold text-base sm:text-lg text-white`}>
                  {lt.aboutPillar3Title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                  {lt.aboutPillar3Desc}
                </p>
              </div>
            </div>

            <div className="rounded-2xl lg:rounded-none bg-gradient-to-r from-[#1a0000] to-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] p-4 sm:p-6 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#ff4444] font-bold">
                  {lt.mottoLabbaik}
                </div>
                <div className={`langar-urdu-heading text-lg sm:text-xl ${fontHeading} font-bold text-white mt-1`}>
                  {lt.aboutReadyHeading}
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateToSection('sponsor')}
                className="w-full sm:w-auto min-h-[50px] lg:min-h-0 rounded-xl lg:rounded-none px-6 py-3 bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 shadow-[0_0_16px_rgba(255,0,0,0.3)] font-bold text-xs uppercase tracking-[0.16em] shrink-0 transition-all cursor-pointer"
              >
                {lt.aboutExploreTiersBtn}
              </button>
            </div>
          </section>
        )}

        {/* =====================================================================
            VIEW 3: UNIFIED SPONSORSHIP TIERS + BECOME A SPONSOR FORM + LOOKUP
           ===================================================================== */}
        {activeView === 'sponsor' && (
          <section className="space-y-5 sm:space-y-10">
            {/* Unified Header + Remaining Target (Ultra-Clean & Fast-to-Scan on Mobile, Full Editorial on sm+) */}
            <div className="border-b border-[#3a0808] sm:border-[#440000] pb-4 sm:pb-5 space-y-3 sm:space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
                <div>
                  <div className="flex items-center gap-2.5 sm:gap-3 mb-1 sm:mb-2">
                    <div className="h-[2px] w-7 sm:w-10 bg-[#ff0000]" />
                    <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#ff4d4d] font-semibold">
                      {lt.sponsorEyebrow}
                    </span>
                  </div>
                  <h1 className={`text-2xl sm:text-4xl ${fontHeading} font-bold text-transparent bg-clip-text bg-gradient-to-tr from-[#cc0000] via-[#ff2a2a] to-[#990000] [filter:drop-shadow(0_0_14px_rgba(255,0,0,0.4))] mt-0.5 sm:mt-1`}>
                    {lt.sponsorHeading}
                  </h1>
                  {/* Crisp 1-line date & venue cue + concise revival note on mobile */}
                  <div className="sm:hidden mt-1.5 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-300">
                      <span className="text-red-200 font-medium">{lt.occasionShort}</span>
                      <span aria-hidden="true" className="text-[#ff3333]/60">&middot;</span>
                      <span>{lt.venueShort}</span>
                    </div>
                    <p className="text-xs text-stone-300/95 leading-relaxed">
                      {lt.sponsorMobileRevivalNote}
                    </p>
                  </div>
                  {/* Full editorial intro on tablet/desktop */}
                  <p className="hidden sm:block text-sm text-stone-300 mt-1.5 max-w-3xl leading-relaxed">
                    {lt.sponsorSubtitleBeforeName}{' '}
                    <strong className="text-white">{lt.hussainiLangar}</strong>{' '}
                    {lt.sponsorSubtitleBetweenNameOccasion}{' '}
                    <strong className="text-red-200">{lt.occasionShort}</strong>{' '}
                    {lt.sponsorSubtitleBetweenOccasionVenue}{' '}
                    <strong className="text-white">{lt.venueShort}</strong>
                    {language === 'en' ? '. ' : ' '}
                    {lt.sponsorSubtitleAfterVenue}
                  </p>
                </div>

                <div className="rounded-2xl lg:rounded-none bg-gradient-to-r from-[#170303] to-[#0b0000] lg:bg-none lg:bg-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] px-4 sm:px-5 py-3 sm:py-3.5 text-xs shrink-0 flex items-center justify-between lg:block gap-3">
                  <div className="uppercase tracking-wider text-stone-300 lg:text-stone-400 font-semibold">
                    {lt.remainingCampaignTarget}
                  </div>
                  <div
                    dir="ltr"
                    className={`text-lg sm:text-xl ${fontHeading} font-bold text-[#ff4d4d] tabular-nums lg:mt-0.5 shrink-0`}
                  >
                    {formatInr(summary.remainingTarget)}
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-300 rounded-xl lg:rounded-none bg-[#0d0202] lg:bg-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] px-4 py-3">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#ff3333] shrink-0" />
                  <strong className="text-red-200">{lt.occasionShort}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#ff3333] shrink-0" />
                  <span>
                    <strong className="text-white">{lt.venueShort}</strong>, {lt.locationFull}
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-[#ff3333] shrink-0" />
                  <span>{lt.sponsorStripOrganiser}</span>
                </span>
              </div>
            </div>

            {/* Unified Deg-Style 3-Step Donation & Sponsorship Wizard */}
            <div id="langar-sponsor-form-anchor" className="scroll-mt-28 sm:scroll-mt-32">
              <LangarRegistrationForm
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                config={config}
                onSubmitted={fetchPortalData}
              />
            </div>

            {/* Existing Sponsor Reference Status Lookup */}
            <div className="rounded-2xl lg:rounded-none bg-[#0c0202] lg:bg-[#0a0000] border border-[#440c0c] lg:border-[#550000] p-4 sm:p-6 lg:p-7">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 mb-3.5 sm:mb-4">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-[#ff4444] font-semibold flex items-center gap-1.5">
                    <FileSearch className="w-4 h-4 shrink-0" />
                    {lt.lookupEyebrow}
                  </div>
                  <h3 className={`text-lg sm:text-xl ${fontHeading} font-bold text-white mt-1`}>
                    {lt.lookupHeading}
                  </h3>
                </div>
              </div>

              <form
                onSubmit={handleLookupReference}
                className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 max-w-2xl"
              >
                <input
                  type="text"
                  dir="ltr"
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  placeholder={lt.lookupPlaceholder}
                  className="flex-1 min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none px-4 py-2.5 text-base sm:text-sm bg-[#050000] border border-[#440c0c] lg:border-[#440000] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff0000]"
                />
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="min-h-[48px] lg:min-h-0 rounded-xl lg:rounded-none px-6 py-2.5 bg-[#cc0000] hover:bg-[#ff0000] active:scale-[0.98] text-white border border-[#ff3333]/35 text-xs font-bold uppercase tracking-[0.16em] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {lookupLoading ? lt.lookupChecking : lt.lookupButton}
                </button>
              </form>

              {lookupError && <p className="text-sm text-amber-300 mt-3">{lookupError}</p>}

              {lookupResult && (
                <div className="mt-5 rounded-xl lg:rounded-none bg-[#120000] border border-[#660000] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span dir="ltr" className="font-mono text-xs font-bold px-2 py-0.5 rounded-md lg:rounded-none bg-[#1f0000] text-[#ff5555] border border-[#ff0000]/35">
                        {lookupResult.referenceNumber}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md lg:rounded-none border border-[#ff0000]/45 text-red-200 bg-[#ff0000]/15">
                        {lt.verificationStatuses[lookupResult.verificationStatus] ||
                          lookupResult.verificationStatus}
                      </span>
                    </div>
                    <div className={`langar-urdu-heading ${fontHeading} font-bold text-lg text-white`}>
                      {lookupResult.sponsorName} &middot;{' '}
                      {getLocalizedCategoryTitle(lookupResult.categoryLabel)}
                    </div>
                    <div className="text-xs text-stone-400">
                      {lt.lookupCommitted}{' '}
                      <strong dir="ltr" className="text-stone-200 tabular-nums">
                        {formatInr(lookupResult.committedAmount)}
                      </strong>{' '}
                      &middot; {lt.lookupVerifiedReceived}{' '}
                      <strong dir="ltr" className="text-[#ff5555] tabular-nums">
                        {formatInr(lookupResult.receivedAmount)}
                      </strong>{' '}
                      &middot; {lt.lookupMethod}{' '}
                      {lt.paymentMethods[
                        lookupResult.paymentMethod as keyof typeof lt.paymentMethods
                      ] || lookupResult.paymentMethod}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => downloadOfficialReceipt(lookupResult)}
                      className="min-h-[44px] lg:min-h-0 rounded-xl lg:rounded-none px-4 py-2 bg-[#cc0000] hover:bg-[#ff0000] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {lt.lookupDownloadReceipt}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadAppreciationCertificate(lookupResult)}
                      className="min-h-[44px] lg:min-h-0 rounded-xl lg:rounded-none px-4 py-2 border border-[#ff0000]/45 bg-[#ff0000]/10 hover:bg-[#cc0000] text-[#ff5555] hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5" />
                      {lt.lookupCertificate}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Discreet Foundation Admin Dashboard Access Strip */}
            <div className="rounded-2xl lg:rounded-none bg-[#0a0000] border border-[#3a0000] px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-stone-400">
                <Lock className="w-4 h-4 text-[#ff4444] shrink-0" />
                <span>
                  {language === 'ur'
                    ? 'فاؤنڈیشن انتظامیہ: اسپانسرشپ تصدیق، آف لائن کیش قطار، پی ڈی ایف اور ای میل لاگز کے لیے ایڈمن ڈیش بورڈ کھولیں۔'
                    : language === 'hi'
                    ? 'फाउंडेशन प्रशासन: प्रायोजन सत्यापन, ऑफलाइन कैश कतार, PDF और ईमेल लॉग्स के लिए एडमिन डैशबोर्ड खोलें।'
                    : language === 'ro'
                    ? 'Foundation Intezamia: Sponsorship tasdeeq, offline cash queue, official PDFs aur email logs ke liye Admin Dashboard kholein.'
                    : 'Foundation Administration: Manage sponsor verifications, offline cash queue, official PDFs & email logs.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigateToSection('admin')}
                className="min-h-[44px] lg:min-h-0 rounded-xl lg:rounded-none px-4 py-2 text-xs font-bold uppercase tracking-wider border border-[#ff0000]/45 bg-[#1a0000] hover:bg-[#cc0000] text-[#ff5555] hover:text-white inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {lt.adminDashboard}
              </button>
            </div>
          </section>
        )}

        {/* =====================================================================
            VIEW 5: FUND TRANSPARENCY & ACCOUNTABILITY
           ===================================================================== */}
        {activeView === 'transparency' && (() => {
          const tKicker = isUrdu
            ? 'langar-urdu-heading text-sm font-urdu font-semibold text-[#ff4444] leading-relaxed'
            : language === 'hi'
            ? 'text-xs font-semibold text-[#ff4444] tracking-normal'
            : 'text-[11px] uppercase tracking-[0.24em] text-[#ff4444] font-semibold';
          const tLabel = isUrdu
            ? 'langar-urdu-heading text-xs font-urdu font-semibold text-stone-300 leading-relaxed'
            : language === 'hi'
            ? 'text-xs font-semibold text-stone-300 tracking-normal'
            : 'text-[11px] uppercase tracking-[0.18em] text-stone-400 font-semibold';
          const tTitle = isUrdu
            ? 'text-2xl sm:text-4xl font-urdu font-bold leading-[1.65]'
            : language === 'hi'
            ? 'text-2xl sm:text-4xl font-serif font-bold leading-[1.35]'
            : 'text-2xl sm:text-4xl lg:text-[2.5rem] font-serif font-bold tracking-tight leading-[1.15]';
          const tProse = isUrdu
            ? 'font-urdu text-[15px] leading-[2.05]'
            : language === 'hi'
            ? 'text-sm leading-[1.8]'
            : 'text-sm leading-relaxed';

          const eventSpecs = [
            {
              label: isUrdu ? 'کل مہمان' : language === 'hi' ? 'कुल मेहमान' : language === 'ro' ? 'Kul Mehmaan' : 'Total Guests',
              value: '10,000',
              isNumeric: true,
              note: isUrdu ? 'باوقار ضیافت' : language === 'hi' ? 'सम्मानपूर्वक भोजन' : language === 'ro' ? 'Ba-waqar ziyafat' : 'Served with dignity',
            },
            {
              label: isUrdu ? 'مرکزی طعام · دیگیں' : language === 'hi' ? 'मुख्य भोजन · देग' : language === 'ro' ? 'Markazi Khana · Degein' : 'Main Food · Cauldrons',
              value: isUrdu ? '30 دیگ نہاری' : language === 'hi' ? '30 देग नहारी' : language === 'ro' ? '30 Deg Nahari' : '30 Degs · Nahari',
              isNumeric: false,
              note: isUrdu ? 'تازہ پکوائی' : language === 'hi' ? 'ताज़ा पाक-व्यवस्था' : language === 'ro' ? 'Taaza pakwai' : 'Freshly slow-cooked',
            },
            {
              label: isUrdu ? 'تندور اور روٹی' : language === 'hi' ? 'तंदूर एवं रोटी' : language === 'ro' ? 'Tandoor aur Roti' : 'Tandoor & Bread',
              value: isUrdu ? 'تندوری روٹی' : language === 'hi' ? 'तंदूरी रोटी' : language === 'ro' ? 'Tandoori Roti' : 'Tandoori Roti',
              isNumeric: false,
              note: isUrdu ? 'لنگر گاہ پر تندور' : language === 'hi' ? 'स्थल पर ही तंदूर' : language === 'ro' ? 'Langar maqam par tandoor' : 'On-site venue tandoor',
            },
            {
              label: isUrdu ? 'خدمت گار عملہ' : language === 'hi' ? 'परोसने का स्टाफ' : language === 'ro' ? 'Khidmatgar Amla' : 'Serving Staff',
              value: isUrdu ? '50 افراد' : language === 'hi' ? '50 व्यक्ति' : language === 'ro' ? '50 Afraad' : '50 Persons',
              isNumeric: false,
              note: isUrdu ? 'منظم خدمت' : language === 'hi' ? 'समर्पित सेवा दल' : language === 'ro' ? 'Munazzam khidmat team' : 'Dedicated team',
            },
            {
              label: isUrdu ? 'خدمت کا انداز' : language === 'hi' ? 'परोसने की शैली' : language === 'ro' ? 'Khidmat ka Andaaz' : 'Serving Arrangement',
              value: isUrdu ? 'دسترخوان' : language === 'hi' ? 'पंगत बैठक' : language === 'ro' ? 'Dastarkhwan' : 'Seated Dining Spread',
              isNumeric: false,
              note: isUrdu ? 'پلیٹ اور کٹوریوں میں' : language === 'hi' ? 'प्लेट एवं कटोरियों में' : language === 'ro' ? 'Plates aur Katoriyon mein' : 'Plates & Bowls',
            },
          ];

          const totalBudgetVal = Math.max(1, summary.transparency.estimatedProjectBudget || 1500000);
          const foodKitchenSum = summary.transparency.categories
            .filter((c) =>
              ['nahari_food_procurement', 'deg_kitchen_arrangements', 'tandoor_tandoori_roti'].includes(c.code)
            )
            .reduce((s, c) => s + (c.estimatedAmount || 0), 0);
          const diningDrinksSum = summary.transparency.categories
            .filter((c) =>
              ['plates_katoriyan_dastarkhawan', 'bisleri_cold_drinks_tissues'].includes(c.code)
            )
            .reduce((s, c) => s + (c.estimatedAmount || 0), 0);
          const venueOpsSum = Math.max(0, totalBudgetVal - foodKitchenSum - diningDrinksSum);

          const foodPct = Math.round((foodKitchenSum / totalBudgetVal) * 100);
          const diningPct = Math.round((diningDrinksSum / totalBudgetVal) * 100);
          const opsPct = Math.max(0, 100 - foodPct - diningPct);

          return (
            <section className="space-y-5 sm:space-y-9">
              {/* 1. Regal Red Architectural Header & Official Budget Seal */}
              <div className="relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-b from-[#1a0000] via-[#0d0000] to-[#070000] border border-[#4a0c0c] lg:border-[#550000] px-4 py-5 sm:px-7 sm:py-8 lg:px-9 lg:py-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,rgba(220,0,0,0.2),transparent_62%)]"
                />
                <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-5 h-5 border-t border-l border-[#ff2a2a]" />
                <div className="hidden lg:block pointer-events-none absolute top-0 right-0 w-5 h-5 border-t border-r border-[#ff2a2a]" />
                <div className="hidden lg:block pointer-events-none absolute bottom-0 left-0 w-5 h-5 border-b border-l border-[#ff2a2a]/60" />
                <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b border-r border-[#ff2a2a]/60" />

                <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-7">
                  <div className="space-y-2 sm:space-y-3 max-w-3xl">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <span className="h-[2px] w-7 sm:w-10 bg-[#ff1a1a] shrink-0" />
                      <span className={tKicker}>{lt.transEyebrow}</span>
                    </div>
                    <h1 className={`${tTitle} text-transparent bg-clip-text bg-gradient-to-b from-white via-stone-100 to-red-200 text-balance`}>
                      {lt.transHeading}
                    </h1>
                    <p className={`${tProse} text-stone-300/95 max-w-2xl`}>
                      {lt.transSubtitle}
                    </p>
                  </div>

                  {/* Right Focal Anchor: Official ₹15,00,000 Fixed Budget Seal (or Auto-Unlocked Donor Status) */}
                  <div className="shrink-0 w-full lg:w-auto">
                    {summary.verifiedFundsUnlocked ? (
                      <div className="rounded-xl lg:rounded-none bg-[#120000]/95 border border-[#ff2a2a]/55 px-4 sm:px-5 py-3.5 sm:py-4 space-y-2 sm:min-w-[260px]">
                        <div className="flex items-center justify-between gap-3">
                          <span className={`inline-flex items-center gap-2 text-red-200 font-semibold ${isUrdu ? 'font-urdu text-sm' : 'text-xs'}`}>
                            <ShieldCheck className="w-4 h-4 text-[#ff3333] shrink-0" />
                            {isUrdu
                              ? 'تصدیق شدہ عطیہ کنندہ'
                              : language === 'hi'
                              ? 'सत्यापित दानदाता एक्सेस'
                              : language === 'ro'
                              ? 'Tasdeeq-shuda ₹5,000+ Donor'
                              : 'Verified ₹5,000+ Donor'}
                          </span>
                          <button
                            type="button"
                            onClick={handleLockVerifiedFunds}
                            className={`text-stone-400 hover:text-white underline underline-offset-4 cursor-pointer ${isUrdu ? 'font-urdu text-xs' : 'text-[11px] uppercase tracking-wider'}`}
                          >
                            {isUrdu ? 'چھپائیں' : language === 'hi' ? 'लॉक करें' : language === 'ro' ? 'Lock Karein' : 'Lock'}
                          </button>
                        </div>
                        {summary.donorAccessName && (
                          <div className={`${fontHeading} text-base font-bold text-white`}>
                            {summary.donorAccessName}
                          </div>
                        )}
                        <div className={`text-stone-300 ${isUrdu ? 'font-urdu text-xs' : 'text-[11px]'}`}>
                          {isUrdu
                            ? 'لائیو جمع شدہ فنڈز اور مد وار مصارف خودکار کھل چکے ہیں'
                            : language === 'hi'
                            ? 'लाइव संग्रह, वास्तविक व्यय एवं प्रगति स्वतः अनलॉक हैं'
                            : language === 'ro'
                            ? 'Live jama funds, kharch aur progress khud-ba-khud unlock hain'
                            : 'Live collections, expenses & progress unlocked automatically'}
                        </div>
                      </div>
                    ) : (
                      <div className="relative rounded-xl lg:rounded-none bg-[#070000]/95 border border-[#ff0000]/45 px-4 sm:px-6 py-3.5 sm:py-4 sm:min-w-[250px] shadow-[0_0_24px_rgba(204,0,0,0.14)]">
                        <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-3 h-3 border-t border-l border-[#ff2a2a]" />
                        <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#ff2a2a]" />
                        <div className={tKicker}>{lt.transEstBudget}</div>
                        <div
                          dir="ltr"
                          className="text-2xl sm:text-[2rem] font-serif font-bold text-white tabular-nums mt-1 tracking-tight"
                        >
                          {formatInr(summary.transparency.estimatedProjectBudget)}
                        </div>
                        <div className={`text-stone-400 mt-1 ${isUrdu ? 'font-urdu text-xs leading-relaxed' : 'text-xs'}`}>
                          {lt.transEstBudgetSub}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ₹15 Lakh Target Amanat & Refund/Notification Assurance */}
              <div className="relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-b from-[#160000] via-[#0c0000] to-[#060000] border border-[#520c0c] lg:border-[#660000] p-4 sm:p-6 space-y-2.5 shadow-[0_12px_32px_rgba(95,0,0,0.22)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#ff2a2a]/70 to-transparent"
                />
                <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-3.5 h-3.5 border-t border-l border-[#ff2a2a]" />
                <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-3.5 h-3.5 border-b border-r border-[#ff2a2a]" />
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#ff3333] shrink-0 mt-0.5" />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#ff4d4d] font-bold">
                      {lt.targetAssuranceEyebrow}
                    </div>
                    <h2 className={`langar-urdu-heading text-base sm:text-lg ${fontHeading} font-bold text-white leading-snug`}>
                      {lt.targetAssuranceTitle}
                    </h2>
                  </div>
                </div>
                <div className="space-y-2 text-xs sm:text-sm text-stone-200 leading-relaxed border-t border-[#3a0000] pt-2.5">
                  <p>{lt.targetAssuranceNotMet}</p>
                  <p className="text-red-200 font-medium">{lt.targetAssuranceMet}</p>
                </div>
              </div>

              {/* 2. Official Hussaini Langar Arrangement & Scale Architectural Ribbon */}
              <div className="relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-b from-[#130000] via-[#090000] to-[#050000] border border-[#4a0c0c] lg:border-[#550000] shadow-[0_16px_42px_rgba(95,0,0,0.2)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#ff2a2a]/80 to-transparent"
                />
                <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-4 h-4 border-t border-l border-[#ff2a2a]" />
                <div className="hidden lg:block pointer-events-none absolute top-0 right-0 w-4 h-4 border-t border-r border-[#ff2a2a]" />
                <div className="hidden lg:block pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#ff2a2a]/55" />
                <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#ff2a2a]/55" />

                <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#3d0000] bg-gradient-to-r from-[#190000] via-[#110000] to-[#190000] flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <span className="h-[2px] w-5 sm:w-6 bg-[#ff2a2a] shrink-0" />
                    <div className={`langar-urdu-heading text-[#ff4d4d] font-semibold ${isUrdu ? 'font-urdu text-sm' : language === 'hi' ? 'text-xs' : 'text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.22em]'}`}>
                      {isUrdu
                        ? 'حسینی لنگر کا باضابطہ انتظام · 10,000 مہمان'
                        : language === 'hi'
                        ? 'हुसैनी लंगर की आधिकारिक व्यवस्था · 10,000 मेहमान'
                        : language === 'ro'
                        ? 'Hussaini Langar ka Official Intezaam · 10,000 Mehmaan'
                        : 'Official Hussaini Langar Arrangement · 10,000 Guests'}
                    </div>
                  </div>
                  <div className={`text-stone-300/90 ${isUrdu ? 'font-urdu text-xs' : 'text-xs'}`}>
                    {isUrdu
                      ? 'دسترخوان بچھا کر پلیٹوں اور کٹوریوں میں باوقار ضیافت'
                      : language === 'hi'
                      ? 'पंगत की चादरों पर प्लेट एवं कटोरियों में सम्मानपूर्वक भोजन'
                      : language === 'ro'
                      ? 'Dastarkhwan par plates aur katoriyon mein ba-waqar ziyafat'
                      : 'Seated floor dining spread with plates & bowls'}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-[#2c0505] lg:gap-0 lg:bg-transparent lg:divide-x rtl:divide-x-reverse divide-[#330000]/90">
                  {eventSpecs.map((spec, idx) => (
                    <div
                      key={spec.label}
                      className={`bg-[#0b0101] lg:bg-transparent px-3.5 py-3.5 sm:px-5 sm:py-4 lg:py-5 flex flex-col justify-between gap-1.5 sm:gap-2 transition-colors duration-200 hover:bg-[#190000]/75 ${
                        idx === eventSpecs.length - 1 ? 'col-span-2 sm:col-span-2 lg:col-span-1' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className={tLabel}>{spec.label}</div>
                        <span
                          dir="ltr"
                          className="font-mono text-[10px] text-[#ff4444]/65 tabular-nums shrink-0"
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div
                        dir={spec.isNumeric ? 'ltr' : undefined}
                        className={`langar-urdu-heading text-base sm:text-xl ${spec.isNumeric ? 'font-serif tabular-nums' : fontHeading} font-bold text-white`}
                      >
                        {spec.value}
                      </div>
                      <div className={`text-stone-400 pt-1 border-t border-[#290000] ${isUrdu ? 'font-urdu text-xs leading-relaxed' : 'text-[11px]'}`}>
                        {spec.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Live 5-Metric Bar (Automatically Visible for Verified ₹5,000+ Paid Donors) OR Clean ₹15L Allocation Overview (Public) */}
              {summary.verifiedFundsUnlocked ? (
                <div className="rounded-2xl lg:rounded-none overflow-hidden bg-[#2c0505] lg:bg-[#090000] border border-[#4a0c0c] lg:border-[#550000] grid grid-cols-2 lg:grid-cols-5 gap-px lg:gap-0 lg:divide-x divide-[#330000]">
                  <div className="col-span-2 lg:col-span-1 p-4 sm:p-5 lg:p-6 bg-gradient-to-b from-[#1a0000] to-[#090000]">
                    <div className={tKicker}>{lt.transEstBudget}</div>
                    <div dir="ltr" className="text-xl sm:text-2xl font-serif font-bold text-white mt-1.5 sm:mt-2 tabular-nums">
                      {formatInr(summary.transparency.estimatedProjectBudget)}
                    </div>
                    <div className={`text-stone-400 mt-1 sm:mt-1.5 ${isUrdu ? 'font-urdu text-xs leading-relaxed' : 'text-xs'}`}>
                      {lt.transEstBudgetSub}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 lg:p-6 bg-[#090000] lg:bg-transparent">
                    <div className={tLabel}>{lt.transCollected}</div>
                    <div dir="ltr" className="text-xl sm:text-2xl font-serif font-bold text-[#ff4d4d] mt-1.5 sm:mt-2 tabular-nums">
                      {formatInr(summary.transparency.totalCollected ?? 0)}
                    </div>
                    <div className={`text-stone-400 mt-1 sm:mt-1.5 ${isUrdu ? 'font-urdu text-xs leading-relaxed' : 'text-xs'}`}>
                      {lt.transCollectedSubPrefix}{' '}
                      <span dir="ltr" className="tabular-nums text-stone-200 font-medium">
                        {formatInr(summary.totalCommitted)}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 lg:p-6 bg-[#090000] lg:bg-transparent">
                    <div className={tLabel}>{lt.transUtilised}</div>
                    <div dir="ltr" className="text-xl sm:text-2xl font-serif font-bold text-white mt-1.5 sm:mt-2 tabular-nums">
                      {formatInr(summary.transparency.totalUtilised ?? 0)}
                    </div>
                    <div className={`text-stone-400 mt-1 sm:mt-1.5 ${isUrdu ? 'font-urdu text-xs leading-relaxed' : 'text-xs'}`}>
                      {lt.transUtilisedSub}
                    </div>
                  </div>

                  <div
                    className={`p-4 sm:p-5 lg:p-6 ${
                      (summary.transparency.remainingBalance ?? 0) < 0 ? 'bg-[#200000]' : 'bg-[#090000] lg:bg-transparent'
                    }`}
                  >
                    <div className={tLabel}>{lt.transRemaining}</div>
                    <div
                      dir="ltr"
                      className={`text-xl sm:text-2xl font-serif font-bold mt-1.5 sm:mt-2 tabular-nums ${
                        (summary.transparency.remainingBalance ?? 0) < 0
                          ? 'text-[#ff3333]'
                          : 'text-white'
                      }`}
                    >
                      {(summary.transparency.remainingBalance ?? 0) < 0
                        ? `-${formatInr(Math.abs(summary.transparency.remainingBalance ?? 0))}`
                        : formatInr(summary.transparency.remainingBalance ?? 0)}
                    </div>
                    <div className={`text-stone-400 mt-1 sm:mt-1.5 ${isUrdu ? 'font-urdu text-xs leading-relaxed' : 'text-xs'}`}>
                      {(summary.transparency.remainingBalance ?? 0) < 0
                        ? isUrdu
                          ? 'انتباہ: مصارف جمع شدہ نذرانے سے زائد ہیں'
                          : language === 'hi'
                          ? 'चेतावनी: व्यय एकत्रित राशि से अधिक है'
                          : language === 'ro'
                          ? 'Itela: Kharch jama shuda raqam se zyada hai'
                          : 'Alert: Utilised exceeds collected'
                        : lt.transRemainingSub}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 lg:p-6 bg-[#090000] lg:bg-transparent">
                    <div className={tLabel}>
                      {isUrdu ? 'بجٹ کا استعمال' : language === 'hi' ? 'बजट उपयोग प्रतिशत' : language === 'ro' ? 'Budget ka Istemaal' : 'Budget Utilisation'}
                    </div>
                    <div dir="ltr" className="text-xl sm:text-2xl font-serif font-bold text-red-100 mt-1.5 sm:mt-2 tabular-nums">
                      {(summary.transparency.budgetUtilisationPercent ?? 0).toFixed(1)}%
                    </div>
                    <div className="w-full h-1.5 rounded-full lg:rounded-none bg-[#1b0000] mt-2.5 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#8b0000] to-[#ff2a2a] transition-all duration-500"
                        style={{
                          width: `${Math.min(100, Math.max(0, summary.transparency.budgetUtilisationPercent ?? 0))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* Clean Public ₹15 Lakh Allocation Overview (No Manual Verification Box — Paid ₹5,000+ Donors Unlock Automatically) */
                <div className="rounded-2xl lg:rounded-none bg-gradient-to-r from-[#140000] via-[#0b0000] to-[#140000] border border-[#4a0c0c] lg:border-[#4c0000] p-4 sm:p-6 lg:p-7 space-y-4 sm:space-y-5">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className={tKicker}>
                        {isUrdu
                          ? 'مقررہ 15 لاکھ بجٹ کی تقسیم'
                          : language === 'hi'
                          ? '₹15 लाख बजट की रूपरेखा'
                          : language === 'ro'
                          ? '₹15 Lakh Budget ki Taqseem'
                          : '₹15 Lakh Allocation Overview'}
                      </div>
                      <p className={`${tProse} text-stone-300`}>
                        {isUrdu
                          ? 'پورے 15 لاکھ روپے کے بجٹ کو 10 شفاف اور متوازن مدات میں تقسیم کیا گیا ہے تاکہ ہر مہمان کو باوقار انداز میں لنگر پیش کیا جا سکے۔'
                          : language === 'hi'
                          ? 'संपूर्ण ₹15,00,000 के बजट को 10 स्पष्ट एवं संतुलित मदों में बाँटा गया है ताकि प्रत्येक मेहमान को सम्मानपूर्वक लंगर परोसा जा सके।'
                          : language === 'ro'
                          ? 'Poore ₹15,00,000 ke budget ko 10 saaf aur mutawazin hisson mein baanta gaya hai taake har mehmaan ko ba-waqar andaaz mein Langar pesh kiya ja sake.'
                          : 'The ₹15,00,000 budget is apportioned across 10 clearly defined operational heads covering food, kitchen, seating, hospitality, and reserve.'}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:gap-6 shrink-0">
                      <div className="rounded-xl lg:rounded-none bg-[#120202] lg:bg-transparent border border-[#3a0808] lg:border-0 p-2.5 sm:p-3 lg:p-0 text-center lg:text-start">
                        <div dir="ltr" className="font-serif font-bold text-[#ff4444] tabular-nums text-base sm:text-lg">
                          {foodPct}%
                        </div>
                        <div className={`text-stone-300 ${isUrdu ? 'font-urdu text-[11px] sm:text-xs leading-relaxed' : 'text-[11px] sm:text-xs'}`}>
                          {isUrdu ? 'طعام و باورچی خانہ' : language === 'hi' ? 'भोजन व रसोई' : language === 'ro' ? 'Khana aur Kitchen' : 'Food & Kitchen'}
                        </div>
                      </div>
                      <div className="rounded-xl lg:rounded-none bg-[#120202] lg:bg-transparent border border-[#3a0808] lg:border-0 p-2.5 sm:p-3 lg:p-0 text-center lg:text-start">
                        <div dir="ltr" className="font-serif font-bold text-red-200 tabular-nums text-base sm:text-lg">
                          {diningPct}%
                        </div>
                        <div className={`text-stone-300 ${isUrdu ? 'font-urdu text-[11px] sm:text-xs leading-relaxed' : 'text-[11px] sm:text-xs'}`}>
                          {isUrdu ? 'دسترخوان و مشروبات' : language === 'hi' ? 'पंगत बैठक व पेय' : language === 'ro' ? 'Dastarkhwan aur Paani' : 'Dining & Drinks'}
                        </div>
                      </div>
                      <div className="rounded-xl lg:rounded-none bg-[#120202] lg:bg-transparent border border-[#3a0808] lg:border-0 p-2.5 sm:p-3 lg:p-0 text-center lg:text-start">
                        <div dir="ltr" className="font-serif font-bold text-stone-200 tabular-nums text-base sm:text-lg">
                          {opsPct}%
                        </div>
                        <div className={`text-stone-300 ${isUrdu ? 'font-urdu text-[11px] sm:text-xs leading-relaxed' : 'text-[11px] sm:text-xs'}`}>
                          {isUrdu ? 'ٹینٹ، عملہ و ریزرو' : language === 'hi' ? 'टेंट, स्टाफ व रिज़र्व' : language === 'ro' ? 'Tent, Amla aur Reserve' : 'Venue & Reserve'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-full lg:rounded-none flex overflow-hidden bg-[#1a0000] gap-0.5">
                    <div className="bg-[#cc0000]" style={{ width: `${foodPct}%` }} />
                    <div className="bg-[#ff4d4d]" style={{ width: `${diningPct}%` }} />
                    <div className="bg-stone-500/80" style={{ width: `${opsPct}%` }} />
                  </div>
                </div>
              )}

              {/* 4. 10 Official Budget Categories — Architectural 2-Column Red Editorial Grid */}
              <div className="rounded-2xl lg:rounded-none bg-[#090000] border border-[#4a0c0c] lg:border-[#550000] overflow-hidden">
                <div className="bg-gradient-to-r from-[#180000] via-[#110000] to-[#180000] border-b border-[#440000] px-4 sm:px-6 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <Scale className="w-4 h-4 text-[#ff3333] shrink-0" />
                    <h2 className={`${fontHeading} font-bold text-base sm:text-xl text-white ${isUrdu ? 'leading-[1.7]' : ''}`}>
                      {lt.transBreakdownTitle}
                    </h2>
                  </div>
                  <div className={`text-red-200/85 ${isUrdu ? 'font-urdu text-xs' : language === 'hi' ? 'text-xs' : 'text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.2em]'} font-semibold shrink-0`}>
                    {summary.verifiedFundsUnlocked
                      ? isUrdu
                        ? 'لائیو مصارف ان لاک'
                        : language === 'hi'
                        ? 'लाइव व्यय अनलॉक'
                        : language === 'ro'
                        ? 'Live Kharch Unlocked'
                        : 'Live Expenses Unlocked'
                      : lt.transLiveAudited}
                  </div>
                </div>

                {/* 5x2 Symmetric Hairline Grid on Tablet (>=720px) & Desktop */}
                <div className="grid grid-cols-1 min-[720px]:grid-cols-2 gap-px bg-[#330000]">
                  {summary.transparency.categories.map((cat, index) => {
                    const budgetCopy = lt.budgetCategories[cat.code];
                    const isUnlocked = summary.verifiedFundsUnlocked && cat.actualSpent !== null;
                    const actualSpentVal = isUnlocked ? Number(cat.actualSpent) || 0 : 0;
                    const shareOfBudgetPct = (cat.estimatedAmount / totalBudgetVal) * 100;
                    const rawPct =
                      isUnlocked && cat.estimatedAmount > 0
                        ? (actualSpentVal / cat.estimatedAmount) * 100
                        : 0;
                    const barPct = Math.min(100, Math.max(0, rawPct));
                    const isOverrun = isUnlocked && actualSpentVal > cat.estimatedAmount;
                    const overrunAmount = Math.max(0, actualSpentVal - cat.estimatedAmount);
                    const expensesList = isUnlocked && Array.isArray(cat.expenses) ? cat.expenses : [];

                    return (
                      <article
                        key={cat.code}
                        className={`bg-[#090000] hover:bg-[#110000] transition-colors p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4 ${
                          isOverrun ? 'bg-[#1b0000] hover:bg-[#220000]' : ''
                        }`}
                      >
                        <div className="space-y-2.5 sm:space-y-3">
                          {/* Top Row: Editorial Number + Title + Amounts */}
                          <div className="flex items-start justify-between gap-3 sm:gap-4">
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex items-baseline gap-2 sm:gap-2.5">
                                <span
                                  dir="ltr"
                                  className="font-mono text-xs font-semibold text-[#ff4444] tabular-nums shrink-0"
                                >
                                  {String(index + 1).padStart(2, '0')}.
                                </span>
                                <h3 className={`${fontHeading} font-bold text-[15px] sm:text-[17px] text-white ${isUrdu ? 'leading-[1.7]' : 'leading-snug'}`}>
                                  {budgetCopy?.label || cat.label}
                                </h3>
                              </div>
                              <p className={`text-stone-400 ${isUrdu ? 'font-urdu text-[13px] leading-[1.95] sm:pr-6' : 'text-xs leading-relaxed sm:pl-7'}`}>
                                {budgetCopy?.description || cat.description}
                              </p>
                            </div>

                            <div className={`shrink-0 ${isUrdu ? 'text-left' : 'text-right'}`}>
                              <div className={`text-stone-400 ${isUrdu ? 'font-urdu text-[11px]' : 'text-[10px] uppercase tracking-wider'}`}>
                                {lt.transColEstimated}
                              </div>
                              <div dir="ltr" className="font-serif font-bold text-stone-100 tabular-nums text-base sm:text-lg mt-0.5">
                                {formatInr(cat.estimatedAmount)}
                              </div>
                              {isUnlocked && (
                                <div className="mt-1.5">
                                  <div className={`text-[#ff5555] ${isUrdu ? 'font-urdu text-[11px]' : 'text-[10px] uppercase tracking-wider'}`}>
                                    {lt.transColUtilised}
                                  </div>
                                  <div
                                    dir="ltr"
                                    className={`font-serif font-bold tabular-nums text-sm ${
                                      isOverrun ? 'text-[#ff3333]' : 'text-red-200'
                                    }`}
                                  >
                                    {formatInr(actualSpentVal)}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Overrun Explicit Text Alert (Verified Donors Only) */}
                          {isOverrun && (
                            <div className="flex items-center gap-2 text-[#ff5555] text-xs font-semibold pt-0.5">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span className={isUrdu ? 'font-urdu leading-relaxed' : ''}>
                                {isUrdu
                                  ? `انتباہ: مقررہ بجٹ سے زائد خرچ (+${formatInr(overrunAmount)})`
                                  : language === 'hi'
                                  ? `चेतावनी: निर्धारित बजट से अधिक व्यय (+${formatInr(overrunAmount)})`
                                  : language === 'ro'
                                  ? `Itela: Muqarrar budget se zyada kharch (+${formatInr(overrunAmount)})`
                                  : `Budget Overrun Alert (+${formatInr(overrunAmount)})`}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Bottom Bar: Planned Budget Share (Public) OR Live Utilisation + Expense Ledger (Verified ₹5,000+ Donors) */}
                        {isUnlocked ? (
                          <div className="space-y-2.5 pt-2 border-t border-[#2c0000]">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className={`text-stone-400 ${isUrdu ? 'font-urdu text-xs' : ''}`}>
                                {isUrdu
                                  ? 'مد کا حقیقی استعمال'
                                  : language === 'hi'
                                  ? 'मद की व्यय प्रगति'
                                  : language === 'ro'
                                  ? 'Hisse ka Haqeeqi Istemaal'
                                  : 'Category Utilisation'}
                              </span>
                              <span
                                dir="ltr"
                                className={`font-semibold tabular-nums ${
                                  isOverrun ? 'text-[#ff4444]' : 'text-stone-200'
                                }`}
                              >
                                {rawPct.toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full lg:rounded-none bg-[#1a0000] overflow-hidden">
                              <div
                                className={`h-full transition-all duration-500 ${
                                  isOverrun
                                    ? 'bg-gradient-to-r from-[#cc0000] to-[#ff4d4d]'
                                    : 'bg-gradient-to-r from-[#770000] to-[#ff1a1a]'
                                }`}
                                style={{ width: `${barPct}%` }}
                              />
                            </div>

                            {expensesList.length > 0 && (
                              <div className="rounded-xl lg:rounded-none overflow-hidden bg-[#060000] border border-[#330000] divide-y divide-[#220000] mt-2">
                                {expensesList.map((exp) => (
                                  <div
                                    key={exp.id}
                                    className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <span dir="ltr" className="font-mono text-[11px] text-stone-500 shrink-0 tabular-nums">
                                        {exp.expenseDate}
                                      </span>
                                      <span className="text-stone-300 truncate">{exp.description}</span>
                                    </div>
                                    <span dir="ltr" className="font-semibold text-red-200 tabular-nums shrink-0">
                                      {formatInr(exp.amount)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          /* Public Planned Share Indicator (Derived Strictly From Public ₹15,00,000 Plan) */
                          <div className="pt-2 border-t border-[#260000] space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] text-stone-500">
                              <span className={isUrdu ? 'font-urdu text-xs' : ''}>
                                {isUrdu
                                  ? 'کل بجٹ میں حصہ'
                                  : language === 'hi'
                                  ? 'कुल बजट में हिस्सा'
                                  : language === 'ro'
                                  ? 'Kul ₹15 Lakh Budget mein Hissa'
                                  : 'Share of ₹15 Lakh plan'}
                              </span>
                              <span dir="ltr" className="font-mono tabular-nums text-red-300/80">
                                {shareOfBudgetPct.toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full h-1 rounded-full lg:rounded-none bg-[#180000] overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#770000] to-[#e60000]"
                                style={{ width: `${Math.min(100, Math.max(2, shareOfBudgetPct))}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                {/* Official Grand Total Band */}
                <div className="bg-gradient-to-r from-[#180000] via-[#200000] to-[#180000] border-t border-[#ff0000]/45 px-4 sm:px-6 py-4 sm:py-5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                  <div>
                    <div className={`langar-urdu-heading text-red-200 font-bold ${isUrdu ? 'font-urdu text-base leading-relaxed' : language === 'hi' ? 'text-sm' : 'text-xs uppercase tracking-[0.2em] sm:tracking-[0.22em]'}`}>
                      {isUrdu
                        ? 'مجموعی باضابطہ بجٹ — دس مدات'
                        : language === 'hi'
                        ? 'कुल आधिकारिक बजट — 10 प्रमुख मदें'
                        : language === 'ro'
                        ? 'Kul Official Budget · 10 Buniyadi Hisse'
                        : 'Grand Total · 10 Official Budget Categories'}
                    </div>
                    <div className={`text-stone-400 mt-0.5 ${isUrdu ? 'font-urdu text-xs' : 'text-xs'}`}>
                      {isUrdu
                        ? '10,000 مہمانوں کے حسینی لنگر کا مکمل متوازن میزان'
                        : language === 'hi'
                        ? '10,000 मेहमानों के हुसैनी लंगर का संपूर्ण संतुलित बजट'
                        : language === 'ro'
                        ? '10,000 Hussaini Langar mehmaanon ke liye mukammal mutawazin budget'
                        : 'Complete balanced allocation for 10,000 Hussaini Langar guests'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-6 sm:gap-7">
                    <div className={isUrdu ? 'text-left' : 'text-right'}>
                      <div className={`text-stone-400 ${isUrdu ? 'font-urdu text-xs' : 'text-[10px] uppercase tracking-wider'}`}>
                        {lt.transColEstimated}
                      </div>
                      <div dir="ltr" className="text-xl sm:text-2xl font-serif font-bold text-white tabular-nums">
                        {formatInr(summary.transparency.estimatedProjectBudget)}
                      </div>
                    </div>
                    {summary.verifiedFundsUnlocked && summary.transparency.totalUtilised !== null && (
                      <div className={isUrdu ? 'text-left' : 'text-right'}>
                        <div className={`text-[#ff5555] ${isUrdu ? 'font-urdu text-xs' : 'text-[10px] uppercase tracking-wider'}`}>
                          {lt.transColUtilised}
                        </div>
                        <div dir="ltr" className="text-xl sm:text-2xl font-serif font-bold text-[#ff5555] tabular-nums">
                          {formatInr(summary.transparency.totalUtilised)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 5. Stewardship Note & Primary Contribution Callout */}
              <div className="relative rounded-2xl lg:rounded-none bg-gradient-to-r from-[#140000] via-[#0a0000] to-[#140000] border border-[#4a0c0c] lg:border-[#550000] px-4 sm:px-6 py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
                <div className="flex items-start gap-3 max-w-3xl">
                  <ShieldCheck className="w-5 h-5 text-[#ff3333] shrink-0 mt-0.5" />
                  <p className={`text-stone-300 ${tProse}`}>{lt.transAdminNote}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateToSection('sponsor')}
                  className={`w-full lg:w-auto min-h-[50px] lg:min-h-0 rounded-xl lg:rounded-none px-6 py-3 bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 shadow-[0_0_24px_rgba(204,0,0,0.3)] font-bold shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                    isUrdu ? 'font-urdu text-sm' : language === 'hi' ? 'text-xs' : 'text-xs uppercase tracking-[0.16em]'
                  }`}
                >
                  {lt.transContributeBtn}
                </button>
              </div>
            </section>
          );
        })()}

        {/* =====================================================================
            VIEW 7: CONTACT US
           ===================================================================== */}
        {activeView === 'contact' && (
          <section className="max-w-5xl mx-auto space-y-5 sm:space-y-8">
            <div className="border-b border-[#3a0808] lg:border-[#440000] pb-4 sm:pb-6">
              <div className="flex items-center gap-2.5 sm:gap-3 mb-1.5 sm:mb-2">
                <div className="h-[2px] w-7 sm:w-10 bg-[#ff0000]" />
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#ff4444] font-semibold">
                  {lt.contactEyebrow}
                </span>
              </div>
              <h1 className={`text-2xl sm:text-4xl ${fontHeading} font-bold text-white mt-1`}>
                {lt.contactHeading}
              </h1>
              <p className="text-xs sm:text-sm text-stone-300 mt-1.5 max-w-2xl">
                {lt.contactSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-6 items-stretch">
              {/* Card 01: Direct Phone & WhatsApp */}
              <div className="relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-b from-[#150000] via-[#0a0000] to-[#060000] border border-[#4a0c0c] lg:border-[#4d0000] hover:border-[#ff2a2a]/70 p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 sm:gap-5 transition-all duration-200 shadow-[0_14px_36px_rgba(90,0,0,0.2)] group">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff2a2a]/80 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
                />
                <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-3.5 h-3.5 border-t border-l border-[#ff2a2a]/75" />
                <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-3.5 h-3.5 border-b border-r border-[#ff2a2a]/55" />

                <div className="space-y-3.5 sm:space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl lg:rounded-none bg-[#1b0000] border border-[#5a0000] group-hover:border-[#ff3333]/70 flex items-center justify-center text-[#ff3333] transition-colors">
                      <Phone className="w-5 h-5" />
                    </div>
                    <span dir="ltr" className="font-mono text-[11px] text-[#ff4444]/60 tabular-nums">
                      01
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className={`${fontHeading} font-bold text-base sm:text-lg text-white`}>
                      {lt.contactPhoneTitle}
                    </h2>
                    <a
                      href={`tel:${config.contact.phone.replace(/\s+/g, '')}`}
                      dir="ltr"
                      className="inline-block text-base text-red-100 hover:text-white font-semibold tabular-nums tracking-wide transition-colors"
                    >
                      {config.contact.phone}
                    </a>
                  </div>
                </div>

                {/* Mobile & Tablet Instant 2-Button Action Row */}
                <div className="grid grid-cols-2 gap-2.5 lg:hidden pt-3 border-t border-[#360000]">
                  <a
                    href={`tel:${config.contact.phone.replace(/\s+/g, '')}`}
                    className="min-h-[44px] rounded-xl bg-[#1a0303] border border-[#5a0d0d] active:scale-[0.98] flex items-center justify-center gap-1.5 text-xs font-bold text-white transition-all"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#ff4d4d]" />
                    <span>{isUrdu ? 'کال کریں' : language === 'hi' ? 'कॉल करें' : language === 'ro' ? 'Call Karein' : 'Call Now'}</span>
                  </a>
                  <a
                    href={`https://wa.me/${config.contact.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] rounded-xl bg-emerald-950/50 border border-emerald-500/35 active:scale-[0.98] flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-200 transition-all"
                  >
                    <span>WhatsApp</span>
                    <ForwardArrow className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>

                {/* Desktop Footer Link */}
                <div className="hidden lg:block pt-4 border-t border-[#360000]">
                  <a
                    href={`https://wa.me/${config.contact.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ff4d4d] hover:text-red-100 transition-colors"
                  >
                    <span>{lt.contactWhatsappLink}</span>
                    <ForwardArrow className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  </a>
                </div>
              </div>

              {/* Card 02: Official Email */}
              <div className="relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-b from-[#150000] via-[#0a0000] to-[#060000] border border-[#4a0c0c] lg:border-[#4d0000] hover:border-[#ff2a2a]/70 p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 sm:gap-5 transition-all duration-200 shadow-[0_14px_36px_rgba(90,0,0,0.2)] group">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff2a2a]/80 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
                />
                <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-3.5 h-3.5 border-t border-l border-[#ff2a2a]/75" />
                <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-3.5 h-3.5 border-b border-r border-[#ff2a2a]/55" />

                <div className="space-y-3.5 sm:space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl lg:rounded-none bg-[#1b0000] border border-[#5a0000] group-hover:border-[#ff3333]/70 flex items-center justify-center text-[#ff3333] transition-colors">
                      <Mail className="w-5 h-5" />
                    </div>
                    <span dir="ltr" className="font-mono text-[11px] text-[#ff4444]/60 tabular-nums">
                      02
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className={`${fontHeading} font-bold text-base sm:text-lg text-white`}>
                      {lt.contactEmailTitle}
                    </h2>
                    <a
                      href={`mailto:${config.contact.email}`}
                      dir="ltr"
                      className="inline-block text-sm sm:text-[15px] text-red-100 hover:text-white font-semibold break-all transition-colors"
                    >
                      {config.contact.email}
                    </a>
                  </div>
                </div>

                <div className="pt-3.5 sm:pt-4 border-t border-[#360000]">
                  <p className="text-xs text-stone-400 leading-relaxed">
                    {lt.contactEmailNote}
                  </p>
                </div>
              </div>

              {/* Card 03: Sacred Venue & Occasion */}
              <div className="sm:col-span-2 lg:col-span-1 relative overflow-hidden rounded-2xl lg:rounded-none bg-gradient-to-b from-[#150000] via-[#0a0000] to-[#060000] border border-[#4a0c0c] lg:border-[#4d0000] hover:border-[#ff2a2a]/70 p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 sm:gap-5 transition-all duration-200 shadow-[0_14px_36px_rgba(90,0,0,0.2)] group">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff2a2a]/80 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
                />
                <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-3.5 h-3.5 border-t border-l border-[#ff2a2a]/75" />
                <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-3.5 h-3.5 border-b border-r border-[#ff2a2a]/55" />

                <div className="space-y-3.5 sm:space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl lg:rounded-none bg-[#1b0000] border border-[#5a0000] group-hover:border-[#ff3333]/70 flex items-center justify-center text-[#ff3333] transition-colors">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <span dir="ltr" className="font-mono text-[11px] text-[#ff4444]/60 tabular-nums">
                      03
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className={`${fontHeading} font-bold text-base sm:text-lg text-white`}>
                      {lt.contactVenueTitle}
                    </h2>
                    <p className="text-sm text-stone-300 leading-relaxed">
                      <strong className="text-red-100">{lt.venueShort}</strong>
                      <br />
                      {lt.locationFull}
                      <br />
                      <span className="text-xs text-stone-400">
                        {lt.contactOccasionPrefix} {lt.occasionShort}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="pt-3.5 sm:pt-4 border-t border-[#360000]">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ff4d4d] hover:text-red-100 transition-colors"
                  >
                    <span>{lt.contactGeneralPageLink}</span>
                    <ForwardArrow className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="rounded-2xl lg:rounded-none bg-gradient-to-r from-[#1a0000] to-[#0a0000] border border-[#4a0c0c] lg:border-[#550000] p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-[#ff3333] shrink-0 mt-1" />
                <div>
                  <h3 className={`${fontHeading} font-bold text-lg sm:text-xl text-white`}>
                    {lt.contactPatronTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-300 mt-1">
                    {lt.contactPatronBody}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateToSection('sponsor')}
                className="w-full lg:w-auto min-h-[50px] lg:min-h-0 rounded-xl lg:rounded-none px-6 py-3 bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/35 shadow-[0_0_16px_rgba(255,0,0,0.3)] font-bold text-xs uppercase tracking-[0.16em] shrink-0 transition-all cursor-pointer"
              >
                {lt.contactRegisterBtn}
              </button>
            </div>
          </section>
        )}

        {/* =====================================================================
            VIEW 8: SECURE ADMIN DASHBOARD
           ===================================================================== */}
        {activeView === 'admin' && (
          <section>
            <LangarAdminDashboard onDataChanged={fetchPortalData} />
          </section>
        )}
      </div>
    </div>
  );
};
