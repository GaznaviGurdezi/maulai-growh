import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  LogOut,
  RefreshCw,
  Download,
  Search,
  CheckCircle2,
  Clock,
  FileText,
  Award,
  Eye,
  EyeOff,
  X,
  Save,
  AlertCircle,
  Wallet,
  Users,
  Scale,
  KeyRound,
  Mail,
  Smartphone,
  ArrowLeft,
  Plus,
  Trash2,
  Calendar,
  Phone,
  MessageSquare,
  FileCheck2,
  ClipboardList,
  Banknote,
  Activity,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Pencil,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  AdminEmailLogEntry,
  AdminSponsorRecord,
  BudgetCategoryItem,
  BudgetExpenseEntry,
  LANGAR_FUNDRAISING_TARGET,
  SPONSORSHIP_CATEGORIES,
  downloadAppreciationCertificate,
  formatInr,
} from './langarTypes';
import { AdminSecurityPanel, getPasswordRules } from './AdminSecurityPanel';
import { langarTranslations } from './langarTranslations';
import { useLanguage } from '../../context/LanguageContext';
import { EasyDatePicker } from '../EasyDatePicker';

const CONTINGENCY_CATEGORY_CODE = 'emergency_contingency_reserve';

const OFFICIAL_BUDGET_DEFAULTS: Record<string, number> = {
  nahari_food_procurement: 600000,
  deg_kitchen_arrangements: 125000,
  tandoor_tandoori_roti: 100000,
  plates_katoriyan_dastarkhawan: 100000,
  bisleri_cold_drinks_tissues: 150000,
  tent_lighting_electricity: 150000,
  serving_staff_20: 75000,
  transport_security_safai: 100000,
  printing_signage: 25000,
  emergency_contingency_reserve: 75000,
};

interface AdminOverviewResponse {
  targetAmount: number;
  totalCommitted: number;
  totalReceived: number;
  pendingCommitments: number;
  partialPaymentsTotal: number;
  remainingTarget: number;
  progressPercent: number;
  totalSponsors: number;
  verifiedCount: number;
  partialCount: number;
  pendingCount: number;
  serverTime?: string;
  offlineCashCount?: number;
  offlineCashPendingCount?: number;
  offlineCashVerifiedCount?: number;
  transparency: {
    estimatedProjectBudget: number;
    totalCollected: number;
    totalUtilised: number;
    remainingBalance: number;
    budgetUtilisationPercent?: number;
    hasDeficit?: boolean;
    overrunCategoryCount?: number;
    categories: BudgetCategoryItem[];
  };
  sponsors: AdminSponsorRecord[];
  emailLogs?: AdminEmailLogEntry[];
}

const ADMIN_COPY = {
  en: {
    consoleTitle: 'Hussaini Langar Fundraising & Stewardship Console',
    consoleSub: 'Live database-backed sponsorship registry, offline cash queue, verified PDF receipts & SMTP audit trail.',
    refresh: 'Refresh',
    exportCsv: 'Export Excel / CSV',
    signOut: 'Sign Out',
    synced: 'Live Synced',
    kpiTarget: 'Fundraising Target',
    kpiReceived: 'Actually Received (Verified)',
    kpiCommitted: 'Total Committed Pledges',
    kpiSponsors: 'Registered Sponsors',
    tabSponsors: 'All Sponsorships',
    tabCash: 'Offline Cash Queue',
    tabLogs: 'Email & PDF Logs',
    tabBudget: 'Fund Utilisation',
    tabSecurity: 'Security & 2FA',
    addWalkIn: 'Add Walk-In Sponsor',
    closeForm: 'Close Entry Form',
    quickVerify: 'Quick Verify Full',
    verifyEdit: 'Verify / Edit',
    cancel: 'Cancel',
    deleteBtn: 'Delete',
    confirmDelete: 'Confirm Delete',
  },
  ur: {
    consoleTitle: 'حسینی لنگر فنڈ ریزنگ اور ایڈمن کنسول',
    consoleSub: 'لائیو اسپانسرشپ ریکارڈز، آف لائن کیش قطار، تصدیق شدہ پی ڈی ایف رسیدیں اور ای میل آڈٹ لاگ۔',
    refresh: 'ریفریش',
    exportCsv: 'ایکسپورٹ CSV',
    signOut: 'سائن آؤٹ',
    synced: 'لائیو سنک',
    kpiTarget: 'فنڈ ریزنگ ہدف',
    kpiReceived: 'تصدیق شدہ موصولہ رقم',
    kpiCommitted: 'کل عہد شدہ رقم',
    kpiSponsors: 'رجسٹرڈ اسپانسرز',
    tabSponsors: 'تمام اسپانسرشپس',
    tabCash: 'آف لائن کیش قطار',
    tabLogs: 'ای میل اور PDF لاگز',
    tabBudget: 'فنڈ استعمال لیجر',
    tabSecurity: 'سکیورٹی اور 2FA',
    addWalkIn: 'نیا واک ان اسپانسر شامل کریں',
    closeForm: 'فارم بند کریں',
    quickVerify: 'مکمل تصدیق کریں',
    verifyEdit: 'تصدیق / ترمیم',
    cancel: 'منسوخ',
    deleteBtn: 'حذف کریں',
    confirmDelete: 'حذف کی تصدیق کریں',
  },
  hi: {
    consoleTitle: 'हुसैनी लंगर फंडरेज़िंग एवं एडमिन कंसोल',
    consoleSub: 'लाइव स्पॉन्सरशिप रिकॉर्ड्स, ऑफलाइन कैश कतार, सत्यापित PDF रसीदें और ईमेल ऑडिट लॉग।',
    refresh: 'रिफ्रेश',
    exportCsv: 'एक्सपोर्ट CSV',
    signOut: 'साइन आउट',
    synced: 'लाइव सिंक',
    kpiTarget: 'फंडरेज़िंग लक्ष्य',
    kpiReceived: 'सत्यापित प्राप्त राशि',
    kpiCommitted: 'कुल घोषित योगदान',
    kpiSponsors: 'पंजीकृत प्रायोजक',
    tabSponsors: 'सभी प्रायोजन',
    tabCash: 'ऑफलाइन कैश कतार',
    tabLogs: 'ईमेल व PDF लॉग्स',
    tabBudget: 'फंड उपयोग लेजर',
    tabSecurity: 'सुरक्षा एवं 2FA',
    addWalkIn: 'वॉक-इन प्रायोजक जोड़ें',
    closeForm: 'फॉर्म बंद करें',
    quickVerify: 'पूर्ण सत्यापन करें',
    verifyEdit: 'सत्यापन / संपादन',
    cancel: 'रद्द करें',
    deleteBtn: 'हटाएं',
    confirmDelete: 'हटाने की पुष्टि करें',
  },
} as const;

const LANGAR_SPONSORS_BACKUP_KEY = 'mgf_langar_admin_sponsors_backup_v1';

const readSponsorsLocalBackup = (): AdminSponsorRecord[] => {
  try {
    const raw = window.localStorage.getItem(LANGAR_SPONSORS_BACKUP_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeSponsorsLocalBackup = (sponsors: AdminSponsorRecord[]) => {
  try {
    window.localStorage.setItem(LANGAR_SPONSORS_BACKUP_KEY, JSON.stringify(sponsors));
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
};

interface LangarAdminDashboardProps {
  onDataChanged: () => void;
}

export const LangarAdminDashboard: React.FC<LangarAdminDashboardProps> = ({
  onDataChanged,
}) => {
  // Security rule: Bearer token is held strictly in React state (memory), never localStorage/sessionStorage.
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminRole, setAdminRole] = useState<string>('SUPER_ADMIN');
  const [signedInEmail, setSignedInEmail] = useState<string>('');
  const [freshRecoveryCodes, setFreshRecoveryCodes] = useState<string[] | null>(null);

  const [statusLoading, setStatusLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [needsEmailBinding, setNeedsEmailBinding] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [mailerProvider, setMailerProvider] = useState<'SMTP' | 'Resend' | 'None'>('None');
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [twoFactorActive, setTwoFactorActive] = useState(false);

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');

  // Step 2: 2-Step Verification (Email OTP / Authenticator TOTP / Recovery Code)
  const [otpChallenge, setOtpChallenge] = useState<{
    challengeId: string;
    maskedEmail: string;
    methods: { emailOtp: boolean; totp: boolean; recoveryCode: boolean };
    expiresAt: number;
    resendAt: number;
    smtpDeliveryError?: string;
  } | null>(null);
  const [otpMethod, setOtpMethod] = useState<'email' | 'totp' | 'recovery'>('email');
  const [otpCode, setOtpCode] = useState('');
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [resendingOtp, setResendingOtp] = useState(false);

  const { language } = useLanguage();
  const adminLang: 'en' | 'ur' | 'hi' = language === 'ur' || language === 'hi' ? language : 'en';
  const t = ADMIN_COPY[adminLang] || ADMIN_COPY.en;

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [actionBanner, setActionBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'sponsors' | 'cash' | 'logs' | 'budget' | 'security'>('sponsors');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [logSearchQuery, setLogSearchQuery] = useState('');

  // Inline sponsor verification editor
  const [editingSponsorId, setEditingSponsorId] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState<'PENDING' | 'PARTIAL' | 'VERIFIED' | 'REJECTED'>('PENDING');
  const [editReceivedAmount, setEditReceivedAmount] = useState<string>('0');
  const [editVisitDate, setEditVisitDate] = useState<string>('');
  const [editUtrNumber, setEditUtrNumber] = useState<string>('');
  const [editPaymentMethod, setEditPaymentMethod] = useState<string>('Offline Cash');
  const [editEmail, setEditEmail] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');
  const [savingSponsorId, setSavingSponsorId] = useState<number | null>(null);
  const [quickVerifyingId, setQuickVerifyingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingSponsorId, setDeletingSponsorId] = useState<number | null>(null);
  const [resendingReceiptId, setResendingReceiptId] = useState<number | null>(null);
  const [resendingConfirmId, setResendingConfirmId] = useState<number | null>(null);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [cardFeedback, setCardFeedback] = useState<
    Record<number, { type: 'success' | 'error'; message: string; time: string }>
  >({});

  // Offline cash quick visit-date rescheduler
  const [reschedulingCashId, setReschedulingCashId] = useState<number | null>(null);
  const [rescheduleDateDraft, setRescheduleDateDraft] = useState<string>('');

  // Manual / Walk-In Sponsorship Entry Drawer
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualSubmitting, setManualSubmitting] = useState(false);
  const [manualForm, setManualForm] = useState({
    sponsorName: '',
    mobile: '',
    email: '',
    city: 'Ajmer',
    country: 'India',
    address: '',
    categoryId: 'langar_contributor',
    committedAmount: '11000',
    paymentMethod: 'Offline Cash',
    verificationStatus: 'VERIFIED' as 'PENDING' | 'PARTIAL' | 'VERIFIED',
    receivedAmount: '11000',
    cashPaymentVisitDate: '',
    utrNumber: '',
    occasion: '10 Muharram (Ashura)',
    duaNames: '',
    specialMessage: '',
    adminNotes: 'Recorded directly at Ajmer Sharif Foundation Desk',
    language: 'en' as 'en' | 'ur' | 'hi',
    sendEmail: true,
  });

  // Payment proof secure viewer modal
  const [proofModal, setProofModal] = useState<{
    sponsorName: string;
    referenceNumber: string;
    mime: string;
    objectUrl: string;
    filename: string;
  } | null>(null);
  const [loadingProofId, setLoadingProofId] = useState<number | null>(null);

  // Editable budget & itemized expense ledger state
  const [budgetDraft, setBudgetDraft] = useState<
    Array<{
      code: string;
      label: string;
      description: string;
      estimatedAmount: string;
      actualSpent: string;
    }>
  >([]);
  const [savingBudget, setSavingBudget] = useState(false);
  const [expandedExpenseCats, setExpandedExpenseCats] = useState<Record<string, boolean>>({});
  const [newExpenseByCat, setNewExpenseByCat] = useState<
    Record<string, { description: string; amount: string; expenseDate: string }>
  >({});
  const [editingExpense, setEditingExpense] = useState<{
    id: number;
    categoryCode: string;
    description: string;
    amount: string;
    expenseDate: string;
  } | null>(null);
  const [expenseActionKey, setExpenseActionKey] = useState<string | null>(null);
  const [allowDeficitOverride, setAllowDeficitOverride] = useState(false);
  const [deficitNotice, setDeficitNotice] = useState<string | null>(null);

  // Cleanup any proof ObjectURL on unmount or modal close
  useEffect(() => {
    return () => {
      if (proofModal?.objectUrl) {
        URL.revokeObjectURL(proofModal.objectUrl);
      }
    };
  }, [proofModal]);

  const checkAdminStatus = async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/langar-portal/admin/status');
      if (res.ok) {
        const data = await res.json();
        setSetupRequired(Boolean(data.setupRequired));
        setNeedsEmailBinding(Boolean(data.needsEmailBinding));
        setEnvConfigured(Boolean(data.envConfigured));
        setSmtpConfigured(Boolean(data.mailerConfigured ?? data.smtpConfigured));
        setMailerProvider(data.mailerProvider || 'None');
        setTotpEnabled(Boolean(data.totpEnabled));
        setTwoFactorActive(Boolean(data.twoFactorActive));
      }
    } catch {
      // Keep default state on network hiccup
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    checkAdminStatus();
  }, []);

  useEffect(() => {
    if (!otpChallenge) return;
    const timer = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [otpChallenge]);

  const fetchOverview = useCallback(
    async (
      tokenOverride?: string,
      options?: { silent?: boolean; skipAutoRestore?: boolean }
    ) => {
      const token = tokenOverride || adminToken;
      if (!token) return;
      if (!options?.silent) setLoadingOverview(true);
      try {
        const res = await fetch('/api/langar-portal/admin/overview', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.status === 401) {
          setAdminToken(null);
          setOverview(null);
          setAuthError('Your administrator session has expired. Please sign in again.');
          return;
        }
        if (!res.ok) {
          throw new Error('Could not load dashboard overview.');
        }
        let data: AdminOverviewResponse = await res.json();

        // Protection: if server DB was reset during a rebuild/edit, auto-restore saved sponsor records
        if (
          !options?.skipAutoRestore &&
          Array.isArray(data.sponsors) &&
          data.sponsors.length === 0
        ) {
          const cachedSponsors = readSponsorsLocalBackup();
          if (cachedSponsors.length > 0) {
            try {
              const restoreRes = await fetch('/api/langar-portal/admin/restore-backup', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ sponsors: cachedSponsors }),
              });
              if (restoreRes.ok) {
                const restoreJson = await restoreRes.json();
                if (restoreJson?.restoredCount > 0) {
                  const refreshedRes = await fetch('/api/langar-portal/admin/overview', {
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  if (refreshedRes.ok) {
                    data = await refreshedRes.json();
                    onDataChanged();
                  }
                }
              }
            } catch {
              // Keep current server response if restore fails
            }
          }
        }

        if (Array.isArray(data.sponsors) && data.sponsors.length > 0) {
          writeSponsorsLocalBackup(data.sponsors);
        }

        setOverview(data);
        setLastSyncedAt(
          new Date(data.serverTime || Date.now()).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
        if (!options?.silent) {
          setBudgetDraft(
            (data.transparency?.categories || []).map((c) => ({
              code: c.code,
              label: c.label,
              description: c.description,
              estimatedAmount: String(c.estimatedAmount ?? 0),
              actualSpent: String(c.actualSpent ?? 0),
            }))
          );
        }
      } catch (err: any) {
        if (!options?.silent) {
          setActionBanner({
            type: 'error',
            message: err?.message || 'Unable to fetch administrator records.',
          });
        }
      } finally {
        if (!options?.silent) setLoadingOverview(false);
      }
    },
    [adminToken, onDataChanged]
  );

  // Live 30-second auto-refresh while signed in
  useEffect(() => {
    if (!adminToken) return;
    const interval = window.setInterval(() => {
      fetchOverview(adminToken, { silent: true });
    }, 30000);
    return () => window.clearInterval(interval);
  }, [adminToken, fetchOverview]);

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    const trimmedEmail = emailInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setAuthError('Please enter a valid authorised administrator email address.');
      return;
    }
    const rules = getPasswordRules(passwordInput);
    const failedRule = rules.find((r) => !r.passed);
    if (failedRule) {
      setAuthError(`Password requirement not met: ${failedRule.label}.`);
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/langar-portal/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not complete administrator setup.');
        return;
      }
      setAdminToken(data.token);
      setAdminRole(data.role || 'SUPER_ADMIN');
      setSignedInEmail(data.adminEmail || trimmedEmail);
      setSetupRequired(false);
      setNeedsEmailBinding(false);
      setPasswordInput('');
      setConfirmPasswordInput('');
      if (Array.isArray(data.recoveryCodes) && data.recoveryCodes.length > 0) {
        setFreshRecoveryCodes(data.recoveryCodes);
        setActiveTab('security');
        setActionBanner({
          type: 'success',
          message:
            'Administrator account secured! Please save your 6 emergency recovery codes and optionally pair Authenticator App 2FA below.',
        });
      }
      await fetchOverview(data.token);
    } catch {
      setAuthError('Network error while setting up administrator access.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    const trimmedEmail = emailInput.trim().toLowerCase();
    if (!trimmedEmail || !passwordInput) {
      setAuthError('Please enter both your authorised email and administrator password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/langar-portal/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password: passwordInput }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (!res.ok || !data) {
        setAuthError(
          data?.error ||
            (!contentType.includes('application/json')
              ? 'Backend API is unreachable on this host. Please redeploy with the updated Netlify Functions.'
              : 'Invalid administrator credentials.')
        );
        return;
      }

      setPasswordInput('');

      if (data.requiresOtp && data.challengeId) {
        const now = Date.now();
        const methods = data.methods || { emailOtp: true, totp: false, recoveryCode: false };
        setOtpChallenge({
          challengeId: data.challengeId,
          maskedEmail: data.maskedEmail || trimmedEmail,
          methods,
          expiresAt: now + (Number(data.expiresInSeconds) || 300) * 1000,
          resendAt: now + (Number(data.resendCooldownSeconds) || 60) * 1000,
          smtpDeliveryError: data.smtpDeliveryError,
        });
        setNowTick(now);
        setOtpCode('');
        if (methods.emailOtp) {
          setOtpMethod('email');
          setAuthInfo(`A 6-digit verification code has been sent to ${data.maskedEmail}.`);
        } else if (methods.totp) {
          setOtpMethod('totp');
          setAuthInfo('Enter the 6-digit code from your Authenticator App.');
        } else {
          setOtpMethod('recovery');
          setAuthInfo('Enter one of your single-use emergency recovery codes.');
        }
        return;
      }

      setAdminToken(data.token);
      setAdminRole(data.role || 'SUPER_ADMIN');
      setSignedInEmail(data.adminEmail || trimmedEmail);
      setNeedsEmailBinding(false);
      if (data.twoFactorRecommended) {
        setActionBanner({
          type: 'success',
          message:
            'Signed in. Open the "Security & 2FA" tab to activate 6-digit Authenticator App OTP or verify SMTP Email OTP.',
        });
      }
      await fetchOverview(data.token);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpChallenge) return;
    setAuthError('');
    setAuthInfo('');
    const trimmedCode = otpCode.trim();
    if (!trimmedCode) {
      setAuthError('Please enter your verification code.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/langar-portal/admin/login/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: otpChallenge.challengeId,
          code: trimmedCode,
          method: otpMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Verification failed.');
        if (data.expired) {
          setOtpChallenge(null);
          setOtpCode('');
        }
        return;
      }
      setOtpChallenge(null);
      setOtpCode('');
      setAdminToken(data.token);
      setAdminRole(data.role || 'SUPER_ADMIN');
      setSignedInEmail(data.adminEmail || emailInput.trim().toLowerCase());
      if (typeof data.remainingRecoveryCodes === 'number') {
        setActionBanner({
          type: 'success',
          message: `Signed in using an emergency recovery code. You have ${data.remainingRecoveryCodes} unused recovery code(s) remaining.`,
        });
      }
      await fetchOverview(data.token);
    } catch {
      setAuthError('Network error while verifying code.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpChallenge) return;
    setResendingOtp(true);
    setAuthError('');
    setAuthInfo('');
    try {
      const res = await fetch('/api/langar-portal/admin/login/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId: otpChallenge.challengeId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not resend verification code.');
        if (data.expired) setOtpChallenge(null);
        return;
      }
      const now = Date.now();
      setNowTick(now);
      setOtpChallenge((prev) =>
        prev
          ? {
              ...prev,
              challengeId: data.challengeId || prev.challengeId,
              expiresAt: now + (Number(data.expiresInSeconds) || 300) * 1000,
              resendAt: now + (Number(data.resendCooldownSeconds) || 60) * 1000,
            }
          : null
      );
      setAuthInfo(`A fresh 6-digit OTP has been sent to ${data.maskedEmail}.`);
    } catch {
      setAuthError('Network error while resending code.');
    } finally {
      setResendingOtp(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/langar-portal/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Proceed with local sign-out
      }
    }
    if (proofModal?.objectUrl) {
      URL.revokeObjectURL(proofModal.objectUrl);
      setProofModal(null);
    }
    setAdminToken(null);
    setOverview(null);
    setOtpChallenge(null);
    setEditingSponsorId(null);
    setActionBanner(null);
    setFreshRecoveryCodes(null);
    checkAdminStatus();
  };

  const setSponsorCardFeedback = (
    sponsorId: number,
    type: 'success' | 'error',
    message: string
  ) => {
    const time = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setCardFeedback((prev) => ({ ...prev, [sponsorId]: { type, message, time } }));
    setActionBanner({ type, message });
  };

  const parseJsonSafe = async (res: Response): Promise<any> => {
    const raw = await res.text();
    if (!raw) return {};
    try {
      return JSON.parse(raw);
    } catch {
      return { error: `Server returned HTTP ${res.status}. Please try again.` };
    }
  };

  const startEditingSponsor = (sponsor: AdminSponsorRecord) => {
    setEditingSponsorId(sponsor.id);
    setEditStatus(sponsor.verificationStatus);
    setEditReceivedAmount(String(sponsor.receivedAmount || 0));
    setEditVisitDate(sponsor.cashPaymentVisitDate || '');
    setEditUtrNumber(sponsor.utrNumber || '');
    setEditPaymentMethod(sponsor.paymentMethod || 'Offline Cash');
    setEditEmail(sponsor.email || '');
    setEditNotes(sponsor.adminNotes || '');
    setConfirmDeleteId(null);
    setActionBanner(null);
  };

  const handleSaveSponsor = async (sponsor: AdminSponsorRecord) => {
    if (!adminToken) return;
    setSavingSponsorId(sponsor.id);
    setActionBanner(null);
    try {
      const parsedReceived = Number(editReceivedAmount);
      const res = await fetch(`/api/langar-portal/admin/sponsors/${sponsor.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          verificationStatus: editStatus,
          receivedAmount: Number.isFinite(parsedReceived) ? parsedReceived : 0,
          cashPaymentVisitDate: editVisitDate,
          utrNumber: editUtrNumber,
          paymentMethod: editPaymentMethod,
          email: editEmail.trim(),
          adminNotes: editNotes,
        }),
      });
      const data = await parseJsonSafe(res);
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setSponsorCardFeedback(
          sponsor.id,
          'error',
          data.error || 'Could not update sponsor verification.'
        );
        return;
      }
      setEditingSponsorId(null);
      let emailNote = '';
      if (data.emailReceiptStatus === 'EMAIL_SENT') {
        emailNote = ' Official Verified Paid Receipt PDF emailed to sponsor.';
      } else if (data.emailReceiptStatus === 'EMAIL_FAILED') {
        emailNote = ` Verified, but PDF receipt email failed (${
          data.emailReceiptError || 'check SMTP configuration'
        }).`;
      }
      setSponsorCardFeedback(
        sponsor.id,
        data.emailReceiptStatus === 'EMAIL_FAILED' ? 'error' : 'success',
        `Updated ${sponsor.referenceNumber} (${editStatus}). Sponsorship PDF & live totals updated.${emailNote}`
      );
      await fetchOverview();
      onDataChanged();
    } catch {
      setSponsorCardFeedback(
        sponsor.id,
        'error',
        'Network error while saving verification status.'
      );
    } finally {
      setSavingSponsorId(null);
    }
  };

  const handleQuickVerifyFull = async (sponsor: AdminSponsorRecord) => {
    if (!adminToken) return;
    setQuickVerifyingId(sponsor.id);
    setActionBanner(null);
    try {
      const notePrefix = sponsor.adminNotes ? `${sponsor.adminNotes} | ` : '';
      const methodNote = sponsor.paymentMethod.toLowerCase().includes('cash')
        ? 'Offline Cash collected & verified at Foundation Desk'
        : 'Full contribution verified in Foundation accounts';
      const res = await fetch(`/api/langar-portal/admin/sponsors/${sponsor.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          verificationStatus: 'VERIFIED',
          receivedAmount: sponsor.committedAmount,
          adminNotes: sponsor.adminNotes ? sponsor.adminNotes : `${notePrefix}${methodNote}`,
        }),
      });
      const data = await parseJsonSafe(res);
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setSponsorCardFeedback(
          sponsor.id,
          'error',
          data.error || 'Could not verify sponsor contribution.'
        );
        return;
      }
      const receiptNote =
        data.emailReceiptStatus === 'EMAIL_SENT'
          ? ' Official Paid Receipt PDF emailed to sponsor.'
          : data.emailReceiptStatus === 'EMAIL_FAILED'
          ? ` Verified, but receipt email failed (${data.emailReceiptError || 'SMTP error'}).`
          : '';
      setSponsorCardFeedback(
        sponsor.id,
        data.emailReceiptStatus === 'EMAIL_FAILED' ? 'error' : 'success',
        `${sponsor.referenceNumber} verified for ${formatInr(
          sponsor.committedAmount
        )}! Live campaign totals updated.${receiptNote}`
      );
      await fetchOverview();
      onDataChanged();
    } catch {
      setSponsorCardFeedback(sponsor.id, 'error', 'Network error while verifying sponsor.');
    } finally {
      setQuickVerifyingId(null);
    }
  };

  const handleSaveCashReschedule = async (sponsor: AdminSponsorRecord) => {
    if (!adminToken) return;
    setSavingSponsorId(sponsor.id);
    setActionBanner(null);
    try {
      const res = await fetch(`/api/langar-portal/admin/sponsors/${sponsor.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          verificationStatus: sponsor.verificationStatus,
          receivedAmount: sponsor.receivedAmount,
          cashPaymentVisitDate: rescheduleDateDraft,
          adminNotes: sponsor.adminNotes,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setActionBanner({
          type: 'error',
          message: data.error || 'Could not update cash visit date.',
        });
        return;
      }
      setReschedulingCashId(null);
      setActionBanner({
        type: 'success',
        message: `Planned visit date updated for ${sponsor.referenceNumber} (${rescheduleDateDraft || 'cleared'}).`,
      });
      await fetchOverview();
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Network error while updating visit date.',
      });
    } finally {
      setSavingSponsorId(null);
    }
  };

  const handleCreateManualSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setManualSubmitting(true);
    setActionBanner(null);
    try {
      const matchedCat = SPONSORSHIP_CATEGORIES.find((c) => c.id === manualForm.categoryId);
      const res = await fetch('/api/langar-portal/admin/sponsors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          sponsorName: manualForm.sponsorName,
          mobile: manualForm.mobile,
          email: manualForm.email,
          city: manualForm.city,
          country: manualForm.country,
          address: manualForm.address,
          categoryId: manualForm.categoryId,
          categoryLabel: matchedCat?.title || 'Special Contribution',
          committedAmount: Number(manualForm.committedAmount) || 0,
          receivedAmount:
            manualForm.verificationStatus === 'VERIFIED'
              ? Number(manualForm.committedAmount) || 0
              : manualForm.verificationStatus === 'PARTIAL'
              ? Number(manualForm.receivedAmount) || 0
              : 0,
          verificationStatus: manualForm.verificationStatus,
          paymentMethod: manualForm.paymentMethod,
          cashPaymentVisitDate: manualForm.cashPaymentVisitDate,
          utrNumber: manualForm.utrNumber,
          occasion: manualForm.occasion,
          duaNames: manualForm.duaNames,
          specialMessage: manualForm.specialMessage,
          adminNotes: manualForm.adminNotes,
          language: manualForm.language,
          sendEmail: manualForm.sendEmail,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setActionBanner({
          type: 'error',
          message: data.error || 'Could not record manual sponsorship.',
        });
        return;
      }
      setShowManualForm(false);
      setManualForm({
        sponsorName: '',
        mobile: '',
        email: '',
        city: 'Ajmer',
        country: 'India',
        address: '',
        categoryId: 'langar_contributor',
        committedAmount: '11000',
        paymentMethod: 'Offline Cash',
        verificationStatus: 'VERIFIED',
        receivedAmount: '11000',
        cashPaymentVisitDate: '',
        utrNumber: '',
        occasion: '10 Muharram (Ashura)',
        duaNames: '',
        specialMessage: '',
        adminNotes: 'Recorded directly at Ajmer Sharif Foundation Desk',
        language: 'en',
        sendEmail: true,
      });
      const emailSummary =
        data.sponsorEmailStatus === 'SENT'
          ? ' Confirmation PDF emailed to sponsor.'
          : '';
      setActionBanner({
        type: 'success',
        message: `Walk-In Sponsorship ${data.referenceNumber} recorded in live database & Hussaini Red PDF generated.${emailSummary}`,
      });
      await fetchOverview();
      onDataChanged();
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Network error while saving walk-in sponsor.',
      });
    } finally {
      setManualSubmitting(false);
    }
  };

  const handleDeleteSponsor = async (sponsor: AdminSponsorRecord) => {
    if (!adminToken) return;
    setDeletingSponsorId(sponsor.id);
    setActionBanner(null);
    try {
      const res = await fetch(`/api/langar-portal/admin/sponsors/${sponsor.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const data = await res.json();
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setActionBanner({
          type: 'error',
          message: data.error || 'Could not delete sponsor record.',
        });
        return;
      }
      setConfirmDeleteId(null);
      if (editingSponsorId === sponsor.id) setEditingSponsorId(null);
      // Sync local backup immediately so intentionally deleted sponsors are never auto-restored
      const remainingLocal = readSponsorsLocalBackup().filter(
        (item) => item.referenceNumber !== sponsor.referenceNumber && item.id !== sponsor.id
      );
      writeSponsorsLocalBackup(remainingLocal);
      setActionBanner({
        type: 'success',
        message: `Record ${sponsor.referenceNumber} (${sponsor.sponsorName}) deleted from database and live totals recalculated.`,
      });
      await fetchOverview(undefined, { skipAutoRestore: true });
      onDataChanged();
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Network error while deleting sponsor record.',
      });
    } finally {
      setDeletingSponsorId(null);
    }
  };

  const handleDownloadPdf = async (
    sponsor: AdminSponsorRecord,
    kind: 'sponsor' | 'dossier' | 'receipt'
  ) => {
    if (!adminToken) return;
    const key = `${sponsor.id}-${kind}`;
    setDownloadingKey(key);
    setActionBanner(null);
    try {
      const endpoint =
        kind === 'dossier'
          ? `/api/langar-portal/admin/sponsors/${sponsor.id}/admin-dossier-pdf`
          : kind === 'receipt'
          ? `/api/langar-portal/admin/sponsors/${sponsor.id}/verified-receipt-pdf`
          : `/api/langar-portal/admin/sponsors/${sponsor.id}/pdf`;

      const filename =
        kind === 'dossier'
          ? `Maulai-Growh-Hussaini-Langar-Admin-Dossier-${sponsor.referenceNumber}.pdf`
          : kind === 'receipt'
          ? `Maulai-Growh-Foundation-Paid-Receipt-${sponsor.referenceNumber}.pdf`
          : `Maulai-Growh-Foundation-Hussaini-Langar-${sponsor.referenceNumber}.pdf`;

      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        let errMsg = 'Unable to generate official PDF document.';
        try {
          const errData = await res.json();
          if (errData?.error) errMsg = errData.error;
        } catch {
          // Non-JSON response
        }
        setActionBanner({ type: 'error', message: errMsg });
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Network error while downloading official PDF.',
      });
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleResendConfirmationEmail = async (sponsor: AdminSponsorRecord) => {
    if (!adminToken) return;
    setResendingConfirmId(sponsor.id);
    setActionBanner(null);
    try {
      const res = await fetch(
        `/api/langar-portal/admin/sponsors/${sponsor.id}/resend-confirmation`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
      const data = await parseJsonSafe(res);
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok || !data?.success) {
        setSponsorCardFeedback(
          sponsor.id,
          'error',
          data?.error || 'Could not send sponsorship confirmation email. Please check email logs.'
        );
        await fetchOverview();
        return;
      }
      setSponsorCardFeedback(
        sponsor.id,
        'success',
        `Sponsorship Confirmation Email & Hussaini Red PDF sent to ${data.sentTo || sponsor.email} (${sponsor.referenceNumber}).`
      );
      await fetchOverview();
    } catch {
      setSponsorCardFeedback(
        sponsor.id,
        'error',
        'Network error while sending confirmation email. Please try again.'
      );
    } finally {
      setResendingConfirmId(null);
    }
  };

  const handleResendSponsorReceipt = async (sponsor: AdminSponsorRecord) => {
    if (!adminToken) return;
    setResendingReceiptId(sponsor.id);
    setActionBanner(null);
    try {
      const res = await fetch(
        `/api/langar-portal/admin/sponsors/${sponsor.id}/resend-receipt`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
      const data = await parseJsonSafe(res);
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok || !data?.success) {
        setSponsorCardFeedback(
          sponsor.id,
          'error',
          data?.error || 'Could not send official Verified Paid Receipt email. Please check email logs.'
        );
        await fetchOverview();
        return;
      }
      setSponsorCardFeedback(
        sponsor.id,
        'success',
        `Official Verified Paid Receipt PDF emailed to ${data.sentTo || sponsor.email} (${sponsor.referenceNumber}).`
      );
      await fetchOverview();
    } catch {
      setSponsorCardFeedback(
        sponsor.id,
        'error',
        'Network error while sending official Paid Receipt email. Please try again.'
      );
    } finally {
      setResendingReceiptId(null);
    }
  };

  const handleViewProof = async (sponsor: AdminSponsorRecord) => {
    if (!adminToken || !sponsor.proofFilename) return;
    setLoadingProofId(sponsor.id);
    setActionBanner(null);
    try {
      const res = await fetch(
        `/api/langar-portal/admin/proof/${encodeURIComponent(sponsor.proofFilename)}`,
        {
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setActionBanner({
          type: 'error',
          message: 'Payment proof file could not be retrieved.',
        });
        return;
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      if (proofModal?.objectUrl) {
        URL.revokeObjectURL(proofModal.objectUrl);
      }
      setProofModal({
        sponsorName: sponsor.sponsorName,
        referenceNumber: sponsor.referenceNumber,
        mime: sponsor.proofMime || blob.type || 'application/octet-stream',
        objectUrl,
        filename: sponsor.proofFilename,
      });
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Unable to load uploaded payment proof.',
      });
    } finally {
      setLoadingProofId(null);
    }
  };

  const handleExportCsv = async () => {
    if (!adminToken) return;
    setActionBanner(null);
    try {
      const res = await fetch('/api/langar-portal/admin/export.csv', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setActionBanner({
          type: 'error',
          message: 'Could not generate CSV export.',
        });
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hussaini-langar-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setActionBanner({
        type: 'success',
        message: 'Excel-compatible CSV report downloaded.',
      });
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Network error while exporting CSV report.',
      });
    }
  };

  const todayIsoDate = () => new Date().toISOString().slice(0, 10);

  const getNewExpenseForm = (categoryCode: string) =>
    newExpenseByCat[categoryCode] || {
      description: '',
      amount: '',
      expenseDate: todayIsoDate(),
    };

  const setNewExpenseField = (
    categoryCode: string,
    field: 'description' | 'amount' | 'expenseDate',
    value: string
  ) => {
    setNewExpenseByCat((prev) => ({
      ...prev,
      [categoryCode]: {
        ...(prev[categoryCode] || { description: '', amount: '', expenseDate: todayIsoDate() }),
        [field]: value,
      },
    }));
  };

  const toggleExpensePanel = (categoryCode: string) => {
    setExpandedExpenseCats((prev) => ({
      ...prev,
      [categoryCode]: !prev[categoryCode],
    }));
  };

  const handleResetOfficialBudget = () => {
    setBudgetDraft((prev) =>
      prev.map((item) => ({
        ...item,
        estimatedAmount: String(
          OFFICIAL_BUDGET_DEFAULTS[item.code] ?? Number(item.estimatedAmount) ?? 0
        ),
      }))
    );
    setActionBanner({
      type: 'success',
      message:
        'Estimated budgets reset to the official ₹15,00,000 10-category allocation. Click Publish to save.',
    });
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setActionBanner(null);
    setDeficitNotice(null);

    // Client-side validation for invalid values & exact ₹15,00,000 sum
    let sumEst = 0;
    for (const item of budgetDraft) {
      const est = Number(item.estimatedAmount);
      const spent = Number(item.actualSpent);
      if (!Number.isFinite(est) || est < 0 || !Number.isFinite(spent) || spent < 0) {
        setActionBanner({
          type: 'error',
          message: `Please enter valid non-negative numbers for "${item.label}".`,
        });
        return;
      }
      sumEst += Math.round(est);
    }

    if (sumEst !== LANGAR_FUNDRAISING_TARGET) {
      const diff = sumEst - LANGAR_FUNDRAISING_TARGET;
      setActionBanner({
        type: 'error',
        message: `Total Estimated Budget must equal exactly ${formatInr(
          LANGAR_FUNDRAISING_TARGET
        )}. Current sum is ${formatInr(sumEst)} (${diff > 0 ? '+' : '-'}${formatInr(
          Math.abs(diff)
        )}).`,
      });
      return;
    }

    setSavingBudget(true);
    try {
      const payload = {
        allowDeficitOverride,
        categories: budgetDraft.map((item) => ({
          code: item.code,
          estimatedAmount: Math.round(Math.max(0, Number(item.estimatedAmount) || 0)),
          actualSpent: Math.round(Math.max(0, Number(item.actualSpent) || 0)),
        })),
      };
      const res = await fetch('/api/langar-portal/admin/budget', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        if (data.code === 'NEGATIVE_BALANCE') {
          setDeficitNotice(data.error);
        }
        setActionBanner({
          type: 'error',
          message: data.error || 'Could not save fund utilisation ledger.',
        });
        return;
      }
      setDeficitNotice(null);
      setActionBanner({
        type: 'success',
        message: 'Official ₹15,00,000 Fund Transparency Ledger saved and backed up permanently.',
      });
      await fetchOverview();
      onDataChanged();
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Network error while saving budget figures.',
      });
    } finally {
      setSavingBudget(false);
    }
  };

  const handleAddExpense = async (categoryCode: string) => {
    if (!adminToken) return;
    const form = getNewExpenseForm(categoryCode);
    const description = form.description.trim();
    const amount = Number(form.amount);
    const expenseDate = (form.expenseDate || todayIsoDate()).trim();

    if (description.length < 2) {
      setActionBanner({
        type: 'error',
        message: 'Please enter a clear expense description (minimum 2 characters).',
      });
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setActionBanner({
        type: 'error',
        message: 'Please enter a valid expense amount greater than ₹0.',
      });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expenseDate)) {
      setActionBanner({
        type: 'error',
        message: 'Please select a valid expense date.',
      });
      return;
    }

    setExpenseActionKey(`add:${categoryCode}`);
    setActionBanner(null);
    setDeficitNotice(null);
    try {
      const res = await fetch('/api/langar-portal/admin/budget/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          categoryCode,
          description,
          amount: Math.round(amount),
          expenseDate,
          allowDeficitOverride,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        if (data.code === 'NEGATIVE_BALANCE') {
          setDeficitNotice(data.error);
        }
        setActionBanner({
          type: 'error',
          message: data.error || 'Could not record expense entry.',
        });
        return;
      }
      setNewExpenseByCat((prev) => ({
        ...prev,
        [categoryCode]: { description: '', amount: '', expenseDate: todayIsoDate() },
      }));
      setDeficitNotice(null);
      setActionBanner({
        type: 'success',
        message: 'Expense recorded. Category Actual Spent, Total Utilised & Remaining Balance recalculated.',
      });
      await fetchOverview();
      onDataChanged();
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Network error while recording expense entry.',
      });
    } finally {
      setExpenseActionKey(null);
    }
  };

  const handleUpdateExpense = async () => {
    if (!adminToken || !editingExpense) return;
    const description = editingExpense.description.trim();
    const amount = Number(editingExpense.amount);
    const expenseDate = editingExpense.expenseDate.trim();

    if (description.length < 2) {
      setActionBanner({
        type: 'error',
        message: 'Expense description must be at least 2 characters.',
      });
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setActionBanner({
        type: 'error',
        message: 'Expense amount must be greater than ₹0.',
      });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expenseDate)) {
      setActionBanner({
        type: 'error',
        message: 'Expense date must be valid (YYYY-MM-DD).',
      });
      return;
    }

    setExpenseActionKey(`edit:${editingExpense.id}`);
    setActionBanner(null);
    setDeficitNotice(null);
    try {
      const res = await fetch(`/api/langar-portal/admin/budget/expenses/${editingExpense.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          description,
          amount: Math.round(amount),
          expenseDate,
          allowDeficitOverride,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        if (data.code === 'NEGATIVE_BALANCE') {
          setDeficitNotice(data.error);
        }
        setActionBanner({
          type: 'error',
          message: data.error || 'Could not update expense entry.',
        });
        return;
      }
      setEditingExpense(null);
      setDeficitNotice(null);
      setActionBanner({
        type: 'success',
        message: 'Expense entry updated and totals recalculated.',
      });
      await fetchOverview();
      onDataChanged();
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Network error while updating expense entry.',
      });
    } finally {
      setExpenseActionKey(null);
    }
  };

  const handleDeleteExpense = async (expenseId: number) => {
    if (!adminToken) return;
    setExpenseActionKey(`del:${expenseId}`);
    setActionBanner(null);
    try {
      const res = await fetch(`/api/langar-portal/admin/budget/expenses/${expenseId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const data = await res.json();
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setActionBanner({
          type: 'error',
          message: data.error || 'Could not delete expense entry.',
        });
        return;
      }
      if (editingExpense?.id === expenseId) {
        setEditingExpense(null);
      }
      setActionBanner({
        type: 'success',
        message: 'Expense entry deleted and category Actual Spent recalculated.',
      });
      await fetchOverview();
      onDataChanged();
    } catch {
      setActionBanner({
        type: 'error',
        message: 'Network error while deleting expense entry.',
      });
    } finally {
      setExpenseActionKey(null);
    }
  };

  const filteredSponsors = useMemo(() => {
    if (!overview?.sponsors) return [];
    const q = searchQuery.trim().toLowerCase();
    return overview.sponsors.filter((s) => {
      if (statusFilter !== 'ALL' && s.verificationStatus !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && s.categoryId !== categoryFilter) return false;
      if (methodFilter !== 'ALL') {
        const m = (s.paymentMethod || '').toLowerCase();
        if (methodFilter === 'CASH' && !m.includes('cash')) return false;
        if (methodFilter === 'ONLINE' && !m.includes('online') && !m.includes('razorpay')) return false;
        if (methodFilter === 'UPI' && !m.includes('upi')) return false;
        if (methodFilter === 'BANK' && !m.includes('bank') && !m.includes('neft') && !m.includes('imps')) return false;
      }
      if (!q) return true;
      return (
        s.sponsorName.toLowerCase().includes(q) ||
        s.referenceNumber.toLowerCase().includes(q) ||
        s.mobile.toLowerCase().includes(q) ||
        s.utrNumber.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.duaNames || '').toLowerCase().includes(q)
      );
    });
  }, [overview, searchQuery, statusFilter, methodFilter, categoryFilter]);

  const offlineCashSponsors = useMemo(() => {
    if (!overview?.sponsors) return [];
    return overview.sponsors
      .filter((s) => (s.paymentMethod || '').toLowerCase().includes('cash'))
      .sort((a, b) => {
        const aPending = a.verificationStatus !== 'VERIFIED' && a.verificationStatus !== 'REJECTED' ? 0 : 1;
        const bPending = b.verificationStatus !== 'VERIFIED' && b.verificationStatus !== 'REJECTED' ? 0 : 1;
        if (aPending !== bPending) return aPending - bPending;
        const da = a.cashPaymentVisitDate || '9999-12-31';
        const db = b.cashPaymentVisitDate || '9999-12-31';
        return da.localeCompare(db);
      });
  }, [overview]);

  const offlineCashStats = useMemo(() => {
    let pendingAmount = 0;
    let verifiedAmount = 0;
    let pendingCount = 0;
    let verifiedCount = 0;
    for (const s of offlineCashSponsors) {
      if (s.verificationStatus === 'VERIFIED') {
        verifiedCount += 1;
        verifiedAmount += s.receivedAmount || s.committedAmount;
      } else if (s.verificationStatus !== 'REJECTED') {
        pendingCount += 1;
        pendingAmount += Math.max(0, s.committedAmount - (s.receivedAmount || 0));
      }
    }
    return { pendingCount, pendingAmount, verifiedCount, verifiedAmount };
  }, [offlineCashSponsors]);

  const filteredEmailLogs = useMemo(() => {
    const logs = overview?.emailLogs || [];
    const q = logSearchQuery.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        l.referenceNumber.toLowerCase().includes(q) ||
        l.recipientEmail.toLowerCase().includes(q) ||
        l.recipientRole.toLowerCase().includes(q) ||
        l.status.toLowerCase().includes(q)
    );
  }, [overview, logSearchQuery]);

  const getVisitUrgency = (visitDate?: string, status?: string) => {
    if (!visitDate || status === 'VERIFIED' || status === 'REJECTED') return null;
    const todayIso = new Date().toISOString().slice(0, 10);
    if (visitDate === todayIso) {
      return { label: 'Visit Today', cls: 'bg-amber-950/70 text-amber-200 border-amber-400/60' };
    }
    if (visitDate < todayIso) {
      return { label: 'Overdue Visit', cls: 'bg-red-950/80 text-red-200 border-red-500/60' };
    }
    return { label: 'Scheduled Visit', cls: 'bg-sky-950/60 text-sky-200 border-sky-500/45' };
  };

  const draftBudgetTotals = useMemo(() => {
    const estimated = budgetDraft.reduce(
      (sum, item) => sum + Math.round(Math.max(0, Number(item.estimatedAmount) || 0)),
      0
    );
    const utilised = budgetDraft.reduce(
      (sum, item) => sum + Math.round(Math.max(0, Number(item.actualSpent) || 0)),
      0
    );
    const collected = overview?.totalReceived || 0;
    const remainingBalance = collected - utilised;
    const estimatedDiff = estimated - LANGAR_FUNDRAISING_TARGET;
    const isExactTarget = estimated === LANGAR_FUNDRAISING_TARGET;
    const utilisationPercent =
      estimated > 0 ? Math.round((utilised / estimated) * 1000) / 10 : 0;
    const overrunCount = budgetDraft.filter((item) => {
      const est = Math.max(0, Number(item.estimatedAmount) || 0);
      const spent = Math.max(0, Number(item.actualSpent) || 0);
      return est > 0 && spent > est;
    }).length;
    return {
      estimated,
      estimatedDiff,
      isExactTarget,
      utilised,
      collected,
      remainingBalance,
      hasDeficit: remainingBalance < 0,
      utilisationPercent,
      overrunCount,
    };
  }, [budgetDraft, overview]);

  // 1) Multi-Factor Auth Gate (Email + Strong Password + 2-Step OTP Verification)
  if (!adminToken) {
    const setupPwRules = getPasswordRules(passwordInput);
    const otpRemainingSec = otpChallenge
      ? Math.max(0, Math.ceil((otpChallenge.expiresAt - nowTick) / 1000))
      : 0;
    const resendRemainingSec = otpChallenge
      ? Math.max(0, Math.ceil((otpChallenge.resendAt - nowTick) / 1000))
      : 0;
    const formatMmSs = (sec: number) =>
      `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

    return (
      <div className="max-w-lg mx-auto py-3 sm:py-6">
        <div className="relative bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none shadow-2xl overflow-hidden">
          <div className="hidden lg:block absolute top-0 left-0 w-4 h-4 border-t border-l border-[#ff0000]" />
          <div className="hidden lg:block absolute top-0 right-0 w-4 h-4 border-t border-r border-[#ff0000]" />

          <div className="bg-[#120000] px-4 py-4 sm:px-7 sm:py-6 border-b border-[#330000]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#ff4444] text-[11px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.22em] font-semibold">
                <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Authorised Foundation Access Only</span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] px-2 py-0.5 rounded-md lg:rounded-none border border-[#ff0000]/45 bg-[#ff0000]/10 text-red-200 font-semibold">
                {otpChallenge ? 'Step 2 of 2' : '2FA Protected'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold mt-2 text-white">
              {setupRequired
                ? 'Initialise Administrator Security'
                : otpChallenge
                ? 'Verify Your Identity (OTP)'
                : 'Hussaini Langar Admin Sign-In'}
            </h2>
            <p className="text-xs sm:text-sm text-stone-400 mt-1 leading-relaxed">
              {setupRequired
                ? 'Register your authorised administrator email and backup password once. Six single-use emergency recovery codes will be issued immediately.'
                : otpChallenge
                ? `Enter the 6-digit OTP sent to ${otpChallenge.maskedEmail} to unlock the Stewardship Console.`
                : 'Sign in with your authorised Foundation email and password. Protected by 2-Step OTP verification and brute-force lockout.'}
            </p>
          </div>

          <div className="p-4 sm:p-7">
            {statusLoading ? (
              <div className="py-8 text-center text-sm text-stone-400">
                Checking administrator security configuration...
              </div>
            ) : setupRequired ? (
              <form onSubmit={handleFirstRunSetup} className="space-y-4">
                <div className="bg-[#120000] border border-[#440000] rounded-xl lg:rounded-none p-3.5 sm:p-4 text-xs text-stone-300 leading-relaxed">
                  <strong className="text-[#ff4444] block mb-1">
                    One-Time Administrator Setup (Email + Strong Password + 2FA)
                  </strong>
                  Bind your authorised email address for Email OTP alerts and set a strong password. Once claimed, this setup screen locks permanently.
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1.5">
                    Authorised Administrator Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="admin@maulaigrowhfoundation.org"
                      className="w-full min-h-[46px] lg:min-h-0 pl-10 pr-3.5 py-2.5 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff0000]"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1.5">
                    Create Strong Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Min 10 chars, upper, lower, number, symbol"
                      className="w-full min-h-[46px] lg:min-h-0 pl-3.5 pr-11 py-2.5 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff0000]"
                      required
                      minLength={10}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-1.5 lg:right-3 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] lg:min-h-0 lg:min-w-0 flex items-center justify-center text-stone-400 hover:text-[#ff4444] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-2 text-[11px]">
                    {setupPwRules.map((rule) => (
                      <span
                        key={rule.label}
                        className={rule.passed ? 'text-emerald-400' : 'text-stone-500'}
                      >
                        {rule.passed ? '✓' : '•'} {rule.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter strong password"
                    className="w-full min-h-[46px] lg:min-h-0 px-3.5 py-2.5 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff0000]"
                    required
                    minLength={10}
                    autoComplete="new-password"
                  />
                </div>

                {authError && (
                  <div className="flex items-start gap-2 rounded-xl lg:rounded-none bg-amber-950/40 border border-amber-400/50 text-amber-200 p-3 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full min-h-[48px] lg:min-h-0 py-3 px-5 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 shadow-[0_0_20px_rgba(255,0,0,0.25)] font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  {authSubmitting ? 'Securing Account...' : 'Initialise Secure Admin Access'}
                </button>
              </form>
            ) : otpChallenge ? (
              /* STEP 2: 6-DIGIT EMAIL OTP / AUTHENTICATOR TOTP / RECOVERY CODE */
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                {authInfo && (
                  <div className="flex items-start gap-2 rounded-xl lg:rounded-none bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 p-3 text-xs leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    <span>{authInfo}</span>
                  </div>
                )}

                {otpChallenge.smtpDeliveryError && (
                  <div className="flex items-start gap-2 rounded-xl lg:rounded-none bg-amber-950/40 border border-amber-500/40 text-amber-200 p-3 text-xs leading-relaxed">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                    <span>
                      Email OTP delivery issue: {otpChallenge.smtpDeliveryError} Use Authenticator App or a Recovery Code below.
                    </span>
                  </div>
                )}

                {/* Method Switcher */}
                <div className="grid grid-cols-3 gap-1 lg:gap-0 p-1 lg:p-0 rounded-xl lg:rounded-none border border-[#440000] bg-[#050000] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">
                  <button
                    type="button"
                    disabled={!otpChallenge.methods.emailOtp}
                    onClick={() => {
                      setOtpMethod('email');
                      setOtpCode('');
                      setAuthError('');
                    }}
                    className={`min-h-[42px] lg:min-h-0 py-2.5 px-1.5 sm:px-2 rounded-lg lg:rounded-none lg:border-r lg:border-[#330000] flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                      otpMethod === 'email'
                        ? 'bg-[#cc0000]/20 text-[#ff4d4d]'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span>Email OTP</span>
                  </button>
                  <button
                    type="button"
                    disabled={!otpChallenge.methods.totp}
                    onClick={() => {
                      setOtpMethod('totp');
                      setOtpCode('');
                      setAuthError('');
                    }}
                    className={`min-h-[42px] lg:min-h-0 py-2.5 px-1.5 sm:px-2 rounded-lg lg:rounded-none lg:border-r lg:border-[#330000] flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                      otpMethod === 'totp'
                        ? 'bg-[#cc0000]/20 text-[#ff4d4d]'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 shrink-0" />
                    <span>App 2FA</span>
                  </button>
                  <button
                    type="button"
                    disabled={!otpChallenge.methods.recoveryCode}
                    onClick={() => {
                      setOtpMethod('recovery');
                      setOtpCode('');
                      setAuthError('');
                    }}
                    className={`min-h-[42px] lg:min-h-0 py-2.5 px-1.5 sm:px-2 rounded-lg lg:rounded-none flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                      otpMethod === 'recovery'
                        ? 'bg-[#cc0000]/20 text-[#ff4d4d]'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    <KeyRound className="w-3.5 h-3.5 shrink-0" />
                    <span>Backup</span>
                  </button>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555]">
                      {otpMethod === 'email'
                        ? '6-Digit Email Verification Code'
                        : otpMethod === 'totp'
                        ? '6-Digit Authenticator App Code'
                        : 'Single-Use Emergency Recovery Code'}
                    </label>
                    <span className="text-[11px] font-mono text-stone-400">
                      Expires in {formatMmSs(otpRemainingSec)}
                    </span>
                  </div>

                  {otpMethod === 'recovery' ? (
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.toUpperCase().slice(0, 12))}
                      placeholder="XXXX-XXXX"
                      className="w-full min-h-[50px] lg:min-h-0 px-4 py-3 rounded-xl lg:rounded-none text-center font-mono text-xl tracking-[0.25em] bg-[#050000] border border-[#550000] text-red-200 placeholder:text-stone-600 focus:outline-none focus:border-[#ff0000]"
                      required
                      autoFocus
                    />
                  ) : (
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="w-full min-h-[52px] lg:min-h-0 px-4 py-3 rounded-xl lg:rounded-none text-center font-mono text-2xl tracking-[0.45em] sm:tracking-[0.5em] bg-[#050000] border border-[#550000] text-red-200 placeholder:text-stone-600 focus:outline-none focus:border-[#ff0000]"
                      required
                      autoFocus
                    />
                  )}
                </div>

                {authError && (
                  <div className="flex items-start gap-2 rounded-xl lg:rounded-none bg-amber-950/40 border border-amber-400/50 text-amber-200 p-3 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    authSubmitting ||
                    otpRemainingSec === 0 ||
                    (otpMethod !== 'recovery' && otpCode.length !== 6)
                  }
                  className="w-full min-h-[48px] lg:min-h-0 py-3 px-5 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 shadow-[0_0_20px_rgba(255,0,0,0.25)] font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {authSubmitting ? 'Verifying Code...' : 'Verify & Unlock Dashboard'}
                </button>

                <div className="flex items-center justify-between pt-2 border-t border-[#330000] text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpChallenge(null);
                      setOtpCode('');
                      setAuthError('');
                      setAuthInfo('');
                    }}
                    className="min-h-[40px] lg:min-h-0 text-stone-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Sign In
                  </button>

                  {otpChallenge.methods.emailOtp && (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendingOtp || resendRemainingSec > 0}
                      className="min-h-[40px] lg:min-h-0 text-[#ff4444] hover:text-red-200 font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      {resendingOtp
                        ? 'Sending...'
                        : resendRemainingSec > 0
                        ? `Resend OTP in ${resendRemainingSec}s`
                        : 'Resend Email OTP'}
                    </button>
                  )}
                </div>
              </form>
            ) : (
              /* STEP 1: PASSWORD + 2FA SIGN-IN ONLY */
              <div className="space-y-4 sm:space-y-5">
                {needsEmailBinding && (
                  <div className="bg-[#1a0000] border border-[#ff0000]/45 rounded-xl lg:rounded-none p-3.5 text-xs text-red-200 leading-relaxed">
                    Security Upgrade: Enter your authorised administrator email along with your existing passcode below to bind 2FA OTP to your account.
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1.5">
                      Authorised Administrator Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Enter authorised admin email"
                        className="w-full min-h-[46px] lg:min-h-0 pl-10 pr-3.5 py-2.5 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff0000]"
                        required
                        autoComplete="email"
                        autoFocus
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1.5">
                      Administrator Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Enter authorised Foundation password"
                        className="w-full min-h-[46px] lg:min-h-0 pl-3.5 pr-11 py-2.5 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff0000]"
                        required
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-1.5 lg:right-3 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] lg:min-h-0 lg:min-w-0 flex items-center justify-center text-stone-400 hover:text-[#ff4444] cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Active Security Safeguards Summary */}
                  <div className="bg-[#120000] border border-[#330000] rounded-xl lg:rounded-none px-3.5 py-2.5 text-[11px] text-stone-400 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span>2-Step Verification (OTP)</span>
                      <span
                        className={
                          twoFactorActive
                            ? 'text-emerald-400 font-semibold text-right'
                            : 'text-[#ff5555] font-semibold text-right'
                        }
                      >
                        {smtpConfigured && totpEnabled
                          ? 'Email OTP + App 2FA'
                          : smtpConfigured
                          ? `6-Digit Email OTP (${mailerProvider})`
                          : totpEnabled
                          ? 'Authenticator App Active'
                          : 'Configurable Inside Dashboard'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>Brute-Force Protection</span>
                      <span className="text-stone-300 text-right">5 Attempts → 15m Lockout</span>
                    </div>
                    {envConfigured && (
                      <div className="text-[10px] text-stone-500 pt-0.5">
                        Backed by server environment secrets.
                      </div>
                    )}
                  </div>

                  {authError && (
                    <div className="flex items-start gap-2 rounded-xl lg:rounded-none bg-amber-950/40 border border-amber-400/50 text-amber-200 p-3 text-sm">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full min-h-[48px] lg:min-h-0 py-3 px-5 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 shadow-[0_0_20px_rgba(255,0,0,0.25)] font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {authSubmitting
                      ? 'Verifying Credentials...'
                      : twoFactorActive
                      ? 'Continue to OTP Verification'
                      : 'Sign In to Admin Dashboard'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2) Authenticated Dashboard
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Admin Top Bar */}
      <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5 sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.22em] text-[#ff4444] font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Authorised Administrator &middot; {adminRole.replace('_', ' ')}</span>
            {signedInEmail && (
              <span dir="ltr" className="normal-case tracking-normal text-stone-400 font-normal break-all">
                ({signedInEmail})
              </span>
            )}
            {lastSyncedAt && (
              <span
                dir="ltr"
                className="normal-case tracking-normal inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md lg:rounded-none bg-emerald-950/50 border border-emerald-500/35 text-emerald-300 font-medium"
              >
                <Activity className="w-3 h-3" />
                {t.synced} &middot; {lastSyncedAt}
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-white mt-1.5 sm:mt-1">{t.consoleTitle}</h2>
          <p className="text-xs text-stone-400 mt-1 leading-relaxed">{t.consoleSub}</p>
        </div>

        <div className="grid grid-cols-3 lg:flex lg:flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => fetchOverview()}
            disabled={loadingOverview}
            className="min-h-[44px] lg:min-h-0 px-2.5 sm:px-3.5 py-2 rounded-xl lg:rounded-none text-[11px] sm:text-xs font-semibold uppercase tracking-wider bg-[#120000] hover:bg-[#cc0000]/20 hover:border-[#ff0000]/55 text-stone-200 border border-[#550000] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#ff4444] shrink-0 ${loadingOverview ? 'animate-spin' : ''}`} />
            <span className="truncate">{t.refresh}</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[44px] lg:min-h-0 px-2.5 sm:px-3.5 py-2 rounded-xl lg:rounded-none text-[11px] sm:text-xs font-bold uppercase tracking-wider bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[44px] lg:min-h-0 px-2.5 sm:px-3.5 py-2 rounded-xl lg:rounded-none text-[11px] sm:text-xs font-semibold uppercase tracking-wider bg-transparent hover:bg-white/5 text-stone-300 border border-white/15 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.signOut}</span>
          </button>
        </div>
      </div>

      {actionBanner && (
        <div
          className={`p-3.5 sm:p-4 rounded-xl lg:rounded-none border flex items-center justify-between gap-3 text-xs sm:text-sm ${
            actionBanner.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-amber-950/40 border-amber-400/50 text-amber-200'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {actionBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-300" />
            )}
            <span className="leading-snug">{actionBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="min-h-[36px] min-w-[36px] lg:min-h-0 lg:min-w-0 flex items-center justify-center text-current opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Metrics Grid — Explicitly separating Committed vs Actually Received */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-3.5 sm:p-5">
          <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-stone-400 font-semibold">
            {t.kpiTarget}
          </div>
          <div dir="ltr" className="text-lg sm:text-2xl font-serif font-bold text-white mt-1 tabular-nums">
            {formatInr(overview?.targetAmount ?? LANGAR_FUNDRAISING_TARGET)}
          </div>
          <div className="text-[11px] sm:text-xs text-stone-400 mt-1 leading-snug">
            Remaining:{' '}
            <span dir="ltr" className="font-semibold text-stone-200 tabular-nums">
              {formatInr(overview?.remainingTarget ?? LANGAR_FUNDRAISING_TARGET)}
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-b from-[#200000] to-[#0a0000] border border-[#ff0000]/55 rounded-2xl lg:rounded-none p-3.5 sm:p-5 shadow-[0_0_20px_rgba(255,0,0,0.1)]">
          <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[#ff4444] font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{t.kpiReceived}</span>
          </div>
          <div dir="ltr" className="text-lg sm:text-2xl font-serif font-bold text-red-200 mt-1 tabular-nums">
            {formatInr(overview?.totalReceived ?? 0)}
          </div>
          <div className="text-[11px] sm:text-xs text-stone-300 mt-1 tabular-nums leading-snug">
            {overview?.progressPercent ?? 0}% of ₹15L ({overview?.verifiedCount ?? 0} verified)
          </div>
        </div>

        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-3.5 sm:p-5">
          <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[#ff4444] font-semibold flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 shrink-0" />
            <span>{t.kpiCommitted}</span>
          </div>
          <div dir="ltr" className="text-lg sm:text-2xl font-serif font-bold text-white mt-1 tabular-nums">
            {formatInr(overview?.totalCommitted ?? 0)}
          </div>
          <div className="text-[11px] sm:text-xs text-stone-400 mt-1 tabular-nums leading-snug">
            Pending: {formatInr(overview?.pendingCommitments ?? 0)} &middot; Partial:{' '}
            {formatInr(overview?.partialPaymentsTotal ?? 0)}
          </div>
        </div>

        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-3.5 sm:p-5">
          <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-stone-400 font-semibold flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#ff4444] shrink-0" />
            <span>{t.kpiSponsors}</span>
          </div>
          <div dir="ltr" className="text-lg sm:text-2xl font-serif font-bold text-white mt-1 tabular-nums">
            {overview?.totalSponsors ?? 0}
          </div>
          <div className="text-[11px] sm:text-xs text-stone-400 mt-1 tabular-nums leading-snug">
            {overview?.pendingCount ?? 0} pending &middot; {overview?.partialCount ?? 0} partial &middot;{' '}
            {overview?.verifiedCount ?? 0} verified
          </div>
        </div>
      </div>

      {/* 5 Real Operational Sub-Tabs (2+2+1 Mobile · 5-Col Rounded Tablet Dock · Desktop Rail) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:flex lg:flex-wrap gap-1.5 lg:gap-0 p-1.5 lg:p-0 rounded-2xl lg:rounded-none border border-[#440000] bg-[#0a0000]">
        <button
          type="button"
          onClick={() => setActiveTab('sponsors')}
          className={`min-h-[46px] lg:min-h-0 px-3 sm:px-2 lg:px-4 py-2.5 lg:py-3.5 rounded-xl lg:rounded-none text-xs lg:text-sm font-semibold transition-colors border lg:border-0 lg:border-r lg:border-[#330000] flex items-center justify-center lg:justify-start gap-1.5 lg:gap-2 cursor-pointer relative ${
            activeTab === 'sponsors'
              ? 'bg-[#cc0000]/20 lg:bg-[#cc0000]/15 border-[#ff3333]/55 text-[#ff4d4d]'
              : 'border-[#2b0808] text-stone-400 hover:text-stone-200'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {t.tabSponsors} ({overview?.sponsors?.length ?? 0})
          </span>
          {activeTab === 'sponsors' && (
            <span className="hidden lg:block absolute inset-x-0 bottom-0 h-[2px] bg-[#ff0000]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('cash')}
          className={`min-h-[46px] lg:min-h-0 px-3 sm:px-2 lg:px-4 py-2.5 lg:py-3.5 rounded-xl lg:rounded-none text-xs lg:text-sm font-semibold transition-colors border lg:border-0 lg:border-r lg:border-[#330000] flex items-center justify-center lg:justify-start gap-1.5 lg:gap-2 cursor-pointer relative ${
            activeTab === 'cash'
              ? 'bg-[#cc0000]/20 lg:bg-[#cc0000]/15 border-[#ff3333]/55 text-[#ff4d4d]'
              : 'border-[#2b0808] text-stone-400 hover:text-stone-200'
          }`}
        >
          <Banknote className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {t.tabCash} ({overview?.offlineCashPendingCount ?? offlineCashStats.pendingCount})
          </span>
          {activeTab === 'cash' && (
            <span className="hidden lg:block absolute inset-x-0 bottom-0 h-[2px] bg-[#ff0000]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('logs')}
          className={`min-h-[46px] lg:min-h-0 px-3 sm:px-2 lg:px-4 py-2.5 lg:py-3.5 rounded-xl lg:rounded-none text-xs lg:text-sm font-semibold transition-colors border lg:border-0 lg:border-r lg:border-[#330000] flex items-center justify-center lg:justify-start gap-1.5 lg:gap-2 cursor-pointer relative ${
            activeTab === 'logs'
              ? 'bg-[#cc0000]/20 lg:bg-[#cc0000]/15 border-[#ff3333]/55 text-[#ff4d4d]'
              : 'border-[#2b0808] text-stone-400 hover:text-stone-200'
          }`}
        >
          <ClipboardList className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {t.tabLogs} ({overview?.emailLogs?.length ?? 0})
          </span>
          {activeTab === 'logs' && (
            <span className="hidden lg:block absolute inset-x-0 bottom-0 h-[2px] bg-[#ff0000]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('budget')}
          className={`min-h-[46px] lg:min-h-0 px-3 sm:px-2 lg:px-4 py-2.5 lg:py-3.5 rounded-xl lg:rounded-none text-xs lg:text-sm font-semibold transition-colors border lg:border-0 lg:border-r lg:border-[#330000] flex items-center justify-center lg:justify-start gap-1.5 lg:gap-2 cursor-pointer relative ${
            activeTab === 'budget'
              ? 'bg-[#cc0000]/20 lg:bg-[#cc0000]/15 border-[#ff3333]/55 text-[#ff4d4d]'
              : 'border-[#2b0808] text-stone-400 hover:text-stone-200'
          }`}
        >
          <Scale className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.tabBudget}</span>
          {activeTab === 'budget' && (
            <span className="hidden lg:block absolute inset-x-0 bottom-0 h-[2px] bg-[#ff0000]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`col-span-2 sm:col-span-1 min-h-[46px] lg:min-h-0 px-3 sm:px-2 lg:px-4 py-2.5 lg:py-3.5 rounded-xl lg:rounded-none text-xs lg:text-sm font-semibold transition-colors border lg:border-0 flex items-center justify-center lg:justify-start gap-1.5 lg:gap-2 cursor-pointer relative ${
            activeTab === 'security'
              ? 'bg-[#cc0000]/20 lg:bg-[#cc0000]/15 border-[#ff3333]/55 text-[#ff4d4d]'
              : 'border-[#2b0808] text-stone-400 hover:text-stone-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.tabSecurity}</span>
          {activeTab === 'security' && (
            <span className="hidden lg:block absolute inset-x-0 bottom-0 h-[2px] bg-[#ff0000]" />
          )}
        </button>
      </div>

      {/* Tab 1: Sponsor & Payment Verification + Manual Walk-In Entry */}
      {activeTab === 'sponsors' && (
        <div className="space-y-4">
          {/* Search, Filters & Walk-In Entry Trigger */}
          <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-3.5 sm:p-4 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-6 lg:grid-cols-12 gap-2.5 sm:gap-3">
              <div className="col-span-2 sm:col-span-6 lg:col-span-4 relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, ref ID, mobile, UTR, city, email..."
                  className="w-full min-h-[44px] lg:min-h-0 pl-10 pr-3.5 py-2.5 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff0000]"
                />
              </div>

              <div className="col-span-1 sm:col-span-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 rounded-xl lg:rounded-none text-sm bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
                >
                  <option value="ALL" className="bg-[#0a0000]">All Statuses</option>
                  <option value="PENDING" className="bg-[#0a0000]">Pending</option>
                  <option value="PARTIAL" className="bg-[#0a0000]">Partially Paid</option>
                  <option value="VERIFIED" className="bg-[#0a0000]">Verified Paid</option>
                  <option value="REJECTED" className="bg-[#0a0000]">Rejected</option>
                </select>
              </div>

              <div className="col-span-1 sm:col-span-2">
                <select
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 rounded-xl lg:rounded-none text-sm bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
                >
                  <option value="ALL" className="bg-[#0a0000]">All Methods</option>
                  <option value="CASH" className="bg-[#0a0000]">Offline Cash</option>
                  <option value="ONLINE" className="bg-[#0a0000]">Online / Razorpay</option>
                  <option value="UPI" className="bg-[#0a0000]">UPI Transfer</option>
                  <option value="BANK" className="bg-[#0a0000]">Bank Transfer</option>
                </select>
              </div>

              <div className="col-span-2 sm:col-span-2">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 rounded-xl lg:rounded-none text-sm bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
                >
                  <option value="ALL" className="bg-[#0a0000]">All Categories</option>
                  {SPONSORSHIP_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#0a0000]">
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2 sm:col-span-6 lg:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowManualForm((prev) => !prev)}
                  className="w-full min-h-[46px] lg:min-h-0 py-2.5 px-3 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {showManualForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {showManualForm ? t.closeForm : t.addWalkIn}
                </button>
              </div>
            </div>
          </div>

          {/* Manual / Walk-In Sponsorship Entry Panel */}
          {showManualForm && (
            <form
              onSubmit={handleCreateManualSponsor}
              className="bg-[#110000] border border-[#ff0000]/55 rounded-2xl lg:rounded-none p-4 sm:p-6 space-y-4 shadow-[0_0_25px_rgba(255,0,0,0.12)]"
            >
              <div className="flex items-center justify-between border-b border-[#440000] pb-3">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-[#ff4444] font-semibold">
                    Foundation Desk Direct Entry
                  </div>
                  <h3 className="text-lg font-serif font-bold text-white">
                    Record Walk-In / Offline Sponsorship
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowManualForm(false)}
                  className="text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Sponsor Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={manualForm.sponsorName}
                    onChange={(e) => setManualForm({ ...manualForm, sponsorName: e.target.value })}
                    placeholder="Full Name / Family Name"
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={manualForm.mobile}
                    onChange={(e) => setManualForm({ ...manualForm, mobile: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Email (Optional — for PDF)
                  </label>
                  <input
                    type="email"
                    value={manualForm.email}
                    onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
                    placeholder="sponsor@example.com"
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Sponsorship Category
                  </label>
                  <select
                    value={manualForm.categoryId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const cat = SPONSORSHIP_CATEGORIES.find((c) => c.id === nextId);
                      const nextAmt = cat?.amount ? String(cat.amount) : manualForm.committedAmount;
                      setManualForm({
                        ...manualForm,
                        categoryId: nextId,
                        committedAmount: nextAmt,
                        receivedAmount:
                          manualForm.verificationStatus === 'VERIFIED' ? nextAmt : manualForm.receivedAmount,
                      });
                    }}
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  >
                    {SPONSORSHIP_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#0a0000]">
                        {c.title} ({c.displayAmount})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Committed Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={manualForm.committedAmount}
                    onChange={(e) =>
                      setManualForm({
                        ...manualForm,
                        committedAmount: e.target.value,
                        receivedAmount:
                          manualForm.verificationStatus === 'VERIFIED'
                            ? e.target.value
                            : manualForm.receivedAmount,
                      })
                    }
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Payment Method
                  </label>
                  <select
                    value={manualForm.paymentMethod}
                    onChange={(e) => setManualForm({ ...manualForm, paymentMethod: e.target.value })}
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  >
                    <option value="Offline Cash" className="bg-[#0a0000]">Offline Cash</option>
                    <option value="UPI Transfer" className="bg-[#0a0000]">UPI Transfer</option>
                    <option value="Bank Transfer" className="bg-[#0a0000]">Bank Transfer (NEFT/IMPS)</option>
                    <option value="Online / Razorpay" className="bg-[#0a0000]">Online / Razorpay</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Verification Status
                  </label>
                  <select
                    value={manualForm.verificationStatus}
                    onChange={(e) => {
                      const next = e.target.value as 'PENDING' | 'PARTIAL' | 'VERIFIED';
                      setManualForm({
                        ...manualForm,
                        verificationStatus: next,
                        receivedAmount:
                          next === 'VERIFIED'
                            ? manualForm.committedAmount
                            : next === 'PENDING'
                            ? '0'
                            : manualForm.receivedAmount,
                      });
                    }}
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  >
                    <option value="VERIFIED" className="bg-[#0a0000]">Verified &amp; Received</option>
                    <option value="PARTIAL" className="bg-[#0a0000]">Partially Received</option>
                    <option value="PENDING" className="bg-[#0a0000]">Pending Verification</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Received Amount (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={manualForm.verificationStatus === 'PENDING'}
                    value={manualForm.receivedAmount}
                    onChange={(e) => setManualForm({ ...manualForm, receivedAmount: e.target.value })}
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white disabled:opacity-50 focus:outline-none focus:border-[#ff0000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    {manualForm.paymentMethod === 'Offline Cash'
                      ? 'Planned Cash Visit Date'
                      : 'UTR / Receipt Reference'}
                  </label>
                  {manualForm.paymentMethod === 'Offline Cash' ? (
                    <EasyDatePicker
                      value={manualForm.cashPaymentVisitDate}
                      onChange={(val) =>
                        setManualForm({ ...manualForm, cashPaymentVisitDate: val })
                      }
                      language={language}
                      theme="crimson"
                      presetMode="future"
                      size="sm"
                    />
                  ) : (
                    <input
                      type="text"
                      value={manualForm.utrNumber}
                      onChange={(e) => setManualForm({ ...manualForm, utrNumber: e.target.value })}
                      placeholder="UTR / Txn ID"
                      className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={manualForm.city}
                    onChange={(e) => setManualForm({ ...manualForm, city: e.target.value })}
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    PDF &amp; Email Language
                  </label>
                  <select
                    value={manualForm.language}
                    onChange={(e) =>
                      setManualForm({
                        ...manualForm,
                        language: e.target.value as 'en' | 'ur' | 'hi',
                      })
                    }
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  >
                    <option value="en" className="bg-[#0a0000]">English</option>
                    <option value="ur" className="bg-[#0a0000]">اردو (Urdu)</option>
                    <option value="hi" className="bg-[#0a0000]">हिन्दी (Hindi)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Dua / Eesaal-e-Sawaab Names
                  </label>
                  <input
                    type="text"
                    value={manualForm.duaNames}
                    onChange={(e) => setManualForm({ ...manualForm, duaNames: e.target.value })}
                    placeholder="Optional family / marhoomeen names"
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-3.5">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#ff5555] font-semibold mb-1">
                    Admin Notes / Receipt Book Ref
                  </label>
                  <input
                    type="text"
                    value={manualForm.adminNotes}
                    onChange={(e) => setManualForm({ ...manualForm, adminNotes: e.target.value })}
                    className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-white focus:outline-none focus:border-[#ff0000]"
                  />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <label className="flex items-start sm:items-center gap-2 text-xs text-stone-300 cursor-pointer pb-1 sm:pb-2">
                    <input
                      type="checkbox"
                      checked={manualForm.sendEmail}
                      onChange={(e) => setManualForm({ ...manualForm, sendEmail: e.target.checked })}
                      className="mt-0.5 sm:mt-0 w-4 h-4 accent-[#cc0000] shrink-0"
                    />
                    <span>Auto-email Official Hussaini Red PDF to sponsor (if email provided)</span>
                  </label>
                  <button
                    type="submit"
                    disabled={manualSubmitting}
                    className="w-full sm:w-auto min-h-[48px] lg:min-h-0 px-5 py-2.5 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-60 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {manualSubmitting ? 'Recording...' : 'Save Sponsorship'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Sponsor List */}
          {filteredSponsors.length === 0 ? (
            <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-8 sm:p-12 text-center">
              <Clock className="w-8 h-8 text-[#ff4444] mx-auto mb-3" />
              <h3 className="text-lg font-serif font-bold text-white">No Sponsorship Records Found</h3>
              <p className="text-sm text-stone-400 mt-1 max-w-md mx-auto">
                {overview?.sponsors?.length
                  ? 'No records match your current search or filter criteria.'
                  : 'Verified and pending sponsorship registrations will appear here as soon as contributors submit the official form.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSponsors.map((sponsor) => {
                const isEditing = editingSponsorId === sponsor.id;
                const isConfirmingDelete = confirmDeleteId === sponsor.id;
                const pendingAmt =
                  sponsor.pendingAmount ??
                  Math.max(0, sponsor.committedAmount - sponsor.receivedAmount);
                const receivedPct =
                  sponsor.committedAmount > 0
                    ? Math.min(100, Math.round((sponsor.receivedAmount / sponsor.committedAmount) * 100))
                    : 0;
                const visitUrgency = getVisitUrgency(
                  sponsor.cashPaymentVisitDate,
                  sponsor.verificationStatus
                );
                const cleanPhone = (sponsor.mobile || '').replace(/\D/g, '');
                const waUrl = cleanPhone
                  ? `https://wa.me/${cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone}?text=${encodeURIComponent(
                      `Assalamu Alaikum ${sponsor.sponsorName}, regarding your Hussaini Langar Sponsorship (${sponsor.referenceNumber}) with Maulai Growh Foundation, Ajmer Sharif.`
                    )}`
                  : '';

                const statusMeta =
                  sponsor.verificationStatus === 'VERIFIED'
                    ? {
                        label:
                          language === 'ur'
                            ? 'تصدیق شدہ (ادا)'
                            : language === 'hi'
                            ? 'सत्यापित (भुगतान पूर्ण)'
                            : 'Verified & Paid',
                        textCls: 'text-emerald-300',
                        barCls: 'bg-emerald-500',
                        icon: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
                      }
                    : sponsor.verificationStatus === 'PARTIAL'
                    ? {
                        label:
                          language === 'ur'
                            ? 'جزوی ادا شدہ'
                            : language === 'hi'
                            ? 'आंशिक भुगतान'
                            : 'Partially Paid',
                        textCls: 'text-amber-300',
                        barCls: 'bg-amber-500',
                        icon: <Clock className="w-4 h-4 text-amber-400 shrink-0" />,
                      }
                    : sponsor.verificationStatus === 'REJECTED'
                    ? {
                        label:
                          language === 'ur'
                            ? 'مسترد'
                            : language === 'hi'
                            ? 'अस्वीकृत'
                            : 'Rejected',
                        textCls: 'text-red-300',
                        barCls: 'bg-red-700',
                        icon: <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />,
                      }
                    : {
                        label:
                          language === 'ur'
                            ? 'تصدیق باقی ہے'
                            : language === 'hi'
                            ? 'सत्यापन लंबित'
                            : 'Pending Verification',
                        textCls: 'text-stone-200',
                        barCls: 'bg-[#cc0000]',
                        icon: <Clock className="w-4 h-4 text-[#ff5555] shrink-0" />,
                      };

                const recordedText = new Date(sponsor.createdAt).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                const langLabel =
                  sponsor.bookingLanguage === 'ur'
                    ? 'Urdu'
                    : sponsor.bookingLanguage === 'hi'
                    ? 'Hindi'
                    : 'English';

                return (
                  <div
                    key={sponsor.id}
                    className="bg-[#0c0202] border border-[#3d1010] hover:border-[#7a1c1c] rounded-2xl lg:rounded-none transition-colors duration-200 overflow-hidden"
                  >
                    {/* Zone 1: Identity, Status & Financial Summary Header */}
                    <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 sm:pb-4 border-b border-[#290909] flex flex-col xl:flex-row xl:items-center justify-between gap-4 sm:gap-5">
                      <div className="space-y-1.5 min-w-0">
                        {/* Clean unboxed metadata kicker */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs text-stone-400">
                          <span dir="ltr" className="font-mono font-semibold text-[#ff6666] tabular-nums">
                            {sponsor.referenceNumber}
                          </span>
                          <span aria-hidden="true" className="text-stone-600">&middot;</span>
                          <span className="text-stone-200 font-medium">{sponsor.categoryLabel}</span>
                          <span aria-hidden="true" className="text-stone-600">&middot;</span>
                          <span>{langLabel}</span>
                          <span aria-hidden="true" className="text-stone-600">&middot;</span>
                          <span dir="ltr" className="tabular-nums">{recordedText}</span>
                          {sponsor.isAnonymous && (
                            <>
                              <span aria-hidden="true" className="text-stone-600">&middot;</span>
                              <span className="text-stone-400">Anonymous on Wall</span>
                            </>
                          )}
                        </div>

                        {/* Sponsor Name + Clear Verification Status */}
                        <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1.5">
                          <h4 className="text-lg sm:text-xl font-serif font-bold text-white tracking-wide">
                            {sponsor.sponsorName}
                          </h4>
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.textCls}`}>
                            {statusMeta.icon}
                            <span>{statusMeta.label}</span>
                          </span>
                          {visitUrgency && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                              <Calendar className="w-3.5 h-3.5 shrink-0" />
                              <span dir="ltr">
                                {visitUrgency.label}: {sponsor.cashPaymentVisitDate}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right: Crisp 3-Column Financial Summary + Slim Collection Bar */}
                      <div className="xl:min-w-[340px] shrink-0 space-y-2 rounded-xl lg:rounded-none bg-[#140404] lg:bg-transparent border border-[#2d0c0c] lg:border-0 p-3 sm:p-3.5 lg:p-0">
                        <div className="grid grid-cols-3 divide-x divide-[#2d0c0c]">
                          <div className="pr-2 sm:pr-3">
                            <div className="text-[10px] sm:text-[11px] text-stone-400">
                              {language === 'ur' ? 'عہد شدہ' : language === 'hi' ? 'घोषित राशि' : 'Committed'}
                            </div>
                            <div dir="ltr" className="text-sm sm:text-lg font-bold text-white tabular-nums mt-0.5">
                              {formatInr(sponsor.committedAmount)}
                            </div>
                          </div>
                          <div className="px-2 sm:px-3">
                            <div className="text-[10px] sm:text-[11px] text-emerald-400/90">
                              {language === 'ur' ? 'موصول شدہ' : language === 'hi' ? 'प्राप्त राशि' : 'Received'}
                            </div>
                            <div dir="ltr" className="text-sm sm:text-lg font-bold text-emerald-300 tabular-nums mt-0.5">
                              {formatInr(sponsor.receivedAmount)}
                            </div>
                          </div>
                          <div className="pl-2 sm:pl-3">
                            <div className="text-[10px] sm:text-[11px] text-amber-300/90">
                              {language === 'ur' ? 'باقی رقم' : language === 'hi' ? 'शेष राशि' : 'Balance Due'}
                            </div>
                            <div dir="ltr" className="text-sm sm:text-lg font-bold text-amber-200 tabular-nums mt-0.5">
                              {formatInr(pendingAmt)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-1.5 rounded-full lg:rounded-none bg-[#1e0606] overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${statusMeta.barCls}`}
                              style={{ width: `${receivedPct}%` }}
                            />
                          </div>
                          <span dir="ltr" className="text-[11px] font-mono text-stone-400 tabular-nums shrink-0">
                            {receivedPct}% verified
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Zone 2: Easy-to-Scan Details Grid (1-col mobile, 2+1 tablet, 3-col desktop) */}
                    <div className="px-4 sm:px-6 py-3.5 sm:py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 text-xs">
                      {/* Column 1: Contact & Location */}
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold text-[#ff6b6b] tracking-wide">
                          {language === 'ur'
                            ? 'رابطہ اور پتہ'
                            : language === 'hi'
                            ? 'संपर्क और पता'
                            : 'Sponsor Contact'}
                        </div>
                        <div className="space-y-2 lg:space-y-1.5 text-stone-300">
                          <div className="flex flex-wrap items-center gap-2 lg:gap-3">
                            {sponsor.mobile && (
                              <a
                                href={`tel:${sponsor.mobile}`}
                                className="inline-flex items-center gap-1.5 min-h-[38px] lg:min-h-0 px-3 lg:px-0 py-1.5 lg:py-0 rounded-lg lg:rounded-none bg-[#180505] lg:bg-transparent border border-[#3d1010] lg:border-0 text-stone-100 hover:text-[#ff6666] font-medium transition-colors"
                              >
                                <Phone className="w-3.5 h-3.5 text-[#ff5555] shrink-0" />
                                <span dir="ltr" className="tabular-nums">{sponsor.mobile}</span>
                              </a>
                            )}
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 min-h-[38px] lg:min-h-0 px-3 lg:px-0 py-1.5 lg:py-0 rounded-lg lg:rounded-none bg-emerald-950/45 lg:bg-transparent border border-emerald-500/35 lg:border-0 text-emerald-300 hover:text-emerald-200 font-medium transition-colors"
                              >
                                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                                <span>WhatsApp</span>
                              </a>
                            )}
                          </div>
                          {sponsor.email ? (
                            <div>
                              <a
                                href={`mailto:${sponsor.email}`}
                                dir="ltr"
                                className="inline-flex items-center gap-1.5 text-stone-300 hover:text-white transition-colors break-all"
                              >
                                <Mail className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                                <span>{sponsor.email}</span>
                              </a>
                            </div>
                          ) : (
                            <div className="text-stone-500">Email not provided</div>
                          )}
                          <div className="text-stone-400">
                            <span className="text-stone-200">{sponsor.city}, {sponsor.country}</span>
                            {sponsor.address && (
                              <span className="block text-stone-400 mt-0.5 leading-relaxed">
                                {sponsor.address}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Column 2: Payment & Schedule */}
                      <div className="space-y-2 pt-3 sm:pt-0 border-t sm:border-t-0 sm:border-l border-[#260808] sm:pl-5">
                        <div className="text-[11px] font-semibold text-[#ff6b6b] tracking-wide">
                          {language === 'ur'
                            ? 'ادائیگی اور شیڈول'
                            : language === 'hi'
                            ? 'भुगतान और विवरण'
                            : 'Payment & Schedule'}
                        </div>
                        <dl className="space-y-1.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <dt className="text-stone-400">Method</dt>
                            <dd className="text-stone-100 font-medium text-right">
                              {sponsor.paymentMethod}
                              <span className="text-stone-400 font-normal"> ({sponsor.declaredPaymentStatus})</span>
                            </dd>
                          </div>
                          {sponsor.utrNumber && (
                            <div className="flex items-baseline justify-between gap-2">
                              <dt className="text-stone-400">UTR / Ref</dt>
                              <dd dir="ltr" className="font-mono text-red-200 tabular-nums text-right">
                                {sponsor.utrNumber}
                              </dd>
                            </div>
                          )}
                          {sponsor.cashPaymentVisitDate && (
                            <div className="flex items-baseline justify-between gap-2">
                              <dt className="text-stone-400">Cash Visit Date</dt>
                              <dd dir="ltr" className="font-mono text-amber-200 tabular-nums text-right">
                                {sponsor.cashPaymentVisitDate}
                              </dd>
                            </div>
                          )}
                          {sponsor.occasion && (
                            <div className="flex items-baseline justify-between gap-2">
                              <dt className="text-stone-400">Occasion</dt>
                              <dd className="text-stone-200 text-right">{sponsor.occasion}</dd>
                            </div>
                          )}
                        </dl>
                      </div>

                      {/* Column 3: Records & Email Delivery Status */}
                      <div className="sm:col-span-2 lg:col-span-1 space-y-2 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#260808] lg:pl-5">
                        <div className="text-[11px] font-semibold text-[#ff6b6b] tracking-wide">
                          {language === 'ur'
                            ? 'پی ڈی ایف اور ای میل اسٹیٹس'
                            : language === 'hi'
                            ? 'PDF और ईमेल स्थिति'
                            : 'Document & Email Status'}
                        </div>
                        <dl className="space-y-1.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <dt className="text-stone-400">Sponsorship PDF</dt>
                            <dd
                              className={
                                sponsor.pdfStatus === 'GENERATED'
                                  ? 'text-emerald-300 font-medium'
                                  : 'text-stone-400'
                              }
                            >
                              {sponsor.pdfStatus === 'GENERATED' ? 'Generated' : 'On Demand'}
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-2">
                            <dt className="text-stone-400">Sponsor Email</dt>
                            <dd
                              title={sponsor.sponsorEmailError || undefined}
                              className={
                                sponsor.sponsorEmailStatus === 'SENT'
                                  ? 'text-emerald-300 font-medium'
                                  : sponsor.sponsorEmailStatus === 'FAILED' ||
                                    sponsor.sponsorEmailStatus === 'NOT_CONFIGURED'
                                  ? 'text-amber-300 font-medium'
                                  : 'text-stone-500'
                              }
                            >
                              {sponsor.sponsorEmailStatus === 'SENT'
                                ? 'Delivered'
                                : sponsor.sponsorEmailStatus === 'NOT_CONFIGURED'
                                ? 'SMTP Not Set'
                                : sponsor.sponsorEmailStatus === 'FAILED'
                                ? 'Failed'
                                : sponsor.email
                                ? 'Not Sent'
                                : 'No Email'}
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-2">
                            <dt className="text-stone-400">Admin Alert</dt>
                            <dd
                              className={
                                sponsor.adminEmailStatus === 'SENT'
                                  ? 'text-sky-300 font-medium'
                                  : 'text-stone-500'
                              }
                            >
                              {sponsor.adminEmailStatus === 'SENT' ? 'Notified' : 'Pending'}
                            </dd>
                          </div>
                          {sponsor.verificationStatus === 'VERIFIED' && (
                            <div className="flex items-baseline justify-between gap-2">
                              <dt className="text-stone-400">Paid Receipt</dt>
                              <dd
                                title={sponsor.emailReceiptError || undefined}
                                className={
                                  sponsor.emailReceiptStatus === 'EMAIL_SENT'
                                    ? 'text-emerald-300 font-medium'
                                    : sponsor.emailReceiptStatus === 'EMAIL_FAILED'
                                    ? 'text-amber-300 font-medium'
                                    : 'text-stone-400'
                                }
                              >
                                {sponsor.emailReceiptStatus === 'EMAIL_SENT'
                                  ? 'Emailed'
                                  : sponsor.emailReceiptStatus === 'EMAIL_FAILED'
                                  ? 'Failed'
                                  : sponsor.email
                                  ? 'Ready to Email'
                                  : 'No Email'}
                              </dd>
                            </div>
                          )}
                        </dl>
                        {(sponsor.sponsorEmailError || sponsor.emailReceiptError) && (
                          <p className="text-[11px] text-amber-300/90 leading-snug pt-1">
                            {sponsor.emailReceiptError || sponsor.sponsorEmailError}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Optional Dua, Sponsor Message & Admin Notes Strip */}
                    {(sponsor.duaNames || sponsor.specialMessage || (sponsor.adminNotes && !isEditing)) && (
                      <div className="px-5 sm:px-6 pb-4 pt-3 border-t border-[#220707] flex flex-wrap gap-x-8 gap-y-2 text-xs">
                        {sponsor.duaNames && (
                          <div>
                            <span className="text-stone-400">Dua / Eesaal-e-Sawaab: </span>
                            <span className="text-red-200 font-medium">{sponsor.duaNames}</span>
                          </div>
                        )}
                        {sponsor.specialMessage && (
                          <div>
                            <span className="text-stone-400">Message: </span>
                            <span className="italic text-stone-200">&ldquo;{sponsor.specialMessage}&rdquo;</span>
                          </div>
                        )}
                        {sponsor.adminNotes && !isEditing && (
                          <div>
                            <span className="text-stone-400">Admin Note: </span>
                            <span className="text-stone-300">{sponsor.adminNotes}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Inline Per-Card Email & Action Feedback Strip (Immediately Visible Without Scrolling) */}
                    {cardFeedback[sponsor.id] && (
                      <div
                        className={`px-5 sm:px-6 py-2.5 border-t flex items-center justify-between gap-3 text-xs ${
                          cardFeedback[sponsor.id].type === 'success'
                            ? 'bg-emerald-950/45 border-emerald-500/35 text-emerald-200'
                            : 'bg-amber-950/50 border-amber-500/40 text-amber-200'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {cardFeedback[sponsor.id].type === 'success' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          )}
                          <span className="leading-snug">{cardFeedback[sponsor.id].message}</span>
                          <span dir="ltr" className="text-[10px] opacity-70 tabular-nums shrink-0">
                            ({cardFeedback[sponsor.id].time})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setCardFeedback((prev) => {
                              const next = { ...prev };
                              delete next[sponsor.id];
                              return next;
                            })
                          }
                          className="text-current opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
                          aria-label="Dismiss status"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Zone 3: Organized, Self-Explanatory Action Bar */}
                    <div className="px-4 sm:px-6 py-3.5 bg-[#080101] border-t border-[#2b0a0a] flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
                      {/* Primary Verification Controls */}
                      <div className={`grid ${sponsor.verificationStatus !== 'VERIFIED' ? 'grid-cols-2' : 'grid-cols-1'} sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto`}>
                        {sponsor.verificationStatus !== 'VERIFIED' && (
                          <button
                            type="button"
                            onClick={() => handleQuickVerifyFull(sponsor)}
                            disabled={quickVerifyingId === sponsor.id}
                            className="min-h-[44px] lg:min-h-0 px-3 sm:px-3.5 py-2 rounded-xl lg:rounded-none text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{quickVerifyingId === sponsor.id ? 'Verifying...' : t.quickVerify}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            isEditing ? setEditingSponsorId(null) : startEditingSponsor(sponsor)
                          }
                          className={`min-h-[44px] lg:min-h-0 px-3 sm:px-3.5 py-2 rounded-xl lg:rounded-none text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isEditing
                              ? 'bg-[#2a0808] text-red-200 border border-[#ff3333]/40'
                              : 'bg-[#b30000] hover:bg-[#d90000] text-white'
                          }`}
                        >
                          {isEditing ? t.cancel : t.verifyEdit}
                        </button>
                      </div>

                      {/* Documents, Emails & Delete */}
                      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(sponsor, 'sponsor')}
                          disabled={downloadingKey === `${sponsor.id}-sponsor`}
                          className="min-h-[42px] lg:min-h-0 px-2.5 sm:px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-medium bg-[#140404] hover:bg-[#260808] text-stone-200 border border-[#3d1010] flex items-center justify-center lg:justify-start gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                        >
                          <Download className="w-3.5 h-3.5 text-[#ff5555] shrink-0" />
                          <span className="truncate">{downloadingKey === `${sponsor.id}-sponsor` ? 'Downloading...' : 'Sponsor PDF'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(sponsor, 'dossier')}
                          disabled={downloadingKey === `${sponsor.id}-dossier`}
                          className="min-h-[42px] lg:min-h-0 px-2.5 sm:px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-medium bg-[#140404] hover:bg-[#260808] text-stone-200 border border-[#3d1010] flex items-center justify-center lg:justify-start gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#ff5555] shrink-0" />
                          <span className="truncate">{downloadingKey === `${sponsor.id}-dossier` ? 'Downloading...' : 'Admin Dossier'}</span>
                        </button>

                        {sponsor.verificationStatus === 'VERIFIED' && (
                          <button
                            type="button"
                            onClick={() => handleDownloadPdf(sponsor, 'receipt')}
                            disabled={downloadingKey === `${sponsor.id}-receipt`}
                            className="min-h-[42px] lg:min-h-0 px-2.5 sm:px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-medium bg-emerald-950/45 hover:bg-emerald-900/55 text-emerald-200 border border-emerald-500/35 flex items-center justify-center lg:justify-start gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                          >
                            <FileCheck2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span className="truncate">{downloadingKey === `${sponsor.id}-receipt` ? 'Downloading...' : 'Paid Receipt'}</span>
                          </button>
                        )}

                        {sponsor.proofFilename && (
                          <button
                            type="button"
                            onClick={() => handleViewProof(sponsor)}
                            disabled={loadingProofId === sponsor.id}
                            className="min-h-[42px] lg:min-h-0 px-2.5 sm:px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-medium bg-[#140404] hover:bg-[#260808] text-red-200 border border-[#4a1414] flex items-center justify-center lg:justify-start gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#ff5555] shrink-0" />
                            <span className="truncate">{loadingProofId === sponsor.id ? 'Loading...' : 'View Proof'}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            downloadAppreciationCertificate({
                              referenceNumber: sponsor.referenceNumber,
                              sponsorName: sponsor.sponsorName,
                              categoryLabel: sponsor.categoryLabel,
                              committedAmount: sponsor.committedAmount,
                              createdAt: sponsor.createdAt,
                            })
                          }
                          className="min-h-[42px] lg:min-h-0 px-2.5 sm:px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-medium bg-[#140404] hover:bg-[#260808] text-stone-300 border border-[#330d0d] flex items-center justify-center lg:justify-start gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5 text-[#ff5555] shrink-0" />
                          <span>Certificate</span>
                        </button>

                        {sponsor.email && (
                          <button
                            type="button"
                            onClick={() => handleResendConfirmationEmail(sponsor)}
                            disabled={resendingConfirmId === sponsor.id}
                            title={`Send Sponsorship Confirmation PDF to ${sponsor.email}`}
                            className="min-h-[42px] lg:min-h-0 px-2.5 sm:px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-medium bg-[#140404] hover:bg-[#260808] text-stone-200 border border-[#3d1010] flex items-center justify-center lg:justify-start gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                          >
                            {resendingConfirmId === sponsor.id ? (
                              <RefreshCw className="w-3.5 h-3.5 text-[#ff5555] animate-spin shrink-0" />
                            ) : (
                              <Mail className="w-3.5 h-3.5 text-[#ff5555] shrink-0" />
                            )}
                            <span className="truncate">{resendingConfirmId === sponsor.id ? 'Sending...' : 'Resend Email'}</span>
                          </button>
                        )}

                        {sponsor.verificationStatus === 'VERIFIED' && sponsor.email && (
                          <button
                            type="button"
                            onClick={() => handleResendSponsorReceipt(sponsor)}
                            disabled={resendingReceiptId === sponsor.id}
                            title={`Send Official Verified Paid Receipt PDF to ${sponsor.email}`}
                            className="min-h-[42px] lg:min-h-0 px-2.5 sm:px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-medium bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-200 border border-emerald-500/35 flex items-center justify-center lg:justify-start gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                          >
                            {resendingReceiptId === sponsor.id ? (
                              <RefreshCw className="w-3.5 h-3.5 text-emerald-400 animate-spin shrink-0" />
                            ) : (
                              <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            )}
                            <span className="truncate">{resendingReceiptId === sponsor.id ? 'Sending...' : 'Email Receipt'}</span>
                          </button>
                        )}

                        {isConfirmingDelete ? (
                          <div className="col-span-2 sm:col-span-1 min-h-[42px] lg:min-h-0 rounded-xl lg:rounded-none inline-flex items-center justify-center gap-3 lg:gap-2 bg-red-950/75 border border-red-500/50 px-3 py-2 lg:py-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteSponsor(sponsor)}
                              disabled={deletingSponsorId === sponsor.id}
                              className="text-xs font-semibold text-red-200 hover:text-white whitespace-nowrap cursor-pointer"
                            >
                              {deletingSponsorId === sponsor.id ? 'Deleting...' : t.confirmDelete}
                            </button>
                            <span className="text-red-500/50">|</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs text-stone-300 hover:text-white whitespace-nowrap cursor-pointer"
                            >
                              {t.cancel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(sponsor.id)}
                            className="min-h-[42px] lg:min-h-0 px-2.5 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-medium text-stone-400 hover:text-red-300 hover:bg-red-950/40 border border-[#2d0c0c] lg:border-transparent hover:border-red-900/60 flex items-center justify-center lg:justify-start gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            title="Delete duplicate or cancelled record"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.deleteBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Zone 4: Clean Inline Verification & Details Editor Panel */}
                    {isEditing && (
                      <div className="px-4 sm:px-6 py-4 sm:py-5 border-t border-[#4a1212] bg-[#120303] space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <h5 className="text-sm font-serif font-bold text-white">
                            Update Verification &amp; Payment Record
                          </h5>
                          <p className="text-[11px] text-stone-400">
                            Marking as Verified Paid updates live fundraising totals and emails the Paid Receipt PDF automatically.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-3.5 items-end">
                          <div className="lg:col-span-3">
                            <label className="block text-xs font-medium text-stone-300 mb-1">
                              Payment Status
                            </label>
                            <select
                              value={editStatus}
                              onChange={(e) => {
                                const next = e.target.value as 'PENDING' | 'PARTIAL' | 'VERIFIED' | 'REJECTED';
                                setEditStatus(next);
                                if (next === 'VERIFIED') {
                                  setEditReceivedAmount(String(sponsor.committedAmount));
                                } else if (next === 'PENDING' || next === 'REJECTED') {
                                  setEditReceivedAmount('0');
                                }
                              }}
                              className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#060101] border border-[#441212] text-stone-100 focus:outline-none focus:border-[#ff3333]"
                            >
                              <option value="PENDING" className="bg-[#0a0000]">Pending Verification</option>
                              <option value="PARTIAL" className="bg-[#0a0000]">Partially Paid</option>
                              <option value="VERIFIED" className="bg-[#0a0000]">Verified &amp; Paid</option>
                              <option value="REJECTED" className="bg-[#0a0000]">Rejected</option>
                            </select>
                          </div>

                          <div className="lg:col-span-2">
                            <label className="block text-xs font-medium text-stone-300 mb-1">
                              Received Amount (₹)
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={editReceivedAmount}
                              onChange={(e) => setEditReceivedAmount(e.target.value)}
                              disabled={editStatus === 'PENDING' || editStatus === 'REJECTED'}
                              className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#060101] border border-[#441212] text-stone-100 tabular-nums disabled:opacity-50 focus:outline-none focus:border-[#ff3333]"
                            />
                          </div>

                          <div className="lg:col-span-3">
                            <label className="block text-xs font-medium text-stone-300 mb-1">
                              Payment Method
                            </label>
                            <select
                              value={editPaymentMethod}
                              onChange={(e) => setEditPaymentMethod(e.target.value)}
                              className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#060101] border border-[#441212] text-stone-100 focus:outline-none focus:border-[#ff3333]"
                            >
                              <option value="Offline Cash" className="bg-[#0a0000]">Offline Cash</option>
                              <option value="UPI" className="bg-[#0a0000]">UPI</option>
                              <option value="UPI Transfer" className="bg-[#0a0000]">UPI Transfer</option>
                              <option value="Bank Transfer" className="bg-[#0a0000]">Bank Transfer</option>
                              <option value="Online Gateway" className="bg-[#0a0000]">Online Gateway</option>
                              <option value="Online / Razorpay" className="bg-[#0a0000]">Online / Razorpay</option>
                              <option value="Other" className="bg-[#0a0000]">Other</option>
                            </select>
                          </div>

                          <div className="lg:col-span-2">
                            <label className="block text-xs font-medium text-stone-300 mb-1">
                              Cash Visit Date
                            </label>
                            <EasyDatePicker
                              value={editVisitDate}
                              onChange={(val) => setEditVisitDate(val)}
                              language={language}
                              theme="crimson"
                              presetMode="future"
                              size="sm"
                            />
                          </div>

                          <div className="lg:col-span-2">
                            <label className="block text-xs font-medium text-stone-300 mb-1">
                              UTR / Receipt Ref
                            </label>
                            <input
                              type="text"
                              value={editUtrNumber}
                              onChange={(e) => setEditUtrNumber(e.target.value)}
                              placeholder="UTR / Receipt #"
                              className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#060101] border border-[#441212] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff3333]"
                            />
                          </div>

                          <div className="lg:col-span-4">
                            <label className="block text-xs font-medium text-stone-300 mb-1">
                              Sponsor Email (for PDF &amp; Receipt)
                            </label>
                            <input
                              type="email"
                              dir="ltr"
                              value={editEmail}
                              onChange={(e) => setEditEmail(e.target.value)}
                              placeholder="sponsor@example.com"
                              className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#060101] border border-[#441212] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff3333]"
                            />
                          </div>

                          <div className="sm:col-span-2 lg:col-span-5">
                            <label className="block text-xs font-medium text-stone-300 mb-1">
                              Bank Reconciliation / Cash Counter Notes
                            </label>
                            <input
                              type="text"
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              placeholder="e.g. Matched with bank statement or Ajmer cash receipt book #42"
                              className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#060101] border border-[#441212] text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-[#ff3333]"
                            />
                          </div>

                          <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 pt-1 lg:pt-0">
                            <button
                              type="button"
                              onClick={() => handleSaveSponsor(sponsor)}
                              disabled={savingSponsorId === sponsor.id}
                              className="flex-1 min-h-[46px] lg:min-h-0 py-2.5 lg:py-2 px-4 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#e60000] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                              {savingSponsorId === sponsor.id ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSponsorId(null)}
                              className="min-h-[46px] lg:min-h-0 py-2.5 lg:py-2 px-3.5 lg:px-3 rounded-xl lg:rounded-none bg-transparent hover:bg-white/5 text-stone-300 border border-[#3d1010] text-xs font-medium transition-colors cursor-pointer"
                            >
                              {t.cancel}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Dedicated Offline Cash Collection Queue */}
      {activeTab === 'cash' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
            <div className="col-span-2 sm:col-span-1 bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-3.5 sm:p-4">
              <div className="text-[10px] sm:text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
                Total Offline Cash Registrations
              </div>
              <div dir="ltr" className="text-xl sm:text-2xl font-serif font-bold text-white mt-1 tabular-nums">
                {offlineCashSponsors.length}
              </div>
            </div>
            <div className="bg-[#180500] border border-amber-500/45 rounded-2xl lg:rounded-none p-3.5 sm:p-4">
              <div className="text-[10px] sm:text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                Pending Cash ({offlineCashStats.pendingCount})
              </div>
              <div dir="ltr" className="text-lg sm:text-2xl font-serif font-bold text-amber-200 mt-1 tabular-nums">
                {formatInr(offlineCashStats.pendingAmount)}
              </div>
            </div>
            <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl lg:rounded-none p-3.5 sm:p-4">
              <div className="text-[10px] sm:text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
                Verified Cash ({offlineCashStats.verifiedCount})
              </div>
              <div dir="ltr" className="text-lg sm:text-2xl font-serif font-bold text-emerald-300 mt-1 tabular-nums">
                {formatInr(offlineCashStats.verifiedAmount)}
              </div>
            </div>
          </div>

          {offlineCashSponsors.length === 0 ? (
            <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-8 sm:p-12 text-center">
              <Banknote className="w-8 h-8 text-[#ff4444] mx-auto mb-3" />
              <h3 className="text-lg font-serif font-bold text-white">No Offline Cash Submissions Yet</h3>
              <p className="text-sm text-stone-400 mt-1">
                Sponsors selecting Offline Cash at Ajmer Sharif Office will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {offlineCashSponsors.map((sponsor) => {
                const urgency = getVisitUrgency(sponsor.cashPaymentVisitDate, sponsor.verificationStatus);
                const isRescheduling = reschedulingCashId === sponsor.id;
                const cleanPhone = (sponsor.mobile || '').replace(/\D/g, '');
                const waCashUrl = cleanPhone
                  ? `https://wa.me/${cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone}?text=${encodeURIComponent(
                      `Assalamu Alaikum ${sponsor.sponsorName}, gentle reminder for your Hussaini Langar Offline Cash Sponsorship (${sponsor.referenceNumber}, ${formatInr(
                        sponsor.committedAmount
                      )})${
                        sponsor.cashPaymentVisitDate
                          ? ` scheduled for ${sponsor.cashPaymentVisitDate}`
                          : ''
                      } at Jhalra Sharif, Ajmer Sharif.`
                    )}`
                  : '';

                return (
                  <div
                    key={sponsor.id}
                    className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span dir="ltr" className="font-mono text-xs font-bold px-2 py-0.5 rounded-md lg:rounded-none bg-[#1f0000] text-[#ff5555] border border-[#550000]">
                          {sponsor.referenceNumber}
                        </span>
                        <span
                          className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-md lg:rounded-none border ${
                            sponsor.verificationStatus === 'VERIFIED'
                              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                              : 'bg-amber-950/50 text-amber-200 border-amber-500/40'
                          }`}
                        >
                          {sponsor.verificationStatus}
                        </span>
                        {urgency ? (
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md lg:rounded-none border inline-flex items-center gap-1 ${urgency.cls}`}>
                            <Calendar className="w-3 h-3" />
                            {urgency.label} ({sponsor.cashPaymentVisitDate})
                          </span>
                        ) : (
                          <span className="text-[11px] text-stone-400 border border-[#3a0000] rounded-md lg:rounded-none px-2 py-0.5">
                            Visit Date: {sponsor.cashPaymentVisitDate || 'Not specified'}
                          </span>
                        )}
                      </div>
                      <div className="text-base font-serif font-bold text-white">
                        {sponsor.sponsorName}{' '}
                        <span className="text-xs font-sans font-normal text-stone-400">
                          &middot; {sponsor.categoryLabel} &middot; {sponsor.city}
                        </span>
                      </div>
                      <div className="text-xs text-stone-400 flex flex-wrap gap-x-3 gap-y-1">
                        <span dir="ltr">Mobile: {sponsor.mobile}</span>
                        {sponsor.email && <span dir="ltr" className="break-all">Email: {sponsor.email}</span>}
                        <span dir="ltr" className="text-white font-semibold">
                          Committed: {formatInr(sponsor.committedAmount)} | Received:{' '}
                          {formatInr(sponsor.receivedAmount)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto shrink-0">
                      {sponsor.verificationStatus !== 'VERIFIED' && (
                        <button
                          type="button"
                          onClick={() => handleQuickVerifyFull(sponsor)}
                          disabled={quickVerifyingId === sponsor.id}
                          className="col-span-2 sm:col-span-1 min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-bold bg-emerald-700 hover:bg-emerald-600 text-white border border-emerald-400/40 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {quickVerifyingId === sponsor.id ? 'Verifying...' : 'Collect & Verify Cash'}
                        </button>
                      )}

                      {isRescheduling ? (
                        <div className="col-span-2 sm:col-span-1 flex items-center gap-1.5 bg-[#120000] border border-[#550000] rounded-xl lg:rounded-none p-1.5 lg:p-1">
                          <div className="flex-1 min-w-[175px]">
                            <EasyDatePicker
                              value={rescheduleDateDraft}
                              onChange={(val) => setRescheduleDateDraft(val)}
                              language={language}
                              theme="crimson"
                              presetMode="future"
                              size="sm"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSaveCashReschedule(sponsor)}
                            disabled={savingSponsorId === sponsor.id}
                            className="min-h-[38px] lg:min-h-0 px-3 lg:px-2.5 py-1 rounded-lg lg:rounded-none text-xs font-bold bg-[#cc0000] text-white cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setReschedulingCashId(null)}
                            className="min-h-[38px] min-w-[38px] lg:min-h-0 lg:min-w-0 px-2 py-1 flex items-center justify-center text-xs text-stone-300 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setReschedulingCashId(sponsor.id);
                            setRescheduleDateDraft(sponsor.cashPaymentVisitDate || '');
                          }}
                          className="col-span-2 sm:col-span-1 min-h-[42px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-semibold bg-[#120000] hover:bg-[#cc0000]/20 text-stone-200 border border-[#440000] flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5 text-[#ff5555]" />
                          Reschedule Date
                        </button>
                      )}

                      {waCashUrl && (
                        <a
                          href={waCashUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[42px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-semibold bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-200 border border-emerald-500/40 flex items-center justify-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(sponsor, 'sponsor')}
                        className="min-h-[42px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-semibold bg-[#120000] hover:bg-[#cc0000]/20 text-stone-200 border border-[#440000] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-[#ff4444]" />
                        PDF
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Live Email & PDF Delivery Audit Logs (langar_email_logs) */}
      {activeTab === 'logs' && (
        <div className="space-y-4">
          <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-serif font-bold text-white">
                Automated SMTP Email &amp; PDF Attachment Audit Trail
              </h3>
              <p className="text-xs text-stone-400 mt-0.5 leading-relaxed">
                Real server-side delivery logs recorded in SQLite (`langar_email_logs`) for every sponsor confirmation, admin dossier, and paid receipt.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={logSearchQuery}
                onChange={(e) => setLogSearchQuery(e.target.value)}
                placeholder="Filter by ref ID, email, status..."
                className="w-full min-h-[44px] lg:min-h-0 pl-9 pr-3 py-2 rounded-xl lg:rounded-none text-base sm:text-xs bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
              />
            </div>
          </div>

          <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none overflow-hidden">
            {filteredEmailLogs.length === 0 ? (
              <div className="p-10 text-center text-sm text-stone-400">
                No email delivery logs recorded yet.
              </div>
            ) : (
              <>
                {/* Mobile & Tablet Card Grid (< lg) */}
                <div className="lg:hidden divide-y divide-[#2a0000] sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-3 sm:p-4">
                  {filteredEmailLogs.map((log: AdminEmailLogEntry) => (
                    <div key={log.id} className="p-4 space-y-2 text-xs sm:rounded-xl sm:border sm:border-[#330808] sm:bg-[#0d0202]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span dir="ltr" className="font-mono font-semibold text-red-200">
                          {log.referenceNumber}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] uppercase font-bold bg-[#1a0000] border border-[#440000] text-stone-200">
                            {log.recipientRole}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                              log.status === 'SENT'
                                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                                : log.status === 'FAILED'
                                ? 'bg-red-950/70 text-red-200 border-red-500/50'
                                : 'bg-amber-950/50 text-amber-200 border-amber-500/40'
                            }`}
                          >
                            {log.status}
                          </span>
                        </div>
                      </div>
                      <div className="text-stone-200 break-all" dir="ltr">
                        {log.recipientEmail || '—'}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-stone-400">
                        <span dir="ltr" className="tabular-nums">
                          {new Date(log.createdAt).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span>
                          PDF:{' '}
                          {log.pdfAttached ? (
                            <span className="text-emerald-300 font-semibold">Attached</span>
                          ) : (
                            <span className="text-stone-500">None</span>
                          )}
                        </span>
                      </div>
                      {log.errorMessage && (
                        <p className="text-[11px] text-amber-300/90 bg-amber-950/25 border border-amber-500/25 rounded-lg p-2 leading-snug">
                          {log.errorMessage}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Table (>= lg) */}
                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#120000] border-b border-[#440000] text-[11px] uppercase tracking-wider text-[#ff5555]">
                      <tr>
                        <th className="px-4 py-3">Timestamp</th>
                        <th className="px-4 py-3">Registration ID</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Recipient Email</th>
                        <th className="px-4 py-3">PDF</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Error / Info</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2a0000]">
                      {filteredEmailLogs.map((log: AdminEmailLogEntry) => (
                        <tr key={log.id} className="hover:bg-[#140000]/70">
                          <td dir="ltr" className="px-4 py-3 text-stone-400 whitespace-nowrap">
                            {new Date(log.createdAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td dir="ltr" className="px-4 py-3 font-mono text-red-200 whitespace-nowrap">
                            {log.referenceNumber}
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 text-[10px] uppercase font-bold bg-[#1a0000] border border-[#440000] text-stone-200">
                              {log.recipientRole}
                            </span>
                          </td>
                          <td dir="ltr" className="px-4 py-3 text-stone-200">
                            {log.recipientEmail || '—'}
                          </td>
                          <td className="px-4 py-3">
                            {log.pdfAttached ? (
                              <span className="text-emerald-300 font-semibold">Attached</span>
                            ) : (
                              <span className="text-stone-500">None</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${
                                log.status === 'SENT'
                                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                                  : log.status === 'FAILED'
                                  ? 'bg-red-950/70 text-red-200 border-red-500/50'
                                  : 'bg-amber-950/50 text-amber-200 border-amber-500/40'
                              }`}
                            >
                              {log.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-stone-400 max-w-xs truncate" title={log.errorMessage}>
                            {log.errorMessage || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Fund Utilisation & Transparency Management (10 Official Categories — ₹15,00,000 Fixed Budget) */}
      {activeTab === 'budget' && (() => {
        const isUr = language === 'ur';
        const isHi = language === 'hi';
        const ltBudget = langarTranslations[language].budgetCategories;
        const kpiLabelCls = isUr
          ? 'text-xs font-urdu font-semibold text-stone-300 leading-relaxed'
          : isHi
          ? 'text-xs font-semibold text-stone-300'
          : 'text-[11px] uppercase tracking-wider text-stone-400 font-semibold';
        const headingFontCls = isUr ? 'font-urdu leading-[1.65]' : 'font-serif';

        return (
        <div className="space-y-4 sm:space-y-5">
          {/* Official Event Scale Banner */}
          <div className="relative bg-gradient-to-r from-[#160000] via-[#0c0000] to-[#160000] border border-[#550000] rounded-2xl lg:rounded-none px-4 sm:px-5 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div className="hidden lg:block pointer-events-none absolute top-0 left-0 w-3.5 h-3.5 border-t border-l border-[#ff2a2a]" />
            <div className="hidden lg:block pointer-events-none absolute bottom-0 right-0 w-3.5 h-3.5 border-b border-r border-[#ff2a2a]" />
            <div>
              <div className={`${isUr ? 'font-urdu text-sm' : isHi ? 'text-xs' : 'text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em]'} text-[#ff4444] font-semibold`}>
                {isUr
                  ? 'حسینی لنگر کا باضابطہ بجٹ اور مصارف لیجر'
                  : isHi
                  ? 'आधिकारिक हुसैनी लंगर बजट एवं व्यय लेजर'
                  : 'Official Hussaini Langar Budget & Expense Ledger'}
              </div>
              <p className={`text-stone-300 mt-0.5 ${isUr ? 'font-urdu text-xs leading-relaxed' : 'text-xs leading-relaxed'}`}>
                {isUr
                  ? '10,000 مہمان · 30 دیگ نہاری · لنگر گاہ پر تندور اور تندوری روٹی · 50 خدمت گار · دسترخوان، پلیٹ اور کٹوریاں'
                  : isHi
                  ? '10,000 मेहमान · 30 देग नहारी · स्थल पर तंदूर एवं तंदूरी रोटी · 50 सेवा कर्मी · पंगत बैठक, प्लेट व कटोरियाँ'
                  : '10,000 Guests · 30 Degs (Nahari) · On-Site Tandoor & Tandoori Roti · 50 Serving Staff · Seated Dining Spread with Plates & Bowls'}
              </p>
            </div>
            <div className={`text-stone-400 ${isUr ? 'font-urdu text-xs' : 'text-[11px]'}`}>
              {isUr
                ? 'عوام صرف ₹15,00,000 منصوبہ دیکھتے ہیں · تصدیق شدہ ₹5,000+ عطیہ کنندگان اور ایڈمن کو مکمل رسائی'
                : isHi
                ? 'जनता केवल ₹15,00,000 योजना देखती है · सत्यापित ₹5,000+ दानदाता व एडमिन को पूर्ण एक्सेस'
                : 'Public sees only ₹15,00,000 plan & 10 categories · Verified ₹5,000+ donors & Admin see live spend'}
            </div>
          </div>

          {/* 5-KPI Live Financial Summary */}
          <div className="bg-[#090000] border border-[#4d0b0b] rounded-2xl lg:rounded-none overflow-hidden grid grid-cols-2 xl:grid-cols-5 divide-y xl:divide-y-0 divide-x divide-[#320808]">
            <div
              className={`p-3.5 sm:p-4 ${
                draftBudgetTotals.isExactTarget ? 'bg-[#090000]' : 'bg-amber-950/20'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className={kpiLabelCls}>
                  {isUr ? 'مقررہ بجٹ' : isHi ? 'निर्धारित बजट' : 'Estimated Budget'}
                </div>
                <span
                  dir="ltr"
                  className={`text-[10px] sm:text-[11px] font-semibold tabular-nums shrink-0 ${
                    draftBudgetTotals.isExactTarget ? 'text-emerald-300' : 'text-[#ff5555]'
                  }`}
                >
                  {draftBudgetTotals.isExactTarget
                    ? isUr
                      ? 'درست ₹15L'
                      : isHi
                      ? 'सटीक ₹15L'
                      : 'Exact ₹15L'
                    : `${draftBudgetTotals.estimatedDiff > 0 ? '+' : '-'}${formatInr(
                        Math.abs(draftBudgetTotals.estimatedDiff)
                      )}`}
                </span>
              </div>
              <div dir="ltr" className="text-lg sm:text-xl font-serif font-bold text-white mt-1.5 tabular-nums">
                {formatInr(draftBudgetTotals.estimated)}
              </div>
              <div className={`text-stone-400 mt-0.5 ${isUr ? 'font-urdu text-xs' : 'text-[11px]'}`}>
                {isUr
                  ? `مقررہ ہدف: ${formatInr(LANGAR_FUNDRAISING_TARGET)}`
                  : isHi
                  ? `निर्धारित लक्ष्य: ${formatInr(LANGAR_FUNDRAISING_TARGET)}`
                  : `Fixed at ${formatInr(LANGAR_FUNDRAISING_TARGET)}`}
              </div>
            </div>

            <div className="bg-gradient-to-b from-[#1a0202] to-[#090000] p-3.5 sm:p-4">
              <div className={`${isUr ? 'text-xs font-urdu font-semibold' : isHi ? 'text-xs font-semibold' : 'text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold'} text-[#ff5555]`}>
                {isUr ? 'کل جمع شدہ (تصدیق شدہ)' : isHi ? 'कुल एकत्रित (सत्यापित)' : 'Total Collected'}
              </div>
              <div dir="ltr" className="text-lg sm:text-xl font-serif font-bold text-red-200 mt-1.5 tabular-nums">
                {formatInr(draftBudgetTotals.collected)}
              </div>
              <div className={`text-stone-400 mt-0.5 ${isUr ? 'font-urdu text-xs' : 'text-[11px]'}`}>
                {isUr
                  ? 'صرف تصدیق شدہ ادا شدہ عطیات'
                  : isHi
                  ? 'केवल सत्यापित भुगतान दान'
                  : 'Verified paid donations only'}
              </div>
            </div>

            <div className="p-3.5 sm:p-4">
              <div className={kpiLabelCls}>
                {isUr ? 'کل حقیقی مصارف' : isHi ? 'कुल वास्तविक व्यय' : 'Total Utilised'}
              </div>
              <div dir="ltr" className="text-lg sm:text-xl font-serif font-bold text-white mt-1.5 tabular-nums">
                {formatInr(draftBudgetTotals.utilised)}
              </div>
              <div className={`text-stone-400 mt-0.5 ${isUr ? 'font-urdu text-xs' : 'text-[11px]'}`}>
                {isUr
                  ? '10 مدات کا خودکار میزان'
                  : isHi
                  ? '10 मदों का स्वतः योग'
                  : 'Auto-sum of 10 categories'}
              </div>
            </div>

            <div className={`p-3.5 sm:p-4 ${draftBudgetTotals.hasDeficit ? 'bg-[#2a0303]/70' : ''}`}>
              <div className="flex items-center justify-between gap-1">
                <div className={kpiLabelCls}>
                  {isUr ? 'بقیہ امانت' : isHi ? 'शेष राशि' : 'Remaining Balance'}
                </div>
                {draftBudgetTotals.hasDeficit && (
                  <AlertTriangle className="w-3.5 h-3.5 text-[#ff4444] shrink-0" />
                )}
              </div>
              <div
                dir="ltr"
                className={`text-lg sm:text-xl font-serif font-bold mt-1.5 tabular-nums ${
                  draftBudgetTotals.hasDeficit ? 'text-[#ff5555]' : 'text-emerald-300'
                }`}
              >
                {draftBudgetTotals.remainingBalance < 0
                  ? `-${formatInr(Math.abs(draftBudgetTotals.remainingBalance))}`
                  : formatInr(draftBudgetTotals.remainingBalance)}
              </div>
              <div className={`text-stone-400 mt-0.5 ${isUr ? 'font-urdu text-xs' : 'text-[11px]'}`}>
                {draftBudgetTotals.hasDeficit
                  ? isUr
                    ? 'مصارف جمع شدہ رقم سے زائد ہیں'
                    : isHi
                    ? 'व्यय एकत्रित राशि से अधिक है'
                    : 'Utilised exceeds collected'
                  : isUr
                  ? 'جمع شدہ منفی مصارف'
                  : isHi
                  ? 'एकत्रित में से व्यय घटाकर'
                  : 'Collected minus Utilised'}
              </div>
            </div>

            <div className="col-span-2 xl:col-span-1 p-3.5 sm:p-4">
              <div className={kpiLabelCls}>
                {isUr ? 'بجٹ کا استعمال' : isHi ? 'बजट उपयोग' : 'Budget Utilisation'}
              </div>
              <div dir="ltr" className="text-lg sm:text-xl font-serif font-bold text-red-100 mt-1.5 tabular-nums">
                {draftBudgetTotals.utilisationPercent.toFixed(1)}%
              </div>
              <div className={`mt-0.5 ${isUr ? 'font-urdu text-xs' : 'text-[11px]'}`}>
                {draftBudgetTotals.overrunCount > 0 ? (
                  <span className="text-[#ff5555] font-semibold">
                    {isUr
                      ? `${draftBudgetTotals.overrunCount} مد میں بجٹ سے زائد خرچ`
                      : isHi
                      ? `${draftBudgetTotals.overrunCount} मद में बजट ओवररन चेतावनी`
                      : `${draftBudgetTotals.overrunCount} category overrun alert${
                          draftBudgetTotals.overrunCount > 1 ? 's' : ''
                        }`}
                  </span>
                ) : (
                  <span className="text-stone-400">
                    {isUr ? '₹15,00,000 بجٹ کا فیصد' : isHi ? '₹15,00,000 योजना का %' : 'Of ₹15,00,000 official plan'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Negative Balance Guard — Explicit Confirmation Required */}
          {(draftBudgetTotals.hasDeficit || deficitNotice) && (
            <div className="bg-[#240303] border border-[#ff3333]/65 rounded-2xl lg:rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#ff4444] shrink-0 mt-0.5" />
                <div className={`text-red-100 leading-relaxed ${isUr ? 'font-urdu text-xs' : 'text-xs'}`}>
                  <strong className="text-white">
                    {isUr
                      ? 'منفی بیلنس سے تحفظ:'
                      : isHi
                      ? 'नकारात्मक शेष सुरक्षा:'
                      : 'Negative Remaining Balance Protection:'}
                  </strong>{' '}
                  {deficitNotice ||
                    `Projected Total Utilised (${formatInr(
                      draftBudgetTotals.utilised
                    )}) exceeds Verified Collected Funds (${formatInr(
                      draftBudgetTotals.collected
                    )}) by ${formatInr(
                      Math.abs(draftBudgetTotals.remainingBalance)
                    )}.`}
                </div>
              </div>
              <label className={`flex items-center gap-2 text-red-100 font-semibold shrink-0 cursor-pointer select-none ${isUr ? 'font-urdu text-xs' : 'text-xs'}`}>
                <input
                  type="checkbox"
                  checked={allowDeficitOverride}
                  onChange={(e) => setAllowDeficitOverride(e.target.checked)}
                  className="w-4 h-4 accent-red-600"
                />
                {isUr
                  ? 'پیشگی خرچ کی باقاعدہ تصدیق کریں'
                  : isHi
                  ? 'अग्रिम व्यय की स्पष्ट पुष्टि करें'
                  : 'Confirm intentional advance spend'}
              </label>
            </div>
          )}

          {/* 10 Official Categories Form & Per-Category Itemized Expense Ledger */}
          <form onSubmit={handleSaveBudget} className="space-y-5">
            <div className="bg-[#090000] border border-[#4d0b0b] rounded-2xl lg:rounded-none overflow-hidden divide-y divide-[#2f0808]">
              {budgetDraft.map((item, idx) => {
                const liveCategory = overview?.transparency?.categories?.find(
                  (c) => c.code === item.code
                );
                const localizedCat = ltBudget[item.code];
                const expenses: BudgetExpenseEntry[] = liveCategory?.expenses || [];
                const isContingency = item.code === CONTINGENCY_CATEGORY_CODE;
                const estNum = Math.round(Math.max(0, Number(item.estimatedAmount) || 0));
                const spentNum = Math.round(Math.max(0, Number(item.actualSpent) || 0));
                const rawPct = estNum > 0 ? Math.round((spentNum / estNum) * 1000) / 10 : 0;
                const barWidth = Math.min(100, Math.max(0, rawPct));
                const isOverrun = estNum > 0 && spentNum > estNum;
                const overrunAmount = isOverrun ? spentNum - estNum : 0;
                const isExpanded = Boolean(expandedExpenseCats[item.code]);
                const newExp = getNewExpenseForm(item.code);

                return (
                  <div
                    key={item.code}
                    className={`p-4 sm:p-5 space-y-4 ${isOverrun ? 'bg-[#1c0202]/80' : ''}`}
                  >
                    <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
                      {/* Category Title, Description & Progress Bar */}
                      <div className="col-span-2 lg:col-span-6 space-y-2">
                        <div className="flex flex-wrap items-baseline gap-2.5">
                          <span dir="ltr" className="text-xs font-mono font-semibold text-[#ff4444] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <h4 className={`${headingFontCls} font-bold text-white text-base`}>
                            {localizedCat?.label || item.label}
                          </h4>
                          {isContingency && (
                            <span className={`text-stone-400 font-medium ${isUr ? 'font-urdu text-xs' : 'text-[11px]'}`}>
                              · {isUr ? 'صرف حقیقی ہنگامی خرچ پر' : isHi ? 'केवल वास्तविक व्यय पर' : 'Real Expense Only'}
                            </span>
                          )}
                          {isOverrun && (
                            <span className={`inline-flex items-center gap-1 text-[#ff5555] font-bold ${isUr ? 'font-urdu text-xs' : 'text-[11px]'}`}>
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              {isUr
                                ? `بجٹ سے زائد (+${formatInr(overrunAmount)})`
                                : isHi
                                ? `बजट से अधिक (+${formatInr(overrunAmount)})`
                                : `Overrun (+${formatInr(overrunAmount)})`}
                            </span>
                          )}
                        </div>
                        <p className={`text-stone-400 ${isUr ? 'font-urdu text-xs leading-[1.9]' : 'text-xs leading-relaxed'}`}>
                          {localizedCat?.description || item.description}
                        </p>

                        {/* Category Progress Bar */}
                        <div className="pt-1">
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className={`text-stone-400 ${isUr ? 'font-urdu text-xs' : ''}`}>
                              {isUr
                                ? `خرچ ${formatInr(spentNum)} از ${formatInr(estNum)}`
                                : isHi
                                ? `व्यय ${formatInr(spentNum)} / ${formatInr(estNum)}`
                                : `Spent ${formatInr(spentNum)} of ${formatInr(estNum)}`}
                            </span>
                            <span
                              dir="ltr"
                              className={`font-semibold tabular-nums ${
                                isOverrun ? 'text-[#ff4444]' : 'text-stone-300'
                              }`}
                            >
                              {rawPct.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full lg:rounded-none bg-[#190000] overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isOverrun
                                  ? 'bg-gradient-to-r from-[#cc0000] to-[#ff4d4d]'
                                  : 'bg-gradient-to-r from-[#8b0000] to-[#ff1a1a]'
                              }`}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Estimated Budget Input */}
                      <div className="col-span-1 lg:col-span-3">
                        <label className={`block mb-1 ${kpiLabelCls}`}>
                          {isUr ? 'متوقع بجٹ (₹)' : isHi ? 'अनुमानित बजट (₹)' : 'Estimated Budget (₹)'}
                        </label>
                        <input
                          type="number"
                          dir="ltr"
                          min={0}
                          step={1}
                          value={item.estimatedAmount}
                          onChange={(e) => {
                            const next = [...budgetDraft];
                            next[idx] = { ...next[idx], estimatedAmount: e.target.value };
                            setBudgetDraft(next);
                          }}
                          className="w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440909] text-stone-100 tabular-nums focus:outline-none focus:border-[#ff3333]"
                        />
                      </div>

                      {/* Actual Spent Input (Locked to real expenses for Contingency Reserve) */}
                      <div className="col-span-1 lg:col-span-3">
                        <label className={`block mb-1 font-semibold text-[#ff5555] ${isUr ? 'font-urdu text-xs' : isHi ? 'text-xs' : 'text-[11px] uppercase tracking-wider'}`}>
                          {isUr ? 'حقیقی خرچ (₹)' : isHi ? 'वास्तविक व्यय (₹)' : 'Actual Spent (₹)'}
                        </label>
                        {isContingency ? (
                          <div dir="ltr" className="min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#070000] border border-[#3a1515] text-stone-300 tabular-nums flex items-center justify-between">
                            <span>{formatInr(spentNum)}</span>
                            <Lock className="w-3.5 h-3.5 text-stone-500" />
                          </div>
                        ) : (
                          <input
                            type="number"
                            dir="ltr"
                            min={0}
                            step={1}
                            value={item.actualSpent}
                            onChange={(e) => {
                              const next = [...budgetDraft];
                              next[idx] = { ...next[idx], actualSpent: e.target.value };
                              setBudgetDraft(next);
                            }}
                            className={`w-full min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border text-red-200 tabular-nums focus:outline-none focus:border-[#ff0000] ${
                              isOverrun ? 'border-[#ff3333]' : 'border-[#550d0d]'
                            }`}
                          />
                        )}
                      </div>

                      <div className="col-span-2 lg:col-span-12 flex items-center justify-between gap-2 pt-0.5">
                        <span className={`text-stone-500 ${isUr ? 'font-urdu text-[11px]' : 'text-[11px] sm:text-[10px]'}`}>
                          {isContingency
                            ? isUr
                              ? 'نیچے حقیقی خرچ درج کریں'
                              : isHi
                              ? 'नीचे वास्तविक व्यय जोड़ें'
                              : 'Add real expense below'
                            : expenses.length > 0
                            ? isUr
                              ? `${expenses.length} اندراجات`
                              : isHi
                              ? `${expenses.length} प्रविष्टियाँ`
                              : `${expenses.length} itemized entr${expenses.length === 1 ? 'y' : 'ies'}`
                            : isUr
                            ? 'براہِ راست یا مد وار اندراج'
                            : isHi
                            ? 'सीधा या मद-वार विवरण'
                            : 'Direct or itemized'}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleExpensePanel(item.code)}
                          className={`min-h-[38px] lg:min-h-0 px-3 lg:px-0 py-1.5 lg:py-0 rounded-lg lg:rounded-none border border-[#3d1010] lg:border-0 bg-[#140404] lg:bg-transparent inline-flex items-center gap-1 font-semibold text-[#ff6666] hover:text-white transition-colors cursor-pointer whitespace-nowrap ${
                            isUr ? 'font-urdu text-xs' : 'text-[11px]'
                          }`}
                        >
                          {isExpanded ? (
                            <>
                              {isUr ? 'اخراجات چھپائیں' : isHi ? 'व्यय छुपाएं' : 'Hide Expenses'}
                              <ChevronUp className="w-3.5 h-3.5" />
                            </>
                          ) : (
                            <>
                              {isUr
                                ? `اخراجات (${expenses.length}) / + شامل کریں`
                                : isHi
                                ? `व्यय (${expenses.length}) / + जोड़ें`
                                : `Expenses (${expenses.length}) / + Add`}
                              <ChevronDown className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Category-Wise Itemized Expense Entries */}
                    {isExpanded && (
                      <div className="mt-3 pt-4 border-t border-[#2a0606] bg-[#060000] rounded-xl lg:rounded-none p-3.5 sm:p-4 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className={`text-stone-200 font-semibold flex items-center gap-2 ${isUr ? 'font-urdu text-xs' : isHi ? 'text-xs' : 'text-[11px] uppercase tracking-wider'}`}>
                            <Calendar className="w-3.5 h-3.5 text-[#ff4444]" />
                            {isUr
                              ? `درج شدہ اخراجات — ${localizedCat?.label || item.label}`
                              : isHi
                              ? `दर्ज व्यय विवरण — ${localizedCat?.label || item.label}`
                              : `Recorded Expense Entries — ${item.label}`}
                          </div>
                          <div className={`text-stone-400 ${isUr ? 'font-urdu text-xs' : 'text-[11px]'}`}>
                            {isUr
                              ? 'اندراج شامل، ترمیم یا حذف کرنے پر تمام میزان خودکار اپ ڈیٹ ہوں گے۔'
                              : isHi
                              ? 'प्रविष्टि जोड़ने, संपादित या हटाने पर सभी योग स्वतः अपडेट होंगे।'
                              : 'Adding, editing, or deleting entries auto-recalculates all totals.'}
                          </div>
                        </div>

                        {/* Add New Expense Inline Form */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end bg-[#0d0101] border border-[#330808] rounded-xl lg:rounded-none p-3">
                          <div className="lg:col-span-3">
                            <label className={`block text-stone-400 mb-1 ${isUr ? 'font-urdu text-xs' : 'text-[10px] uppercase tracking-wider'}`}>
                              {isUr ? 'تاریخِ خرچ' : isHi ? 'व्यय तिथि' : 'Expense Date'}
                            </label>
                            <EasyDatePicker
                              value={newExp.expenseDate}
                              onChange={(val) =>
                                setNewExpenseField(item.code, 'expenseDate', val)
                              }
                              language={language}
                              theme="crimson"
                              presetMode="past"
                              size="sm"
                            />
                          </div>
                          <div className="sm:col-span-2 lg:col-span-5">
                            <label className={`block text-stone-400 mb-1 ${isUr ? 'font-urdu text-xs' : 'text-[10px] uppercase tracking-wider'}`}>
                              {isUr ? 'خرچ کی تفصیل' : isHi ? 'व्यय विवरण' : 'Expense Description'}
                            </label>
                            <input
                              type="text"
                              placeholder={
                                isUr
                                  ? 'مثلاً: 30 دیگ نہاری کا گوشت، مصالحے اور گھی کی خریداری'
                                  : isHi
                                  ? 'उदा.: 30 देग नहारी सामग्री, मसाले एवं घी खरीद'
                                  : 'e.g., 30 Degs Nahari meat, spices & ghee purchase'
                              }
                              value={newExp.description}
                              onChange={(e) =>
                                setNewExpenseField(item.code, 'description', e.target.value)
                              }
                              className="w-full min-h-[42px] lg:min-h-0 px-2.5 py-2 lg:py-1.5 rounded-lg lg:rounded-none text-base sm:text-xs bg-[#050000] border border-[#440909] text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-[#ff3333]"
                            />
                          </div>
                          <div className="lg:col-span-2">
                            <label className={`block text-stone-400 mb-1 ${isUr ? 'font-urdu text-xs' : 'text-[10px] uppercase tracking-wider'}`}>
                              {isUr ? 'رقم (₹)' : isHi ? 'राशि (₹)' : 'Amount (₹)'}
                            </label>
                            <input
                              type="number"
                              dir="ltr"
                              min={1}
                              step={1}
                              placeholder="0"
                              value={newExp.amount}
                              onChange={(e) =>
                                setNewExpenseField(item.code, 'amount', e.target.value)
                              }
                              className="w-full min-h-[42px] lg:min-h-0 px-2.5 py-2 lg:py-1.5 rounded-lg lg:rounded-none text-base sm:text-xs bg-[#050000] border border-[#440909] text-stone-100 tabular-nums focus:outline-none focus:border-[#ff3333]"
                            />
                          </div>
                          <div className="lg:col-span-2">
                            <button
                              type="button"
                              disabled={expenseActionKey === `add:${item.code}`}
                              onClick={() => handleAddExpense(item.code)}
                              className={`w-full min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none bg-[#990000] hover:bg-[#cc0000] text-white font-bold flex items-center justify-center gap-1.5 border border-[#ff3333]/35 disabled:opacity-60 cursor-pointer ${
                                isUr ? 'font-urdu text-xs' : 'text-xs uppercase tracking-wider'
                              }`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              {expenseActionKey === `add:${item.code}`
                                ? isUr
                                  ? 'محفوظ...'
                                  : isHi
                                  ? 'सेव...'
                                  : 'Saving...'
                                : isUr
                                ? 'شامل کریں'
                                : isHi
                                ? 'जोड़ें'
                                : 'Add'}
                            </button>
                          </div>
                        </div>

                        {/* Recorded Expense List */}
                        {expenses.length === 0 ? (
                          <p className={`text-stone-500 italic ${isUr ? 'font-urdu text-xs' : 'text-xs'}`}>
                            {isUr
                              ? 'اس مد میں ابھی تک کوئی تفصیلی خرچ درج نہیں کیا گیا۔'
                              : isHi
                              ? 'इस मद में अभी तक कोई व्यय प्रविष्टि दर्ज नहीं है।'
                              : 'No itemized expenses recorded under this category yet.'}
                          </p>
                        ) : (
                          <div className="divide-y divide-[#260606] border border-[#2a0707] rounded-xl lg:rounded-none overflow-hidden">
                            {expenses.map((exp) => {
                              const isEditing = editingExpense?.id === exp.id;
                              return (
                                <div
                                  key={exp.id}
                                  className="px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs bg-[#090000]"
                                >
                                  {isEditing && editingExpense ? (
                                    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 items-center">
                                      <div className="lg:col-span-3">
                                        <EasyDatePicker
                                          value={editingExpense.expenseDate}
                                          onChange={(val) =>
                                            setEditingExpense({
                                              ...editingExpense,
                                              expenseDate: val,
                                            })
                                          }
                                          language={language}
                                          theme="crimson"
                                          presetMode="past"
                                          size="sm"
                                        />
                                      </div>
                                      <input
                                        type="text"
                                        value={editingExpense.description}
                                        onChange={(e) =>
                                          setEditingExpense({
                                            ...editingExpense,
                                            description: e.target.value,
                                          })
                                        }
                                        className="sm:col-span-2 lg:col-span-5 min-h-[40px] lg:min-h-0 px-2.5 lg:px-2 py-1.5 lg:py-1 rounded-lg lg:rounded-none text-xs bg-[#050000] border border-[#550d0d] text-stone-100"
                                      />
                                      <input
                                        type="number"
                                        dir="ltr"
                                        min={1}
                                        step={1}
                                        value={editingExpense.amount}
                                        onChange={(e) =>
                                          setEditingExpense({
                                            ...editingExpense,
                                            amount: e.target.value,
                                          })
                                        }
                                        className="lg:col-span-2 min-h-[40px] lg:min-h-0 px-2.5 lg:px-2 py-1.5 lg:py-1 rounded-lg lg:rounded-none text-xs bg-[#050000] border border-[#550d0d] text-stone-100 tabular-nums"
                                      />
                                      <div className="lg:col-span-2 flex items-center justify-end gap-1.5">
                                        <button
                                          type="button"
                                          disabled={expenseActionKey === `edit:${exp.id}`}
                                          onClick={handleUpdateExpense}
                                          className="min-h-[38px] lg:min-h-0 px-3 lg:px-2.5 py-1.5 lg:py-1 rounded-lg lg:rounded-none bg-emerald-800 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                                        >
                                          <Check className="w-3 h-3" />
                                          {isUr ? 'محفوظ' : isHi ? 'सेव' : 'Save'}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setEditingExpense(null)}
                                          className="min-h-[38px] min-w-[38px] lg:min-h-0 lg:min-w-0 px-2 py-1 rounded-lg lg:rounded-none flex items-center justify-center bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <div className="flex flex-wrap items-center gap-3">
                                        <span dir="ltr" className="font-mono text-[11px] text-stone-400 tabular-nums">
                                          {exp.expenseDate}
                                        </span>
                                        <span aria-hidden="true" className="text-stone-600">·</span>
                                        <span className="text-stone-200 font-medium">
                                          {exp.description}
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                        <span dir="ltr" className="font-serif font-bold text-red-100 text-sm tabular-nums">
                                          {formatInr(exp.amount)}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setEditingExpense({
                                                id: exp.id,
                                                categoryCode: exp.categoryCode,
                                                description: exp.description,
                                                amount: String(exp.amount),
                                                expenseDate: exp.expenseDate,
                                              })
                                            }
                                            className="min-h-[38px] min-w-[38px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1.5 rounded-lg lg:rounded-none flex items-center justify-center bg-[#170202] hover:bg-[#2a0505] border border-[#440909] text-stone-300 hover:text-white cursor-pointer"
                                            title="Edit expense"
                                          >
                                            <Pencil className="w-3.5 h-3.5" />
                                          </button>
                                          <button
                                            type="button"
                                            disabled={expenseActionKey === `del:${exp.id}`}
                                            onClick={() => handleDeleteExpense(exp.id)}
                                            className="min-h-[38px] min-w-[38px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1.5 rounded-lg lg:rounded-none flex items-center justify-center bg-[#1b0202] hover:bg-red-900 border border-[#550d0d] text-red-300 hover:text-white cursor-pointer disabled:opacity-60"
                                            title="Delete expense"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Validation & Publish Bar */}
            <div className="bg-gradient-to-r from-[#160000] via-[#0e0000] to-[#160000] border border-[#ff0000]/40 rounded-2xl lg:rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <div className="text-xs">
                  <span className={`text-stone-300 font-semibold ${isUr ? 'font-urdu text-sm' : isHi ? 'text-xs' : 'uppercase tracking-wider'}`}>
                    {isUr
                      ? '10 مدات کا کل میزان: '
                      : isHi
                      ? '10 मदों का कुल योग: '
                      : '10-Category Grand Total: '}
                  </span>
                  <span
                    dir="ltr"
                    className={`font-serif font-bold text-base tabular-nums ${
                      draftBudgetTotals.isExactTarget ? 'text-emerald-300' : 'text-[#ff4444]'
                    }`}
                  >
                    {formatInr(draftBudgetTotals.estimated)}
                  </span>
                  <span dir="ltr" className="text-stone-500 ml-1 tabular-nums">
                    / {formatInr(LANGAR_FUNDRAISING_TARGET)}
                  </span>
                </div>
                {!draftBudgetTotals.isExactTarget && (
                  <span className={`text-[#ff5555] font-semibold ${isUr ? 'font-urdu text-xs' : 'text-xs'}`}>
                    ({draftBudgetTotals.estimatedDiff > 0 ? '-' : '+'}
                    {formatInr(Math.abs(draftBudgetTotals.estimatedDiff))})
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:justify-end w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleResetOfficialBudget}
                  className={`w-full sm:w-auto min-h-[44px] lg:min-h-0 px-4 py-2.5 rounded-xl lg:rounded-none bg-[#140000] hover:bg-[#220000] text-stone-200 border border-[#440000] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isUr ? 'font-urdu text-xs' : 'text-xs uppercase tracking-wider'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isUr ? '₹15L تقسیم بحال کریں' : isHi ? '₹15L विभाजन रीसेट' : 'Reset ₹15L Split'}
                </button>
                <button
                  type="submit"
                  disabled={savingBudget || !draftBudgetTotals.isExactTarget}
                  className={`w-full sm:w-auto min-h-[48px] lg:min-h-0 px-5 sm:px-6 py-2.5 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 shadow-[0_0_20px_rgba(204,0,0,0.3)] font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                    isUr ? 'font-urdu text-sm' : isHi ? 'text-xs' : 'text-xs uppercase tracking-wider'
                  }`}
                >
                  <Save className="w-4 h-4 shrink-0" />
                  <span>
                    {savingBudget
                      ? isUr
                        ? 'محفوظ ہو رہا ہے...'
                        : isHi
                        ? 'सेव हो रहा है...'
                        : 'Saving Ledger...'
                      : isUr
                      ? 'بجٹ لیجر محفوظ اور شائع کریں'
                      : isHi
                      ? 'अपडेटेड बजट लेजर प्रकाशित करें'
                      : 'Publish Updated Fund Transparency Ledger'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
        );
      })()}

      {/* Tab 3: Security & 2FA (Email OTP, Authenticator App, Recovery Codes, Audit Log) */}
      {activeTab === 'security' && adminToken && (
        <AdminSecurityPanel
          adminToken={adminToken}
          onSessionExpired={() => {
            setAdminToken(null);
            setOverview(null);
            setAuthError('Your administrator session has expired. Please sign in again.');
          }}
          onRevokedAll={() => {
            setAdminToken(null);
            setOverview(null);
            setAuthInfo('All administrator sessions across devices have been signed out.');
            checkAdminStatus();
          }}
          freshRecoveryCodes={freshRecoveryCodes}
          onDismissRecoveryCodes={() => setFreshRecoveryCodes(null)}
        />
      )}

      {/* Authenticated Proof Viewer Modal */}
      {proofModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#0a0000] border border-[#ff0000]/55 rounded-2xl lg:rounded-none max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="bg-[#120000] text-white px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#330000] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-widest text-[#ff4444]">
                  Uploaded Payment Proof
                </div>
                <div className="font-serif font-bold text-sm sm:text-base truncate">
                  {proofModal.sponsorName} ({proofModal.referenceNumber})
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(proofModal.objectUrl);
                  setProofModal(null);
                }}
                className="min-h-[40px] min-w-[40px] lg:min-h-0 lg:min-w-0 flex items-center justify-center p-1.5 text-stone-400 hover:text-[#ff4444] shrink-0 cursor-pointer"
                aria-label="Close proof viewer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-5 bg-[#050000] max-h-[70vh] overflow-auto flex flex-col items-center justify-center gap-4">
              {proofModal.mime.startsWith('image/') ? (
                <img
                  src={proofModal.objectUrl}
                  alt={`Payment proof for ${proofModal.referenceNumber}`}
                  className="max-h-[55vh] w-auto rounded-lg lg:rounded-none border border-[#550000]"
                />
              ) : (
                <div className="text-center py-8 space-y-3">
                  <FileText className="w-12 h-12 text-[#ff4444] mx-auto" />
                  <p className="text-sm text-stone-300">
                    PDF payment proof ready for download ({proofModal.filename}).
                  </p>
                </div>
              )}
              <a
                href={proofModal.objectUrl}
                download={proofModal.filename}
                className="w-full sm:w-auto min-h-[46px] lg:min-h-0 px-4 py-2.5 lg:py-2 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download Original File
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
