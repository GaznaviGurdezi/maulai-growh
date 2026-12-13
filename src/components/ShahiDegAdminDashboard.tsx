import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  Banknote,
  Bell,
  Calendar,
  CalendarCheck2,
  CheckCheck,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Flame,
  History,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { shahiDegAdminTranslations } from './ShahiDegAdminTranslations';
import { CustomPackageRecord } from '../utils/degCustomPackageCatalog';
import { ShahiDegCustomPackagesPanel } from './ShahiDegCustomPackagesPanel';
import { EasyDatePicker, EasyDateTimePicker } from './EasyDatePicker';

interface ShahiDegBooking {
  id: number;
  bookingId: string;
  degType: 'bari' | 'chhoti';
  degTitle: string;
  contributionMode: 'full' | 'partial';
  amount: number;
  customPackageCode?: string;
  customPackageTitle?: string;
  customPackageRatePerHead?: number | null;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  city: string;
  country: string;
  occasion: string;
  duaNames: string;
  specialNotes: string;
  paymentMethod: string;
  paymentReference: string;
  paymentStatus: string;
  bookingTimestamp: string;
  allotmentDeadline: string;
  remainingMs: number;
  allotmentStatus: 'PENDING' | 'OVERDUE' | 'ALLOTTED';
  allottedDate: string | null;
  allottedDateFormatted: string | null;
  allottedAt: string | null;
  allottedBy: string | null;
  whatsappStatus: 'NOT_SENT' | 'SENT' | 'FAILED' | 'RETRY_SCHEDULED' | 'NOT_CONFIGURED';
  whatsappMessageId: string;
  whatsappAttempts: number;
  whatsappLastError: string;
  whatsappSentAt: string | null;
  whatsappNextRetryAt: string | null;
  emailAllotmentStatus?: string;
  emailAllotmentSentAt?: string | null;
  emailAllotmentError?: string;
  reminderSentAt: string | null;
  overdueEscalatedAt: string | null;
  whatsappPreviewText: string | null;
}

interface BookedDateInfo {
  bookingId: string;
  degType: string;
  degTitle: string;
  customerName: string;
}

interface AdminAlert {
  id: number;
  bookingId: string;
  alertType: string;
  recipient: string;
  channel: string;
  status: string;
  message: string;
  acknowledged: boolean;
  createdAt: string;
}

interface AuditLogEntry {
  id: number;
  bookingId: string;
  action: string;
  actor: string;
  allottedDate: string;
  details: string;
  createdAt: string;
}

interface OfflineCashBooking {
  id: number;
  bookingId: string;
  degType: 'bari' | 'chhoti' | 'nonveg';
  degTitle: string;
  degDisplayLabel: string;
  normalDiet: string;
  dishLabel: string;
  sizeLabel: string;
  quantity: number;
  contributionMode: 'full' | 'partial';
  expectedAmount: number;
  devotees: number;
  customPackageCode?: string;
  customPackageTitle?: string;
  customPackageRatePerHead?: number | null;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  city: string;
  country: string;
  occasion: string;
  preferredDegDate: string;
  duaNames: string;
  specialNotes: string;
  cashPaymentVisitDate: string;
  cashPaymentVisitDateFormatted: string;
  paymentMethod: string;
  paymentStatus: 'OFFLINE_PAYMENT_PENDING' | 'PAID' | 'CANCELLED';
  cashVerificationStatus: 'PENDING' | 'VERIFIED' | 'CANCELLED';
  isCancelled?: boolean;
  cancelledAt?: string | null;
  cancelledBy?: string | null;
  cancellationReason?: string;
  bookingLanguage?: string;
  cashAmountReceived: number | null;
  cashReceiptNumber: string | null;
  cashPaymentDateTime: string | null;
  cashVerifiedBy: string | null;
  cashVerifiedAt: string | null;
  cashVerificationNotes: string;
  shahiDegBookingId: string | null;
  whatsappBookingStatus: string;
  whatsappBookingError: string;
  whatsappPaidStatus: string;
  whatsappPaidError: string;
  emailReceiptStatus: string;
  emailReceiptError: string;
  foundationAddress: string;
  foundationMapsUrl: string;
  whatsappBookingMessageText?: string;
  whatsappPaidMessageText?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface OnlineDegDonation {
  id: number;
  orderId: string;
  paymentId: string;
  receiptNumber: string;
  amount: number;
  currency: string;
  donorName: string;
  donorEmail: string;
  donorMobile: string;
  city: string;
  country: string;
  cause: string;
  paymentMethod: string;
  utrNumber: string;
  status: string;
  receiptStatus: string;
  customPackageCode?: string;
  customPackageTitle?: string;
  customPackageRatePerHead?: number | null;
  createdAt: string;
}

interface DashboardPayload {
  serverTime: string;
  foundationAddress?: string;
  foundationMapsUrl?: string;
  stats: {
    totalBookings: number;
    pendingCount: number;
    overdueCount: number;
    allottedCount: number;
    whatsappSentCount: number;
    whatsappFailedCount: number;
    whatsappNotConfiguredCount: number;
    unacknowledgedAlerts: number;
    offlineCashTotalCount?: number;
    offlineCashPendingCount?: number;
    offlineCashVerifiedCount?: number;
    offlineCashCancelledCount?: number;
    onlineDegDonationsCount?: number;
    activeCustomPackagesCount?: number;
    totalCustomPackagesCount?: number;
  };
  bookings: ShahiDegBooking[];
  offlineCashBookings?: OfflineCashBooking[];
  onlineDegDonations?: OnlineDegDonation[];
  customPackages?: CustomPackageRecord[];
  bookedDates: Record<string, BookedDateInfo>;
  alerts: AdminAlert[];
  auditLogs: AuditLogEntry[];
  integrationStatus: {
    whatsappConfigured: boolean;
    whatsappTemplateConfigured: boolean;
    mailerConfigured: boolean;
    mailerProvider: string;
    adminEmail: string;
    seniorAdminEmail: string;
    seniorAdminWhatsappConfigured: boolean;
  };
}

type AdminTab =
  | 'pending'
  | 'overdue'
  | 'offlineCash'
  | 'allotted'
  | 'customPackages'
  | 'whatsapp'
  | 'alerts'
  | 'history';

function getCurrentLocalDateTimeInput(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getLocaleForLanguage(lang: 'en' | 'ur' | 'hi'): string {
  if (lang === 'hi') return 'hi-IN';
  if (lang === 'ur') return 'ur-PK';
  return 'en-IN';
}

function formatDateReadable(isoDate: string, lang: 'en' | 'ur' | 'hi' = 'en'): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return dt.toLocaleDateString(getLocaleForLanguage(lang), {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatDateTime(iso: string | null, lang: 'en' | 'ur' | 'hi' = 'en'): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString(getLocaleForLanguage(lang), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function formatCountdown(
  deadlineIso: string,
  nowMs: number,
  overdueTemplate: string,
  timeLeftTemplate: string
): {
  text: string;
  isExpired: boolean;
  isUrgent: boolean;
} {
  const deadlineMs = Date.parse(deadlineIso);
  if (!Number.isFinite(deadlineMs)) {
    return { text: '—', isExpired: false, isUrgent: false };
  }
  const diff = deadlineMs - nowMs;
  if (diff <= 0) {
    const overdueMs = Math.abs(diff);
    const hrs = Math.floor(overdueMs / 3600000);
    const mins = Math.floor((overdueMs % 3600000) / 60000);
    return {
      text: overdueTemplate
        .replace('{h}', String(hrs))
        .replace('{m}', String(mins).padStart(2, '0')),
      isExpired: true,
      isUrgent: true,
    };
  }
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return {
    text: timeLeftTemplate
      .replace('{h}', String(hrs).padStart(2, '0'))
      .replace('{m}', String(mins).padStart(2, '0'))
      .replace('{s}', String(secs).padStart(2, '0')),
    isExpired: false,
    isUrgent: diff <= 6 * 3600000,
  };
}

function buildWhatsappPreview(bookingId: string, isoDate: string): string {
  return [
    'Assalamu Alaikum,',
    'Your Shahi Deg booking with Maulai Growh Foundation has been successfully confirmed.',
    `Booking ID: ${bookingId}`,
    `Confirmed Shahi Deg Date: ${formatDateReadable(isoDate, 'en')}`,
    'Thank you for choosing Maulai Growh Foundation.',
  ].join('\n');
}

function buildSafeWhatsappWebUrl(mobile: string, message: string): string | null {
  let digits = String(mobile || '').replace(/\D/g, '').replace(/^0+/, '');
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.length < 8 || digits.length > 15) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

const SHAHI_DEG_REGISTRY_BACKUP_KEY = 'mgf_shahi_deg_admin_registry_backup_v1';

interface ShahiDegLocalBackup {
  version: 1;
  updatedAt: string;
  bookings: ShahiDegBooking[];
  offlineCashBookings: OfflineCashBooking[];
  onlineDegDonations: OnlineDegDonation[];
  customPackages: CustomPackageRecord[];
  alerts: AdminAlert[];
  auditLogs: AuditLogEntry[];
}

const readDegRegistryLocalBackup = (): ShahiDegLocalBackup | null => {
  try {
    const raw = window.localStorage.getItem(SHAHI_DEG_REGISTRY_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      version: 1,
      updatedAt: String(parsed.updatedAt || ''),
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      offlineCashBookings: Array.isArray(parsed.offlineCashBookings)
        ? parsed.offlineCashBookings
        : [],
      onlineDegDonations: Array.isArray(parsed.onlineDegDonations)
        ? parsed.onlineDegDonations
        : [],
      customPackages: Array.isArray(parsed.customPackages) ? parsed.customPackages : [],
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    };
  } catch {
    return null;
  }
};

const writeDegRegistryLocalBackup = (data: DashboardPayload) => {
  try {
    const payload: ShahiDegLocalBackup = {
      version: 1,
      updatedAt: new Date().toISOString(),
      bookings: Array.isArray(data.bookings) ? data.bookings : [],
      offlineCashBookings: Array.isArray(data.offlineCashBookings) ? data.offlineCashBookings : [],
      onlineDegDonations: Array.isArray(data.onlineDegDonations) ? data.onlineDegDonations : [],
      customPackages: Array.isArray(data.customPackages) ? data.customPackages : [],
      alerts: Array.isArray(data.alerts) ? data.alerts : [],
      auditLogs: Array.isArray(data.auditLogs) ? data.auditLogs : [],
    };
    window.localStorage.setItem(SHAHI_DEG_REGISTRY_BACKUP_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
};

export function ShahiDegAdminDashboard() {
  const { language, t } = useLanguage();
  const adminLang: 'en' | 'ur' | 'hi' = language === 'ur' || language === 'hi' ? language : 'en';
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const at = shahiDegAdminTranslations[adminLang] || shahiDegAdminTranslations.en;

  const fontHeading = isUrdu
    ? "font-['Noto_Naskh_Arabic','Noto_Nastaliq_Urdu',serif] tracking-normal"
    : isHindi
    ? `${t.fontClassSerif} tracking-normal`
    : 'font-serif';

  const fontBody = isUrdu
    ? "font-['Jameel_Noori_Nastaleeq','Noto_Naskh_Arabic','Noto_Nastaliq_Urdu',serif] tracking-normal"
    : isHindi
    ? 'tracking-normal'
    : '';

  const uppercaseClass = isUrdu || isHindi ? '' : 'uppercase';

  // Auth token stored strictly in React memory (never persisted to localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string>('');
  const [adminEmailDisplay, setAdminEmailDisplay] = useState<string>('');
  const [setupRequired, setSetupRequired] = useState<boolean>(false);
  const [authStatusLoaded, setAuthStatusLoaded] = useState<boolean>(false);

  // Auth form state
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');

  // Dashboard state
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('pending');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateDrafts, setDateDrafts] = useState<Record<string, string>>({});
  const [visitDateDrafts, setVisitDateDrafts] = useState<Record<string, string>>({});
  const [cashVerifyDrafts, setCashVerifyDrafts] = useState<
    Record<
      string,
      {
        amountReceived: string;
        receiptNumber: string;
        paymentDateTime: string;
        notes: string;
      }
    >
  >({});
  const [cashFilter, setCashFilter] = useState<'all' | 'pending' | 'verified' | 'cancelled'>('all');
  const [cashSearchQuery, setCashSearchQuery] = useState<string>('');
  const [cancelConfirmId, setCancelConfirmId] = useState<string>('');
  const [cancelReasonDraft, setCancelReasonDraft] = useState<string>('');
  const [historySubTab, setHistorySubTab] = useState<'shahi' | 'offline' | 'online'>('shahi');
  const [actionBusyId, setActionBusyId] = useState<string>('');
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error' | 'warning';
    text: string;
  } | null>(null);
  const [checkDateValue, setCheckDateValue] = useState<string>('');
  const [liveDateCheck, setLiveDateCheck] = useState<{
    loading: boolean;
    available?: boolean;
    conflict?: { bookingId: string; degTitle: string; customerName: string; allottedDate: string };
    error?: string;
  }>({ loading: false });

  // Check admin auth setup state on mount
  useEffect(() => {
    let active = true;
    fetch('/api/shahi-deg/admin/status')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setSetupRequired(Boolean(data?.setupRequired));
        setAuthStatusLoaded(true);
      })
      .catch(() => {
        if (active) setAuthStatusLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Tick every second for live 24-hour countdowns
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleUnauthorized = useCallback(() => {
    setAdminToken('');
    setDashboard(null);
    setAuthError(at.msgSessionExpired);
  }, [at.msgSessionExpired]);

  const loadDashboard = useCallback(
    async (tokenOverride?: string, options?: { skipAutoRestore?: boolean }) => {
      const tokenToUse = tokenOverride ?? adminToken;
      if (!tokenToUse) return;
      setLoadingDashboard(true);
      try {
        const res = await fetch('/api/shahi-deg/admin/dashboard', {
          headers: { Authorization: `Bearer ${tokenToUse}` },
        });
        if (res.status === 401) {
          handleUnauthorized();
          return;
        }
        let data: DashboardPayload = await res.json();
        if (!res.ok) {
          setFeedbackBanner({
            type: 'error',
            text: (data as any)?.error || at.msgDashboardLoadError,
          });
          return;
        }

        // Protection: if server DB was reset during a rebuild/code edit, auto-restore any missing
        // Shahi Deg, Offline Cash, or Online Deg records from saved dashboard backup
        if (!options?.skipAutoRestore) {
          const cached = readDegRegistryLocalBackup();
          if (cached) {
            const liveShahiIds = new Set(
              (data.bookings || []).map((b) => String(b.bookingId || '').trim().toUpperCase())
            );
            const liveOfflineIds = new Set(
              (data.offlineCashBookings || []).map((b) =>
                String(b.bookingId || '').trim().toUpperCase()
              )
            );
            const liveOnlineKeys = new Set(
              (data.onlineDegDonations || []).flatMap((d) => [
                String(d.receiptNumber || '').trim().toUpperCase(),
                String(d.orderId || '').trim().toUpperCase(),
              ]).filter(Boolean)
            );

            const liveCustomPackages = new Set(
              (data.customPackages || []).map((c) => String(c.code || '').trim().toUpperCase())
            );

            const missingBookings = cached.bookings.filter((b) => {
              const id = String(b.bookingId || '').trim().toUpperCase();
              return id && !liveShahiIds.has(id);
            });
            const missingOfflineCash = cached.offlineCashBookings.filter((b) => {
              const id = String(b.bookingId || '').trim().toUpperCase();
              return id && !liveOfflineIds.has(id);
            });
            const missingOnlineDeg = cached.onlineDegDonations.filter((d) => {
              const rec = String(d.receiptNumber || '').trim().toUpperCase();
              const ord = String(d.orderId || '').trim().toUpperCase();
              return (rec || ord) && !liveOnlineKeys.has(rec) && !liveOnlineKeys.has(ord);
            });
            const missingCustomPackages = (cached.customPackages || []).filter((c) => {
              const code = String(c.code || '').trim().toUpperCase();
              return code && !liveCustomPackages.has(code);
            });

            if (
              missingBookings.length > 0 ||
              missingOfflineCash.length > 0 ||
              missingOnlineDeg.length > 0 ||
              missingCustomPackages.length > 0
            ) {
              try {
                const restoreRes = await fetch('/api/shahi-deg/admin/restore-backup', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${tokenToUse}`,
                  },
                  body: JSON.stringify({
                    bookings: missingBookings,
                    offlineCashBookings: missingOfflineCash,
                    onlineDegDonations: missingOnlineDeg,
                    customPackages: missingCustomPackages,
                    alerts: cached.alerts,
                    auditLogs: cached.auditLogs,
                  }),
                });
                if (restoreRes.ok) {
                  const restoreJson = await restoreRes.json();
                  if (Number(restoreJson?.restoredCount || 0) > 0) {
                    const refreshedRes = await fetch('/api/shahi-deg/admin/dashboard', {
                      headers: { Authorization: `Bearer ${tokenToUse}` },
                    });
                    if (refreshedRes.ok) {
                      data = await refreshedRes.json();
                    }
                  }
                }
              } catch {
                // Keep current server response if restore fails
              }
            }
          }
        }

        const totalLiveRecords =
          (data.bookings?.length || 0) +
          (data.offlineCashBookings?.length || 0) +
          (data.onlineDegDonations?.length || 0) +
          (data.customPackages?.length || 0);
        if (totalLiveRecords > 0) {
          writeDegRegistryLocalBackup(data);
        }

        setDashboard(data);
      } catch {
        setFeedbackBanner({
          type: 'error',
          text: at.msgDashboardNetworkError,
        });
      } finally {
        setLoadingDashboard(false);
      }
    },
    [adminToken, at.msgDashboardLoadError, at.msgDashboardNetworkError, handleUnauthorized]
  );

  // Auto-refresh dashboard every 45 seconds while signed in
  useEffect(() => {
    if (!adminToken) return;
    loadDashboard();
    const interval = window.setInterval(() => {
      void loadDashboard();
    }, 45000);
    return () => window.clearInterval(interval);
  }, [adminToken, loadDashboard]);

  // Live server availability check when Quick Date Checker changes
  useEffect(() => {
    if (!adminToken || !checkDateValue) {
      setLiveDateCheck({ loading: false });
      return;
    }
    if (checkDateValue < getTodayIso()) {
      setLiveDateCheck({ loading: false, error: at.pastDateNotAllowed });
      return;
    }
    let active = true;
    setLiveDateCheck({ loading: true });
    fetch(`/api/shahi-deg/admin/check-date?date=${encodeURIComponent(checkDateValue)}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          handleUnauthorized();
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          setLiveDateCheck({ loading: false, error: data?.error || at.msgActionFailed });
          return;
        }
        setLiveDateCheck({
          loading: false,
          available: Boolean(data.available),
          conflict: data.conflict,
        });
      })
      .catch(() => {
        if (active) setLiveDateCheck({ loading: false, error: at.msgServerUnreachable });
      });
    return () => {
      active = false;
    };
  }, [adminToken, checkDateValue, at.msgActionFailed, at.msgServerUnreachable, at.pastDateNotAllowed, handleUnauthorized]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = setupRequired
        ? '/api/shahi-deg/admin/setup'
        : '/api/shahi-deg/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (!res.ok || !data?.token) {
        if (data?.setupRequired) setSetupRequired(true);
        setAuthError(
          data?.error ||
            (!contentType.includes('application/json')
              ? at.msgServerUnreachable
              : at.msgAuthFailed)
        );
        return;
      }
      setAdminToken(data.token);
      setAdminEmailDisplay(data.adminEmail || emailInput.trim());
      setPasswordInput('');
      setSetupRequired(false);
      await loadDashboard(data.token);
    } catch {
      setAuthError(at.msgServerUnreachable);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/shahi-deg/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // ignore network error on sign out
      }
    }
    setAdminToken('');
    setDashboard(null);
    setFeedbackBanner(null);
  };

  const handleConfirmAllotDate = async (booking: ShahiDegBooking) => {
    const selectedDate = (dateDrafts[booking.bookingId] || '').trim();
    if (!selectedDate) {
      setFeedbackBanner({
        type: 'error',
        text: at.msgSelectDateFirst.replace('{bookingId}', booking.bookingId),
      });
      return;
    }
    if (dashboard?.bookedDates[selectedDate]) {
      const conflict = dashboard.bookedDates[selectedDate];
      setFeedbackBanner({
        type: 'error',
        text: at.msgDateAlreadyAllotted
          .replace('{date}', formatDateReadable(selectedDate, language))
          .replace('{bookingId}', conflict.bookingId)
          .replace('{customerName}', conflict.customerName),
      });
      return;
    }

    setActionBusyId(booking.bookingId);
    setFeedbackBanner(null);

    try {
      const res = await fetch(
        `/api/shahi-deg/admin/bookings/${encodeURIComponent(booking.bookingId)}/allot-date`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ allottedDate: selectedDate }),
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setFeedbackBanner({
          type: 'error',
          text: data?.error || at.msgCouldNotAllot,
        });
        return;
      }

      const formattedDate = formatDateReadable(selectedDate, language);
      const waStatus = data?.whatsapp?.status;
      const emailSentSuffix =
        data?.customerEmail?.status === 'SENT' && booking.customerEmail
          ? ` ${at.msgAllotmentEmailResent.replace('{email}', booking.customerEmail)}`
          : '';
      if (waStatus === 'SENT') {
        setFeedbackBanner({
          type: 'success',
          text:
            at.msgAllotWaSent
              .replace('{date}', formattedDate)
              .replace('{bookingId}', booking.bookingId)
              .replace('{mobile}', booking.customerMobile) + emailSentSuffix,
        });
      } else if (waStatus === 'NOT_CONFIGURED') {
        setFeedbackBanner({
          type: data?.customerEmail?.status === 'SENT' ? 'success' : 'warning',
          text:
            at.msgAllotWaNotConfigured
              .replace('{date}', formattedDate)
              .replace('{bookingId}', booking.bookingId) + emailSentSuffix,
        });
      } else {
        setFeedbackBanner({
          type: 'warning',
          text:
            at.msgAllotWaRetryQueued
              .replace('{date}', formattedDate)
              .replace('{bookingId}', booking.bookingId)
              .replace('{error}', data?.whatsapp?.error || 'transient error') + emailSentSuffix,
        });
      }

      await loadDashboard();
    } catch {
      setFeedbackBanner({
        type: 'error',
        text: at.msgAllotNetworkError,
      });
    } finally {
      setActionBusyId('');
    }
  };

  const handleRetryWhatsapp = async (bookingId: string) => {
    setActionBusyId(`wa-${bookingId}`);
    setFeedbackBanner(null);
    try {
      const res = await fetch(
        `/api/shahi-deg/admin/bookings/${encodeURIComponent(bookingId)}/retry-whatsapp`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (data?.whatsapp?.status === 'SENT') {
        setFeedbackBanner({
          type: 'success',
          text: at.msgWaDelivered
            .replace('{bookingId}', bookingId)
            .replace('{messageId}', data.whatsapp.messageId || 'Confirmed'),
        });
      } else {
        setFeedbackBanner({
          type: 'error',
          text: data?.whatsapp?.error || data?.error || at.msgWaFailed,
        });
      }
      await loadDashboard();
    } catch {
      setFeedbackBanner({
        type: 'error',
        text: at.msgWaNetworkError,
      });
    } finally {
      setActionBusyId('');
    }
  };

  const handleMarkWhatsappManual = async (bookingId: string) => {
    setActionBusyId(`wa-manual-${bookingId}`);
    setFeedbackBanner(null);
    try {
      const res = await fetch(
        `/api/shahi-deg/admin/bookings/${encodeURIComponent(bookingId)}/mark-whatsapp-manual`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', text: data?.error || at.msgActionFailed });
        return;
      }
      setFeedbackBanner({
        type: 'success',
        text: at.msgWaMarkedManual.replace('{bookingId}', bookingId),
      });
      await loadDashboard();
    } catch {
      setFeedbackBanner({ type: 'error', text: at.msgActionFailed });
    } finally {
      setActionBusyId('');
    }
  };

  const handleResendAllotmentEmail = async (booking: ShahiDegBooking) => {
    setActionBusyId(`email-allot-${booking.bookingId}`);
    setFeedbackBanner(null);
    try {
      const res = await fetch(
        `/api/shahi-deg/admin/bookings/${encodeURIComponent(booking.bookingId)}/resend-allotment-email`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', text: data?.error || at.msgActionFailed });
        return;
      }
      setFeedbackBanner({
        type: 'success',
        text: at.msgAllotmentEmailResent.replace('{email}', data.sentTo || booking.customerEmail),
      });
      await loadDashboard();
    } catch {
      setFeedbackBanner({ type: 'error', text: at.msgActionFailed });
    } finally {
      setActionBusyId('');
    }
  };

  const handleAcknowledgeAlert = async (alertId: number) => {
    setActionBusyId(`ack-${alertId}`);
    try {
      const res = await fetch(`/api/shahi-deg/admin/alerts/${alertId}/acknowledge`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', text: at.msgActionFailed });
        return;
      }
      await loadDashboard();
    } catch {
      setFeedbackBanner({ type: 'error', text: at.msgActionFailed });
    } finally {
      setActionBusyId('');
    }
  };

  const handleAcknowledgeAllAlerts = async () => {
    setActionBusyId('ack-all');
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/shahi-deg/admin/alerts/acknowledge-all', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', text: data?.error || at.msgActionFailed });
        return;
      }
      setFeedbackBanner({
        type: 'success',
        text: at.msgAllAlertsAcked.replace('{count}', String(data.acknowledgedCount || 0)),
      });
      await loadDashboard();
    } catch {
      setFeedbackBanner({ type: 'error', text: at.msgActionFailed });
    } finally {
      setActionBusyId('');
    }
  };

  const handleRunSweep = async () => {
    setActionBusyId('sweep');
    try {
      const res = await fetch('/api/shahi-deg/admin/run-sweep', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      setFeedbackBanner({
        type: 'success',
        text: at.msgSweepComplete
          .replace('{reminders}', String(data.remindersTriggered || 0))
          .replace('{overdue}', String(data.overdueMarked || 0))
          .replace('{retries}', String(data.whatsappRetriesRun || 0)),
      });
      await loadDashboard();
    } catch {
      setFeedbackBanner({ type: 'error', text: at.msgSweepFailed });
    } finally {
      setActionBusyId('');
    }
  };

  const handleSendTestEmail = async () => {
    setActionBusyId('test-email');
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/shahi-deg/admin/test-email', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken('');
        setDashboard(null);
        setAuthError(at.msgSessionExpired);
        return;
      }
      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }
      if (res.ok && data?.success) {
        setFeedbackBanner({
          type: 'success',
          text: at.msgTestEmailSuccess
            .replace(
              '{recipient}',
              data.recipient ||
                data.sentTo ||
                dashboard?.integrationStatus.adminEmail ||
                at.yourAdminInbox
            )
            .replace('{provider}', data.provider || 'SMTP'),
        });
      } else {
        setFeedbackBanner({
          type: 'error',
          text:
            data?.error || at.msgTestEmailHttpError.replace('{status}', String(res.status)),
        });
      }
    } catch (err: any) {
      setFeedbackBanner({
        type: 'error',
        text: at.msgTestEmailNetworkError.replace(
          '{reason}',
          err?.message || 'connection interrupted'
        ),
      });
    } finally {
      setActionBusyId('');
    }
  };

  const handleUpdateVisitDate = async (booking: OfflineCashBooking) => {
    const draftDate = (visitDateDrafts[booking.bookingId] ?? booking.cashPaymentVisitDate).trim();
    if (!draftDate || draftDate < todayIso) {
      setFeedbackBanner({
        type: 'error',
        text: at.msgVisitDatePastError,
      });
      return;
    }
    setActionBusyId(`visit-${booking.bookingId}`);
    setFeedbackBanner(null);
    try {
      const res = await fetch(
        `/api/shahi-deg/admin/offline-cash/${encodeURIComponent(booking.bookingId)}/visit-date`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ cashPaymentVisitDate: draftDate }),
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({
          type: 'error',
          text: data?.error || at.msgActionFailed,
        });
        return;
      }
      setFeedbackBanner({
        type: 'success',
        text: at.msgVisitDateUpdated
          .replace('{date}', formatDateReadable(draftDate, language))
          .replace('{bookingId}', booking.bookingId),
      });
      await loadDashboard();
    } catch {
      setFeedbackBanner({
        type: 'error',
        text: at.msgActionFailed,
      });
    } finally {
      setActionBusyId('');
    }
  };

  const getCashVerifyDraft = (booking: OfflineCashBooking) => {
    return (
      cashVerifyDrafts[booking.bookingId] || {
        amountReceived: String(Math.round(booking.expectedAmount)),
        receiptNumber: '',
        paymentDateTime: getCurrentLocalDateTimeInput(),
        notes: '',
      }
    );
  };

  const updateCashVerifyDraft = (
    booking: OfflineCashBooking,
    patch: Partial<{
      amountReceived: string;
      receiptNumber: string;
      paymentDateTime: string;
      notes: string;
    }>
  ) => {
    setCashVerifyDrafts((prev) => ({
      ...prev,
      [booking.bookingId]: {
        ...getCashVerifyDraft(booking),
        ...patch,
      },
    }));
  };

  const handleVerifyOfflineCash = async (booking: OfflineCashBooking) => {
    const draft = getCashVerifyDraft(booking);
    const amountNum = Number(draft.amountReceived);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setFeedbackBanner({
        type: 'error',
        text: at.msgAmountInvalid,
      });
      return;
    }

    setActionBusyId(`verify-${booking.bookingId}`);
    setFeedbackBanner(null);
    try {
      const res = await fetch(
        `/api/shahi-deg/admin/offline-cash/${encodeURIComponent(booking.bookingId)}/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            amountReceived: amountNum,
            receiptNumber: draft.receiptNumber.trim(),
            paymentDateTime: draft.paymentDateTime
              ? new Date(draft.paymentDateTime).toISOString()
              : new Date().toISOString(),
            notes: draft.notes.trim(),
          }),
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({
          type: 'error',
          text: data?.error || at.msgActionFailed,
        });
        return;
      }

      const recNo = data?.booking?.cashReceiptNumber || '';
      const shahiNote = data?.shahiAllotmentStarted ? at.msgCashVerifyShahiNote : '';
      const emailNote =
        data?.emailReceiptStatus === 'EMAIL_SENT' ? at.msgCashVerifyEmailNote : '';
      setFeedbackBanner({
        type: 'success',
        text:
          at.msgCashVerified
            .replace('{bookingId}', booking.bookingId)
            .replace('{receipt}', recNo)
            .replace('{amount}', formatInr(amountNum)) +
          emailNote +
          shahiNote,
      });
      await loadDashboard();
    } catch {
      setFeedbackBanner({
        type: 'error',
        text: at.msgActionFailed,
      });
    } finally {
      setActionBusyId('');
    }
  };

  const handleCancelOfflineCash = async (booking: OfflineCashBooking) => {
    setActionBusyId(`cancel-${booking.bookingId}`);
    setFeedbackBanner(null);
    try {
      const res = await fetch(
        `/api/shahi-deg/admin/offline-cash/${encodeURIComponent(booking.bookingId)}/cancel`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ reason: cancelReasonDraft.trim() }),
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', text: data?.error || at.msgActionFailed });
        return;
      }
      setCancelConfirmId('');
      setCancelReasonDraft('');
      setFeedbackBanner({
        type: 'success',
        text: at.msgCashCancelled.replace('{bookingId}', booking.bookingId),
      });
      await loadDashboard();
    } catch {
      setFeedbackBanner({ type: 'error', text: at.msgActionFailed });
    } finally {
      setActionBusyId('');
    }
  };

  const handleResendOfflineCashReceiptEmail = async (booking: OfflineCashBooking) => {
    setActionBusyId(`resend-cash-${booking.bookingId}`);
    setFeedbackBanner(null);
    try {
      const res = await fetch(
        `/api/shahi-deg/admin/offline-cash/${encodeURIComponent(
          booking.bookingId
        )}/resend-receipt-email`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', text: data?.error || at.msgActionFailed });
        return;
      }
      setFeedbackBanner({
        type: 'success',
        text: at.msgReceiptEmailResent.replace('{email}', data.sentTo || booking.customerEmail),
      });
      await loadDashboard();
    } catch {
      setFeedbackBanner({ type: 'error', text: at.msgActionFailed });
    } finally {
      setActionBusyId('');
    }
  };

  const downloadBlobEndpoint = async (url: string, filename: string, busyKey: string) => {
    setActionBusyId(busyKey);
    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setFeedbackBanner({
          type: 'error',
          text: errData?.error || at.msgActionFailed,
        });
        return;
      }
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objUrl), 1500);
    } catch {
      setFeedbackBanner({
        type: 'error',
        text: at.msgActionFailed,
      });
    } finally {
      setActionBusyId('');
    }
  };

  const handleDownloadOfflineCashPdf = (booking: OfflineCashBooking) =>
    downloadBlobEndpoint(
      `/api/shahi-deg/admin/offline-cash/${encodeURIComponent(booking.bookingId)}/receipt-pdf`,
      `Maulai-Growh-Foundation-Receipt-${booking.cashReceiptNumber || booking.bookingId}.pdf`,
      `pdf-${booking.bookingId}`
    );

  const handleDownloadOfflineCashSlipPdf = (booking: OfflineCashBooking) =>
    downloadBlobEndpoint(
      `/api/shahi-deg/admin/offline-cash/${encodeURIComponent(
        booking.bookingId
      )}/booking-slip-pdf?lang=${encodeURIComponent(language)}`,
      `Maulai-Growh-Foundation-Booking-Slip-${booking.bookingId}.pdf`,
      `slip-${booking.bookingId}`
    );

  const handleDownloadOnlineDegReceiptPdf = (donation: OnlineDegDonation) =>
    downloadBlobEndpoint(
      `/api/shahi-deg/admin/donations/${encodeURIComponent(donation.receiptNumber)}/receipt-pdf`,
      `Maulai-Growh-Foundation-Receipt-${donation.receiptNumber}.pdf`,
      `don-pdf-${donation.receiptNumber}`
    );

  const handleExportHistoryCsv = () => {
    const lines: string[] = [];
    if (historySubTab === 'shahi') {
      lines.push(
        [
          'Booking ID',
          'Deg Type',
          'Customer Name',
          'Mobile',
          'Email',
          'Amount (INR)',
          'Payment Ref',
          'Allotment Status',
          'Confirmed Date',
          'WhatsApp Status',
          'Booked At',
        ]
          .map(escapeCsvCell)
          .join(',')
      );
      for (const b of filteredHistory) {
        lines.push(
          [
            b.bookingId,
            b.degTitle,
            b.customerName,
            b.customerMobile,
            b.customerEmail,
            b.amount,
            b.paymentReference,
            b.allotmentStatus,
            b.allottedDate || '',
            b.whatsappStatus,
            b.bookingTimestamp,
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      }
    } else if (historySubTab === 'offline') {
      lines.push(
        [
          'Booking ID',
          'Deg',
          'Qty',
          'Customer Name',
          'Mobile',
          'Email',
          'Expected Amount',
          'Received Amount',
          'Planned Visit Date',
          'Payment Status',
          'Receipt Number',
          'Verified By',
          'Created At',
        ]
          .map(escapeCsvCell)
          .join(',')
      );
      for (const c of filteredOfflineHistory) {
        lines.push(
          [
            c.bookingId,
            c.degDisplayLabel,
            c.quantity,
            c.customerName,
            c.customerMobile,
            c.customerEmail,
            c.expectedAmount,
            c.cashAmountReceived ?? '',
            c.cashPaymentVisitDate,
            c.paymentStatus,
            c.cashReceiptNumber || '',
            c.cashVerifiedBy || '',
            c.createdAt,
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      }
    } else {
      lines.push(
        [
          'Receipt Number',
          'Donor Name',
          'Mobile',
          'Email',
          'Deg / Cause',
          'Amount (INR)',
          'Method',
          'Status',
          'Created At',
        ]
          .map(escapeCsvCell)
          .join(',')
      );
      for (const d of filteredOnlineHistory) {
        lines.push(
          [
            d.receiptNumber,
            d.donorName,
            d.donorMobile,
            d.donorEmail,
            d.cause,
            d.amount,
            d.paymentMethod,
            d.status,
            d.createdAt,
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      }
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Maulai-Growh-Foundation-Deg-${historySubTab}-${getTodayIso()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const offlineCashBookings = useMemo(() => {
    const list = dashboard?.offlineCashBookings || [];
    const q = cashSearchQuery.trim().toLowerCase();
    return list.filter((b) => {
      if (cashFilter === 'pending') {
        if (b.isCancelled || b.paymentStatus !== 'OFFLINE_PAYMENT_PENDING') return false;
      } else if (cashFilter === 'verified') {
        if (b.isCancelled || b.paymentStatus !== 'PAID' || b.cashVerificationStatus !== 'VERIFIED')
          return false;
      } else if (cashFilter === 'cancelled') {
        if (!b.isCancelled) return false;
      }
      if (!q) return true;
      return (
        b.bookingId.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerMobile.toLowerCase().includes(q) ||
        String(b.cashReceiptNumber || '').toLowerCase().includes(q) ||
        b.cashPaymentVisitDate.toLowerCase().includes(q) ||
        b.degDisplayLabel.toLowerCase().includes(q)
      );
    });
  }, [dashboard, cashFilter, cashSearchQuery]);

  const pendingBookings = useMemo(() => {
    if (!dashboard) return [];
    return dashboard.bookings
      .filter((b) => b.allotmentStatus === 'PENDING')
      .sort((a, b) => Date.parse(a.allotmentDeadline) - Date.parse(b.allotmentDeadline));
  }, [dashboard]);

  const overdueBookings = useMemo(() => {
    if (!dashboard) return [];
    return dashboard.bookings
      .filter((b) => b.allotmentStatus === 'OVERDUE')
      .sort((a, b) => Date.parse(a.allotmentDeadline) - Date.parse(b.allotmentDeadline));
  }, [dashboard]);

  const allottedBookings = useMemo(() => {
    if (!dashboard) return [];
    return dashboard.bookings
      .filter((b) => b.allotmentStatus === 'ALLOTTED')
      .sort((a, b) => String(a.allottedDate || '').localeCompare(String(b.allottedDate || '')));
  }, [dashboard]);

  const filteredHistory = useMemo(() => {
    if (!dashboard) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return dashboard.bookings;
    return dashboard.bookings.filter(
      (b) =>
        b.bookingId.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerMobile.toLowerCase().includes(q) ||
        String(b.allottedDate || '').toLowerCase().includes(q) ||
        b.degTitle.toLowerCase().includes(q)
    );
  }, [dashboard, searchQuery]);

  const filteredOfflineHistory = useMemo(() => {
    const list = dashboard?.offlineCashBookings || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (b) =>
        b.bookingId.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerMobile.toLowerCase().includes(q) ||
        String(b.cashReceiptNumber || '').toLowerCase().includes(q) ||
        b.cashPaymentVisitDate.toLowerCase().includes(q) ||
        b.degDisplayLabel.toLowerCase().includes(q)
    );
  }, [dashboard, searchQuery]);

  const filteredOnlineHistory = useMemo(() => {
    const list = dashboard?.onlineDegDonations || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (d) =>
        d.receiptNumber.toLowerCase().includes(q) ||
        d.donorName.toLowerCase().includes(q) ||
        d.donorMobile.toLowerCase().includes(q) ||
        d.cause.toLowerCase().includes(q) ||
        d.status.toLowerCase().includes(q)
    );
  }, [dashboard, searchQuery]);

  const todayIso = getTodayIso();

  const renderWhatsappBadge = (status: ShahiDegBooking['whatsappStatus']) => {
    if (status === 'SENT') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border border-emerald-500/40 bg-emerald-950/50 text-emerald-300">
          <CheckCircle2 size={13} />
          {at.waSentBadge}
        </span>
      );
    }
    if (status === 'RETRY_SCHEDULED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border border-amber-500/40 bg-amber-950/50 text-amber-300">
          <RefreshCw size={13} />
          {at.waRetryScheduledBadge}
        </span>
      );
    }
    if (status === 'FAILED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border border-red-500/40 bg-red-950/50 text-red-300">
          <XCircle size={13} />
          {at.waFailedBadge}
        </span>
      );
    }
    if (status === 'NOT_CONFIGURED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border border-brand-gold/40 bg-brand-gold/10 text-brand-gold">
          <AlertTriangle size={13} />
          {at.waNotConfiguredBadge}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border border-stone-600/50 bg-stone-900 text-stone-400">
        <Clock size={13} />
        {at.waAwaitingAllotmentBadge}
      </span>
    );
  };

  const renderAllotmentCard = (booking: ShahiDegBooking) => {
    const countdown = formatCountdown(
      booking.allotmentDeadline,
      nowMs,
      at.overdueByTemplate,
      at.timeLeftTemplate
    );
    const draftDate = dateDrafts[booking.bookingId] || '';
    const conflict = draftDate ? dashboard?.bookedDates[draftDate] : undefined;
    const isBusy = actionBusyId === booking.bookingId;

    return (
      <div
        key={booking.bookingId}
        className={`admin-booking-card border p-5 sm:p-6 bg-[#0d0c09] ${
          booking.allotmentStatus === 'OVERDUE' || countdown.isExpired
            ? 'border-red-500/50'
            : countdown.isUrgent
            ? 'border-amber-500/50'
            : 'border-brand-gold/25'
        }`}
      >
        {/* Top Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-brand-gold/15">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span dir="ltr" className="font-mono text-sm font-bold text-brand-gold">
                {booking.bookingId}
              </span>
              <span
                className={`px-2 py-0.5 text-[11px] font-semibold ${uppercaseClass} border border-brand-gold/30 bg-brand-gold/10 text-brand-gold`}
              >
                {booking.degType === 'bari' ? at.bariDegShahi : at.chhotiDegShahi}
              </span>
              <span
                className={`px-2 py-0.5 text-[11px] font-semibold ${uppercaseClass} border border-emerald-500/35 bg-emerald-950/40 text-emerald-300`}
              >
                {at.paymentPrefix} {booking.paymentStatus}
              </span>
              {booking.allotmentStatus === 'OVERDUE' && (
                <span
                  className={`px-2 py-0.5 text-[11px] font-semibold ${uppercaseClass} border border-red-500/50 bg-red-950/60 text-red-300`}
                >
                  {at.badgeOverdue}
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold text-white">{booking.customerName}</h3>
            <p className="text-sm text-stone-300">
              {at.registeredMobileLabel}{' '}
              <span dir="ltr" className="font-mono text-brand-gold inline-block">
                {booking.customerMobile}
              </span>
              {booking.city ? ` · ${booking.city}, ${booking.country}` : ''}
            </p>
          </div>

          {/* Live 24-Hour Countdown Pill */}
          <div
            className={`admin-countdown-box px-3.5 py-2 border ${isUrdu ? 'text-left' : 'text-right'} ${
              countdown.isExpired
                ? 'border-red-500/50 bg-red-950/40 text-red-200'
                : countdown.isUrgent
                ? 'border-amber-500/50 bg-amber-950/40 text-amber-200'
                : 'border-brand-gold/30 bg-[#12100b] text-brand-gold'
            }`}
          >
            <div className={`text-[11px] ${uppercaseClass} opacity-80`}>
              {at.deadlineCardTitle}
            </div>
            <div className="font-mono text-sm font-bold tabular-nums mt-0.5">
              {countdown.text}
            </div>
            <div className="text-[11px] opacity-75 mt-0.5">
              {at.duePrefix} {formatDateTime(booking.allotmentDeadline, language)}
            </div>
          </div>
        </div>

        {/* Booking Details Grid */}
        <div className="admin-details-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 py-4 text-xs border-b border-brand-gold/10">
          <div>
            <span className="text-stone-400 block">{at.amountPaidLabel}</span>
            <span className="text-stone-100 font-semibold text-sm">
              <span dir="ltr">{formatInr(booking.amount)}</span> (
              {booking.contributionMode === 'full' ? at.modeFull : at.modeShared})
            </span>
            {booking.customPackageCode && (
              <span dir="ltr" className="block text-[11px] text-emerald-400 font-mono mt-0.5">
                {booking.customPackageCode}
                {booking.customPackageTitle ? ` · ${booking.customPackageTitle}` : ''}
                {booking.customPackageRatePerHead ? ` · ₹${booking.customPackageRatePerHead}/hd` : ''}
              </span>
            )}
          </div>
          <div>
            <span className="text-stone-400 block">{at.paymentRefLabel}</span>
            <span dir="ltr" className="text-stone-100 font-mono inline-block">
              {booking.paymentReference || '—'}
            </span>
          </div>
          <div>
            <span className="text-stone-400 block">{at.bookedTimestampLabel}</span>
            <span className="text-stone-100">
              {formatDateTime(booking.bookingTimestamp, language)}
            </span>
          </div>
          <div>
            <span className="text-stone-400 block">{at.purposeDuaLabel}</span>
            <span className="text-stone-100">
              {booking.occasion || at.defaultOccasion}
              {booking.duaNames ? ` · ${booking.duaNames.slice(0, 48)}` : ''}
            </span>
          </div>
        </div>

        {booking.allotmentStatus === 'OVERDUE' && (
          <div className="mt-4 px-3.5 py-2.5 border border-red-500/30 bg-red-950/25 text-xs text-red-200 flex items-center gap-2">
            <AlertTriangle size={15} className="shrink-0 text-red-400" />
            <span>
              {at.seniorEscalatedBanner.replace(
                '{time}',
                formatDateTime(booking.overdueEscalatedAt, language)
              )}
            </span>
          </div>
        )}

        {/* Confirm Date Controls */}
        <div className="mt-4 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-5">
            <label
              htmlFor={`date-${booking.bookingId}`}
              className="block text-xs font-semibold text-stone-300 mb-1.5"
            >
              {at.selectDateLabel}
            </label>
            <EasyDatePicker
              id={`date-${booking.bookingId}`}
              min={todayIso}
              value={draftDate}
              onChange={(val) =>
                setDateDrafts((prev) => ({ ...prev, [booking.bookingId]: val }))
              }
              language={language}
              theme="gold"
              presetMode="future"
              showInlinePresets
            />
            {draftDate && conflict && (
              <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1.5">
                <XCircle size={13} className="shrink-0" />
                <span>
                  {at.dateConflictText
                    .replace('{bookingId}', conflict.bookingId)
                    .replace('{customerName}', conflict.customerName)}
                </span>
              </p>
            )}
            {draftDate && !conflict && (
              <p className="mt-1.5 text-xs text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 size={13} className="shrink-0" />
                <span>
                  {at.dateAvailableText.replace(
                    '{date}',
                    formatDateReadable(draftDate, language)
                  )}
                </span>
              </p>
            )}
          </div>

          <div className="lg:col-span-4">
            {draftDate && !conflict && (
              <div className="border border-brand-gold/20 bg-[#12100b] p-3 text-[11px] text-stone-300">
                <div className="text-brand-gold font-semibold mb-1 flex items-center gap-1.5">
                  <MessageSquare size={12} />
                  <span>{at.waTemplatePreviewTitle}</span>
                </div>
                <pre
                  dir="ltr"
                  className="whitespace-pre-wrap font-sans leading-relaxed text-stone-300 text-left"
                >
                  {buildWhatsappPreview(booking.bookingId, draftDate)}
                </pre>
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <button
              type="button"
              disabled={!draftDate || Boolean(conflict) || isBusy}
              onClick={() => handleConfirmAllotDate(booking)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-brand-gold hover:bg-[#e5c158] disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold text-sm transition-colors cursor-pointer"
            >
              <CalendarCheck2 size={16} />
              <span>{isBusy ? at.allottingSendingBtn : at.confirmDateBtn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`shahi-deg-admin-page min-h-screen bg-[#070605] text-stone-100 pt-28 pb-24 px-4 sm:px-6 lg:px-8 min-[1025px]:mt-[100px] ${fontBody}`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Top Bar */}
        <div className="admin-topbar mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-brand-gold/20 pb-5">
          <div className="flex items-center gap-4">
            <Link
              to="/deg-booking"
              className="admin-back-link inline-flex items-center gap-2 text-stone-400 hover:text-brand-gold text-sm transition-colors"
            >
              {isUrdu ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
              <span>{at.backToForm}</span>
            </Link>
          </div>

          {adminToken && (
            <div className="admin-toolbar flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="admin-signed-in text-xs text-stone-400 hidden md:inline">
                {at.signedInAs}{' '}
                <strong dir="ltr" className="text-brand-gold inline-block">
                  {adminEmailDisplay}
                </strong>
                {dashboard?.serverTime && (
                  <span className="text-stone-500 ms-2">
                    · {at.lastSyncedLabel} {formatDateTime(dashboard.serverTime, language)}
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => void loadDashboard()}
                disabled={loadingDashboard}
                className="admin-toolbar-btn inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-600 hover:border-brand-gold text-xs text-stone-200 hover:text-brand-gold transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={13} className={loadingDashboard ? 'animate-spin' : ''} />
                <span>{loadingDashboard ? at.refreshingBtn : at.refreshBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={actionBusyId === 'test-email'}
                className="admin-toolbar-btn inline-flex items-center gap-1.5 px-3 py-1.5 border border-emerald-500/40 hover:border-emerald-400 text-xs text-emerald-300 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Mail size={13} />
                <span>
                  {actionBusyId === 'test-email' ? at.sendingLabel : at.testEmailBtn}
                </span>
              </button>
              <button
                type="button"
                onClick={handleRunSweep}
                disabled={actionBusyId === 'sweep'}
                className="admin-toolbar-btn inline-flex items-center gap-1.5 px-3 py-1.5 border border-brand-gold/30 hover:border-brand-gold text-xs text-brand-gold transition-colors cursor-pointer disabled:opacity-50"
              >
                <Clock size={13} className={actionBusyId === 'sweep' ? 'animate-spin' : ''} />
                <span>{at.checkDeadlinesBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="admin-toolbar-btn inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-700 hover:border-red-500/60 text-xs text-stone-300 hover:text-red-300 transition-colors cursor-pointer"
              >
                <LogOut size={13} />
                <span>{at.signOutBtn}</span>
              </button>
            </div>
          )}
        </div>

        {/* Header */}
        <header className="admin-header mb-8">
          <div
            className={`admin-header-kicker flex items-center gap-2 text-xs ${
              isUrdu || isHindi ? 'tracking-normal' : 'uppercase tracking-[0.22em]'
            } text-brand-gold mb-2`}
          >
            <Flame size={14} />
            <span>{at.headerKicker}</span>
          </div>
          <h1 className={`${fontHeading} text-3xl sm:text-4xl font-bold text-brand-gold leading-snug`}>
            {at.pageTitle}
          </h1>
          <p className="text-stone-400 text-sm mt-2 max-w-3xl leading-relaxed">
            {at.pageSubtitle}
          </p>
        </header>

        {/* Auth Gate */}
        {!adminToken ? (
          <div className="admin-auth-card max-w-md mx-auto border border-brand-gold/30 bg-[#0d0c09] p-7 sm:p-8 mt-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="admin-auth-icon w-10 h-10 border border-brand-gold/40 bg-brand-gold/10 flex items-center justify-center text-brand-gold shrink-0">
                <Lock size={18} />
              </div>
              <div>
                <h2 className={`${fontHeading} text-xl font-bold text-white`}>
                  {setupRequired ? at.setupTitle : at.signInTitle}
                </h2>
                <p className="text-xs text-stone-400">
                  {setupRequired ? at.setupSubtitle : at.signInSubtitle}
                </p>
              </div>
            </div>

            {!authStatusLoaded ? (
              <p className="text-sm text-stone-400 py-6 text-center">{at.checkingStatus}</p>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div>
                  <label htmlFor="admin-email" className="block text-xs text-stone-300 mb-1.5">
                    {at.adminEmailLabel}
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    dir="ltr"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="admin@maulaigrowhfoundation.com"
                    className="w-full bg-[#070605] border border-brand-gold/25 focus:border-brand-gold focus:outline-none px-3.5 py-2.5 text-sm text-stone-100"
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="block text-xs text-stone-300 mb-1.5">
                    {setupRequired ? at.setupPasswordLabel : at.signInPasswordLabel}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    dir="ltr"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-[#070605] border border-brand-gold/25 focus:border-brand-gold focus:outline-none px-3.5 py-2.5 text-sm text-stone-100"
                  />
                </div>

                {authError && (
                  <div className="p-3 border border-red-500/40 bg-red-950/40 text-xs text-red-200">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 bg-brand-gold hover:bg-[#e5c158] text-black font-bold text-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {authLoading
                    ? at.verifyingBtn
                    : setupRequired
                    ? at.initAdminBtn
                    : at.signInBtn}
                </button>
              </form>
            )}
          </div>
        ) : (
          <>
            {/* Feedback Banner */}
            {feedbackBanner && (
              <div
                className={`admin-banner mb-6 p-4 border text-sm flex items-start justify-between gap-4 ${
                  feedbackBanner.type === 'success'
                    ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                    : feedbackBanner.type === 'warning'
                    ? 'border-amber-500/40 bg-amber-950/35 text-amber-200'
                    : 'border-red-500/40 bg-red-950/35 text-red-200'
                }`}
              >
                <span>{feedbackBanner.text}</span>
                <button
                  type="button"
                  onClick={() => setFeedbackBanner(null)}
                  className="text-xs underline shrink-0 cursor-pointer"
                >
                  {at.dismissBtn}
                </button>
              </div>
            )}

            {/* Integration Readiness Strip */}
            {dashboard && !dashboard.integrationStatus.mailerConfigured && (
              <div className="admin-banner mb-4 p-4 border border-amber-500/40 bg-amber-950/25 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Mail size={16} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-amber-300">{at.emailSetupTitle}</strong>{' '}
                    {at.emailSetupPrefix}{' '}
                    <code dir="ltr" className="text-brand-gold">
                      SMTP_HOST
                    </code>
                    ,{' '}
                    <code dir="ltr" className="text-brand-gold">
                      SMTP_USER
                    </code>
                    ,{' '}
                    <code dir="ltr" className="text-brand-gold">
                      SMTP_PASS
                    </code>{' '}
                    {at.emailSetupMiddle} <strong>{at.testEmailBtn}</strong> {at.emailSetupSuffix}{' '}
                    <span dir="ltr" className="font-mono text-white inline-block">
                      {dashboard.integrationStatus.adminEmail || at.yourAdminInbox}
                    </span>
                    .
                  </span>
                </div>
              </div>
            )}

            {dashboard && !dashboard.integrationStatus.whatsappConfigured && (
              <div className="admin-banner mb-6 p-4 border border-brand-gold/30 bg-[#12100b] text-xs text-stone-300 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck size={16} className="text-brand-gold shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-brand-gold">{at.whatsappSetupTitle}</strong>{' '}
                    {at.whatsappSetupPrefix}{' '}
                    <code dir="ltr" className="text-brand-gold">
                      WHATSAPP_PHONE_NUMBER_ID
                    </code>{' '}
                    &amp;{' '}
                    <code dir="ltr" className="text-brand-gold">
                      WHATSAPP_ACCESS_TOKEN
                    </code>{' '}
                    {at.whatsappSetupSuffix}
                  </span>
                </div>
              </div>
            )}

            {/* KPI Overview Cards (clickable shortcuts to each tab) */}
            <div className="admin-kpi-grid grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
              <button
                type="button"
                onClick={() => setActiveTab('pending')}
                className={`admin-kpi-card border border-brand-gold/25 hover:border-brand-gold bg-[#0d0c09] p-4 ${isUrdu ? 'text-right' : 'text-left'} transition-colors cursor-pointer ${activeTab === 'pending' ? 'admin-kpi-card-active' : ''}`}
              >
                <div className="text-xs text-stone-400">{at.kpiPendingTitle}</div>
                <div className="text-2xl font-bold text-brand-gold tabular-nums mt-1">
                  {dashboard?.stats.pendingCount ?? 0}
                </div>
                <div className="text-[11px] text-stone-500 mt-0.5">{at.kpiPendingSub}</div>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('offlineCash')}
                className={`admin-kpi-card border border-amber-500/35 hover:border-amber-400 bg-[#0d0c09] p-4 ${isUrdu ? 'text-right' : 'text-left'} transition-colors cursor-pointer ${activeTab === 'offlineCash' ? 'admin-kpi-card-active' : ''}`}
              >
                <div className="text-xs text-stone-400">{at.kpiOfflineCashTitle}</div>
                <div className="text-2xl font-bold text-amber-300 tabular-nums mt-1">
                  {dashboard?.stats.offlineCashPendingCount ?? 0}
                </div>
                <div className="text-[11px] text-stone-500 mt-0.5">
                  {at.kpiOfflineCashVerifiedPrefix} {dashboard?.stats.offlineCashVerifiedCount ?? 0}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('overdue')}
                className={`admin-kpi-card border border-red-500/35 hover:border-red-400 bg-[#0d0c09] p-4 ${isUrdu ? 'text-right' : 'text-left'} transition-colors cursor-pointer ${activeTab === 'overdue' ? 'admin-kpi-card-active' : ''}`}
              >
                <div className="text-xs text-stone-400">{at.kpiOverdueTitle}</div>
                <div className="text-2xl font-bold text-red-400 tabular-nums mt-1">
                  {dashboard?.stats.overdueCount ?? 0}
                </div>
                <div className="text-[11px] text-red-300/70 mt-0.5">{at.kpiOverdueSub}</div>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('allotted')}
                className={`admin-kpi-card border border-emerald-500/30 hover:border-emerald-400 bg-[#0d0c09] p-4 ${isUrdu ? 'text-right' : 'text-left'} transition-colors cursor-pointer ${activeTab === 'allotted' ? 'admin-kpi-card-active' : ''}`}
              >
                <div className="text-xs text-stone-400">{at.kpiAllottedTitle}</div>
                <div className="text-2xl font-bold text-emerald-400 tabular-nums mt-1">
                  {dashboard?.stats.allottedCount ?? 0}
                </div>
                <div className="text-[11px] text-stone-500 mt-0.5">{at.kpiAllottedSub}</div>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('whatsapp')}
                className={`admin-kpi-card border border-brand-gold/20 hover:border-brand-gold/60 bg-[#0d0c09] p-4 ${isUrdu ? 'text-right' : 'text-left'} transition-colors cursor-pointer ${activeTab === 'whatsapp' ? 'admin-kpi-card-active' : ''}`}
              >
                <div className="text-xs text-stone-400">{at.kpiWhatsappTitle}</div>
                <div className="text-2xl font-bold text-white tabular-nums mt-1">
                  {dashboard?.stats.whatsappSentCount ?? 0}
                </div>
                <div className="text-[11px] text-stone-500 mt-0.5">
                  {at.kpiWhatsappSub} {dashboard?.stats.whatsappFailedCount ?? 0}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('alerts')}
                className={`admin-kpi-card border border-brand-gold/20 hover:border-amber-400/60 bg-[#0d0c09] p-4 ${isUrdu ? 'text-right' : 'text-left'} transition-colors cursor-pointer ${activeTab === 'alerts' ? 'admin-kpi-card-active' : ''}`}
              >
                <div className="text-xs text-stone-400">{at.kpiAlertsTitle}</div>
                <div className="text-2xl font-bold text-amber-300 tabular-nums mt-1">
                  {dashboard?.stats.unacknowledgedAlerts ?? 0}
                </div>
                <div className="text-[11px] text-stone-500 mt-0.5">{at.kpiAlertsSub}</div>
              </button>
            </div>

            {/* Section Tabs */}
            <div className="admin-tabs-bar flex flex-wrap gap-2 border-b border-brand-gold/20 pb-3 mb-6">
              {(
                [
                  {
                    id: 'pending',
                    label: `${at.tabPending} (${dashboard?.stats.pendingCount ?? 0})`,
                    icon: Clock,
                  },
                  {
                    id: 'offlineCash',
                    label: `${at.tabOfflineCash} (${dashboard?.stats.offlineCashPendingCount ?? 0} ${at.offlineCashPendingWord})`,
                    icon: Banknote,
                  },
                  {
                    id: 'overdue',
                    label: `${at.tabOverdue} (${dashboard?.stats.overdueCount ?? 0})`,
                    icon: AlertTriangle,
                  },
                  {
                    id: 'allotted',
                    label: `${at.tabAllotted} (${dashboard?.stats.allottedCount ?? 0})`,
                    icon: CalendarCheck2,
                  },
                  {
                    id: 'customPackages',
                    label: `${
                      isUrdu
                        ? 'کسٹم پیکیجز'
                        : isHindi
                        ? 'कस्टम पैकेज'
                        : 'Custom Packages'
                    } (${dashboard?.stats.activeCustomPackagesCount ?? 0})`,
                    icon: Package,
                  },
                  {
                    id: 'whatsapp',
                    label: at.tabWhatsapp,
                    icon: Send,
                  },
                  {
                    id: 'alerts',
                    label: `${at.tabAlerts} (${dashboard?.stats.unacknowledgedAlerts ?? 0})`,
                    icon: Bell,
                  },
                  {
                    id: 'history',
                    label: at.tabHistory,
                    icon: History,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`admin-tab-btn inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-brand-gold text-black border-brand-gold'
                        : 'bg-[#0d0c09] text-stone-300 border-brand-gold/20 hover:border-brand-gold/50'
                    }`}
                  >
                    <Icon size={15} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {loadingDashboard && !dashboard ? (
              <div className="border border-brand-gold/20 bg-[#0d0c09] p-12 text-center text-stone-400 text-sm">
                {at.loadingBookings}
              </div>
            ) : (
              <>
                {/* TAB 1: PENDING DATE ALLOTMENT */}
                {activeTab === 'pending' && (
                  <div className="space-y-4">
                    {pendingBookings.length === 0 ? (
                      <div className="border border-brand-gold/20 bg-[#0d0c09] p-10 text-center">
                        <CheckCircle2 size={28} className="mx-auto text-brand-gold mb-3" />
                        <p className="text-stone-200 font-semibold">{at.emptyPendingTitle}</p>
                        <p className="text-xs text-stone-400 mt-1">{at.emptyPendingSub}</p>
                      </div>
                    ) : (
                      pendingBookings.map(renderAllotmentCard)
                    )}
                  </div>
                )}

                {/* TAB 1B: OFFLINE CASH BOOKINGS & STAFF VERIFICATION */}
                {activeTab === 'offlineCash' && (
                  <div className="space-y-5">
                    {/* Foundation Address Banner, Search & Status Filters */}
                    <div className="admin-cash-toolbar border border-brand-gold/25 bg-[#0d0c09] p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className={`flex items-center gap-1.5 text-xs font-bold ${uppercaseClass} text-brand-gold`}>
                            <MapPin size={14} />
                            <span>{at.cashDeskAddressTitle}</span>
                          </div>
                          <p className="text-xs sm:text-sm text-stone-200">
                            {dashboard?.foundationAddress ||
                              'Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, India'}
                          </p>
                          {dashboard?.foundationMapsUrl && (
                            <a
                              href={dashboard.foundationMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-brand-gold hover:underline"
                            >
                              <span>{at.openGoogleMaps}</span>
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>

                        <div className="admin-filter-pills flex flex-wrap gap-2">
                          {(
                            [
                              {
                                id: 'all',
                                label: `${at.filterAll} (${dashboard?.stats.offlineCashTotalCount ?? 0})`,
                              },
                              {
                                id: 'pending',
                                label: `${at.filterPending} (${dashboard?.stats.offlineCashPendingCount ?? 0})`,
                              },
                              {
                                id: 'verified',
                                label: `${at.filterVerified} (${dashboard?.stats.offlineCashVerifiedCount ?? 0})`,
                              },
                              {
                                id: 'cancelled',
                                label: `${at.filterCancelled} (${dashboard?.stats.offlineCashCancelledCount ?? 0})`,
                              },
                            ] as const
                          ).map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setCashFilter(f.id)}
                              className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                                cashFilter === f.id
                                  ? 'bg-brand-gold text-black border-brand-gold'
                                  : 'bg-[#070605] text-stone-300 border-brand-gold/25 hover:border-brand-gold/60'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="relative max-w-md">
                        <Search
                          size={15}
                          className={`absolute ${
                            isUrdu ? 'right-3' : 'left-3'
                          } top-1/2 -translate-y-1/2 text-stone-500`}
                        />
                        <input
                          type="text"
                          value={cashSearchQuery}
                          onChange={(e) => setCashSearchQuery(e.target.value)}
                          placeholder={at.cashSearchPlaceholder}
                          className={`w-full bg-[#070605] border border-brand-gold/25 focus:border-brand-gold focus:outline-none ${
                            isUrdu ? 'pr-9 pl-3' : 'pl-9 pr-3'
                          } py-2 text-xs text-stone-100`}
                        />
                      </div>
                    </div>

                    {offlineCashBookings.length === 0 ? (
                      <div className="border border-brand-gold/20 bg-[#0d0c09] p-10 text-center">
                        <Banknote size={28} className="mx-auto text-brand-gold mb-3" />
                        <p className="text-stone-200 font-semibold">{at.emptyOfflineCashTitle}</p>
                        <p className="text-xs text-stone-400 mt-1">{at.emptyOfflineCashSub}</p>
                      </div>
                    ) : (
                      offlineCashBookings.map((cb) => {
                        const isCancelledCash = Boolean(cb.isCancelled || cb.paymentStatus === 'CANCELLED');
                        const isPendingCash =
                          !isCancelledCash &&
                          cb.paymentStatus === 'OFFLINE_PAYMENT_PENDING' &&
                          cb.cashVerificationStatus === 'PENDING';
                        const visitDraft =
                          visitDateDrafts[cb.bookingId] ?? cb.cashPaymentVisitDate;
                        const verifyDraft = getCashVerifyDraft(cb);
                        const waWebUrl = buildSafeWhatsappWebUrl(
                          cb.customerMobile,
                          isPendingCash
                            ? cb.whatsappBookingMessageText || ''
                            : cb.whatsappPaidMessageText || cb.whatsappBookingMessageText || ''
                        );

                        return (
                          <div
                            key={cb.bookingId}
                            className={`admin-cash-card border p-5 sm:p-6 space-y-5 ${
                              isCancelledCash
                                ? 'border-stone-700/70 bg-[#0a0908] opacity-85'
                                : isPendingCash
                                ? 'border-amber-500/40 bg-[#0f0d09]'
                                : 'border-emerald-500/35 bg-[#0b100d]'
                            }`}
                          >
                            {/* Top Row: Booking ID, Status Badges, Expected Amount */}
                            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-gold/15 pb-4">
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    dir="ltr"
                                    className="font-mono text-sm sm:text-base font-bold text-brand-gold"
                                  >
                                    {cb.bookingId}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 text-[11px] font-bold border ${
                                      isCancelledCash
                                        ? 'border-red-500/40 bg-red-950/40 text-red-300'
                                        : isPendingCash
                                        ? 'border-amber-500/50 bg-amber-950/50 text-amber-300'
                                        : 'border-emerald-500/50 bg-emerald-950/50 text-emerald-300'
                                    }`}
                                  >
                                    {isCancelledCash ? at.cancelledBadge : cb.paymentStatus}
                                  </span>
                                  {!isCancelledCash && (
                                    <span
                                      className={`px-2 py-0.5 text-[11px] font-semibold border ${
                                        cb.cashVerificationStatus === 'VERIFIED'
                                          ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                                          : 'border-stone-600 bg-stone-900 text-stone-300'
                                      }`}
                                    >
                                      {at.cashStatusPrefix} {cb.cashVerificationStatus}
                                    </span>
                                  )}
                                  {(cb.degType === 'bari' || cb.degType === 'chhoti') && (
                                    <span className="px-2 py-0.5 text-[11px] font-semibold border border-brand-gold/40 bg-brand-gold/10 text-brand-gold">
                                      {at.shahiDegBadge}
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-base font-bold text-white">
                                  {cb.degDisplayLabel} · {at.qtyPrefix} {cb.quantity}
                                </h3>
                                <p className="text-xs text-stone-400">
                                  {at.registeredPrefix} {formatDateTime(cb.createdAt, language)}
                                </p>
                              </div>

                              <div className="text-start sm:text-end">
                                <div className="text-[11px] text-stone-400">
                                  {isPendingCash || isCancelledCash
                                    ? at.expectedCashLabel
                                    : at.verifiedCashLabel}
                                </div>
                                <div
                                  dir="ltr"
                                  className="text-xl font-bold text-brand-gold tabular-nums"
                                >
                                  {formatInr(
                                    cb.cashAmountReceived !== null
                                      ? cb.cashAmountReceived
                                      : cb.expectedAmount
                                  )}
                                </div>
                                {cb.customPackageCode && (
                                  <div
                                    dir="ltr"
                                    className="text-[11px] font-mono text-emerald-400 mt-0.5"
                                  >
                                    {cb.customPackageCode}
                                    {cb.customPackageTitle ? ` · ${cb.customPackageTitle}` : ''}
                                    {cb.customPackageRatePerHead
                                      ? ` · ₹${cb.customPackageRatePerHead}/hd`
                                      : ''}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Customer, Planned Visit Date, and Foundation Address Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                              <div className="bg-[#090806] border border-brand-gold/15 p-3.5 space-y-1">
                                <div className={`text-[11px] ${uppercaseClass} text-stone-400`}>
                                  {at.customerDetailsTitle}
                                </div>
                                <div className="font-semibold text-white">{cb.customerName}</div>
                                <div dir="ltr" className="font-mono text-stone-300 text-xs">
                                  {cb.customerMobile}
                                </div>
                                {cb.customerEmail && (
                                  <div dir="ltr" className="text-stone-400 text-xs break-all">
                                    {cb.customerEmail}
                                  </div>
                                )}
                                {(cb.city || cb.country) && (
                                  <div className="text-stone-400 text-xs">
                                    {[cb.city, cb.country].filter(Boolean).join(', ')}
                                  </div>
                                )}
                              </div>

                              <div className="bg-[#090806] border border-brand-gold/15 p-3.5 space-y-2">
                                <div className={`text-[11px] ${uppercaseClass} text-brand-gold`}>
                                  {at.plannedVisitDateTitle}
                                </div>
                                <div className="font-bold text-white flex items-center gap-1.5">
                                  <Calendar size={14} className="text-brand-gold shrink-0" />
                                  <span>{formatDateReadable(cb.cashPaymentVisitDate, language)}</span>
                                </div>
                                <div dir="ltr" className="text-[11px] font-mono text-stone-400">
                                  {cb.cashPaymentVisitDate}
                                </div>
                                <p className="text-[11px] text-stone-500">
                                  {at.visitDateDisclaimer}
                                </p>

                                {isPendingCash && (
                                  <div className="pt-2 border-t border-brand-gold/15 flex flex-wrap items-center gap-2">
                                    <div className="min-w-[200px] flex-1">
                                      <EasyDatePicker
                                        min={todayIso}
                                        value={visitDraft}
                                        onChange={(val) =>
                                          setVisitDateDrafts((prev) => ({
                                            ...prev,
                                            [cb.bookingId]: val,
                                          }))
                                        }
                                        language={language}
                                        theme="gold"
                                        presetMode="future"
                                        size="sm"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      disabled={
                                        actionBusyId === `visit-${cb.bookingId}` ||
                                        visitDraft === cb.cashPaymentVisitDate
                                      }
                                      onClick={() => handleUpdateVisitDate(cb)}
                                      className="px-2.5 py-1.5 border border-brand-gold/40 text-brand-gold hover:bg-brand-gold hover:text-black text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40"
                                    >
                                      {actionBusyId === `visit-${cb.bookingId}`
                                        ? at.savingLabel
                                        : at.updateVisitDateBtn}
                                    </button>
                                  </div>
                                )}
                              </div>

                              <div className="bg-[#090806] border border-brand-gold/15 p-3.5 space-y-1.5">
                                <div className={`text-[11px] ${uppercaseClass} text-stone-400`}>
                                  {at.foundationAddressNotesTitle}
                                </div>
                                <p className="text-xs text-stone-200 leading-snug">
                                  {cb.foundationAddress}
                                </p>
                                <a
                                  href={cb.foundationMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-brand-gold hover:underline"
                                >
                                  <span>{at.openGoogleMaps}</span>
                                  <ExternalLink size={11} />
                                </a>
                                {cb.occasion && (
                                  <div className="text-xs text-stone-400 pt-1">
                                    {at.occasionLabel}{' '}
                                    <span className="text-stone-200">{cb.occasion}</span>
                                  </div>
                                )}
                                {cb.duaNames && (
                                  <div className="text-xs text-stone-400">
                                    {at.duaNamesLabel}{' '}
                                    <span className="text-stone-200">{cb.duaNames}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Cash Verification Form (Pending) OR Cancelled Summary OR Verified Summary (Paid) */}
                            {isCancelledCash ? (
                              <div className="border-t border-red-500/25 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                                <div className="space-y-1">
                                  <div className="text-red-300 font-semibold flex items-center gap-1.5">
                                    <Ban size={14} />
                                    <span>{at.cancelledBadge}</span>
                                  </div>
                                  <div className="text-stone-400">
                                    {at.cancelledByInline}{' '}
                                    <span className="text-stone-200">{cb.cancelledBy || at.defaultAdminName}</span>{' '}
                                    · {formatDateTime(cb.cancelledAt || null, language)}
                                  </div>
                                  {cb.cancellationReason && (
                                    <div className="text-stone-400">
                                      {at.noteInline}{' '}
                                      <span className="text-stone-200">{cb.cancellationReason}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : isPendingCash ? (
                              <div className="border-t border-amber-500/25 pt-4 space-y-3">
                                <div className={`text-xs font-bold ${uppercaseClass} text-brand-gold`}>
                                  {at.staffVerifyHeading}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                  <div>
                                    <label className="block text-[11px] text-stone-400 mb-1">
                                      {at.actualAmountLabel}
                                    </label>
                                    <input
                                      type="number"
                                      min={1}
                                      step={1}
                                      dir="ltr"
                                      value={verifyDraft.amountReceived}
                                      onChange={(e) =>
                                        updateCashVerifyDraft(cb, {
                                          amountReceived: e.target.value,
                                        })
                                      }
                                      className="w-full bg-[#070605] border border-brand-gold/30 px-3 py-2 text-xs text-stone-100"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] text-stone-400 mb-1">
                                      {at.receiptNumberLabel}
                                    </label>
                                    <input
                                      type="text"
                                      dir="ltr"
                                      placeholder={at.receiptNumberPlaceholder}
                                      value={verifyDraft.receiptNumber}
                                      onChange={(e) =>
                                        updateCashVerifyDraft(cb, {
                                          receiptNumber: e.target.value.toUpperCase(),
                                        })
                                      }
                                      className="w-full bg-[#070605] border border-brand-gold/30 px-3 py-2 text-xs text-stone-100 font-mono"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] text-stone-400 mb-1">
                                      {at.paymentDateTimeLabel}
                                    </label>
                                    <EasyDateTimePicker
                                      value={verifyDraft.paymentDateTime}
                                      onChange={(val) =>
                                        updateCashVerifyDraft(cb, {
                                          paymentDateTime: val,
                                        })
                                      }
                                      language={language}
                                      theme="gold"
                                      size="sm"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] text-stone-400 mb-1">
                                      {at.staffNoteLabel}
                                    </label>
                                    <input
                                      type="text"
                                      placeholder={at.staffNotePlaceholder}
                                      value={verifyDraft.notes}
                                      onChange={(e) =>
                                        updateCashVerifyDraft(cb, { notes: e.target.value })
                                      }
                                      className="w-full bg-[#070605] border border-brand-gold/30 px-3 py-2 text-xs text-stone-100"
                                    />
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                  <p className="text-[11px] text-stone-400 max-w-xl">
                                    {cb.degType === 'bari' || cb.degType === 'chhoti'
                                      ? at.verifyHelpShahi
                                      : at.verifyHelpNormal}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={actionBusyId === `slip-${cb.bookingId}`}
                                      onClick={() => handleDownloadOfflineCashSlipPdf(cb)}
                                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-brand-gold/35 text-brand-gold hover:bg-brand-gold hover:text-black font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                      <FileText size={13} />
                                      <span>
                                        {actionBusyId === `slip-${cb.bookingId}`
                                          ? at.generatingPdfBtn
                                          : at.downloadBookingSlipBtn}
                                      </span>
                                    </button>
                                    {waWebUrl && (
                                      <a
                                        href={waWebUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-2 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-black font-semibold text-xs transition-colors"
                                      >
                                        <MessageSquare size={13} />
                                        <span>{at.openWhatsappWebBtn}</span>
                                      </a>
                                    )}
                                    <button
                                      type="button"
                                      disabled={actionBusyId === `verify-${cb.bookingId}`}
                                      onClick={() => handleVerifyOfflineCash(cb)}
                                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-gold hover:bg-[#e5c158] text-black font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                      <CheckCircle2 size={15} />
                                      <span>
                                        {actionBusyId === `verify-${cb.bookingId}`
                                          ? at.verifyingCashBtn
                                          : at.verifyCashBtn}
                                      </span>
                                    </button>
                                  </div>
                                </div>

                                {/* Inline Safe Cancel Control */}
                                <div className="pt-2 border-t border-stone-800 flex flex-wrap items-center justify-end gap-2">
                                  {cancelConfirmId === cb.bookingId ? (
                                    <>
                                      <input
                                        type="text"
                                        value={cancelReasonDraft}
                                        onChange={(e) => setCancelReasonDraft(e.target.value)}
                                        placeholder={at.cancelReasonPlaceholder}
                                        className="bg-[#070605] border border-red-500/40 px-2.5 py-1.5 text-xs text-stone-100 w-64"
                                      />
                                      <button
                                        type="button"
                                        disabled={actionBusyId === `cancel-${cb.bookingId}`}
                                        onClick={() => handleCancelOfflineCash(cb)}
                                        className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                                      >
                                        {at.confirmCancelBtn}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setCancelConfirmId('');
                                          setCancelReasonDraft('');
                                        }}
                                        className="px-3 py-1.5 border border-stone-600 text-stone-300 hover:text-white text-xs cursor-pointer"
                                      >
                                        {at.keepBookingBtn}
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCancelConfirmId(cb.bookingId);
                                        setCancelReasonDraft('');
                                      }}
                                      className="inline-flex items-center gap-1 text-[11px] text-red-400/80 hover:text-red-300 cursor-pointer"
                                    >
                                      <Ban size={12} />
                                      <span>{at.cancelBookingBtn}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="border-t border-emerald-500/25 pt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                                <div className="space-y-1">
                                  <div className="text-emerald-300 font-semibold">
                                    {at.verifiedPaidPrefix} · {at.receiptInline}{' '}
                                    <span dir="ltr" className="font-mono text-white">
                                      {cb.cashReceiptNumber}
                                    </span>
                                  </div>
                                  <div className="text-stone-400">
                                    {at.verifiedByInline} {cb.cashVerifiedBy || at.defaultAdminName} ·{' '}
                                    {formatDateTime(cb.cashVerifiedAt, language)} · {at.paymentTimeInline}{' '}
                                    {formatDateTime(cb.cashPaymentDateTime, language)}
                                  </div>
                                  <div className="text-stone-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <span>
                                      {at.pdfEmailInline}{' '}
                                      <strong className="text-stone-200">{cb.emailReceiptStatus}</strong>
                                    </span>
                                    <span>·</span>
                                    <span>
                                      {at.whatsappPaidInline}{' '}
                                      <strong className="text-stone-200">{cb.whatsappPaidStatus}</strong>
                                    </span>
                                    {cb.shahiDegBookingId && (
                                      <>
                                        <span>·</span>
                                        <span>
                                          {at.shahiQueueInline}{' '}
                                          <span dir="ltr" className="font-mono text-brand-gold">
                                            {cb.shahiDegBookingId}
                                          </span>
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  {cb.cashVerificationNotes && (
                                    <div className="text-stone-400">
                                      {at.noteInline}{' '}
                                      <span className="text-stone-200">{cb.cashVerificationNotes}</span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  {cb.shahiDegBookingId && (
                                    <button
                                      type="button"
                                      onClick={() => setActiveTab('pending')}
                                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-amber-500/50 text-amber-300 hover:bg-amber-500 hover:text-black font-semibold text-xs transition-colors cursor-pointer"
                                    >
                                      <CalendarCheck2 size={13} />
                                      <span>{at.goToPendingAllotmentBtn}</span>
                                    </button>
                                  )}
                                  {cb.customerEmail && (
                                    <button
                                      type="button"
                                      disabled={actionBusyId === `resend-cash-${cb.bookingId}`}
                                      onClick={() => handleResendOfflineCashReceiptEmail(cb)}
                                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-black font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                      <Mail size={13} />
                                      <span>
                                        {actionBusyId === `resend-cash-${cb.bookingId}`
                                          ? at.sendingLabel
                                          : at.resendReceiptEmailBtn}
                                      </span>
                                    </button>
                                  )}
                                  {waWebUrl && (
                                    <a
                                      href={waWebUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-black font-semibold text-xs transition-colors"
                                    >
                                      <MessageSquare size={13} />
                                      <span>{at.openWhatsappWebBtn}</span>
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    disabled={actionBusyId === `pdf-${cb.bookingId}`}
                                    onClick={() => handleDownloadOfflineCashPdf(cb)}
                                    className="inline-flex items-center gap-2 px-4 py-2 border border-brand-gold/50 text-brand-gold hover:bg-brand-gold hover:text-black font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    <Download size={14} />
                                    <span>
                                      {actionBusyId === `pdf-${cb.bookingId}`
                                        ? at.generatingPdfBtn
                                        : at.downloadOfficialPdfBtn}
                                    </span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* TAB 2: OVERDUE BOOKINGS */}
                {activeTab === 'overdue' && (
                  <div className="space-y-4">
                    {overdueBookings.length === 0 ? (
                      <div className="border border-brand-gold/20 bg-[#0d0c09] p-10 text-center">
                        <ShieldCheck size={28} className="mx-auto text-emerald-400 mb-3" />
                        <p className="text-stone-200 font-semibold">{at.emptyOverdueTitle}</p>
                        <p className="text-xs text-stone-400 mt-1">{at.emptyOverdueSub}</p>
                      </div>
                    ) : (
                      overdueBookings.map(renderAllotmentCard)
                    )}
                  </div>
                )}

                {/* TAB 3: ALLOTTED DATES + AVAILABILITY CHECKER */}
                {activeTab === 'allotted' && (
                  <div className="space-y-6">
                    {/* Quick Date Availability Checker */}
                    <div className="admin-date-checker border border-brand-gold/20 bg-[#0d0c09] p-5 flex flex-wrap items-end gap-4">
                      <div>
                        <label
                          htmlFor="quick-date-check"
                          className="block text-xs text-stone-300 font-semibold mb-1.5"
                        >
                          {at.quickDateCheckLabel}
                        </label>
                        <EasyDatePicker
                          id="quick-date-check"
                          min={todayIso}
                          value={checkDateValue}
                          onChange={(val) => setCheckDateValue(val)}
                          language={language}
                          theme="gold"
                          presetMode="future"
                          showInlinePresets
                          className="min-w-[240px]"
                        />
                      </div>
                      {checkDateValue && (
                        <div className="text-sm pb-1">
                          {liveDateCheck.loading ? (
                            <span className="text-stone-400">{at.checkingDateLabel}</span>
                          ) : liveDateCheck.error ? (
                            <span className="text-red-400 font-medium">{liveDateCheck.error}</span>
                          ) : liveDateCheck.conflict || dashboard?.bookedDates[checkDateValue] ? (
                            <span className="text-red-400 font-medium">
                              {at.quickDateBookedBy
                                .replace(
                                  '{bookingId}',
                                  (liveDateCheck.conflict || dashboard!.bookedDates[checkDateValue])
                                    .bookingId
                                )
                                .replace(
                                  '{customerName}',
                                  (liveDateCheck.conflict || dashboard!.bookedDates[checkDateValue])
                                    .customerName
                                )
                                .replace(
                                  '{degTitle}',
                                  (liveDateCheck.conflict || dashboard!.bookedDates[checkDateValue])
                                    .degTitle
                                )}
                            </span>
                          ) : (
                            <span className="text-emerald-400 font-medium">
                              {at.quickDateOpen.replace(
                                '{date}',
                                formatDateReadable(checkDateValue, language)
                              )}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {allottedBookings.length === 0 ? (
                      <div className="admin-empty-card border border-brand-gold/20 bg-[#0d0c09] p-10 text-center text-stone-400 text-sm">
                        {at.emptyAllotted}
                      </div>
                    ) : (
                      <div className="admin-table-wrap overflow-x-auto border border-brand-gold/20 bg-[#0d0c09]">
                        <table
                          className={`w-full ${isUrdu ? 'text-right' : 'text-left'} text-xs sm:text-sm`}
                        >
                          <thead
                            className={`border-b border-brand-gold/20 bg-[#12100b] text-stone-400 ${uppercaseClass} text-[11px]`}
                          >
                            <tr>
                              <th className="px-4 py-3">{at.colConfirmedDate}</th>
                              <th className="px-4 py-3">{at.colBookingId}</th>
                              <th className="px-4 py-3">{at.colShahiDeg}</th>
                              <th className="px-4 py-3">{at.colCustomerMobile}</th>
                              <th className="px-4 py-3">{at.colAllottedBy}</th>
                              <th className="px-4 py-3">{at.colWhatsappStatus}</th>
                              <th className={`px-4 py-3 ${isUrdu ? 'text-left' : 'text-right'}`}>
                                {at.colAction}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-brand-gold/10">
                            {allottedBookings.map((b) => (
                              <tr key={b.bookingId} className="hover:bg-white/[0.02]">
                                <td className="px-4 py-3.5 font-semibold text-brand-gold whitespace-nowrap">
                                  <div className="flex items-center gap-1.5">
                                    <Calendar size={14} />
                                    <span>
                                      {b.allottedDate
                                        ? formatDateReadable(b.allottedDate, language)
                                        : b.allottedDateFormatted}
                                    </span>
                                  </div>
                                  <div dir="ltr" className="text-[11px] font-mono text-stone-500">
                                    {b.allottedDate}
                                  </div>
                                </td>
                                <td dir="ltr" className="px-4 py-3.5 font-mono text-xs text-stone-200">
                                  {b.bookingId}
                                </td>
                                <td className="px-4 py-3.5 text-stone-200">
                                  {b.degType === 'bari' ? at.bariDegShort : at.chhotiDegShort}
                                  <div dir="ltr" className="text-[11px] text-stone-400">
                                    {formatInr(b.amount)}
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="text-white font-medium">{b.customerName}</div>
                                  <div dir="ltr" className="text-xs font-mono text-stone-400">
                                    {b.customerMobile}
                                  </div>
                                </td>
                                <td className="px-4 py-3.5 text-xs text-stone-300">
                                  <div>{b.allottedBy || at.defaultAdminName}</div>
                                  <div className="text-stone-500">
                                    {formatDateTime(b.allottedAt, language)}
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  {renderWhatsappBadge(b.whatsappStatus)}
                                  {b.customerEmail && (
                                    <div className="mt-1.5">
                                      <span
                                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] border ${
                                          b.emailAllotmentStatus === 'SENT'
                                            ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                                            : b.emailAllotmentStatus === 'FAILED'
                                            ? 'border-red-500/40 bg-red-950/40 text-red-300'
                                            : 'border-stone-600 bg-stone-900 text-stone-400'
                                        }`}
                                      >
                                        <Mail size={11} />
                                        {b.emailAllotmentStatus === 'SENT'
                                          ? at.emailSentBadge
                                          : b.emailAllotmentStatus === 'FAILED'
                                          ? at.emailFailedBadge
                                          : at.emailNotSentBadge}
                                      </span>
                                    </div>
                                  )}
                                  {b.whatsappLastError && b.whatsappStatus !== 'SENT' && (
                                    <div className="text-[11px] text-red-300/80 mt-1 max-w-[220px]">
                                      {b.whatsappLastError}
                                    </div>
                                  )}
                                </td>
                                <td className={`px-4 py-3.5 ${isUrdu ? 'text-left' : 'text-right'}`}>
                                  <div className={`flex flex-wrap gap-1.5 ${isUrdu ? 'justify-start' : 'justify-end'}`}>
                                    {b.customerEmail && (
                                      <button
                                        type="button"
                                        disabled={actionBusyId === `email-allot-${b.bookingId}`}
                                        onClick={() => handleResendAllotmentEmail(b)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-emerald-500/40 hover:bg-emerald-500 hover:text-black text-emerald-300 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                                      >
                                        <Mail size={12} />
                                        <span>
                                          {actionBusyId === `email-allot-${b.bookingId}`
                                            ? at.sendingLabel
                                            : at.resendDateEmailBtn}
                                        </span>
                                      </button>
                                    )}
                                    {b.whatsappStatus !== 'SENT' && (() => {
                                      const waUrl = buildSafeWhatsappWebUrl(
                                        b.customerMobile,
                                        b.whatsappPreviewText ||
                                          buildWhatsappPreview(b.bookingId, b.allottedDate || '')
                                      );
                                      return (
                                        <>
                                          {waUrl && (
                                            <a
                                              href={waUrl}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-emerald-500/40 hover:bg-emerald-500 hover:text-black text-emerald-300 text-xs font-semibold transition-colors"
                                            >
                                              <MessageSquare size={12} />
                                              <span>{at.openWhatsappWebBtn}</span>
                                            </a>
                                          )}
                                          <button
                                            type="button"
                                            disabled={actionBusyId === `wa-manual-${b.bookingId}`}
                                            onClick={() => handleMarkWhatsappManual(b.bookingId)}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-stone-500 hover:border-emerald-400 text-stone-200 hover:text-emerald-300 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                                          >
                                            <CheckCircle2 size={12} />
                                            <span>{at.markWaManualBtn}</span>
                                          </button>
                                          <button
                                            type="button"
                                            disabled={actionBusyId === `wa-${b.bookingId}`}
                                            onClick={() => handleRetryWhatsapp(b.bookingId)}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-brand-gold/40 hover:bg-brand-gold hover:text-black text-brand-gold text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                                          >
                                            <Send size={12} />
                                            <span>
                                              {actionBusyId === `wa-${b.bookingId}`
                                                ? at.sendingLabel
                                                : at.retryWhatsappBtn}
                                            </span>
                                          </button>
                                        </>
                                      );
                                    })()}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: WHATSAPP NOTIFICATION STATUS */}
                {activeTab === 'whatsapp' && (
                  <div className="space-y-4">
                    <div className="border border-brand-gold/20 bg-[#0d0c09] p-5 text-xs text-stone-300 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <strong className="text-brand-gold">{at.waApiStatusLabel}</strong>{' '}
                        {dashboard?.integrationStatus.whatsappConfigured
                          ? at.waApiConnected
                          : at.waApiAwaiting}
                        {' · '}
                        <span>{at.waRuleNote}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRunSweep}
                        className="px-3 py-1.5 border border-brand-gold/40 text-brand-gold hover:bg-brand-gold hover:text-black font-semibold transition-colors cursor-pointer"
                      >
                        {at.processRetryQueueBtn}
                      </button>
                    </div>

                    {allottedBookings.length === 0 ? (
                      <div className="border border-brand-gold/20 bg-[#0d0c09] p-10 text-center text-stone-400 text-sm">
                        {at.emptyWhatsapp}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {allottedBookings.map((b) => {
                          const waUrl = buildSafeWhatsappWebUrl(
                            b.customerMobile,
                            b.whatsappPreviewText ||
                              buildWhatsappPreview(b.bookingId, b.allottedDate || '')
                          );
                          return (
                            <div
                              key={b.bookingId}
                              className="admin-wa-card border border-brand-gold/20 bg-[#0d0c09] p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <span dir="ltr" className="font-mono text-sm font-bold text-brand-gold">
                                    {b.bookingId}
                                  </span>
                                  {renderWhatsappBadge(b.whatsappStatus)}
                                  <span className="text-xs text-stone-400">
                                    {at.attemptsLabel} {b.whatsappAttempts}
                                  </span>
                                </div>
                                <div className="text-sm text-white">
                                  {b.customerName} ·{' '}
                                  <span dir="ltr" className="font-mono text-stone-300 inline-block">
                                    {b.customerMobile}
                                  </span>{' '}
                                  · {at.confirmedDateInline}{' '}
                                  <strong className="text-brand-gold">
                                    {b.allottedDate
                                      ? formatDateReadable(b.allottedDate, language)
                                      : b.allottedDateFormatted}
                                  </strong>
                                </div>
                                {b.whatsappMessageId && (
                                  <div className="text-xs text-emerald-300 font-mono">
                                    {at.metaMsgIdLabel}{' '}
                                    <span dir="ltr" className="inline-block">
                                      {b.whatsappMessageId}
                                    </span>{' '}
                                    · {at.sentLabel} {formatDateTime(b.whatsappSentAt, language)}
                                  </div>
                                )}
                                {b.whatsappNextRetryAt && b.whatsappStatus === 'RETRY_SCHEDULED' && (
                                  <div className="text-xs text-amber-300">
                                    {at.nextAutoRetryLabel}{' '}
                                    {formatDateTime(b.whatsappNextRetryAt, language)}
                                  </div>
                                )}
                                {b.whatsappLastError && (
                                  <div className="text-xs text-red-300">
                                    {at.lastErrorLabel} {b.whatsappLastError}
                                  </div>
                                )}
                              </div>

                              {b.whatsappStatus !== 'SENT' && (
                                <div className="flex flex-wrap items-center gap-2">
                                  {waUrl && (
                                    <a
                                      href={waUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500 hover:text-black font-bold text-xs transition-colors"
                                    >
                                      <MessageSquare size={13} />
                                      <span>{at.openWhatsappWebBtn}</span>
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    disabled={actionBusyId === `wa-manual-${b.bookingId}`}
                                    onClick={() => handleMarkWhatsappManual(b.bookingId)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-stone-500 text-stone-200 hover:border-emerald-400 hover:text-emerald-300 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    <CheckCircle2 size={13} />
                                    <span>{at.markWaManualBtn}</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={actionBusyId === `wa-${b.bookingId}`}
                                    onClick={() => handleRetryWhatsapp(b.bookingId)}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-brand-gold hover:bg-[#e5c158] text-black font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    <Send size={13} />
                                    <span>
                                      {actionBusyId === `wa-${b.bookingId}`
                                        ? at.retryingBtn
                                        : at.retrySendNowBtn}
                                    </span>
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 5: ALERTS & REMINDERS */}
                {activeTab === 'alerts' && (
                  <div className="space-y-3">
                    {(dashboard?.stats.unacknowledgedAlerts ?? 0) > 0 && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={actionBusyId === 'ack-all'}
                          onClick={handleAcknowledgeAllAlerts}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-brand-gold/40 text-xs text-brand-gold hover:bg-brand-gold hover:text-black font-semibold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <CheckCheck size={14} />
                          <span>{at.acknowledgeAllBtn}</span>
                        </button>
                      </div>
                    )}
                    {!dashboard?.alerts.length ? (
                      <div className="border border-brand-gold/20 bg-[#0d0c09] p-10 text-center text-stone-400 text-sm">
                        {at.emptyAlerts}
                      </div>
                    ) : (
                      dashboard.alerts.map((a) => (
                        <div
                          key={a.id}
                          className={`admin-alert-card border p-4 flex flex-wrap items-start justify-between gap-4 ${
                            a.alertType === 'OVERDUE_SENIOR_ESCALATION'
                              ? 'border-red-500/40 bg-red-950/20'
                              : a.alertType === 'NEW_SHAHI_DEG_BOOKING'
                              ? 'border-emerald-500/35 bg-emerald-950/15'
                              : 'border-amber-500/35 bg-amber-950/15'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className={`font-bold ${uppercaseClass} text-brand-gold`}>
                                {a.alertType === 'OVERDUE_SENIOR_ESCALATION'
                                  ? at.alertTypeSeniorEscalation
                                  : a.alertType === 'NEW_SHAHI_DEG_BOOKING'
                                  ? at.alertTypeNewBooking
                                  : a.alertType === 'NEW_OFFLINE_CASH_BOOKING'
                                  ? at.alertTypeOfflineCash
                                  : at.alertTypePreDeadline}
                              </span>
                              <span dir="ltr" className="font-mono text-stone-300">
                                {a.bookingId}
                              </span>
                              <span className="px-2 py-0.5 border border-stone-600 text-stone-300">
                                {a.channel} · {a.status}
                              </span>
                              <span className="text-stone-400">
                                {formatDateTime(a.createdAt, language)}
                              </span>
                            </div>
                            <p className="text-sm text-stone-200">{a.message}</p>
                            <p className="text-xs text-stone-400">
                              {at.recipientLabel}{' '}
                              <span dir="ltr" className="inline-block">
                                {a.recipient}
                              </span>
                            </p>
                          </div>
                          {!a.acknowledged ? (
                            <button
                              type="button"
                              disabled={actionBusyId === `ack-${a.id}`}
                              onClick={() => handleAcknowledgeAlert(a.id)}
                              className="px-3 py-1.5 border border-brand-gold/40 text-xs text-brand-gold hover:bg-brand-gold hover:text-black font-semibold transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {at.acknowledgeBtn}
                            </button>
                          ) : (
                            <span className="text-xs text-stone-500">{at.acknowledgedLabel}</span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* TAB 6: BOOKING HISTORY & AUDIT LOG */}
                {activeTab === 'history' && (
                  <div className="space-y-8">
                    {/* Searchable Unified Deg Booking History */}
                    <div>
                      <div className="admin-history-header flex flex-wrap items-center justify-between gap-4 mb-4">
                        <div className="space-y-2">
                          <h2 className={`${fontHeading} text-xl font-bold text-white`}>
                            {at.historyHeading}
                          </h2>
                          <div className="admin-filter-pills flex flex-wrap gap-2">
                            {(
                              [
                                {
                                  id: 'shahi',
                                  label: `${at.historySubShahi} (${dashboard?.bookings.length ?? 0})`,
                                },
                                {
                                  id: 'offline',
                                  label: `${at.historySubOffline} (${dashboard?.offlineCashBookings?.length ?? 0})`,
                                },
                                {
                                  id: 'online',
                                  label: `${at.historySubOnline} (${dashboard?.onlineDegDonations?.length ?? 0})`,
                                },
                              ] as const
                            ).map((sub) => (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => setHistorySubTab(sub.id)}
                                className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                                  historySubTab === sub.id
                                    ? 'bg-brand-gold text-black border-brand-gold'
                                    : 'bg-[#0d0c09] text-stone-300 border-brand-gold/25 hover:border-brand-gold/60'
                                }`}
                              >
                                {sub.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="admin-history-controls flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                          <div className="relative flex-1 sm:w-72">
                            <Search
                              size={15}
                              className={`absolute ${
                                isUrdu ? 'right-3' : 'left-3'
                              } top-1/2 -translate-y-1/2 text-stone-500`}
                            />
                            <input
                              type="text"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder={at.searchPlaceholder}
                              className={`w-full bg-[#0d0c09] border border-brand-gold/25 focus:border-brand-gold focus:outline-none ${
                                isUrdu ? 'pr-9 pl-3' : 'pl-9 pr-3'
                              } py-2 text-xs text-stone-100`}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleExportHistoryCsv}
                            className="inline-flex items-center gap-1.5 px-3 py-2 border border-brand-gold/40 text-brand-gold hover:bg-brand-gold hover:text-black text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Download size={13} />
                            <span>{at.exportCsvBtn}</span>
                          </button>
                        </div>
                      </div>

                      {historySubTab === 'shahi' && (
                        <div className="admin-table-wrap overflow-x-auto border border-brand-gold/20 bg-[#0d0c09]">
                          <table
                            className={`w-full ${isUrdu ? 'text-right' : 'text-left'} text-xs`}
                          >
                            <thead
                              className={`border-b border-brand-gold/20 bg-[#12100b] text-stone-400 ${uppercaseClass} text-[11px]`}
                            >
                              <tr>
                                <th className="px-4 py-3">{at.colBookingId}</th>
                                <th className="px-4 py-3">{at.colCustomer}</th>
                                <th className="px-4 py-3">{at.colDegAmount}</th>
                                <th className="px-4 py-3">{at.colBookedAt}</th>
                                <th className="px-4 py-3">{at.colAllotmentStatus}</th>
                                <th className="px-4 py-3">{at.colConfirmedDate}</th>
                                <th className="px-4 py-3">{at.colWhatsapp}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-gold/10">
                              {filteredHistory.length === 0 ? (
                                <tr>
                                  <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                                    {at.emptyHistory}
                                  </td>
                                </tr>
                              ) : (
                                filteredHistory.map((b) => (
                                  <tr key={b.bookingId} className="hover:bg-white/[0.02]">
                                    <td dir="ltr" className="px-4 py-3 font-mono text-brand-gold">
                                      {b.bookingId}
                                    </td>
                                    <td className="px-4 py-3">
                                      <div className="text-white font-medium">{b.customerName}</div>
                                      <div dir="ltr" className="font-mono text-stone-400">
                                        {b.customerMobile}
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 text-stone-200">
                                      {b.degType === 'bari' ? at.bariDegShort : at.chhotiDegShort} ·{' '}
                                      <span dir="ltr">{formatInr(b.amount)}</span>
                                    </td>
                                    <td className="px-4 py-3 text-stone-300">
                                      {formatDateTime(b.bookingTimestamp, language)}
                                    </td>
                                    <td className="px-4 py-3">
                                      <span
                                        className={`px-2 py-0.5 text-[11px] font-semibold border ${
                                          b.allotmentStatus === 'ALLOTTED'
                                            ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                                            : b.allotmentStatus === 'OVERDUE'
                                            ? 'border-red-500/40 bg-red-950/40 text-red-300'
                                            : 'border-brand-gold/40 bg-brand-gold/10 text-brand-gold'
                                        }`}
                                      >
                                        {b.allotmentStatus === 'OVERDUE'
                                          ? at.statusOverdueLabel
                                          : b.allotmentStatus === 'ALLOTTED'
                                          ? at.statusAllottedLabel
                                          : at.statusPendingLabel}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3 text-stone-200">
                                      {b.allottedDate
                                        ? formatDateReadable(b.allottedDate, language)
                                        : at.datePendingCell}
                                    </td>
                                    <td className="px-4 py-3">
                                      {renderWhatsappBadge(b.whatsappStatus)}
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {historySubTab === 'offline' && (
                        <div className="admin-table-wrap overflow-x-auto border border-brand-gold/20 bg-[#0d0c09]">
                          <table className={`w-full ${isUrdu ? 'text-right' : 'text-left'} text-xs`}>
                            <thead
                              className={`border-b border-brand-gold/20 bg-[#12100b] text-stone-400 ${uppercaseClass} text-[11px]`}
                            >
                              <tr>
                                <th className="px-4 py-3">{at.colBookingId}</th>
                                <th className="px-4 py-3">{at.colCustomer}</th>
                                <th className="px-4 py-3">{at.colDegAmount}</th>
                                <th className="px-4 py-3">{at.plannedVisitDateTitle}</th>
                                <th className="px-4 py-3">{at.colStatus}</th>
                                <th className="px-4 py-3">{at.colReceiptNo}</th>
                                <th className={`px-4 py-3 ${isUrdu ? 'text-left' : 'text-right'}`}>
                                  {at.colAction}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-gold/10">
                              {filteredOfflineHistory.length === 0 ? (
                                <tr>
                                  <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                                    {at.emptyOfflineCashTitle}
                                  </td>
                                </tr>
                              ) : (
                                filteredOfflineHistory.map((c) => (
                                  <tr key={c.bookingId} className="hover:bg-white/[0.02]">
                                    <td dir="ltr" className="px-4 py-3 font-mono text-brand-gold">
                                      {c.bookingId}
                                    </td>
                                    <td className="px-4 py-3">
                                      <div className="text-white font-medium">{c.customerName}</div>
                                      <div dir="ltr" className="font-mono text-stone-400">
                                        {c.customerMobile}
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 text-stone-200">
                                      <div>{c.degDisplayLabel}</div>
                                      <div dir="ltr" className="text-stone-400">
                                        {formatInr(c.cashAmountReceived ?? c.expectedAmount)} · {at.qtyPrefix} {c.quantity}
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 text-stone-200">
                                      {formatDateReadable(c.cashPaymentVisitDate, language)}
                                    </td>
                                    <td className="px-4 py-3">
                                      <span
                                        className={`px-2 py-0.5 text-[11px] font-semibold border ${
                                          c.isCancelled
                                            ? 'border-red-500/40 bg-red-950/40 text-red-300'
                                            : c.paymentStatus === 'PAID'
                                            ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                                            : 'border-amber-500/40 bg-amber-950/40 text-amber-300'
                                        }`}
                                      >
                                        {c.isCancelled ? at.cancelledBadge : c.paymentStatus}
                                      </span>
                                    </td>
                                    <td dir="ltr" className="px-4 py-3 font-mono text-stone-300">
                                      {c.cashReceiptNumber || '—'}
                                    </td>
                                    <td className={`px-4 py-3 ${isUrdu ? 'text-left' : 'text-right'}`}>
                                      {c.paymentStatus === 'PAID' && c.cashReceiptNumber ? (
                                        <button
                                          type="button"
                                          disabled={actionBusyId === `pdf-${c.bookingId}`}
                                          onClick={() => handleDownloadOfflineCashPdf(c)}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-brand-gold/40 text-brand-gold hover:bg-brand-gold hover:text-black text-[11px] font-semibold cursor-pointer"
                                        >
                                          <Download size={12} />
                                          <span>PDF</span>
                                        </button>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setActiveTab('offlineCash')}
                                          className="text-xs text-brand-gold hover:underline cursor-pointer"
                                        >
                                          {at.tabOfflineCash}
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {historySubTab === 'online' && (
                        <div className="admin-table-wrap overflow-x-auto border border-brand-gold/20 bg-[#0d0c09]">
                          <table className={`w-full ${isUrdu ? 'text-right' : 'text-left'} text-xs`}>
                            <thead
                              className={`border-b border-brand-gold/20 bg-[#12100b] text-stone-400 ${uppercaseClass} text-[11px]`}
                            >
                              <tr>
                                <th className="px-4 py-3">{at.colReceiptNo}</th>
                                <th className="px-4 py-3">{at.colCustomer}</th>
                                <th className="px-4 py-3">{at.colCause}</th>
                                <th className="px-4 py-3">{at.colPaymentMethod}</th>
                                <th className="px-4 py-3">{at.colBookedAt}</th>
                                <th className="px-4 py-3">{at.colStatus}</th>
                                <th className={`px-4 py-3 ${isUrdu ? 'text-left' : 'text-right'}`}>
                                  {at.colAction}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-gold/10">
                              {filteredOnlineHistory.length === 0 ? (
                                <tr>
                                  <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                                    {at.emptyOnlineDeg}
                                  </td>
                                </tr>
                              ) : (
                                filteredOnlineHistory.map((d) => {
                                  const isPaid =
                                    d.status.toUpperCase() === 'SUCCESS' ||
                                    d.status.toUpperCase() === 'CONFIRMED';
                                  return (
                                    <tr key={d.id} className="hover:bg-white/[0.02]">
                                      <td dir="ltr" className="px-4 py-3 font-mono text-brand-gold">
                                        {d.receiptNumber || d.orderId}
                                      </td>
                                      <td className="px-4 py-3">
                                        <div className="text-white font-medium">{d.donorName}</div>
                                        <div dir="ltr" className="font-mono text-stone-400">
                                          {d.donorMobile}
                                        </div>
                                      </td>
                                      <td className="px-4 py-3 text-stone-200">
                                        <div>{d.cause}</div>
                                        <div dir="ltr" className="text-brand-gold font-semibold">
                                          {formatInr(d.amount)}
                                        </div>
                                      </td>
                                      <td className="px-4 py-3 text-stone-300 uppercase">
                                        {d.paymentMethod}
                                      </td>
                                      <td className="px-4 py-3 text-stone-300">
                                        {formatDateTime(d.createdAt, language)}
                                      </td>
                                      <td className="px-4 py-3">
                                        <span
                                          className={`px-2 py-0.5 text-[11px] font-semibold border ${
                                            isPaid
                                              ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                                              : 'border-amber-500/40 bg-amber-950/40 text-amber-300'
                                          }`}
                                        >
                                          {d.status}
                                        </span>
                                      </td>
                                      <td className={`px-4 py-3 ${isUrdu ? 'text-left' : 'text-right'}`}>
                                        {isPaid && d.receiptNumber && (
                                          <button
                                            type="button"
                                            disabled={actionBusyId === `don-pdf-${d.receiptNumber}`}
                                            onClick={() => handleDownloadOnlineDegReceiptPdf(d)}
                                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-brand-gold/40 text-brand-gold hover:bg-brand-gold hover:text-black text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                                          >
                                            <Download size={12} />
                                            <span>PDF</span>
                                          </button>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Immutable Audit Log */}
                    <div>
                      <h2 className={`${fontHeading} text-xl font-bold text-white mb-4`}>
                        {at.auditLogHeading}
                      </h2>
                      <div className="admin-table-wrap overflow-x-auto border border-brand-gold/20 bg-[#0d0c09]">
                        <table
                          className={`w-full ${isUrdu ? 'text-right' : 'text-left'} text-xs`}
                        >
                          <thead
                            className={`border-b border-brand-gold/20 bg-[#12100b] text-stone-400 ${uppercaseClass} text-[11px]`}
                          >
                            <tr>
                              <th className="px-4 py-3">{at.colTimestamp}</th>
                              <th className="px-4 py-3">{at.colBookingId}</th>
                              <th className="px-4 py-3">{at.colActionName}</th>
                              <th className="px-4 py-3">{at.colActor}</th>
                              <th className="px-4 py-3">{at.colAllottedDate}</th>
                              <th className="px-4 py-3">{at.colDetails}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-brand-gold/10">
                            {!dashboard?.auditLogs.length ? (
                              <tr>
                                <td colSpan={6} className="px-4 py-8 text-center text-stone-500">
                                  {at.emptyAudit}
                                </td>
                              </tr>
                            ) : (
                              dashboard.auditLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-white/[0.02]">
                                  <td className="px-4 py-3 text-stone-400 whitespace-nowrap">
                                    {formatDateTime(log.createdAt, language)}
                                  </td>
                                  <td
                                    dir="ltr"
                                    className="px-4 py-3 font-mono text-brand-gold whitespace-nowrap"
                                  >
                                    {log.bookingId}
                                  </td>
                                  <td className="px-4 py-3 font-semibold text-stone-100 whitespace-nowrap">
                                    {log.action}
                                  </td>
                                  <td className="px-4 py-3 text-stone-300">{log.actor}</td>
                                  <td dir="ltr" className="px-4 py-3 font-mono text-stone-200">
                                    {log.allottedDate || '—'}
                                  </td>
                                  <td className="px-4 py-3 text-stone-300">{log.details}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB: CUSTOM DEG PACKAGES & INVITE CODES */}
                {activeTab === 'customPackages' && (
                  <ShahiDegCustomPackagesPanel
                    adminToken={adminToken}
                    language={adminLang}
                    customPackages={dashboard?.customPackages || []}
                    onRefresh={async () => {
                      await loadDashboard(undefined, { skipAutoRestore: true });
                    }}
                    onFeedback={setFeedbackBanner}
                    onUnauthorized={handleUnauthorized}
                  />
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
