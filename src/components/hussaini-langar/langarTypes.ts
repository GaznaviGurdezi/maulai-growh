export interface SponsorshipCategory {
  id: string;
  title: string;
  amount: number | null;
  displayAmount: string;
  tierLabel: string;
  description: string;
  acknowledgement: string;
  featured?: boolean;
}

export const LANGAR_FUNDRAISING_TARGET = 1500000; // ₹15,00,000

export const SPONSORSHIP_CATEGORIES: SponsorshipCategory[] = [
  {
    id: 'main_patron',
    title: 'Main Langar Patron',
    amount: 500000,
    displayAmount: '₹5,00,000',
    tierLabel: 'Premier Institutional Patronage',
    description:
      'Lead patronage underwriting large-scale Hussaini Langar kitchen operations and primary community food service.',
    acknowledgement:
      'Official Foundation Seal Certificate, Official Receipt & Audited Utilisation Report',
    featured: true,
  },
  {
    id: 'grand_sponsor',
    title: 'Grand Sponsor',
    amount: 200000,
    displayAmount: '₹2,00,000',
    tierLabel: 'Founding Pillar Sponsorship',
    description:
      'Sustains complete multi-session Langar preparation, procurement of finest grains, and dignified serving infrastructure.',
    acknowledgement:
      'Official Digital Appreciation Certificate, Official Receipt & Audited Utilisation Summary',
    featured: true,
  },
  {
    id: 'associate_sponsor',
    title: 'Associate Sponsor',
    amount: 100000,
    displayAmount: '₹1,00,000',
    tierLabel: 'Major Community Partner',
    description:
      'Directly funds core food procurement and cauldron cooking logistics for thousands of guests and devotees.',
    acknowledgement:
      'Official Appreciation Certificate & Verified Donation Receipt',
  },
  {
    id: 'supporting_sponsor',
    title: 'Supporting Sponsor',
    amount: 50000,
    displayAmount: '₹50,000',
    tierLabel: 'Dedicated Sustainer',
    description:
      'Supports essential ingredients, pure cooking supplies, and hygienic distribution across Langar counters.',
    acknowledgement:
      'Official Digital Appreciation Certificate & Verified Donation Receipt',
  },
  {
    id: 'food_seva_sponsor',
    title: 'Food Seva Sponsor',
    amount: 25000,
    displayAmount: '₹25,000',
    tierLabel: 'Niyaz & Meal Sponsorship',
    description:
      'Sponsors bulk food rations and freshly prepared meals served in the sacred remembrance of Imam Hussain (AS).',
    acknowledgement:
      'Official Digital Acknowledgement & Appreciation Certificate',
  },
  {
    id: 'langar_contributor',
    title: 'Langar Contributor',
    amount: 11000,
    displayAmount: '₹11,000',
    tierLabel: 'Community Contribution',
    description:
      'A meaningful family or individual contribution towards daily Hussaini Langar rations and drinking water service.',
    acknowledgement:
      'Official Digital Receipt & Appreciation Certificate',
  },
  {
    id: 'individual_contributor',
    title: 'Individual Contributor',
    amount: 5000,
    displayAmount: '₹5,000',
    tierLabel: 'Blessed Offering',
    description:
      'Every sincere offering joins the collective table of hospitality and humanitarian service.',
    acknowledgement:
      'Official Digital Receipt & Appreciation Certificate',
  },
  {
    id: 'special',
    title: 'Special Contribution',
    amount: null,
    displayAmount: 'Any Amount (₹1+)',
    tierLabel: 'Flexible Voluntary Offering',
    description:
      'Contribute any amount starting from ₹1 according to your capacity and intention — no category is compulsory.',
    acknowledgement:
      'Official Contribution Receipt & Appreciation Certificate',
  },
];

export interface LangarConfig {
  targetAmount: number;
  upi: {
    configured: boolean;
    id: string;
    payeeName: string;
  };
  bank: {
    configured: boolean;
    accountHolder: string;
    bankName: string;
    accountType: string;
    accountNumber: string;
    ifsc: string;
    branch: string;
  };
  gateway: {
    configured: boolean;
  };
  contact: {
    phone: string;
    email: string;
  };
}

export interface BudgetExpenseEntry {
  id: number;
  categoryCode: string;
  description: string;
  amount: number;
  expenseDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BudgetCategoryItem {
  code: string;
  label: string;
  description: string;
  estimatedAmount: number;
  actualSpent: number | null;
  progressPercent?: number | null;
  isOverrun?: boolean;
  overrunAmount?: number;
  updatedAt?: string;
  expenses?: BudgetExpenseEntry[];
}

export interface RecognitionSponsor {
  id: number;
  referenceNumber: string;
  displayName: string;
  isAnonymous: boolean;
  categoryId: string;
  categoryLabel: string;
  city: string;
  country: string;
  amount: number | null;
  verificationStatus: string;
  createdAt: string;
}

export const LANGAR_DONOR_ACCESS_TOKEN_KEY = 'mgf_langar_verified_donor_access_token_v1';

export interface LangarSummaryData {
  verifiedFundsUnlocked?: boolean;
  minPaidDonationForAccess?: number;
  donorAccessName?: string;
  donorVerifiedTotal?: number;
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
  transparency: {
    estimatedProjectBudget: number;
    totalCollected: number | null;
    totalUtilised: number | null;
    remainingBalance: number | null;
    budgetUtilisationPercent?: number | null;
    hasDeficit?: boolean;
    overrunCategoryCount?: number;
    categories: BudgetCategoryItem[];
  };
  recognitionWall: RecognitionSponsor[];
}

export interface SponsorAcknowledgement {
  referenceNumber: string;
  sponsorName: string;
  categoryId: string;
  categoryLabel: string;
  committedAmount: number;
  receivedAmount: number;
  pendingAmount?: number;
  paymentStatusLabel?: string;
  contributionType: string;
  declaredPaymentStatus: string;
  verificationStatus: string;
  paymentMethod: string;
  utrNumber: string;
  city: string;
  country: string;
  hasProof?: boolean;
  createdAt: string;
}

export interface AdminSponsorRecord {
  id: number;
  referenceNumber: string;
  sponsorName: string;
  mobile: string;
  email: string;
  city: string;
  country: string;
  address: string;
  categoryId: string;
  categoryLabel: string;
  committedAmount: number;
  receivedAmount: number;
  pendingAmount?: number;
  paymentStatusLabel?: string;
  contributionType: string;
  specialMessage: string;
  occasion?: string;
  duaNames?: string;
  cashPaymentVisitDate?: string;
  bookingLanguage?: 'en' | 'ur' | 'hi' | 'ro';
  declaredPaymentStatus: string;
  verificationStatus: 'PENDING' | 'PARTIAL' | 'VERIFIED' | 'REJECTED';
  paymentMethod: string;
  utrNumber: string;
  proofFilename: string;
  proofMime: string;
  consentRecognition: boolean;
  consentShowAmount: boolean;
  isAnonymous: boolean;
  adminNotes: string;
  verifiedAt?: string | null;
  createdAt: string;
  pdfStatus?: string;
  pdfError?: string;
  pdfFilename?: string;
  sponsorEmailStatus?: string;
  sponsorEmailError?: string;
  sponsorEmailSentAt?: string | null;
  adminEmailStatus?: string;
  adminEmailError?: string;
  adminEmailSentAt?: string | null;
  emailReceiptStatus?: string;
  emailReceiptError?: string;
  emailReceiptSentAt?: string | null;
}

export interface AdminEmailLogEntry {
  id: number;
  referenceNumber: string;
  recipientRole: string;
  recipientEmail: string;
  status: string;
  pdfAttached: boolean;
  errorMessage: string;
  createdAt: string;
}

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${new Intl.NumberFormat('en-IN').format(safe)}`;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerHtmlDownload(html: string, filename: string) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadOfficialReceipt(ack: {
  referenceNumber: string;
  sponsorName: string;
  categoryLabel: string;
  committedAmount: number;
  receivedAmount: number;
  contributionType?: string;
  declaredPaymentStatus: string;
  verificationStatus: string;
  paymentMethod: string;
  utrNumber?: string;
  city?: string;
  country?: string;
  createdAt: string;
}) {
  const dateText = ack.createdAt
    ? new Date(ack.createdAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : new Date().toLocaleDateString('en-IN');

  const statusLabel =
    ack.verificationStatus === 'VERIFIED'
      ? 'Payment Verified & Received'
      : ack.verificationStatus === 'PARTIAL'
      ? 'Partially Received — Verified'
      : ack.verificationStatus === 'REJECTED'
      ? 'Not Verified'
      : 'Recorded — Pending Foundation Verification';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Hussaini Langar Acknowledgement - ${escapeHtml(ack.referenceNumber)}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px 16px; background: #050000; color: #1c1414; font-family: Georgia, 'Times New Roman', serif; }
  .sheet { max-width: 760px; margin: 0 auto; background: #fcf9f9; border: 2px solid #990000; padding: 40px 44px; }
  .top { text-align: center; border-bottom: 1px solid #d9b8b8; padding-bottom: 22px; margin-bottom: 24px; }
  .kicker { font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #990000; font-weight: bold; }
  .title { font-size: 28px; color: #1a0000; margin: 10px 0 4px; letter-spacing: 1.5px; }
  .sub { font-family: Arial, sans-serif; font-size: 13px; color: #5c4b4b; }
  .status { display: inline-block; margin-top: 14px; padding: 6px 16px; border: 1px solid #990000; color: #8B0000; background: #faeeee; font-family: Arial, sans-serif; font-size: 11px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; }
  .banner { background: #140000; color: #ffd6d6; padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; border: 1px solid #990000; }
  .banner-label { font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #ff5555; }
  .banner-val { font-size: 28px; font-weight: bold; color: #ffffff; }
  table { width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 13px; }
  td { padding: 11px 10px; border-bottom: 1px solid #ecd8d8; }
  td.k { width: 40%; color: #755b5b; text-transform: uppercase; font-size: 11px; letter-spacing: 1px; font-weight: bold; }
  td.v { color: #1c1414; font-weight: 600; }
  .foot { margin-top: 28px; padding-top: 16px; border-top: 1px solid #d9b8b8; font-family: Arial, sans-serif; font-size: 12px; color: #5c4b4b; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
  @media print { body { background: #fff; padding: 0; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div class="kicker">Maulai Growh Foundation &middot; Official Contribution Acknowledgement</div>
      <h1 class="title">HUSSAINI LANGAR</h1>
      <div class="sub">Serving Humanity in the Sacred Remembrance of Imam Hussain (AS)</div>
      <div class="status">${escapeHtml(statusLabel)}</div>
    </div>

    <div class="banner">
      <div>
        <div class="banner-label">Sponsorship Category</div>
        <div style="font-size:18px;margin-top:4px;">${escapeHtml(ack.categoryLabel)}</div>
      </div>
      <div style="text-align:right;">
        <div class="banner-label">Committed Contribution</div>
        <div class="banner-val">${escapeHtml(formatInr(ack.committedAmount))}</div>
      </div>
    </div>

    <table>
      <tr><td class="k">Reference Number</td><td class="v">${escapeHtml(ack.referenceNumber)}</td></tr>
      <tr><td class="k">Event &amp; Occasion</td><td class="v">Hussaini Langar &middot; 10th Muharram – Youm-e-Ashura</td></tr>
      <tr><td class="k">Venue</td><td class="v">Jhalra Sharif, Ajmer Sharif Dargah, Ajmer, Rajasthan, India</td></tr>
      <tr><td class="k">Sponsor / Organisation</td><td class="v">${escapeHtml(ack.sponsorName)}</td></tr>
      ${
        ack.city || ack.country
          ? `<tr><td class="k">Location</td><td class="v">${escapeHtml([ack.city, ack.country].filter(Boolean).join(', '))}</td></tr>`
          : ''
      }
      <tr><td class="k">Verified Amount Received</td><td class="v">${escapeHtml(formatInr(ack.receivedAmount))}</td></tr>
      <tr><td class="k">Declared Payment Status</td><td class="v">${escapeHtml(ack.declaredPaymentStatus)}</td></tr>
      <tr><td class="k">Payment Method</td><td class="v">${escapeHtml(ack.paymentMethod)}</td></tr>
      ${
        ack.utrNumber
          ? `<tr><td class="k">Transaction / UTR Ref</td><td class="v">${escapeHtml(ack.utrNumber)}</td></tr>`
          : ''
      }
      <tr><td class="k">Date Recorded</td><td class="v">${escapeHtml(dateText)}</td></tr>
    </table>

    <div class="foot">
      <div><strong>Maulai Growh Foundation</strong> &middot; Jhalra Sharif, Ajmer Sharif Dargah (Target ₹15,00,000)</div>
      <div style="color:#8B0000;font-weight:bold;">Labbaik Ya Hussain (AS)</div>
    </div>
  </div>
</body>
</html>`;

  triggerHtmlDownload(html, `${ack.referenceNumber}-Receipt.html`);
}

export function downloadAppreciationCertificate(ack: {
  referenceNumber: string;
  sponsorName: string;
  categoryLabel: string;
  committedAmount: number;
  createdAt: string;
}) {
  const dateText = ack.createdAt
    ? new Date(ack.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-IN');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Certificate of Appreciation - ${escapeHtml(ack.sponsorName)}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px 16px; background: #050000; font-family: Georgia, 'Times New Roman', serif; color: #1c1414; }
  .outer { max-width: 860px; margin: 0 auto; background: #fcf9f9; padding: 20px; border: 3px solid #990000; }
  .inner { border: 1.5px solid #1a0000; padding: 48px 52px; text-align: center; position: relative; }
  .org { font-family: Arial, sans-serif; font-size: 12px; letter-spacing: 4px; text-transform: uppercase; color: #990000; font-weight: bold; }
  .cert-title { font-size: 38px; color: #1a0000; margin: 14px 0 8px; letter-spacing: 2px; }
  .gold-line { width: 120px; height: 2px; background: #cc0000; margin: 16px auto 26px; }
  .lead { font-size: 15px; color: #5c4b4b; font-style: italic; margin: 0 0 14px; }
  .name { font-size: 34px; color: #1a0000; font-weight: bold; margin: 0 0 18px; border-bottom: 1px solid #d9b8b8; display: inline-block; padding: 0 28px 8px; }
  .body-text { font-size: 16px; line-height: 1.8; color: #2b2121; max-width: 640px; margin: 0 auto 26px; }
  .tier { display: inline-block; padding: 9px 24px; background: #140000; color: #ffcccc; border: 1px solid #990000; font-family: Arial, sans-serif; font-size: 12px; letter-spacing: 2.5px; text-transform: uppercase; font-weight: bold; margin-bottom: 34px; }
  .meta-row { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #d9b8b8; padding-top: 22px; margin-top: 14px; text-align: left; font-family: Arial, sans-serif; font-size: 12px; color: #5c4b4b; gap: 16px; flex-wrap: wrap; }
  .sig { text-align: right; }
  .sig strong { display: block; color: #1a0000; font-size: 14px; font-family: Georgia, serif; }
  .motto { margin-top: 24px; font-size: 13px; letter-spacing: 3px; text-transform: uppercase; color: #990000; font-weight: bold; font-family: Arial, sans-serif; }
  @media print { body { background: #fff; padding: 0; } }
</style>
</head>
<body>
  <div class="outer">
    <div class="inner">
      <div class="org">Maulai Growh Foundation &middot; Hussaini Langar Initiative</div>
      <h1 class="cert-title">Certificate of Appreciation</h1>
      <div class="gold-line"></div>
      <p class="lead">With deepest gratitude and prayers, this certificate is respectfully presented to</p>
      <div class="name">${escapeHtml(ack.sponsorName)}</div>
      <p class="body-text">
        In heartfelt recognition of your noble sponsorship and generous commitment of
        <strong>${escapeHtml(formatInr(ack.committedAmount))}</strong> towards the
        <strong>Hussaini Langar</strong> organised on <strong>10th Muharram – Youm-e-Ashura</strong> at
        <strong>Jhalra Sharif, Ajmer Sharif Dargah, Ajmer, Rajasthan, India</strong> —
        <em>Serving Humanity in the Sacred Remembrance of Imam Hussain (AS)</em>.
      </p>
      <div class="tier">${escapeHtml(ack.categoryLabel)}</div>
      <div class="meta-row">
        <div>
          <div><strong>Reference:</strong> ${escapeHtml(ack.referenceNumber)}</div>
          <div><strong>Issued On:</strong> ${escapeHtml(dateText)}</div>
        </div>
        <div class="sig">
          <strong>Maulai Growh Foundation</strong>
          <span>Hussaini Langar Committee &middot; Jhalra Sharif, Ajmer Sharif Dargah</span>
        </div>
      </div>
      <div class="motto">Labbaik Ya Hussain (AS)</div>
    </div>
  </div>
</body>
</html>`;

  triggerHtmlDownload(html, `${ack.referenceNumber}-Appreciation-Certificate.html`);
}
