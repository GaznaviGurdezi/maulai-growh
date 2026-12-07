import type { Language } from '../context/LanguageContext';

export interface ShahiDegAdminTranslation {
  backToForm: string;
  signedInAs: string;
  testEmailBtn: string;
  sendingLabel: string;
  checkDeadlinesBtn: string;
  signOutBtn: string;

  headerKicker: string;
  pageTitle: string;
  pageSubtitle: string;

  setupTitle: string;
  signInTitle: string;
  setupSubtitle: string;
  signInSubtitle: string;
  checkingStatus: string;
  adminEmailLabel: string;
  setupPasswordLabel: string;
  signInPasswordLabel: string;
  verifyingBtn: string;
  initAdminBtn: string;
  signInBtn: string;

  dismissBtn: string;

  emailSetupTitle: string;
  emailSetupPrefix: string;
  emailSetupMiddle: string;
  emailSetupSuffix: string;
  yourAdminInbox: string;

  whatsappSetupTitle: string;
  whatsappSetupPrefix: string;
  whatsappSetupSuffix: string;

  kpiPendingTitle: string;
  kpiPendingSub: string;
  kpiOverdueTitle: string;
  kpiOverdueSub: string;
  kpiAllottedTitle: string;
  kpiAllottedSub: string;
  kpiWhatsappTitle: string;
  kpiWhatsappSub: string;
  kpiAlertsTitle: string;
  kpiAlertsSub: string;

  tabPending: string;
  tabOverdue: string;
  tabAllotted: string;
  tabWhatsapp: string;
  tabAlerts: string;
  tabHistory: string;

  loadingBookings: string;

  emptyPendingTitle: string;
  emptyPendingSub: string;
  emptyOverdueTitle: string;
  emptyOverdueSub: string;
  emptyAllotted: string;
  emptyWhatsapp: string;
  emptyAlerts: string;
  emptyHistory: string;
  emptyAudit: string;

  bariDegShahi: string;
  chhotiDegShahi: string;
  bariDegShort: string;
  chhotiDegShort: string;
  paymentPrefix: string;
  badgeOverdue: string;
  registeredMobileLabel: string;
  deadlineCardTitle: string;
  duePrefix: string;
  overdueByTemplate: string;
  timeLeftTemplate: string;

  amountPaidLabel: string;
  modeFull: string;
  modeShared: string;
  paymentRefLabel: string;
  bookedTimestampLabel: string;
  purposeDuaLabel: string;
  defaultOccasion: string;

  seniorEscalatedBanner: string;

  selectDateLabel: string;
  dateConflictText: string;
  dateAvailableText: string;
  waTemplatePreviewTitle: string;
  confirmDateBtn: string;
  allottingSendingBtn: string;

  waSentBadge: string;
  waRetryScheduledBadge: string;
  waFailedBadge: string;
  waNotConfiguredBadge: string;
  waAwaitingAllotmentBadge: string;

  quickDateCheckLabel: string;
  quickDateBookedBy: string;
  quickDateOpen: string;

  colConfirmedDate: string;
  colBookingId: string;
  colShahiDeg: string;
  colCustomerMobile: string;
  colAllottedBy: string;
  colWhatsappStatus: string;
  colAction: string;
  retryWhatsappBtn: string;
  defaultAdminName: string;

  waApiStatusLabel: string;
  waApiConnected: string;
  waApiAwaiting: string;
  waRuleNote: string;
  processRetryQueueBtn: string;
  attemptsLabel: string;
  confirmedDateInline: string;
  metaMsgIdLabel: string;
  sentLabel: string;
  nextAutoRetryLabel: string;
  lastErrorLabel: string;
  retryingBtn: string;
  retrySendNowBtn: string;

  alertTypeSeniorEscalation: string;
  alertTypePreDeadline: string;
  alertTypeNewBooking: string;
  recipientLabel: string;
  acknowledgeBtn: string;
  acknowledgedLabel: string;

  historyHeading: string;
  searchPlaceholder: string;
  colCustomer: string;
  colDegAmount: string;
  colBookedAt: string;
  colAllotmentStatus: string;
  colWhatsapp: string;
  statusPendingLabel: string;
  statusAllottedLabel: string;
  statusOverdueLabel: string;
  datePendingCell: string;

  auditLogHeading: string;
  colTimestamp: string;
  colActionName: string;
  colActor: string;
  colAllottedDate: string;
  colDetails: string;

  msgSessionExpired: string;
  msgDashboardLoadError: string;
  msgDashboardNetworkError: string;
  msgAuthFailed: string;
  msgServerUnreachable: string;
  msgSelectDateFirst: string;
  msgDateAlreadyAllotted: string;
  msgCouldNotAllot: string;
  msgAllotWaSent: string;
  msgAllotWaNotConfigured: string;
  msgAllotWaRetryQueued: string;
  msgAllotNetworkError: string;
  msgWaDelivered: string;
  msgWaFailed: string;
  msgWaNetworkError: string;
  msgSweepComplete: string;
  msgSweepFailed: string;
  msgTestEmailSuccess: string;
  msgTestEmailHttpError: string;
  msgTestEmailNetworkError: string;

  // Extended Deg Admin & Offline Cash labels
  refreshBtn: string;
  refreshingBtn: string;
  lastSyncedLabel: string;
  kpiOfflineCashTitle: string;
  kpiOfflineCashVerifiedPrefix: string;
  tabOfflineCash: string;
  offlineCashPendingWord: string;
  cashDeskAddressTitle: string;
  openGoogleMaps: string;
  filterAll: string;
  filterPending: string;
  filterVerified: string;
  filterCancelled: string;
  cashSearchPlaceholder: string;
  emptyOfflineCashTitle: string;
  emptyOfflineCashSub: string;
  cashStatusPrefix: string;
  shahiDegBadge: string;
  qtyPrefix: string;
  registeredPrefix: string;
  expectedCashLabel: string;
  verifiedCashLabel: string;
  customerDetailsTitle: string;
  plannedVisitDateTitle: string;
  visitDateDisclaimer: string;
  updateVisitDateBtn: string;
  savingLabel: string;
  foundationAddressNotesTitle: string;
  occasionLabel: string;
  duaNamesLabel: string;
  staffVerifyHeading: string;
  actualAmountLabel: string;
  receiptNumberLabel: string;
  receiptNumberPlaceholder: string;
  paymentDateTimeLabel: string;
  staffNoteLabel: string;
  staffNotePlaceholder: string;
  verifyHelpShahi: string;
  verifyHelpNormal: string;
  verifyingCashBtn: string;
  verifyCashBtn: string;
  verifiedPaidPrefix: string;
  receiptInline: string;
  verifiedByInline: string;
  paymentTimeInline: string;
  pdfEmailInline: string;
  whatsappPaidInline: string;
  shahiQueueInline: string;
  goToPendingAllotmentBtn: string;
  noteInline: string;
  downloadOfficialPdfBtn: string;
  generatingPdfBtn: string;
  downloadBookingSlipBtn: string;
  resendReceiptEmailBtn: string;
  resendDateEmailBtn: string;
  openWhatsappWebBtn: string;
  markWaManualBtn: string;
  cancelBookingBtn: string;
  confirmCancelBtn: string;
  keepBookingBtn: string;
  cancelReasonPlaceholder: string;
  cancelledBadge: string;
  cancelledByInline: string;
  acknowledgeAllBtn: string;
  exportCsvBtn: string;
  alertTypeOfflineCash: string;
  checkingDateLabel: string;
  pastDateNotAllowed: string;
  historySubShahi: string;
  historySubOffline: string;
  historySubOnline: string;
  colReceiptNo: string;
  colCause: string;
  colPaymentMethod: string;
  colStatus: string;
  emptyOnlineDeg: string;
  emailSentBadge: string;
  emailFailedBadge: string;
  emailNotSentBadge: string;
  msgVisitDatePastError: string;
  msgVisitDateUpdated: string;
  msgAmountInvalid: string;
  msgCashVerified: string;
  msgCashVerifyShahiNote: string;
  msgCashVerifyEmailNote: string;
  msgCashCancelled: string;
  msgReceiptEmailResent: string;
  msgAllotmentEmailResent: string;
  msgWaMarkedManual: string;
  msgAllAlertsAcked: string;
  msgActionFailed: string;
}

export const shahiDegAdminTranslations: Record<Language, ShahiDegAdminTranslation> = {
  en: {
    backToForm: 'Back to Shahi Deg Form',
    signedInAs: 'Signed in as',
    testEmailBtn: 'Test Email',
    sendingLabel: 'Sending...',
    checkDeadlinesBtn: 'Check Deadlines',
    signOutBtn: 'Sign Out',

    headerKicker: 'Maulai Growh Foundation · Exclusive Shahi Deg Operations',
    pageTitle: 'Shahi Deg — Post-Booking Date Allotment & WhatsApp Admin',
    pageSubtitle:
      'Manage 24-hour date allotments exclusively for paid Shahi Deg bookings (Bari Deg & Chhoti Deg), prevent double bookings, track automatic WhatsApp Business Cloud API delivery & retries, and review the immutable allotment audit log.',

    setupTitle: 'First-Run Admin Setup',
    signInTitle: 'Foundation Admin Sign In',
    setupSubtitle: 'Claim initial administrator credentials for Shahi Deg management.',
    signInSubtitle: 'Authorised Foundation administrator credentials required.',
    checkingStatus: 'Checking admin status...',
    adminEmailLabel: 'Administrator Email',
    setupPasswordLabel: 'Create Strong Password (10+ chars, upper/lower/digit/symbol)',
    signInPasswordLabel: 'Administrator Password',
    verifyingBtn: 'Verifying...',
    initAdminBtn: 'Initialise Admin Account',
    signInBtn: 'Sign In to Shahi Deg Dashboard',

    dismissBtn: 'Dismiss',

    emailSetupTitle: 'Instant Email Alerts Setup Required:',
    emailSetupPrefix: 'Server Secrets',
    emailSetupMiddle: 'are not added yet. Add them in AI Studio Settings → Secrets, then click',
    emailSetupSuffix: 'to verify delivery to',
    yourAdminInbox: 'your admin inbox',

    whatsappSetupTitle: 'WhatsApp Business Cloud API Setup:',
    whatsappSetupPrefix:
      'Date allotment, 24-hour tracking, and audit logging are live. To auto-dispatch WhatsApp messages immediately on date confirmation, add',
    whatsappSetupSuffix: 'in server Settings → Secrets.',

    kpiPendingTitle: 'Pending Allotment',
    kpiPendingSub: 'Within 24h SLA',
    kpiOverdueTitle: 'Overdue Bookings',
    kpiOverdueSub: 'Never auto-cancelled',
    kpiAllottedTitle: 'Allotted Dates',
    kpiAllottedSub: 'Confirmed permanently',
    kpiWhatsappTitle: 'WhatsApp Delivered',
    kpiWhatsappSub: 'Failed/Retry:',
    kpiAlertsTitle: 'Admin Alerts',
    kpiAlertsSub: 'Unread reminders',

    tabPending: 'Shahi Deg – Date Allotment Pending',
    tabOverdue: 'Overdue Bookings',
    tabAllotted: 'Allotted Dates',
    tabWhatsapp: 'WhatsApp Status',
    tabAlerts: 'Reminders & Escalations',
    tabHistory: 'Booking History & Audit Log',

    loadingBookings: 'Loading Shahi Deg bookings...',

    emptyPendingTitle: 'No Shahi Deg bookings currently pending date allotment.',
    emptyPendingSub:
      'Every newly paid Bari Deg or Chhoti Deg booking automatically appears here with a live 24-hour countdown.',
    emptyOverdueTitle: 'Zero overdue Shahi Deg bookings.',
    emptyOverdueSub:
      'Bookings whose 24-hour deadline passes are flagged here and escalated to the Senior Admin — paid bookings are never automatically cancelled.',
    emptyAllotted: 'No Shahi Deg dates have been allotted yet.',
    emptyWhatsapp:
      'No WhatsApp notifications triggered yet. Notifications dispatch automatically as soon as an admin confirms a Shahi Deg date.',
    emptyAlerts: 'No pre-deadline reminders or senior admin overdue escalations recorded yet.',
    emptyHistory: 'No matching Shahi Deg bookings found.',
    emptyAudit: 'No audit log entries yet.',

    bariDegShahi: 'Bari Deg (Shahi)',
    chhotiDegShahi: 'Chhoti Deg (Shahi)',
    bariDegShort: 'Bari Deg',
    chhotiDegShort: 'Chhoti Deg',
    paymentPrefix: 'Payment:',
    badgeOverdue: 'Date Allotment Overdue',
    registeredMobileLabel: 'Registered Mobile:',
    deadlineCardTitle: '24-Hour Allotment Deadline',
    duePrefix: 'Due:',
    overdueByTemplate: 'Overdue by {h}h {m}m',
    timeLeftTemplate: '{h}h {m}m {s}s left',

    amountPaidLabel: 'Amount Paid',
    modeFull: 'Full',
    modeShared: 'Shared',
    paymentRefLabel: 'Payment Ref / UTR',
    bookedTimestampLabel: 'Booked Timestamp',
    purposeDuaLabel: 'Purpose / Dua',
    defaultOccasion: 'Mannat / Niyaz',

    seniorEscalatedBanner:
      'Senior Admin escalated ({time}). Paid booking is protected and never auto-cancelled — please confirm and allot a date immediately.',

    selectDateLabel: 'Select Available Shahi Deg Date',
    dateConflictText: 'Unavailable — already allotted to {bookingId} ({customerName}).',
    dateAvailableText: '{date} is available (no Shahi Deg conflict).',
    waTemplatePreviewTitle: 'Auto-WhatsApp Template Preview',
    confirmDateBtn: 'Confirm Date & Notify',
    allottingSendingBtn: 'Allotting & Sending...',

    waSentBadge: 'WhatsApp Sent',
    waRetryScheduledBadge: 'Retry Scheduled',
    waFailedBadge: 'Delivery Failed',
    waNotConfiguredBadge: 'API Not Configured',
    waAwaitingAllotmentBadge: 'Awaiting Date Allotment',

    quickDateCheckLabel: 'Check Shahi Deg Date Availability',
    quickDateBookedBy: 'Booked by {bookingId} ({customerName} · {degTitle})',
    quickDateOpen: '{date} is OPEN and available for Shahi Deg allotment.',

    colConfirmedDate: 'Confirmed Date',
    colBookingId: 'Booking ID',
    colShahiDeg: 'Shahi Deg',
    colCustomerMobile: 'Customer & Mobile',
    colAllottedBy: 'Allotted By',
    colWhatsappStatus: 'WhatsApp Status',
    colAction: 'Action',
    retryWhatsappBtn: 'Retry WhatsApp',
    defaultAdminName: 'Admin',

    waApiStatusLabel: 'WhatsApp Business Cloud API:',
    waApiConnected: 'Connected & Active',
    waApiAwaiting: 'Awaiting server credentials (WHATSAPP_PHONE_NUMBER_ID & WHATSAPP_ACCESS_TOKEN)',
    waRuleNote: 'Messages are strictly blocked until a Shahi Deg date is allotted and confirmed by an admin.',
    processRetryQueueBtn: 'Process Retry Queue Now',
    attemptsLabel: 'Attempts:',
    confirmedDateInline: 'Confirmed Date:',
    metaMsgIdLabel: 'Meta Message ID:',
    sentLabel: 'Sent:',
    nextAutoRetryLabel: 'Next automatic retry:',
    lastErrorLabel: 'Last error:',
    retryingBtn: 'Retrying...',
    retrySendNowBtn: 'Retry Send Now',

    alertTypeSeniorEscalation: 'Senior Admin Overdue Escalation',
    alertTypePreDeadline: 'Pre-Deadline Admin Reminder',
    alertTypeNewBooking: 'New Shahi Deg Booking Alert',
    recipientLabel: 'Recipient:',
    acknowledgeBtn: 'Acknowledge',
    acknowledgedLabel: 'Acknowledged',

    historyHeading: 'Complete Shahi Deg Booking History',
    searchPlaceholder: 'Search Booking ID, name, mobile, date...',
    colCustomer: 'Customer',
    colDegAmount: 'Deg & Amount',
    colBookedAt: 'Booked At',
    colAllotmentStatus: 'Allotment Status',
    colWhatsapp: 'WhatsApp',
    statusPendingLabel: 'Pending',
    statusAllottedLabel: 'Allotted',
    statusOverdueLabel: 'Date Allotment Overdue',
    datePendingCell: 'Pending',

    auditLogHeading: 'Date Allotment & Notification Audit Log',
    colTimestamp: 'Timestamp',
    colActionName: 'Action',
    colActor: 'Actor',
    colAllottedDate: 'Allotted Date',
    colDetails: 'Details',

    msgSessionExpired: 'Session expired. Please sign in again.',
    msgDashboardLoadError: 'Could not load Shahi Deg dashboard.',
    msgDashboardNetworkError: 'Network error loading Shahi Deg dashboard.',
    msgAuthFailed: 'Authentication failed.',
    msgServerUnreachable: 'Unable to reach server. Please try again.',
    msgSelectDateFirst: 'Please select an available date for {bookingId} first.',
    msgDateAlreadyAllotted:
      '{date} is already allotted to {bookingId} ({customerName}). Choose a different date.',
    msgCouldNotAllot: 'Could not allot date.',
    msgAllotWaSent:
      'Date {date} permanently allotted to {bookingId} and WhatsApp confirmation sent automatically to {mobile}.',
    msgAllotWaNotConfigured:
      'Date {date} permanently allotted to {bookingId}. Add WHATSAPP_PHONE_NUMBER_ID & WHATSAPP_ACCESS_TOKEN in server Secrets, then click "Retry WhatsApp" to dispatch automatically.',
    msgAllotWaRetryQueued:
      'Date {date} permanently allotted to {bookingId}. WhatsApp delivery queued for automatic retry ({error}).',
    msgAllotNetworkError: 'Network error while allotting Shahi Deg date.',
    msgWaDelivered: 'WhatsApp confirmation delivered for {bookingId} (Message ID: {messageId}).',
    msgWaFailed: 'WhatsApp delivery attempt did not succeed.',
    msgWaNetworkError: 'Network error retrying WhatsApp notification.',
    msgSweepComplete:
      'Deadline & retry check completed: {reminders} reminder(s), {overdue} overdue escalation(s), {retries} WhatsApp retry attempt(s).',
    msgSweepFailed: 'Failed to run deadline sweep.',
    msgTestEmailSuccess:
      'Test booking alert email sent successfully to {recipient} ({provider}). Please check your inbox.',
    msgTestEmailHttpError:
      'Server returned HTTP {status}. Please verify SMTP_HOST, SMTP_USER, and SMTP_PASS in Settings → Secrets and try again.',
    msgTestEmailNetworkError:
      'Could not reach the server ({reason}). Please refresh the page and try again.',

    refreshBtn: 'Refresh',
    refreshingBtn: 'Refreshing...',
    lastSyncedLabel: 'Synced:',
    kpiOfflineCashTitle: 'Offline Cash Pending',
    kpiOfflineCashVerifiedPrefix: 'Verified:',
    tabOfflineCash: 'Offline Cash',
    offlineCashPendingWord: 'Pending',
    cashDeskAddressTitle: 'Foundation Cash Desk Address',
    openGoogleMaps: 'Open in Google Maps',
    filterAll: 'All',
    filterPending: 'Pending',
    filterVerified: 'Verified PAID',
    filterCancelled: 'Cancelled',
    cashSearchPlaceholder: 'Search Booking ID, name, mobile, receipt, visit date...',
    emptyOfflineCashTitle: 'No offline cash Deg bookings in this view.',
    emptyOfflineCashSub:
      'When customers choose Offline Cash Payment on /deg-booking, their pending bookings and planned cash visit dates appear here for staff verification.',
    cashStatusPrefix: 'Cash:',
    shahiDegBadge: 'Shahi Deg',
    qtyPrefix: 'Qty:',
    registeredPrefix: 'Registered:',
    expectedCashLabel: 'Expected Cash Amount',
    verifiedCashLabel: 'Verified Cash Received',
    customerDetailsTitle: 'Customer Details',
    plannedVisitDateTitle: 'Planned Cash Payment Visit Date',
    visitDateDisclaimer: 'Cash visit date only — NOT a Deg service or Shahi Deg allotment date.',
    updateVisitDateBtn: 'Update Visit Date',
    savingLabel: 'Saving...',
    foundationAddressNotesTitle: 'Foundation Address & Booking Notes',
    occasionLabel: 'Occasion:',
    duaNamesLabel: 'Dua Names:',
    staffVerifyHeading: 'Staff Cash Payment Verification (Marks Booking as PAID)',
    actualAmountLabel: 'Actual Amount Received (INR) *',
    receiptNumberLabel: 'Receipt Number (blank = auto MGF-...)',
    receiptNumberPlaceholder: 'Auto-generate MGF-...',
    paymentDateTimeLabel: 'Payment Date & Time *',
    staffNoteLabel: 'Staff Verification Note (optional)',
    staffNotePlaceholder: 'e.g., Received at Ajmer office counter',
    verifyHelpShahi:
      'Verifying marks this booking PAID, generates & emails the official PDF receipt, and immediately starts the 24-hour Shahi Deg Date Allotment timer.',
    verifyHelpNormal:
      'Verifying marks this booking PAID, generates & emails the official PDF receipt, and completes payment verification.',
    verifyingCashBtn: 'Verifying Cash...',
    verifyCashBtn: 'Verify Cash Received & Mark PAID',
    verifiedPaidPrefix: 'Verified PAID',
    receiptInline: 'Receipt:',
    verifiedByInline: 'Verified by',
    paymentTimeInline: 'Payment Time:',
    pdfEmailInline: 'PDF Email:',
    whatsappPaidInline: 'WhatsApp Paid:',
    shahiQueueInline: 'Shahi Deg Queue:',
    goToPendingAllotmentBtn: 'Open Shahi Allotment',
    noteInline: 'Note:',
    downloadOfficialPdfBtn: 'Download Official PDF Receipt',
    generatingPdfBtn: 'Generating PDF...',
    downloadBookingSlipBtn: 'Booking Slip PDF',
    resendReceiptEmailBtn: 'Resend Receipt Email',
    resendDateEmailBtn: 'Resend Date Email',
    openWhatsappWebBtn: 'Send via WhatsApp Web',
    markWaManualBtn: 'Mark Sent',
    cancelBookingBtn: 'Cancel Booking',
    confirmCancelBtn: 'Confirm Cancel',
    keepBookingBtn: 'Keep',
    cancelReasonPlaceholder: 'Reason (e.g., Donor cancelled / no-show)',
    cancelledBadge: 'CANCELLED',
    cancelledByInline: 'Cancelled by',
    acknowledgeAllBtn: 'Acknowledge All',
    exportCsvBtn: 'Export CSV',
    alertTypeOfflineCash: 'New Offline Cash Booking',
    checkingDateLabel: 'Checking live availability...',
    pastDateNotAllowed: 'Past dates cannot be allotted.',
    historySubShahi: 'Shahi Deg Queue',
    historySubOffline: 'Offline Cash Bookings',
    historySubOnline: 'Online Deg Donations',
    colReceiptNo: 'Receipt No.',
    colCause: 'Deg / Cause',
    colPaymentMethod: 'Method',
    colStatus: 'Status',
    emptyOnlineDeg: 'No online Deg donations recorded yet.',
    emailSentBadge: 'Email Sent',
    emailFailedBadge: 'Email Failed',
    emailNotSentBadge: 'Email Pending',
    msgVisitDatePastError:
      'Please choose today or an upcoming date for the planned cash payment visit date.',
    msgVisitDateUpdated:
      'Planned cash payment visit date updated to {date} for {bookingId} and logged to audit history.',
    msgAmountInvalid: 'Please enter a valid actual cash amount received.',
    msgCashVerified: 'Cash payment verified & marked PAID for {bookingId} (Receipt: {receipt}, Amount: {amount}).',
    msgCashVerifyShahiNote: ' 24-hour Shahi Deg Date Allotment timer has now started in the Pending Allotment tab.',
    msgCashVerifyEmailNote: ' Official PDF receipt emailed to customer.',
    msgCashCancelled: 'Offline cash booking {bookingId} has been cancelled and recorded in the audit log.',
    msgReceiptEmailResent: 'Official paid PDF receipt resent to {email}.',
    msgAllotmentEmailResent: 'Confirmed Shahi Deg date email sent to {email}.',
    msgWaMarkedManual: 'WhatsApp delivery marked as manually sent for {bookingId}.',
    msgAllAlertsAcked: 'Marked {count} alert(s) as acknowledged.',
    msgActionFailed: 'Could not complete this action right now. Please try again.',
  },

  ur: {
    backToForm: 'شاہی دیگ فارم پر واپس جائیں',
    signedInAs: 'لاگ ان بطور',
    testEmailBtn: 'ٹیسٹ ای میل',
    sendingLabel: 'بھیجا جا رہا ہے...',
    checkDeadlinesBtn: 'آخری مدت چیک کریں',
    signOutBtn: 'سائن آؤٹ',

    headerKicker: 'مولائی گروہ فاؤنڈیشن · خصوصی شاہی دیگ انتظامیہ',
    pageTitle: 'شاہی دیگ — بکنگ کے بعد تاریخ الاٹمنٹ اور واٹس ایپ ایڈمن',
    pageSubtitle:
      'صرف ادائیگی شدہ شاہی دیگ بکنگز (بڑی دیگ اور چھوٹی دیگ) کے لیے 24 گھنٹوں کے اندر تاریخ مقرر کریں، ڈبل بکنگ روکیں، خودکار واٹس ایپ کلاؤڈ API پیغامات کی نگرانی کریں، اور مکمل آڈٹ لاگ دیکھیں۔',

    setupTitle: 'پہلی بار ایڈمن سیٹ اپ',
    signInTitle: 'فاؤنڈیشن ایڈمن سائن اِن',
    setupSubtitle: 'شاہی دیگ انتظامیہ کے لیے ابتدائی ایڈمن اکاؤنٹ بنائیں۔',
    signInSubtitle: 'مجاز فاؤنڈیشن ایڈمن کی تفصیلات درکار ہیں۔',
    checkingStatus: 'ایڈمن اسٹیٹس چیک کیا جا رہا ہے...',
    adminEmailLabel: 'ایڈمنسٹریٹر ای میل',
    setupPasswordLabel: 'مضبوط پاس ورڈ بنائیں (کم از کم 10 حروف، بڑے/چھوٹے حروف، عدد اور علامت)',
    signInPasswordLabel: 'ایڈمنسٹریٹر پاس ورڈ',
    verifyingBtn: 'تصدیق ہو رہی ہے...',
    initAdminBtn: 'ایڈمن اکاؤنٹ شروع کریں',
    signInBtn: 'شاہی دیگ ڈیش بورڈ میں سائن اِن کریں',

    dismissBtn: 'بند کریں',

    emailSetupTitle: 'فوری ای میل الرٹ سیٹ اپ درکار ہے:',
    emailSetupPrefix: 'سرور سیکرٹس',
    emailSetupMiddle: 'ابھی شامل نہیں کیے گئے۔ انہیں AI Studio Settings → Secrets میں شامل کریں، پھر',
    emailSetupSuffix: 'پر کلک کر کے ای میل وصولی کی تصدیق کریں:',
    yourAdminInbox: 'آپ کا ایڈمن ان باکس',

    whatsappSetupTitle: 'واٹس ایپ بزنس کلاؤڈ API سیٹ اپ:',
    whatsappSetupPrefix:
      'تاریخ الاٹمنٹ، 24 گھنٹے کی نگرانی اور آڈٹ لاگ فعال ہیں۔ تاریخ کنفرم ہوتے ہی خودکار واٹس ایپ پیغام بھیجنے کے لیے',
    whatsappSetupSuffix: 'کو سرور Settings → Secrets میں شامل کریں۔',

    kpiPendingTitle: 'زیرِ التواء تاریخ الاٹمنٹ',
    kpiPendingSub: '24 گھنٹے کی مدت میں',
    kpiOverdueTitle: 'مدت گزرنے والی بکنگز',
    kpiOverdueSub: 'ادائیگی شدہ بکنگ منسوخ نہیں ہوتی',
    kpiAllottedTitle: 'مقرر کردہ تاریخیں',
    kpiAllottedSub: 'مستقل طور پر کنفرم',
    kpiWhatsappTitle: 'واٹس ایپ پیغامات بھیجے گئے',
    kpiWhatsappSub: 'ناکام / دوبارہ کوشش:',
    kpiAlertsTitle: 'ایڈمن الرٹس',
    kpiAlertsSub: 'نہ پڑھے گئے یاد دہانی پیغامات',

    tabPending: 'شاہی دیگ — تاریخ الاٹمنٹ زیرِ التواء',
    tabOverdue: 'مدت گزرنے والی بکنگز',
    tabAllotted: 'مقرر کردہ تاریخیں',
    tabWhatsapp: 'واٹس ایپ اسٹیٹس',
    tabAlerts: 'یاد دہانیاں اور سینئر الرٹس',
    tabHistory: 'بکنگ ہسٹری اور آڈٹ لاگ',

    loadingBookings: 'شاہی دیگ بکنگز لوڈ ہو رہی ہیں...',

    emptyPendingTitle: 'اس وقت کوئی شاہی دیگ بکنگ تاریخ الاٹمنٹ کے انتظار میں نہیں ہے۔',
    emptyPendingSub:
      'ہر نئی ادائیگی شدہ بڑی دیگ یا چھوٹی دیگ بکنگ 24 گھنٹے کے لائیو کاؤنٹ ڈاؤن کے ساتھ خودکار طور پر یہاں ظاہر ہوتی ہے۔',
    emptyOverdueTitle: 'کوئی اوور ڈیو شاہی دیگ بکنگ موجود نہیں۔',
    emptyOverdueSub:
      'جن بکنگز کی 24 گھنٹے کی مدت گزر جاتی ہے وہ یہاں نشان زد ہو کر سینئر ایڈمن کو بھیجی جاتی ہیں — ادائیگی شدہ بکنگ کبھی خودکار منسوخ نہیں ہوتی۔',
    emptyAllotted: 'ابھی تک کسی شاہی دیگ کی تاریخ مقرر نہیں کی گئی۔',
    emptyWhatsapp:
      'ابھی تک کوئی واٹس ایپ پیغام نہیں بھیجا گیا۔ جیسے ہی ایڈمن شاہی دیگ کی تاریخ کنفرم کریں گے، پیغام خودکار طور پر روانہ ہو جائے گا۔',
    emptyAlerts: 'ابھی تک کوئی یاد دہانی یا سینئر ایڈمن الرٹ درج نہیں ہوا۔',
    emptyHistory: 'تلاش کے مطابق کوئی شاہی دیگ بکنگ نہیں ملی۔',
    emptyAudit: 'ابھی تک کوئی آڈٹ لاگ اندراج موجود نہیں۔',

    bariDegShahi: 'بڑی دیگ (شاہی)',
    chhotiDegShahi: 'چھوٹی دیگ (شاہی)',
    bariDegShort: 'بڑی دیگ',
    chhotiDegShort: 'چھوٹی دیگ',
    paymentPrefix: 'ادائیگی:',
    badgeOverdue: 'تاریخ الاٹمنٹ میں تاخیر (Overdue)',
    registeredMobileLabel: 'رجسٹرڈ موبائل نمبر:',
    deadlineCardTitle: '24 گھنٹے کی تاریخ الاٹمنٹ مدت',
    duePrefix: 'آخری وقت:',
    overdueByTemplate: '{h} گھنٹے {m} منٹ زائد',
    timeLeftTemplate: '{h} گھنٹے {m} منٹ {s} سیکنڈ باقی',

    amountPaidLabel: 'ادا کردہ رقم',
    modeFull: 'مکمل',
    modeShared: 'حصہ',
    paymentRefLabel: 'ادائیگی ریفرنس / UTR',
    bookedTimestampLabel: 'بکنگ کا وقت',
    purposeDuaLabel: 'نیت / دعا',
    defaultOccasion: 'منت / نیاز',

    seniorEscalatedBanner:
      'سینئر ایڈمن کو اطلاع کر دی گئی ہے ({time})۔ ادائیگی شدہ بکنگ محفوظ ہے اور کبھی خودکار منسوخ نہیں ہوتی — براہِ کرم فوری تاریخ مقرر کریں۔',

    selectDateLabel: 'دستیاب شاہی دیگ تاریخ منتخب کریں',
    dateConflictText: 'دستیاب نہیں — یہ تاریخ پہلے ہی {bookingId} ({customerName}) کو دی جا چکی ہے۔',
    dateAvailableText: '{date} دستیاب ہے (کوئی دوسری شاہی دیگ بک نہیں)۔',
    waTemplatePreviewTitle: 'خودکار واٹس ایپ پیغام کا پیش نظارہ',
    confirmDateBtn: 'تاریخ کنفرم کریں اور پیغام بھیجیں',
    allottingSendingBtn: 'تاریخ مقرر اور پیغام ارسال ہو رہا ہے...',

    waSentBadge: 'واٹس ایپ بھیجا گیا',
    waRetryScheduledBadge: 'دوبارہ کوشش طے شدہ',
    waFailedBadge: 'ارسال ناکام',
    waNotConfiguredBadge: 'API سیٹ اپ نہیں',
    waAwaitingAllotmentBadge: 'تاریخ الاٹمنٹ کا انتظار',

    quickDateCheckLabel: 'شاہی دیگ تاریخ کی دستیابی چیک کریں',
    quickDateBookedBy: 'یہ تاریخ {bookingId} ({customerName} · {degTitle}) کے نام بک ہے',
    quickDateOpen: '{date} خالی اور شاہی دیگ الاٹمنٹ کے لیے دستیاب ہے۔',

    colConfirmedDate: 'کنفرم تاریخ',
    colBookingId: 'بکنگ آئی ڈی',
    colShahiDeg: 'شاہی دیگ',
    colCustomerMobile: 'کسٹمر اور موبائل',
    colAllottedBy: 'الاٹ کنندہ',
    colWhatsappStatus: 'واٹس ایپ اسٹیٹس',
    colAction: 'عمل',
    retryWhatsappBtn: 'واٹس ایپ دوبارہ بھیجیں',
    defaultAdminName: 'ایڈمن',

    waApiStatusLabel: 'واٹس ایپ بزنس کلاؤڈ API:',
    waApiConnected: 'مربوط اور فعال',
    waApiAwaiting: 'سرور سیکرٹس کا انتظار (WHATSAPP_PHONE_NUMBER_ID اور WHATSAPP_ACCESS_TOKEN)',
    waRuleNote: 'جب تک ایڈمن شاہی دیگ کی تاریخ مقرر اور کنفرم نہ کریں، کوئی پیغام نہیں بھیجا جاتا۔',
    processRetryQueueBtn: 'ری ٹرائی قطار ابھی چلائیں',
    attemptsLabel: 'کوششیں:',
    confirmedDateInline: 'کنفرم تاریخ:',
    metaMsgIdLabel: 'میٹا میسج آئی ڈی:',
    sentLabel: 'بھیجا گیا:',
    nextAutoRetryLabel: 'اگلی خودکار کوشش:',
    lastErrorLabel: 'آخری خرابی:',
    retryingBtn: 'دوبارہ کوشش ہو رہی ہے...',
    retrySendNowBtn: 'ابھی دوبارہ بھیجیں',

    alertTypeSeniorEscalation: 'سینئر ایڈمن اوور ڈیو الرٹ',
    alertTypePreDeadline: 'آخری مدت سے قبل ایڈمن یاد دہانی',
    alertTypeNewBooking: 'نئی شاہی دیگ بکنگ الرٹ',
    recipientLabel: 'وصول کنندہ:',
    acknowledgeBtn: 'تصدیق کریں',
    acknowledgedLabel: 'تصدیق شدہ',

    historyHeading: 'شاہی دیگ بکنگز کی مکمل تاریخ',
    searchPlaceholder: 'بکنگ آئی ڈی، نام، موبائل یا تاریخ تلاش کریں...',
    colCustomer: 'کسٹمر',
    colDegAmount: 'دیگ اور رقم',
    colBookedAt: 'بکنگ کا وقت',
    colAllotmentStatus: 'الاٹمنٹ اسٹیٹس',
    colWhatsapp: 'واٹس ایپ',
    statusPendingLabel: 'زیرِ التواء',
    statusAllottedLabel: 'مقرر شدہ',
    statusOverdueLabel: 'تاریخ الاٹمنٹ میں تاخیر',
    datePendingCell: 'زیرِ التواء',

    auditLogHeading: 'تاریخ الاٹمنٹ اور نوٹیفکیشن آڈٹ لاگ',
    colTimestamp: 'وقت',
    colActionName: 'کارروائی',
    colActor: 'انجام دہندہ',
    colAllottedDate: 'مقرر کردہ تاریخ',
    colDetails: 'تفصیلات',

    msgSessionExpired: 'سیشن ختم ہو گیا ہے۔ براہِ کرم دوبارہ سائن اِن کریں۔',
    msgDashboardLoadError: 'شاہی دیگ ڈیش بورڈ لوڈ نہیں ہو سکا۔',
    msgDashboardNetworkError: 'ڈیش بورڈ لوڈ کرنے میں نیٹ ورک خرابی پیش آئی۔',
    msgAuthFailed: 'تصدیق ناکام رہی۔',
    msgServerUnreachable: 'سرور سے رابطہ نہیں ہو سکا۔ براہِ کرم دوبارہ کوشش کریں۔',
    msgSelectDateFirst: 'براہِ کرم پہلے {bookingId} کے لیے دستیاب تاریخ منتخب کریں۔',
    msgDateAlreadyAllotted:
      '{date} پہلے ہی {bookingId} ({customerName}) کو دی جا چکی ہے۔ براہِ کرم دوسری تاریخ منتخب کریں۔',
    msgCouldNotAllot: 'تاریخ مقرر نہیں کی جا سکی۔',
    msgAllotWaSent:
      'تاریخ {date} مستقل طور پر {bookingId} کے نام مقرر ہو گئی اور {mobile} پر خودکار واٹس ایپ تصدیق بھیج دی گئی۔',
    msgAllotWaNotConfigured:
      'تاریخ {date} مستقل طور پر {bookingId} کے نام مقرر ہو گئی۔ خودکار واٹس ایپ بھیجنے کے لیے سرور Secrets میں WHATSAPP_PHONE_NUMBER_ID اور WHATSAPP_ACCESS_TOKEN شامل کریں، پھر "واٹس ایپ دوبارہ بھیجیں" پر کلک کریں۔',
    msgAllotWaRetryQueued:
      'تاریخ {date} مستقل طور پر {bookingId} کے نام مقرر ہو گئی۔ واٹس ایپ پیغام خودکار دوبارہ کوشش کے لیے قطار میں شامل ہے ({error})۔',
    msgAllotNetworkError: 'شاہی دیگ تاریخ مقرر کرنے میں نیٹ ورک خرابی پیش آئی۔',
    msgWaDelivered: '{bookingId} کے لیے واٹس ایپ تصدیق پہنچ گئی (میسج آئی ڈی: {messageId})۔',
    msgWaFailed: 'واٹس ایپ پیغام ارسال نہیں ہو سکا۔',
    msgWaNetworkError: 'واٹس ایپ دوبارہ بھیجنے میں نیٹ ورک خرابی پیش آئی۔',
    msgSweepComplete:
      'آخری مدت اور ری ٹرائی جانچ مکمل: {reminders} یاد دہانی، {overdue} اوور ڈیو الرٹ، {retries} واٹس ایپ ری ٹرائی۔',
    msgSweepFailed: 'آخری مدت کی جانچ ناکام رہی۔',
    msgTestEmailSuccess:
      'ٹیسٹ بکنگ الرٹ ای میل کامیابی کے ساتھ {recipient} ({provider}) پر بھیج دی گئی۔ براہِ کرم اپنا ان باکس چیک کریں۔',
    msgTestEmailHttpError:
      'سرور سے HTTP {status} جواب موصول ہوا۔ براہِ کرم Settings → Secrets میں SMTP_HOST، SMTP_USER اور SMTP_PASS چیک کریں۔',
    msgTestEmailNetworkError:
      'سرور سے رابطہ نہیں ہو سکا ({reason})۔ براہِ کرم صفحہ ری فریش کر کے دوبارہ کوشش کریں۔',

    refreshBtn: 'ری فریش',
    refreshingBtn: 'ری فریش ہو رہا ہے...',
    lastSyncedLabel: 'آخری اپ ڈیٹ:',
    kpiOfflineCashTitle: 'آف لائن کیش زیرِ التواء',
    kpiOfflineCashVerifiedPrefix: 'تصدیق شدہ:',
    tabOfflineCash: 'آف لائن کیش',
    offlineCashPendingWord: 'زیرِ التواء',
    cashDeskAddressTitle: 'فاؤنڈیشن کیش کاؤنٹر کا پتہ',
    openGoogleMaps: 'گوگل میپس پر کھولیں',
    filterAll: 'تمام',
    filterPending: 'زیرِ التواء',
    filterVerified: 'تصدیق شدہ PAID',
    filterCancelled: 'منسوخ شدہ',
    cashSearchPlaceholder: 'بکنگ آئی ڈی، نام، موبائل، رسید یا وزٹ تاریخ تلاش کریں...',
    emptyOfflineCashTitle: 'اس فہرست میں کوئی آف لائن کیش دیگ بکنگ موجود نہیں۔',
    emptyOfflineCashSub:
      'جب صارفین دیگ فارم پر آف لائن کیش ادائیگی منتخب کرتے ہیں تو ان کی بکنگز اور وزٹ تاریخیں عملے کی تصدیق کے لیے یہاں ظاہر ہوتی ہیں۔',
    cashStatusPrefix: 'کیش:',
    shahiDegBadge: 'شاہی دیگ',
    qtyPrefix: 'تعداد:',
    registeredPrefix: 'رجسٹریشن:',
    expectedCashLabel: 'متوقع کیش رقم',
    verifiedCashLabel: 'تصدیق شدہ موصولہ کیش',
    customerDetailsTitle: 'کسٹمر کی تفصیلات',
    plannedVisitDateTitle: 'کیش ادائیگی کے لیے طے شدہ وزٹ تاریخ',
    visitDateDisclaimer: 'یہ صرف کیش ادائیگی کی وزٹ تاریخ ہے — دیگ یا شاہی دیگ کی تاریخ نہیں۔',
    updateVisitDateBtn: 'وزٹ تاریخ اپ ڈیٹ کریں',
    savingLabel: 'محفوظ ہو رہا ہے...',
    foundationAddressNotesTitle: 'فاؤنڈیشن کا پتہ اور بکنگ نوٹس',
    occasionLabel: 'موقع / نیت:',
    duaNamesLabel: 'دعا کے نام:',
    staffVerifyHeading: 'عملے کی کیش تصدیق (بکنگ کو PAID قرار دیں)',
    actualAmountLabel: 'اصل موصولہ کیش رقم (INR) *',
    receiptNumberLabel: 'رسید نمبر (خالی چھوڑیں = خودکار MGF-...)',
    receiptNumberPlaceholder: 'خودکار MGF-...',
    paymentDateTimeLabel: 'ادائیگی کی تاریخ اور وقت *',
    staffNoteLabel: 'عملے کا نوٹ (اختیاری)',
    staffNotePlaceholder: 'مثلاً اجمیر آفس کاؤنٹر پر وصول ہوئی',
    verifyHelpShahi:
      'تصدیق کرنے سے بکنگ PAID ہو جائے گی، سرکاری PDF رسید تیار ہو کر ای میل ہوگی، اور شاہی دیگ کا 24 گھنٹے کا الاٹمنٹ ٹائمر فوراً شروع ہو جائے گا۔',
    verifyHelpNormal:
      'تصدیق کرنے سے بکنگ PAID ہو جائے گی، سرکاری PDF رسید تیار ہو کر ای میل ہوگی، اور ادائیگی مکمل ہو جائے گی۔',
    verifyingCashBtn: 'کیش کی تصدیق ہو رہی ہے...',
    verifyCashBtn: 'کیش وصولی کی تصدیق کریں اور PAID کریں',
    verifiedPaidPrefix: 'تصدیق شدہ PAID',
    receiptInline: 'رسید:',
    verifiedByInline: 'تصدیق کنندہ:',
    paymentTimeInline: 'ادائیگی کا وقت:',
    pdfEmailInline: 'PDF ای میل:',
    whatsappPaidInline: 'واٹس ایپ ادائیگی:',
    shahiQueueInline: 'شاہی دیگ قطار:',
    goToPendingAllotmentBtn: 'شاہی الاٹمنٹ کھولیں',
    noteInline: 'نوٹ:',
    downloadOfficialPdfBtn: 'سرکاری PDF رسید ڈاؤن لوڈ کریں',
    generatingPdfBtn: 'PDF تیار ہو رہی ہے...',
    downloadBookingSlipBtn: 'بکنگ سلپ PDF',
    resendReceiptEmailBtn: 'رسید ای میل دوبارہ بھیجیں',
    resendDateEmailBtn: 'تاریخ ای میل دوبارہ بھیجیں',
    openWhatsappWebBtn: 'واٹس ایپ ویب سے بھیجیں',
    markWaManualBtn: 'بھیجا گیا نشان لگائیں',
    cancelBookingBtn: 'بکنگ منسوخ کریں',
    confirmCancelBtn: 'منسوخی کی تصدیق',
    keepBookingBtn: 'برقرار رکھیں',
    cancelReasonPlaceholder: 'وجہ (مثلاً کسٹمر نے منسوخ کی / حاضر نہ ہوئے)',
    cancelledBadge: 'منسوخ شدہ',
    cancelledByInline: 'منسوخ کنندہ:',
    acknowledgeAllBtn: 'سب کی تصدیق کریں',
    exportCsvBtn: 'CSV ڈاؤن لوڈ',
    alertTypeOfflineCash: 'نئی آف لائن کیش بکنگ',
    checkingDateLabel: 'لائیو دستیابی چیک ہو رہی ہے...',
    pastDateNotAllowed: 'گزشتہ تاریخ مقرر نہیں کی جا سکتی۔',
    historySubShahi: 'شاہی دیگ قطار',
    historySubOffline: 'آف لائن کیش بکنگز',
    historySubOnline: 'آن لائن دیگ ادائیگیاں',
    colReceiptNo: 'رسید نمبر',
    colCause: 'دیگ / مد',
    colPaymentMethod: 'طریقہ',
    colStatus: 'اسٹیٹس',
    emptyOnlineDeg: 'ابھی تک کوئی آن لائن دیگ ادائیگی درج نہیں ہوئی۔',
    emailSentBadge: 'ای میل بھیجی گئی',
    emailFailedBadge: 'ای میل ناکام',
    emailNotSentBadge: 'ای میل زیرِ التواء',
    msgVisitDatePastError: 'براہِ کرم کیش وزٹ کے لیے آج یا آنے والی تاریخ منتخب کریں۔',
    msgVisitDateUpdated: '{bookingId} کی وزٹ تاریخ {date} کر دی گئی اور آڈٹ لاگ میں درج ہو گئی۔',
    msgAmountInvalid: 'براہِ کرم درست موصولہ کیش رقم درج کریں۔',
    msgCashVerified: '{bookingId} کی کیش ادائیگی کی تصدیق ہو گئی اور PAID کر دی گئی (رسید: {receipt}، رقم: {amount})۔',
    msgCashVerifyShahiNote: ' شاہی دیگ کا 24 گھنٹے کا تاریخ الاٹمنٹ ٹائمر اب شروع ہو گیا ہے۔',
    msgCashVerifyEmailNote: ' سرکاری PDF رسید کسٹمر کو ای میل کر دی گئی۔',
    msgCashCancelled: 'آف لائن کیش بکنگ {bookingId} منسوخ کر دی گئی اور آڈٹ لاگ میں درج ہو گئی۔',
    msgReceiptEmailResent: 'سرکاری PDF رسید {email} پر دوبارہ بھیج دی گئی۔',
    msgAllotmentEmailResent: 'شاہی دیگ کی کنفرم تاریخ کی ای میل {email} پر بھیج دی گئی۔',
    msgWaMarkedManual: '{bookingId} کے لیے واٹس ایپ دستی طور پر ارسال شدہ نشان زد ہو گیا۔',
    msgAllAlertsAcked: '{count} الرٹ تصدیق شدہ قرار دیے گئے۔',
    msgActionFailed: 'یہ کارروائی مکمل نہیں ہو سکی۔ براہِ کرم دوبارہ کوشش کریں۔',
  },

  hi: {
    backToForm: 'शाही देग फॉर्म पर वापस जाएं',
    signedInAs: 'लॉग इन:',
    testEmailBtn: 'टेस्ट ईमेल',
    sendingLabel: 'भेजा जा रहा है...',
    checkDeadlinesBtn: 'समय-सीमा जांचें',
    signOutBtn: 'साइन आउट',

    headerKicker: 'मौलाई ग्रोह फाउंडेशन · विशेष शाही देग प्रबंधन',
    pageTitle: 'शाही देग — बुकिंग उपरांत तिथि आवंटन एवं व्हाट्सऐप एडमिन',
    pageSubtitle:
      'केवल भुगतान की गई शाही देग बुकिंग (बड़ी देग और छोटी देग) के लिए 24 घंटे के भीतर तिथि आवंटित करें, डबल बुकिंग रोकें, स्वचालित व्हाट्सऐप क्लाउड API डिलीवरी और रीट्राई ट्रैक करें, तथा ऑडिट लॉग देखें।',

    setupTitle: 'प्रथम बार एडमिन सेटअप',
    signInTitle: 'फाउंडेशन एडमिन साइन इन',
    setupSubtitle: 'शाही देग प्रबंधन के लिए प्रारंभिक एडमिन खाता बनाएं।',
    signInSubtitle: 'अधिकृत फाउंडेशन एडमिन विवरण आवश्यक है।',
    checkingStatus: 'एडमिन स्थिति जांची जा रही है...',
    adminEmailLabel: 'एडमिनिस्ट्रेटर ईमेल',
    setupPasswordLabel: 'मजबूत पासवर्ड बनाएं (10+ अक्षर, बड़े/छोटे अक्षर, अंक व चिह्न)',
    signInPasswordLabel: 'एडमिनिस्ट्रेटर पासवर्ड',
    verifyingBtn: 'सत्यापन हो रहा है...',
    initAdminBtn: 'एडमिन खाता प्रारंभ करें',
    signInBtn: 'शाही देग डैशबोर्ड में साइन इन करें',

    dismissBtn: 'बंद करें',

    emailSetupTitle: 'त्वरित ईमेल अलर्ट सेटअप आवश्यक:',
    emailSetupPrefix: 'सर्वर सीक्रेट्स',
    emailSetupMiddle: 'अभी जोड़े नहीं गए हैं। इन्हें AI Studio Settings → Secrets में जोड़ें, फिर',
    emailSetupSuffix: 'पर क्लिक कर ईमेल प्राप्ति सत्यापित करें:',
    yourAdminInbox: 'आपका एडमिन इनबॉक्स',

    whatsappSetupTitle: 'व्हाट्सऐप बिज़नेस क्लाउड API सेटअप:',
    whatsappSetupPrefix:
      'तिथि आवंटन, 24 घंटे की ट्रैकिंग और ऑडिट लॉग सक्रिय हैं। तिथि पुष्टि होते ही स्वचालित व्हाट्सऐप संदेश भेजने के लिए',
    whatsappSetupSuffix: 'को सर्वर Settings → Secrets में जोड़ें।',

    kpiPendingTitle: 'लंबित तिथि आवंटन',
    kpiPendingSub: '24 घंटे की समय-सीमा में',
    kpiOverdueTitle: 'अतिदेय (Overdue) बुकिंग',
    kpiOverdueSub: 'भुगतान बुकिंग रद्द नहीं होती',
    kpiAllottedTitle: 'आवंटित तिथियाँ',
    kpiAllottedSub: 'स्थायी रूप से पुष्ट',
    kpiWhatsappTitle: 'व्हाट्सऐप भेजे गए',
    kpiWhatsappSub: 'विफल / पुनः प्रयास:',
    kpiAlertsTitle: 'एडमिन अलर्ट',
    kpiAlertsSub: 'अपठित रिमाइंडर',

    tabPending: 'शाही देग — तिथि आवंटन लंबित',
    tabOverdue: 'अतिदेय (Overdue) बुकिंग',
    tabAllotted: 'आवंटित तिथियाँ',
    tabWhatsapp: 'व्हाट्सऐप स्थिति',
    tabAlerts: 'रिमाइंडर एवं वरिष्ठ अलर्ट',
    tabHistory: 'बुकिंग इतिहास एवं ऑडिट लॉग',

    loadingBookings: 'शाही देग बुकिंग लोड हो रही हैं...',

    emptyPendingTitle: 'वर्तमान में कोई भी शाही देग बुकिंग तिथि आवंटन के लिए लंबित नहीं है।',
    emptyPendingSub:
      'हर नई भुगतान की गई बड़ी देग या छोटी देग बुकिंग 24 घंटे के लाइव काउंटडाउन के साथ स्वतः यहाँ दिखाई देती है।',
    emptyOverdueTitle: 'कोई भी अतिदेय (Overdue) शाही देग बुकिंग नहीं है।',
    emptyOverdueSub:
      'जिन बुकिंग की 24 घंटे की समय-सीमा निकल जाती है वे यहाँ चिह्नित होकर वरिष्ठ एडमिन को भेजी जाती हैं — भुगतान की गई बुकिंग कभी स्वतः रद्द नहीं होती।',
    emptyAllotted: 'अभी तक किसी भी शाही देग की तिथि आवंटित नहीं हुई है।',
    emptyWhatsapp:
      'अभी तक कोई व्हाट्सऐप संदेश नहीं भेजा गया। जैसे ही एडमिन शाही देग तिथि की पुष्टि करेंगे, संदेश स्वतः भेज दिया जाएगा।',
    emptyAlerts: 'अभी तक कोई समय-सीमा रिमाइंडर या वरिष्ठ एडमिन अलर्ट दर्ज नहीं हुआ।',
    emptyHistory: 'खोज के अनुसार कोई शाही देग बुकिंग नहीं मिली।',
    emptyAudit: 'अभी तक कोई ऑडिट लॉग प्रविष्टि नहीं है।',

    bariDegShahi: 'बड़ी देग (शाही)',
    chhotiDegShahi: 'छोटी देग (शाही)',
    bariDegShort: 'बड़ी देग',
    chhotiDegShort: 'छोटी देग',
    paymentPrefix: 'भुगतान:',
    badgeOverdue: 'तिथि आवंटन अतिदेय (Overdue)',
    registeredMobileLabel: 'पंजीकृत मोबाइल:',
    deadlineCardTitle: '24 घंटे की तिथि आवंटन समय-सीमा',
    duePrefix: 'अंतिम समय:',
    overdueByTemplate: '{h} घंटे {m} मिनट अधिक',
    timeLeftTemplate: '{h} घंटे {m} मिनट {s} सेकंड शेष',

    amountPaidLabel: 'भुगतान राशि',
    modeFull: 'पूर्ण',
    modeShared: 'आंशिक',
    paymentRefLabel: 'भुगतान संदर्भ / UTR',
    bookedTimestampLabel: 'बुकिंग समय',
    purposeDuaLabel: 'उद्देश्य / दुआ',
    defaultOccasion: 'मन्नत / नियाज़',

    seniorEscalatedBanner:
      'वरिष्ठ एडमिन को सूचित किया गया ({time})। भुगतान की गई बुकिंग सुरक्षित है और स्वतः रद्द नहीं होती — कृपया तुरंत तिथि आवंटित करें।',

    selectDateLabel: 'उपलब्ध शाही देग तिथि चुनें',
    dateConflictText: 'अनुपलब्ध — यह तिथि पहले से {bookingId} ({customerName}) को आवंटित है।',
    dateAvailableText: '{date} उपलब्ध है (कोई अन्य शाही देग बुकिंग नहीं)।',
    waTemplatePreviewTitle: 'स्वचालित व्हाट्सऐप संदेश पूर्वावलोकन',
    confirmDateBtn: 'तिथि पुष्टि करें व सूचना भेजें',
    allottingSendingBtn: 'तिथि आवंटित व संदेश भेजा जा रहा है...',

    waSentBadge: 'व्हाट्सऐप भेजा गया',
    waRetryScheduledBadge: 'पुनः प्रयास निर्धारित',
    waFailedBadge: 'डिलीवरी विफल',
    waNotConfiguredBadge: 'API कॉन्फ़िगर नहीं',
    waAwaitingAllotmentBadge: 'तिथि आवंटन की प्रतीक्षा',

    quickDateCheckLabel: 'शाही देग तिथि उपलब्धता जांचें',
    quickDateBookedBy: '{bookingId} ({customerName} · {degTitle}) द्वारा बुक की गई',
    quickDateOpen: '{date} खाली है और शाही देग आवंटन के लिए उपलब्ध है।',

    colConfirmedDate: 'पुष्ट तिथि',
    colBookingId: 'बुकिंग आईडी',
    colShahiDeg: 'शाही देग',
    colCustomerMobile: 'ग्राहक एवं मोबाइल',
    colAllottedBy: 'आवंटनकर्ता',
    colWhatsappStatus: 'व्हाट्सऐप स्थिति',
    colAction: 'कार्रवाई',
    retryWhatsappBtn: 'व्हाट्सऐप पुनः भेजें',
    defaultAdminName: 'एडमिन',

    waApiStatusLabel: 'व्हाट्सऐप बिज़नेस क्लाउड API:',
    waApiConnected: 'जुड़ा और सक्रिय',
    waApiAwaiting: 'सर्वर क्रेडेंशियल प्रतीक्षित (WHATSAPP_PHONE_NUMBER_ID व WHATSAPP_ACCESS_TOKEN)',
    waRuleNote: 'जब तक एडमिन शाही देग तिथि आवंटित व पुष्ट न करे, कोई संदेश नहीं भेजा जाता।',
    processRetryQueueBtn: 'रीट्राई कतार अभी चलाएं',
    attemptsLabel: 'प्रयास:',
    confirmedDateInline: 'पुष्ट तिथि:',
    metaMsgIdLabel: 'मेटा संदेश आईडी:',
    sentLabel: 'भेजा गया:',
    nextAutoRetryLabel: 'अगला स्वचालित प्रयास:',
    lastErrorLabel: 'अंतिम त्रुटि:',
    retryingBtn: 'पुनः प्रयास जारी...',
    retrySendNowBtn: 'अभी पुनः भेजें',

    alertTypeSeniorEscalation: 'वरिष्ठ एडमिन अतिदेय अलर्ट',
    alertTypePreDeadline: 'समय-सीमा पूर्व एडमिन रिमाइंडर',
    alertTypeNewBooking: 'नई शाही देग बुकिंग अलर्ट',
    recipientLabel: 'प्राप्तकर्ता:',
    acknowledgeBtn: 'स्वीकार करें',
    acknowledgedLabel: 'स्वीकृत',

    historyHeading: 'संपूर्ण शाही देग बुकिंग इतिहास',
    searchPlaceholder: 'बुकिंग आईडी, नाम, मोबाइल, तिथि खोजें...',
    colCustomer: 'ग्राहक',
    colDegAmount: 'देग व राशि',
    colBookedAt: 'बुकिंग समय',
    colAllotmentStatus: 'आवंटन स्थिति',
    colWhatsapp: 'व्हाट्सऐप',
    statusPendingLabel: 'लंबित',
    statusAllottedLabel: 'आवंटित',
    statusOverdueLabel: 'तिथि आवंटन अतिदेय',
    datePendingCell: 'लंबित',

    auditLogHeading: 'तिथि आवंटन एवं सूचना ऑडिट लॉग',
    colTimestamp: 'समय',
    colActionName: 'कार्रवाई',
    colActor: 'कर्ता',
    colAllottedDate: 'आवंटित तिथि',
    colDetails: 'विवरण',

    msgSessionExpired: 'सत्र समाप्त हो गया है। कृपया पुनः साइन इन करें।',
    msgDashboardLoadError: 'शाही देग डैशबोर्ड लोड नहीं हो सका।',
    msgDashboardNetworkError: 'डैशबोर्ड लोड करने में नेटवर्क त्रुटि आई।',
    msgAuthFailed: 'प्रमाणीकरण विफल रहा।',
    msgServerUnreachable: 'सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।',
    msgSelectDateFirst: 'कृपया पहले {bookingId} के लिए उपलब्ध तिथि चुनें।',
    msgDateAlreadyAllotted:
      '{date} पहले ही {bookingId} ({customerName}) को आवंटित है। कृपया अन्य तिथि चुनें।',
    msgCouldNotAllot: 'तिथि आवंटित नहीं की जा सकी।',
    msgAllotWaSent:
      'तिथि {date} स्थायी रूप से {bookingId} को आवंटित हो गई और {mobile} पर स्वचालित व्हाट्सऐप पुष्टि भेज दी गई।',
    msgAllotWaNotConfigured:
      'तिथि {date} स्थायी रूप से {bookingId} को आवंटित हो गई। स्वचालित व्हाट्सऐप भेजने हेतु सर्वर Secrets में WHATSAPP_PHONE_NUMBER_ID व WHATSAPP_ACCESS_TOKEN जोड़ें, फिर "व्हाट्सऐप पुनः भेजें" दबाएं।',
    msgAllotWaRetryQueued:
      'तिथि {date} स्थायी रूप से {bookingId} को आवंटित हो गई। व्हाट्सऐप संदेश स्वचालित पुनः प्रयास के लिए कतार में है ({error})।',
    msgAllotNetworkError: 'शाही देग तिथि आवंटित करते समय नेटवर्क त्रुटि हुई।',
    msgWaDelivered: '{bookingId} के लिए व्हाट्सऐप पुष्टि भेजी गई (संदेश आईडी: {messageId})।',
    msgWaFailed: 'व्हाट्सऐप संदेश भेजने का प्रयास विफल रहा।',
    msgWaNetworkError: 'व्हाट्सऐप पुनः भेजने में नेटवर्क त्रुटि हुई।',
    msgSweepComplete:
      'समय-सीमा व रीट्राई जांच पूर्ण: {reminders} रिमाइंडर, {overdue} अतिदेय अलर्ट, {retries} व्हाट्सऐप रीट्राई।',
    msgSweepFailed: 'समय-सीमा जांच विफल रही।',
    msgTestEmailSuccess:
      'टेस्ट बुकिंग अलर्ट ईमेल सफलतापूर्वक {recipient} ({provider}) पर भेजा गया। कृपया अपना इनबॉक्स जांचें।',
    msgTestEmailHttpError:
      'सर्वर से HTTP {status} त्रुटि मिली। कृपया Settings → Secrets में SMTP_HOST, SMTP_USER और SMTP_PASS जांचें।',
    msgTestEmailNetworkError:
      'सर्वर से संपर्क नहीं हो सका ({reason})। कृपया पेज रिफ्रेश कर पुनः प्रयास करें।',

    refreshBtn: 'रिफ्रेश',
    refreshingBtn: 'रिफ्रेश हो रहा है...',
    lastSyncedLabel: 'अपडेट:',
    kpiOfflineCashTitle: 'ऑफ़लाइन कैश लंबित',
    kpiOfflineCashVerifiedPrefix: 'सत्यापित:',
    tabOfflineCash: 'ऑफ़लाइन कैश',
    offlineCashPendingWord: 'लंबित',
    cashDeskAddressTitle: 'फाउंडेशन कैश काउंटर पता',
    openGoogleMaps: 'गूगल मैप्स में खोलें',
    filterAll: 'सभी',
    filterPending: 'लंबित',
    filterVerified: 'सत्यापित PAID',
    filterCancelled: 'रद्द',
    cashSearchPlaceholder: 'बुकिंग आईडी, नाम, मोबाइल, रसीद या विज़िट तिथि खोजें...',
    emptyOfflineCashTitle: 'इस सूची में कोई ऑफ़लाइन कैश देग बुकिंग नहीं है।',
    emptyOfflineCashSub:
      'जब दाता देग फॉर्म पर ऑफ़लाइन कैश भुगतान चुनते हैं, तो उनकी लंबित बुकिंग और विज़िट तिथि स्टाफ सत्यापन के लिए यहाँ दिखाई देती हैं।',
    cashStatusPrefix: 'कैश:',
    shahiDegBadge: 'शाही देग',
    qtyPrefix: 'मात्रा:',
    registeredPrefix: 'पंजीकृत:',
    expectedCashLabel: 'अपेक्षित कैश राशि',
    verifiedCashLabel: 'सत्यापित प्राप्त कैश',
    customerDetailsTitle: 'ग्राहक विवरण',
    plannedVisitDateTitle: 'नियोजित कैश भुगतान विज़िट तिथि',
    visitDateDisclaimer: 'केवल कैश भुगतान विज़िट तिथि — देग सेवा या शाही देग आवंटन तिथि नहीं।',
    updateVisitDateBtn: 'विज़िट तिथि अपडेट करें',
    savingLabel: 'सहेजा जा रहा है...',
    foundationAddressNotesTitle: 'फाउंडेशन पता व बुकिंग नोट्स',
    occasionLabel: 'अवसर / उद्देश्य:',
    duaNamesLabel: 'दुआ के नाम:',
    staffVerifyHeading: 'स्टाफ कैश भुगतान सत्यापन (बुकिंग को PAID करें)',
    actualAmountLabel: 'प्राप्त वास्तविक कैश राशि (INR) *',
    receiptNumberLabel: 'रसीद संख्या (खाली = स्वतः MGF-...)',
    receiptNumberPlaceholder: 'स्वतः MGF-...',
    paymentDateTimeLabel: 'भुगतान तिथि व समय *',
    staffNoteLabel: 'स्टाफ सत्यापन नोट (वैकल्पिक)',
    staffNotePlaceholder: 'जैसे अजमेर कार्यालय काउंटर पर प्राप्त',
    verifyHelpShahi:
      'सत्यापित करने पर बुकिंग PAID हो जाएगी, आधिकारिक PDF रसीद बनकर ईमेल होगी और 24 घंटे का शाही देग तिथि आवंटन टाइमर तुरंत शुरू हो जाएगा।',
    verifyHelpNormal:
      'सत्यापित करने पर बुकिंग PAID हो जाएगी, आधिकारिक PDF रसीद बनकर ईमेल होगी और भुगतान सत्यापन पूर्ण हो जाएगा।',
    verifyingCashBtn: 'कैश सत्यापित हो रहा है...',
    verifyCashBtn: 'कैश प्राप्ति सत्यापित करें व PAID करें',
    verifiedPaidPrefix: 'सत्यापित PAID',
    receiptInline: 'रसीद:',
    verifiedByInline: 'सत्यापनकर्ता:',
    paymentTimeInline: 'भुगतान समय:',
    pdfEmailInline: 'PDF ईमेल:',
    whatsappPaidInline: 'व्हाट्सऐप भुगतान:',
    shahiQueueInline: 'शाही देग कतार:',
    goToPendingAllotmentBtn: 'शाही आवंटन खोलें',
    noteInline: 'नोट:',
    downloadOfficialPdfBtn: 'आधिकारिक PDF रसीद डाउनलोड करें',
    generatingPdfBtn: 'PDF तैयार हो रही है...',
    downloadBookingSlipBtn: 'बुकिंग स्लिप PDF',
    resendReceiptEmailBtn: 'रसीद ईमेल पुनः भेजें',
    resendDateEmailBtn: 'तिथि ईमेल पुनः भेजें',
    openWhatsappWebBtn: 'व्हाट्सऐप वेब से भेजें',
    markWaManualBtn: 'भेजा गया चिह्नित करें',
    cancelBookingBtn: 'बुकिंग रद्द करें',
    confirmCancelBtn: 'रद्द करने की पुष्टि',
    keepBookingBtn: 'रखें',
    cancelReasonPlaceholder: 'कारण (जैसे दाता ने रद्द किया / उपस्थित नहीं हुए)',
    cancelledBadge: 'रद्द की गई',
    cancelledByInline: 'रद्द करने वाले:',
    acknowledgeAllBtn: 'सभी स्वीकार करें',
    exportCsvBtn: 'CSV डाउनलोड',
    alertTypeOfflineCash: 'नई ऑफ़लाइन कैश बुकिंग',
    checkingDateLabel: 'लाइव उपलब्धता जांची जा रही है...',
    pastDateNotAllowed: 'बीती हुई तिथि आवंटित नहीं की जा सकती।',
    historySubShahi: 'शाही देग कतार',
    historySubOffline: 'ऑफ़लाइन कैश बुकिंग',
    historySubOnline: 'ऑनलाइन देग दान',
    colReceiptNo: 'रसीद संख्या',
    colCause: 'देग / मद',
    colPaymentMethod: 'माध्यम',
    colStatus: 'स्थिति',
    emptyOnlineDeg: 'अभी तक कोई ऑनलाइन देग दान दर्ज नहीं है।',
    emailSentBadge: 'ईमेल भेजा गया',
    emailFailedBadge: 'ईमेल विफल',
    emailNotSentBadge: 'ईमेल लंबित',
    msgVisitDatePastError: 'कृपया कैश विज़िट तिथि के लिए आज या आने वाली तिथि चुनें।',
    msgVisitDateUpdated: '{bookingId} की विज़िट तिथि {date} पर अपडेट की गई और ऑडिट लॉग में दर्ज हुई।',
    msgAmountInvalid: 'कृपया प्राप्त वास्तविक कैश राशि सही दर्ज करें।',
    msgCashVerified: '{bookingId} का कैश भुगतान सत्यापित व PAID हो गया (रसीद: {receipt}, राशि: {amount})।',
    msgCashVerifyShahiNote: ' 24 घंटे का शाही देग तिथि आवंटन टाइमर अब लंबित टैब में शुरू हो गया है।',
    msgCashVerifyEmailNote: ' आधिकारिक PDF रसीद ग्राहक को ईमेल कर दी गई।',
    msgCashCancelled: 'ऑफ़लाइन कैश बुकिंग {bookingId} रद्द कर दी गई और ऑडिट लॉग में दर्ज हुई।',
    msgReceiptEmailResent: 'आधिकारिक PDF रसीद {email} पर पुनः भेज दी गई।',
    msgAllotmentEmailResent: 'शाही देग की पुष्ट तिथि का ईमेल {email} पर भेज दिया गया।',
    msgWaMarkedManual: '{bookingId} के लिए व्हाट्सऐप संदेश मैन्युअल रूप से भेजा गया चिह्नित हुआ।',
    msgAllAlertsAcked: '{count} अलर्ट स्वीकृत किए गए।',
    msgActionFailed: 'यह कार्रवाई पूर्ण नहीं हो सकी। कृपया पुनः प्रयास करें।',
  },
};
