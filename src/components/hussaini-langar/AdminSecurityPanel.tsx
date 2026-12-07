import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  History,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

export interface SecurityAuditEntry {
  id: number;
  eventType: string;
  email: string;
  ipAddress: string;
  details: string;
  createdAt: string;
}

export interface AdminSecurityState {
  adminEmail: string;
  envPasscodeActive: boolean;
  envEmailActive: boolean;
  smtpConfigured: boolean;
  mailerConfigured?: boolean;
  mailerProvider?: 'SMTP' | 'Resend' | 'None';
  emailOtpEnabled: boolean;
  totpEnabled: boolean;
  recoveryCodesCount: number;
  activeSessionsCount: number;
  auditLogs: SecurityAuditEntry[];
}

interface AdminSecurityPanelProps {
  adminToken: string;
  onSessionExpired: () => void;
  onRevokedAll: () => void;
  freshRecoveryCodes: string[] | null;
  onDismissRecoveryCodes: () => void;
}

export function getPasswordRules(pw: string) {
  return [
    { label: 'At least 10 characters', passed: pw.length >= 10 },
    { label: 'Uppercase letter (A–Z)', passed: /[A-Z]/.test(pw) },
    { label: 'Lowercase letter (a–z)', passed: /[a-z]/.test(pw) },
    { label: 'Number (0–9)', passed: /[0-9]/.test(pw) },
    { label: 'Special character (!@#$%)', passed: /[^A-Za-z0-9]/.test(pw) },
  ];
}

export const AdminSecurityPanel: React.FC<AdminSecurityPanelProps> = ({
  adminToken,
  onSessionExpired,
  onRevokedAll,
  freshRecoveryCodes,
  onDismissRecoveryCodes,
}) => {
  const [secState, setSecState] = useState<AdminSecurityState | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Email OTP settings form
  const [emailInput, setEmailInput] = useState('');
  const [emailOtpToggle, setEmailOtpToggle] = useState(true);
  const [emailConfirmPassword, setEmailConfirmPassword] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);

  // Authenticator TOTP setup
  const [totpSetup, setTotpSetup] = useState<{
    qrDataUrl: string;
    manualKey: string;
    accountLabel: string;
  } | null>(null);
  const [totpConfirmCode, setTotpConfirmCode] = useState('');
  const [totpBusy, setTotpBusy] = useState(false);
  const [disableTotpPassword, setDisableTotpPassword] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  // Recovery codes
  const [displayedRecoveryCodes, setDisplayedRecoveryCodes] = useState<string[] | null>(
    freshRecoveryCodes
  );
  const [regenPassword, setRegenPassword] = useState('');
  const [regenBusy, setRegenBusy] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);

  // Change password
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [revokingSessions, setRevokingSessions] = useState(false);

  useEffect(() => {
    if (freshRecoveryCodes && freshRecoveryCodes.length > 0) {
      setDisplayedRecoveryCodes(freshRecoveryCodes);
    }
  }, [freshRecoveryCodes]);

  const loadSecurity = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/langar-portal/admin/security', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onSessionExpired();
        return;
      }
      if (!res.ok) throw new Error('Could not load security settings.');
      const data: AdminSecurityState = await res.json();
      setSecState(data);
      setEmailInput(data.adminEmail || '');
      setEmailOtpToggle(data.emailOtpEnabled);
    } catch (err: any) {
      setNotice({ type: 'error', message: err?.message || 'Unable to load security overview.' });
    } finally {
      setLoading(false);
    }
  }, [adminToken, onSessionExpired]);

  useEffect(() => {
    loadSecurity();
  }, [loadSecurity]);

  const handleSaveEmailSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSavingEmail(true);
    try {
      const res = await fetch('/api/langar-portal/admin/security/email', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          email: emailInput.trim(),
          emailOtpEnabled: emailOtpToggle,
          currentPassword: emailConfirmPassword,
        }),
      });
      const data = await res.json();
      if (res.status === 401 && data.error?.includes('session')) {
        onSessionExpired();
        return;
      }
      if (!res.ok) {
        setNotice({ type: 'error', message: data.error || 'Could not save email settings.' });
        return;
      }
      setEmailConfirmPassword('');
      setNotice({
        type: 'success',
        message: 'Authorised admin email & Email OTP settings saved.',
      });
      await loadSecurity();
    } catch {
      setNotice({ type: 'error', message: 'Network error while updating email settings.' });
    } finally {
      setSavingEmail(false);
    }
  };

  const handleSendTestEmail = async () => {
    setNotice(null);
    setSendingTestEmail(true);
    try {
      const res = await fetch('/api/langar-portal/admin/security/test-otp-email', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (res.status === 401) {
        onSessionExpired();
        return;
      }
      if (!res.ok) {
        setNotice({ type: 'error', message: data.error || 'Could not deliver test email.' });
        return;
      }
      setNotice({ type: 'success', message: data.message || 'Test security email sent.' });
      await loadSecurity();
    } catch {
      setNotice({ type: 'error', message: 'Network error while testing email delivery.' });
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleInitTotp = async () => {
    setNotice(null);
    setTotpBusy(true);
    try {
      const res = await fetch('/api/langar-portal/admin/security/totp/init', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (res.status === 401) {
        onSessionExpired();
        return;
      }
      if (!res.ok) {
        setNotice({ type: 'error', message: data.error || 'Could not start Authenticator setup.' });
        return;
      }
      setTotpSetup({
        qrDataUrl: data.qrDataUrl,
        manualKey: data.manualKey,
        accountLabel: data.accountLabel,
      });
      setTotpConfirmCode('');
    } catch {
      setNotice({ type: 'error', message: 'Network error starting Authenticator setup.' });
    } finally {
      setTotpBusy(false);
    }
  };

  const handleConfirmTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setTotpBusy(true);
    try {
      const res = await fetch('/api/langar-portal/admin/security/totp/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ code: totpConfirmCode.trim() }),
      });
      const data = await res.json();
      if (res.status === 401) {
        onSessionExpired();
        return;
      }
      if (!res.ok) {
        setNotice({ type: 'error', message: data.error || 'Invalid 6-digit code.' });
        return;
      }
      setTotpSetup(null);
      setTotpConfirmCode('');
      if (Array.isArray(data.recoveryCodes) && data.recoveryCodes.length > 0) {
        setDisplayedRecoveryCodes(data.recoveryCodes);
      }
      setNotice({
        type: 'success',
        message: 'Authenticator App (6-digit TOTP) 2-Step Verification is now active.',
      });
      await loadSecurity();
    } catch {
      setNotice({ type: 'error', message: 'Network error activating Authenticator App.' });
    } finally {
      setTotpBusy(false);
    }
  };

  const handleDisableTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setTotpBusy(true);
    try {
      const res = await fetch('/api/langar-portal/admin/security/totp/disable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPassword: disableTotpPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'error', message: data.error || 'Could not disable Authenticator App.' });
        return;
      }
      setDisableTotpPassword('');
      setNotice({ type: 'success', message: 'Authenticator App 2FA has been disabled.' });
      await loadSecurity();
    } catch {
      setNotice({ type: 'error', message: 'Network error disabling Authenticator App.' });
    } finally {
      setTotpBusy(false);
    }
  };

  const handleRegenerateRecoveryCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setRegenBusy(true);
    try {
      const res = await fetch('/api/langar-portal/admin/security/recovery-codes/regenerate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPassword: regenPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: 'error',
          message: data.error || 'Could not regenerate recovery codes.',
        });
        return;
      }
      setRegenPassword('');
      setDisplayedRecoveryCodes(data.recoveryCodes || []);
      setNotice({
        type: 'success',
        message: '6 new single-use emergency recovery codes generated. Save them securely now.',
      });
      await loadSecurity();
    } catch {
      setNotice({ type: 'error', message: 'Network error regenerating recovery codes.' });
    } finally {
      setRegenBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (newPw !== confirmNewPw) {
      setNotice({ type: 'error', message: 'New passwords do not match.' });
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch('/api/langar-portal/admin/security/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'error', message: data.error || 'Could not update password.' });
        return;
      }
      setCurrentPw('');
      setNewPw('');
      setConfirmNewPw('');
      setNotice({
        type: 'success',
        message: data.message || 'Administrator password updated.',
      });
      await loadSecurity();
    } catch {
      setNotice({ type: 'error', message: 'Network error updating password.' });
    } finally {
      setPwBusy(false);
    }
  };

  const handleRevokeAllSessions = async () => {
    setRevokingSessions(true);
    setNotice(null);
    try {
      const res = await fetch('/api/langar-portal/admin/security/revoke-all-sessions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        onRevokedAll();
      } else {
        const data = await res.json().catch(() => ({}));
        setNotice({ type: 'error', message: data.error || 'Could not sign out all devices.' });
      }
    } catch {
      setNotice({ type: 'error', message: 'Network error revoking sessions.' });
    } finally {
      setRevokingSessions(false);
    }
  };

  const downloadRecoveryCodesFile = (codes: string[]) => {
    const content = [
      'MAULAI GROWH FOUNDATION — HUSSAINI LANGAR ADMIN RECOVERY CODES',
      '==============================================================',
      `Generated: ${new Date().toLocaleString('en-IN')}`,
      'Each recovery code can be used ONCE if you lose access to Email OTP or Authenticator App.',
      'Store this file offline in a secure location.',
      '',
      ...codes.map((c, idx) => `${idx + 1}. ${c}`),
      '',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'maulai-growh-admin-recovery-codes.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const copyRecoveryCodes = async (codes: string[]) => {
    try {
      await navigator.clipboard.writeText(codes.join('\n'));
      setCopiedCodes(true);
      setTimeout(() => setCopiedCodes(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const pwRules = getPasswordRules(newPw);

  if (loading && !secState) {
    return (
      <div className="bg-[#0a0000] border border-[#440000] p-10 text-center text-sm text-stone-400">
        Loading administrator security &amp; 2FA configuration...
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {notice && (
        <div
          className={`p-3.5 sm:p-4 rounded-xl lg:rounded-none border flex items-center justify-between gap-3 text-sm ${
            notice.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-amber-950/40 border-amber-400/50 text-amber-200'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-300" />
            )}
            <span className="leading-snug">{notice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs uppercase tracking-wider opacity-75 hover:opacity-100 min-h-[36px] lg:min-h-0 px-2 lg:px-0 shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* One-time Recovery Codes Highlight Card */}
      {displayedRecoveryCodes && displayedRecoveryCodes.length > 0 && (
        <div className="bg-gradient-to-b from-[#200000] to-[#0a0000] border border-[#ff0000]/60 rounded-2xl lg:rounded-none p-4 sm:p-6 space-y-4 shadow-[0_0_25px_rgba(255,0,0,0.12)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#ff4444] font-bold flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 shrink-0" />
                Save Your Emergency Recovery Codes (Shown Once)
              </div>
              <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                Each code works once if you ever cannot access your email inbox or authenticator app. Only encrypted hashes are stored on the server.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => copyRecoveryCodes(displayedRecoveryCodes)}
                className="min-h-[42px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-semibold border border-[#ff0000]/45 bg-[#ff0000]/10 text-red-200 hover:bg-[#cc0000] hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedCodes ? 'Copied' : 'Copy All'}
              </button>
              <button
                type="button"
                onClick={() => downloadRecoveryCodesFile(displayedRecoveryCodes)}
                className="min-h-[42px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs font-bold bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download .txt
              </button>
              <button
                type="button"
                onClick={() => {
                  setDisplayedRecoveryCodes(null);
                  onDismissRecoveryCodes();
                }}
                className="col-span-2 sm:col-span-1 min-h-[42px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-xl lg:rounded-none text-xs text-stone-300 hover:text-white border border-white/15 cursor-pointer"
              >
                I Have Saved Them
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
            {displayedRecoveryCodes.map((code) => (
              <div
                key={code}
                className="bg-[#050000] border border-[#550000] rounded-xl lg:rounded-none py-2.5 px-2.5 sm:px-3 text-center font-mono text-sm font-bold tracking-[0.16em] sm:tracking-[0.2em] text-red-200"
              >
                {code}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Posture Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-3.5 sm:p-5">
          <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-stone-400 font-semibold flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-[#ff4444] shrink-0" />
            <span>Authorised Email</span>
          </div>
          <div className="text-xs sm:text-sm font-semibold text-white mt-2 break-all leading-snug">
            {secState?.adminEmail || 'Not configured'}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            {secState?.envEmailActive ? 'Locked via server secret' : 'Editable with password'}
          </div>
        </div>

        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-3.5 sm:p-5">
          <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-stone-400 font-semibold flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5 text-[#ff4444] shrink-0" />
            <span>6-Digit Email OTP</span>
          </div>
          <div className="text-sm sm:text-base font-serif font-bold mt-1.5">
            {secState?.emailOtpEnabled && (secState?.mailerConfigured ?? secState?.smtpConfigured) ? (
              <span className="text-emerald-400">Active &amp; Enforced</span>
            ) : secState?.emailOtpEnabled ? (
              <span className="text-amber-300">Awaiting Email Secrets</span>
            ) : (
              <span className="text-stone-400">Disabled</span>
            )}
          </div>
          <div className="text-[11px] text-stone-400 mt-1 leading-snug">
            {secState?.mailerConfigured ?? secState?.smtpConfigured
              ? `Connected via ${secState?.mailerProvider || 'SMTP'}`
              : 'Add SMTP_* or RESEND_API_KEY in Secrets'}
          </div>
        </div>

        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-3.5 sm:p-5">
          <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-stone-400 font-semibold flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-[#ff4444] shrink-0" />
            <span>Authenticator App</span>
          </div>
          <div className="text-sm sm:text-base font-serif font-bold mt-1.5">
            {secState?.totpEnabled ? (
              <span className="text-emerald-400">Active (6-Digit OTP)</span>
            ) : (
              <span className="text-stone-300">Not Activated</span>
            )}
          </div>
          <div className="text-[11px] text-stone-400 mt-1 leading-snug">
            Works offline with Google Authenticator / Authy
          </div>
        </div>

        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-3.5 sm:p-5">
          <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-stone-400 font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#ff4444] shrink-0" />
            <span>Backup &amp; Sessions</span>
          </div>
          <div className="text-sm sm:text-base font-serif font-bold text-white mt-1.5 tabular-nums">
            {secState?.recoveryCodesCount ?? 0} Backup Codes
          </div>
          <div className="text-[11px] text-stone-400 mt-1 tabular-nums">
            {secState?.activeSessionsCount ?? 1} active admin session(s)
          </div>
        </div>
      </div>

      {/* Advisory if neither Email Mailer nor TOTP is live yet */}
      {secState &&
        !secState.totpEnabled &&
        !(secState.emailOtpEnabled && (secState.mailerConfigured ?? secState.smtpConfigured)) && (
          <div className="bg-[#1a0000] border border-[#ff0000]/45 rounded-2xl lg:rounded-none p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-stone-200">
            <AlertCircle className="w-5 h-5 text-[#ff4444] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-red-200">
                Activate 6-Digit Email OTP or Authenticator App Now
              </p>
              <p className="text-stone-300 leading-relaxed">
                Configure Gmail SMTP (<code className="font-mono bg-black/70 px-1.5 py-0.5 text-red-200 border border-[#440000]">SMTP_HOST</code>,{' '}
                <code className="font-mono bg-black/70 px-1.5 py-0.5 text-red-200 border border-[#440000]">SMTP_USER</code>,{' '}
                <code className="font-mono bg-black/70 px-1.5 py-0.5 text-red-200 border border-[#440000]">SMTP_PASS</code>) or{' '}
                <code className="font-mono bg-black/70 px-1.5 py-0.5 text-red-200 border border-[#440000]">RESEND_API_KEY</code> in Settings → Secrets to receive 6-digit Email OTP codes in your inbox, and/or activate{' '}
                <strong className="text-white">Authenticator App (6-Digit TOTP)</strong> below.
              </p>
            </div>
          </div>
        )}

      {/* Main 2-Column Management Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Card 1: Email OTP Verification */}
        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="border-b border-[#330000] pb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#ff4444]" />
                Email OTP Verification
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                Dispatches a single-use 6-digit verification code (5-minute validity) to your email on sign-in.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveEmailSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1.5">
                Authorised Admin Email
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                disabled={Boolean(secState?.envEmailActive)}
                placeholder="admin@maulaigrowhfoundation.org"
                className="w-full min-h-[46px] lg:min-h-0 px-3.5 py-2.5 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 disabled:opacity-60 focus:outline-none focus:border-[#ff0000]"
                required
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-stone-300 cursor-pointer py-1">
              <input
                type="checkbox"
                checked={emailOtpToggle}
                onChange={(e) => setEmailOtpToggle(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#dc0000] shrink-0"
              />
              <span>
                Require <strong className="text-white">6-digit Email OTP</strong> after password verification whenever Email Delivery (SMTP or Resend) is connected.
              </span>
            </label>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1.5">
                Confirm Current Password
              </label>
              <input
                type="password"
                value={emailConfirmPassword}
                onChange={(e) => setEmailConfirmPassword(e.target.value)}
                placeholder="Enter current password to save"
                className="w-full min-h-[46px] lg:min-h-0 px-3.5 py-2.5 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 pt-1">
              <button
                type="submit"
                disabled={savingEmail}
                className="w-full sm:w-auto min-h-[46px] lg:min-h-0 px-4 py-2.5 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-60 cursor-pointer"
              >
                {savingEmail ? 'Saving...' : 'Save Email Settings'}
              </button>
              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={sendingTestEmail || !secState?.smtpConfigured}
                className="w-full sm:w-auto min-h-[46px] lg:min-h-0 px-4 py-2.5 rounded-xl lg:rounded-none border border-[#550000] bg-[#120000] hover:bg-[#cc0000]/20 hover:border-[#ff0000]/60 text-red-200 font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#ff4444]" />
                {sendingTestEmail ? 'Sending...' : 'Send Test Email'}
              </button>
            </div>
          </form>
        </div>

        {/* Card 2: Authenticator App (TOTP 6-Digit OTP) */}
        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="border-b border-[#330000] pb-3">
            <h3 className="font-serif text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#ff4444]" />
              Authenticator App (6-Digit TOTP)
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Pair Google Authenticator, Microsoft Authenticator, or Authy for instant 30-second rotating OTP codes.
            </p>
          </div>

          {secState?.totpEnabled ? (
            <form onSubmit={handleDisableTotp} className="space-y-4">
              <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl lg:rounded-none p-3.5 sm:p-4 text-xs text-emerald-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Authenticator App 2-Step Verification is active. Every admin sign-in requires a verified 6-digit code.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
                  Current Password (to disable Authenticator App)
                </label>
                <input
                  type="password"
                  value={disableTotpPassword}
                  onChange={(e) => setDisableTotpPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full min-h-[46px] lg:min-h-0 px-3.5 py-2.5 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={totpBusy}
                className="w-full sm:w-auto min-h-[46px] lg:min-h-0 px-4 py-2.5 rounded-xl lg:rounded-none border border-amber-500/45 bg-amber-950/35 hover:bg-amber-950/60 text-amber-200 font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                {totpBusy ? 'Updating...' : 'Disable Authenticator App'}
              </button>
            </form>
          ) : totpSetup ? (
            <form onSubmit={handleConfirmTotp} className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 bg-[#120000] border border-[#440000] rounded-xl lg:rounded-none p-4">
                <div className="bg-white p-2 rounded-lg lg:rounded-none shrink-0">
                  <img
                    src={totpSetup.qrDataUrl}
                    alt="Authenticator App Setup QR Code"
                    className="w-40 h-40"
                  />
                </div>
                <div className="space-y-2 text-xs text-stone-300 w-full">
                  <p className="font-semibold text-red-200">
                    1. Scan QR in Google Authenticator or Authy
                  </p>
                  <p>Or enter this secret key manually:</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 font-mono text-[11px] bg-black/70 border border-[#550000] rounded-lg lg:rounded-none px-2.5 py-2 lg:py-1 text-red-200 break-all">
                      {totpSetup.manualKey}
                    </code>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(totpSetup.manualKey);
                          setCopiedKey(true);
                          setTimeout(() => setCopiedKey(false), 2000);
                        } catch {
                          // ignore
                        }
                      }}
                      className="min-h-[40px] min-w-[40px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1.5 rounded-lg lg:rounded-none border border-[#550000] text-[#ff4444] hover:bg-[#cc0000]/20 flex items-center justify-center cursor-pointer"
                      title="Copy secret key"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {copiedKey && <span className="text-[11px] text-emerald-400">Key copied!</span>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1.5">
                  2. Enter 6-Digit Code from App
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={totpConfirmCode}
                  onChange={(e) => setTotpConfirmCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full min-h-[48px] lg:min-h-0 px-4 py-2.5 rounded-xl lg:rounded-none text-center font-mono text-lg tracking-[0.4em] bg-[#050000] border border-[#550000] text-red-200 focus:outline-none focus:border-[#ff0000]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5">
                <button
                  type="submit"
                  disabled={totpBusy || totpConfirmCode.length !== 6}
                  className="w-full sm:w-auto min-h-[46px] lg:min-h-0 px-5 py-2.5 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {totpBusy ? 'Verifying...' : 'Verify & Activate 2FA'}
                </button>
                <button
                  type="button"
                  onClick={() => setTotpSetup(null)}
                  className="w-full sm:w-auto min-h-[44px] lg:min-h-0 px-4 py-2.5 rounded-xl lg:rounded-none border border-white/15 text-stone-300 hover:text-white text-xs uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-stone-300 leading-relaxed">
                Recommended for maximum protection: QR codes are generated privately on your server and verified locally with replay protection.
              </p>
              <button
                type="button"
                onClick={handleInitTotp}
                disabled={totpBusy}
                className="w-full sm:w-auto min-h-[46px] lg:min-h-0 px-5 py-2.5 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Smartphone className="w-4 h-4" />
                {totpBusy ? 'Generating QR...' : 'Setup Authenticator App'}
              </button>
            </div>
          )}
        </div>

        {/* Card 3: Change Password */}
        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-4 sm:p-6 space-y-4">
          <div className="border-b border-[#330000] pb-3">
            <h3 className="font-serif text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#ff4444]" />
              Administrator Password
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Changing your password immediately signs out all other active devices.
            </p>
          </div>

          {secState?.envPasscodeActive ? (
            <div className="bg-[#120000] border border-[#440000] rounded-xl lg:rounded-none p-4 text-xs text-stone-300 leading-relaxed">
              Your administrator passcode is locked by server environment secret{' '}
              <code className="font-mono text-red-200">LANGAR_ADMIN_PASSCODE</code>. To rotate it, update the secret in Settings → Secrets.
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="w-full min-h-[46px] lg:min-h-0 px-3.5 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1">
                  New Strong Password
                </label>
                <input
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="Min 10 chars, upper, lower, number, symbol"
                  className="w-full min-h-[46px] lg:min-h-0 px-3.5 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
                  required
                />
                {newPw && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-2 text-[11px]">
                    {pwRules.map((rule) => (
                      <span
                        key={rule.label}
                        className={rule.passed ? 'text-emerald-400' : 'text-stone-400'}
                      >
                        {rule.passed ? '✓' : '•'} {rule.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#ff5555] mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmNewPw}
                  onChange={(e) => setConfirmNewPw(e.target.value)}
                  className="w-full min-h-[46px] lg:min-h-0 px-3.5 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={pwBusy}
                className="w-full sm:w-auto min-h-[46px] lg:min-h-0 px-5 py-2.5 rounded-xl lg:rounded-none bg-[#cc0000] hover:bg-[#ff0000] text-white border border-[#ff3333]/40 font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-60 cursor-pointer"
              >
                {pwBusy ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>

        {/* Card 4: Recovery Codes & Active Sessions */}
        <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="border-b border-[#330000] pb-3">
            <h3 className="font-serif text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#ff4444]" />
              Recovery Codes &amp; Sessions
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Regenerate emergency single-use backup codes or terminate all signed-in admin sessions.
            </p>
          </div>

          <form onSubmit={handleRegenerateRecoveryCodes} className="space-y-3">
            <div className="text-xs text-stone-300">
              Remaining unused recovery codes:{' '}
              <strong className="text-red-200">
                {secState?.recoveryCodesCount ?? 0}
              </strong>
            </div>
            <input
              type="password"
              value={regenPassword}
              onChange={(e) => setRegenPassword(e.target.value)}
              placeholder="Confirm current password to generate new codes"
              className="w-full min-h-[46px] lg:min-h-0 px-3.5 py-2.5 lg:py-2 rounded-xl lg:rounded-none text-base sm:text-sm bg-[#050000] border border-[#440000] text-stone-100 focus:outline-none focus:border-[#ff0000]"
              required
            />
            <button
              type="submit"
              disabled={regenBusy}
              className="w-full sm:w-auto min-h-[46px] lg:min-h-0 px-4 py-2.5 lg:py-2 rounded-xl lg:rounded-none border border-[#ff0000]/45 bg-[#ff0000]/10 hover:bg-[#cc0000] hover:text-white text-[#ff4d4d] font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
            >
              {regenBusy ? 'Generating...' : 'Regenerate 6 Recovery Codes'}
            </button>
          </form>

          <div className="pt-4 border-t border-[#330000] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-stone-400">
              Active sessions across browsers:{' '}
              <strong className="text-white">{secState?.activeSessionsCount ?? 1}</strong>
            </div>
            <button
              type="button"
              onClick={handleRevokeAllSessions}
              disabled={revokingSessions}
              className="w-full sm:w-auto min-h-[46px] lg:min-h-0 px-4 py-2.5 lg:py-2 rounded-xl lg:rounded-none border border-amber-500/45 bg-amber-950/35 hover:bg-amber-950/60 text-amber-200 font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <LogOut className="w-3.5 h-3.5" />
              {revokingSessions ? 'Signing Out...' : 'Sign Out All Devices'}
            </button>
          </div>
        </div>
      </div>

      {/* Security Audit Log */}
      <div className="bg-[#0a0000] border border-[#440000] rounded-2xl lg:rounded-none overflow-hidden">
        <div className="bg-[#120000] border-b border-[#330000] px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <History className="w-4 h-4 text-[#ff4444] shrink-0" />
            <h3 className="font-serif font-bold text-sm sm:text-base text-white truncate">
              Recent Sign-In &amp; Security Audit Log
            </h3>
          </div>
          <button
            type="button"
            onClick={loadSecurity}
            className="min-h-[38px] lg:min-h-0 px-2.5 lg:px-0 rounded-lg lg:rounded-none border border-[#3d1010] lg:border-0 text-xs text-stone-300 lg:text-stone-400 hover:text-[#ff4444] flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>

        {!secState?.auditLogs || secState.auditLogs.length === 0 ? (
          <div className="p-6 text-center text-xs text-stone-400">
            No security events recorded yet.
          </div>
        ) : (
          <>
            {/* Mobile & Tablet Card Grid (< lg) */}
            <div className="lg:hidden divide-y divide-[#2a0000] sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-3 sm:p-4">
              {secState.auditLogs.map((log) => {
                const isAlert =
                  log.eventType.includes('FAILED') ||
                  log.eventType.includes('LOCKOUT') ||
                  log.eventType.includes('ERROR');
                return (
                  <div key={log.id} className="p-4 sm:rounded-xl sm:border sm:border-[#330808] sm:bg-[#0d0202] space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                          isAlert
                            ? 'bg-amber-950/50 text-amber-300 border-amber-400/50'
                            : 'bg-[#200000] text-red-200 border-[#550000]'
                        }`}
                      >
                        {log.eventType}
                      </span>
                      <span dir="ltr" className="text-[11px] text-stone-400 tabular-nums">
                        {log.createdAt}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-stone-300">
                      <span dir="ltr" className="font-medium break-all">
                        {log.email || '—'}
                      </span>
                      <span dir="ltr" className="font-mono text-[11px] text-stone-400">
                        IP: {log.ipAddress || '—'}
                      </span>
                    </div>
                    {log.details && (
                      <p className="text-stone-400 leading-relaxed">{log.details}</p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (>= lg) */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#120000]/70 text-stone-400 uppercase tracking-wider border-b border-[#330000]">
                  <tr>
                    <th className="px-5 py-3">Time</th>
                    <th className="px-5 py-3">Event</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">IP</th>
                    <th className="px-5 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a0000] text-stone-300">
                  {secState.auditLogs.map((log) => {
                    const isAlert =
                      log.eventType.includes('FAILED') ||
                      log.eventType.includes('LOCKOUT') ||
                      log.eventType.includes('ERROR');
                    return (
                      <tr key={log.id} className="hover:bg-[#1a0000]/40">
                        <td className="px-5 py-3 whitespace-nowrap text-stone-400">
                          {log.createdAt}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                              isAlert
                                ? 'bg-amber-950/50 text-amber-300 border-amber-400/50'
                                : 'bg-[#200000] text-red-200 border-[#550000]'
                            }`}
                          >
                            {log.eventType}
                          </span>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">{log.email || '—'}</td>
                        <td className="px-5 py-3 whitespace-nowrap font-mono text-[11px] text-stone-400">
                          {log.ipAddress || '—'}
                        </td>
                        <td className="px-5 py-3 text-stone-300">{log.details}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
