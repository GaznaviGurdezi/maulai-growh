import { Language } from '../../context/LanguageContext';

export interface LangarCategoryCopy {
  title: string;
  displayAmount: string;
  tierLabel: string;
  description: string;
  acknowledgement: string;
}

export interface LangarBudgetCategoryCopy {
  label: string;
  description: string;
}

export interface LangarPortalTranslation {
  // Common / Shared
  foundationName: string;
  hussainiLangar: string;
  occasionShort: string;
  venueShort: string;
  locationFull: string;
  targetLabelShort: string;
  targetAmountText: string;
  targetWords: string;
  mottoYaHussain: string;
  mottoLabbaik: string;
  heroTagline: string;
  optionalTag: string;

  // Top Bar & Navigation
  backToLangar: string;
  adminDashboard: string;
  navAriaLabel: string;
  nav: {
    home: string;
    about: string;
    opportunities: string;
    sponsor: string;
    recognition: string;
    transparency: string;
    contact: string;
  };

  // View 1: Overview / Hero
  heroEyebrow: string;
  specialOccasionLabel: string;
  sacredVenueLabel: string;
  heroIntroBeforeVenue: string;
  heroIntroBetweenVenueOccasion: string;
  heroIntroAfterOccasion: string;
  ctaBecomeSponsor: string;
  ctaContributeNow: string;
  trustAudited: string;
  trustReceipt: string;
  trustLedger: string;

  // Tracker Card
  officialTargetEyebrow: string;
  campaignSubtitle: string;
  verifiedFundsRaised: string;
  loadingLiveRecords: string;
  liveProgressNote: string;
  totalAmountRaised: string;
  remainingAmount: string;
  totalSponsors: string;
  committedPledges: string;
  ctaRegisterSponsorship: string;

  // Event Details Section
  eventDetailsEyebrow: string;
  eventDetailsHeading: string;
  eventDetailsSubBeforeOccasion: string;
  eventDetailsSubAfterOccasion: string;
  ctaSponsorEvent: string;
  fieldEventName: string;
  fieldOccasion: string;
  fieldVenue: string;
  fieldLocation: string;
  fieldOrganiser: string;
  fieldFundraisingTarget: string;

  // Langar Seva Impact Highlights Section
  sevaImpactEyebrow: string;
  sevaImpactHeading: string;
  sevaImpactSubtitle: string;
  sevaImpactTargetLabel: string;
  sevaImpactFooterNote: string;
  sevaImpactCtaSponsor: string;
  sevaImpactCtaBudget: string;
  sevaImpact1Tag: string;
  sevaImpact1Title: string;
  sevaImpact1Desc: string;
  sevaImpact2Tag: string;
  sevaImpact2Title: string;
  sevaImpact2Desc: string;
  sevaImpact3Tag: string;
  sevaImpact3Title: string;
  sevaImpact3Desc: string;
  sevaImpact4Tag: string;
  sevaImpact4Title: string;
  sevaImpact4Desc: string;

  // Message & Heritage Section
  heritageCaption1: string;
  heritageCaption2: string;
  heritageCardEyebrow: string;
  heritageCardTitle: string;
  heritageCardBody: string;
  messageEyebrow: string;
  messageHeading: string;
  messageQuote: string;
  messageBodyBeforeVenue: string;
  messageBodyBetweenVenueOccasion: string;
  messageBodyAfterOccasion: string;
  pillar1Title: string;
  pillar1Desc: string;
  pillar2Title: string;
  pillar2Desc: string;
  pillar3Title: string;
  pillar3Desc: string;
  linkReadMission: string;
  linkInspectBudget: string;

  // Preview Tiers Section
  tiersEyebrow: string;
  tiersHeading: string;
  tiersSubtitle: string;
  viewAll8Categories: string;
  selectCategoryBtn: string;

  // Closing Banner
  closingHeading: string;
  openSponsorshipFormBtn: string;
  recognitionWallBtn: string;

  // View 2: About
  aboutEyebrow: string;
  aboutHeading: string;
  aboutPara1: string;
  aboutPara2: string;
  aboutVenueCaptionPrefix: string;
  aboutPillar1Title: string;
  aboutPillar1Desc: string;
  aboutPillar2Title: string;
  aboutPillar2Desc: string;
  aboutPillar3Title: string;
  aboutPillar3Desc: string;
  aboutReadyHeading: string;
  aboutExploreTiersBtn: string;

  // View 3: Sponsorship Opportunities
  oppEyebrow: string;
  oppHeading: string;
  oppSubtitleBeforeSpecial: string;
  oppSpecialName: string;
  oppSubtitleAfterSpecial: string;
  remainingCampaignTarget: string;
  organiserAndTarget: string;
  acknowledgementLabel: string;
  enterCustomAmountBtn: string;
  sponsorThisTierBtn: string;

  // View 4: Become a Sponsor Header & Lookup
  sponsorEyebrow: string;
  sponsorHeading: string;
  sponsorSubtitleBeforeName: string;
  sponsorSubtitleBetweenNameOccasion: string;
  sponsorSubtitleBetweenOccasionVenue: string;
  sponsorSubtitleAfterVenue: string;
  sponsorMobileRevivalNote: string;
  targetAssuranceEyebrow: string;
  targetAssuranceTitle: string;
  targetAssuranceNotMet: string;
  targetAssuranceMet: string;
  sponsorStripOrganiser: string;
  lookupEyebrow: string;
  lookupHeading: string;
  lookupPlaceholder: string;
  lookupChecking: string;
  lookupButton: string;
  lookupErrorShort: string;
  lookupErrorNotFound: string;
  lookupErrorNetwork: string;
  lookupCommitted: string;
  lookupVerifiedReceived: string;
  lookupMethod: string;
  lookupDownloadReceipt: string;
  lookupCertificate: string;

  // View 5: Recognition Wall
  wallEyebrow: string;
  wallHeading: string;
  wallSubtitle: string;
  wallAllCategories: string;
  wallJoinBtn: string;
  wallEmptyTitle: string;
  wallEmptyBody: string;
  wallEmptyBtn: string;
  wallSponsorSingular: string;
  wallSponsorPlural: string;
  wallVerifiedBadge: string;
  wallContributionPrivate: string;

  // View 6: Fund Transparency
  transEyebrow: string;
  transHeading: string;
  transSubtitle: string;
  transEstBudget: string;
  transEstBudgetSub: string;
  transCollected: string;
  transCollectedSubPrefix: string;
  transUtilised: string;
  transUtilisedSub: string;
  transRemaining: string;
  transRemainingSub: string;
  transBreakdownTitle: string;
  transLiveAudited: string;
  transColEstimated: string;
  transColUtilised: string;
  transAdminNote: string;
  transContributeBtn: string;

  // View 7: Contact Us
  contactEyebrow: string;
  contactHeading: string;
  contactSubtitle: string;
  contactPhoneTitle: string;
  contactWhatsappLink: string;
  contactEmailTitle: string;
  contactEmailNote: string;
  contactVenueTitle: string;
  contactOccasionPrefix: string;
  contactGeneralPageLink: string;
  contactPatronTitle: string;
  contactPatronBody: string;
  contactRegisterBtn: string;

  // Registration Form (LangarRegistrationForm)
  form: {
    // Sections
    sectionALabel: string;
    sectionATitle: string;
    sectionBLabel: string;
    sectionBTitle: string;
    sectionCLabel: string;
    sectionCTitle: string;
    sectionDLabel: string;
    sectionDTitle: string;

    // Fields Section A
    fullNameLabel: string;
    fullNamePlaceholder: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    cityLabel: string;
    cityPlaceholder: string;
    countryLabel: string;
    countryPlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;

    // Fields Section B
    categoryLabel: string;
    categoryOptionalHint: string;
    amountLabel: string;
    amountPlaceholder: string;
    contributionTypeLabel: string;
    specialMessageLabel: string;
    specialMessagePlaceholder: string;

    // Fields Section C
    paymentStatusLabel: string;
    paymentMethodLabel: string;
    utrLabel: string;
    utrOptionalLater: string;
    utrPlaceholder: string;
    proofUploadLabel: string;
    proofUploadHint: string;
    proofDropzoneText: string;
    removeProofAria: string;

    // Fields Section D
    declarationStrong: string;
    declarationText: string;
    privacyStrong: string;
    privacyText: string;
    recognitionWallHeading: string;
    consentRecognitionLabel: string;
    consentAnonymousLabel: string;
    consentShowAmountLabel: string;
    submittingBtn: string;
    submitBtn: string;

    // Aside Summary & Payment Channels
    summaryEyebrow: string;
    summaryCommitted: string;
    summaryOccasion: string;
    summaryVenue: string;
    summaryLocation: string;
    summaryAuditNote: string;
    upiCardTitle: string;
    upiQrAlt: string;
    upiIdLabel: string;
    copiedText: string;
    copyText: string;
    upiUnconfiguredTitle: string;
    upiUnconfiguredBodyBeforeCode: string;
    upiUnconfiguredBodyAfterCode: string;
    bankCardTitle: string;
    bankHolder: string;
    bankName: string;
    bankAccountNumber: string;
    bankIfsc: string;
    bankBranch: string;
    bankUnconfiguredTitle: string;
    bankUnconfiguredBodyBeforeStatus: string;
    bankUnconfiguredBodyAfterStatus: string;
    gatewayLabel: string;
    gatewayActive: string;
    gatewayPending: string;
    securityFooterNote: string;

    // Acknowledgement Screen
    ackEyebrow: string;
    ackGreetingPrefix: string;
    ackBody: string;
    ackRefNumber: string;
    ackCommitted: string;
    ackCategory: string;
    ackDeclaredStatus: string;
    ackPaymentMethod: string;
    ackUtr: string;
    ackVerificationStatus: string;
    ackVerificationPendingValue: string;
    ackDownloadReceipt: string;
    ackDownloadCertificate: string;
    ackRegisterAnother: string;

    // Validation & Errors
    errName: string;
    errMobile: string;
    errEmail: string;
    errCity: string;
    errCountry: string;
    errAmount: string;
    errUtr: string;
    errDeclaration: string;
    errPrivacy: string;
    errFormReview: string;
    errProofType: string;
    errProofSize: string;
    errServerUnavailable: string;
    errSubmitFailed: string;
    errNetwork: string;
  };

  // Mappings for canonical values
  categories: Record<string, LangarCategoryCopy>;
  budgetCategories: Record<string, LangarBudgetCategoryCopy>;
  contributionTypes: Record<string, string>;
  paymentStatuses: Record<'Paid' | 'Partially Paid' | 'Pending', string>;
  paymentMethods: Record<'UPI' | 'Bank Transfer' | 'Online Gateway' | 'Offline Cash' | 'Other', string>;
  verificationStatuses: Record<string, string>;
}

export const langarTranslations: Record<Language, LangarPortalTranslation> = {
  en: {
    foundationName: 'Maulai Growh Foundation',
    hussainiLangar: 'Hussaini Langar',
    occasionShort: '10th Muharram – Youm-e-Ashura',
    venueShort: 'Jhalra Sharif, Ajmer Sharif Dargah',
    locationFull: 'Ajmer, Rajasthan, India',
    targetLabelShort: 'Target ₹15,00,000',
    targetAmountText: '₹15,00,000',
    targetWords: 'Fifteen Lakh Rupees · Hussaini Langar Campaign',
    mottoYaHussain: 'Ya Hussain (AS) · Maulai Growh Foundation',
    mottoLabbaik: 'LABBAIK YA HUSSAIN (AS)',
    heroTagline: 'Serving Humanity in the Sacred Remembrance of Imam Hussain (AS).',
    optionalTag: '(Optional)',

    backToLangar: 'Back to Hussaini Langar',
    adminDashboard: 'Admin Dashboard',
    navAriaLabel: 'Hussaini Langar Sponsorship Sections',
    nav: {
      home: 'Overview',
      about: 'About Langar',
      opportunities: 'Sponsorship Tiers',
      sponsor: 'Become a Sponsor',
      recognition: 'Recognition Wall',
      transparency: 'Fund Transparency',
      contact: 'Contact Us',
    },

    heroEyebrow: 'Ya Hussain (AS) · Maulai Growh Foundation',
    specialOccasionLabel: 'Special Occasion',
    sacredVenueLabel: 'Sacred Venue',
    heroIntroBeforeVenue: 'Hussaini Langar was originally held at',
    heroIntroBetweenVenueOccasion: 'on',
    heroIntroAfterOccasion:
      '— initiated in 2002 by Syed Yasir Hussain Gurdezi, President of Maulai Growh Foundation. Though it was discontinued in 2016 due to unavoidable reasons, it is now the heartfelt wish of Maulai Growh Foundation to revive and restart this sacred Langar once again, serving pure, dignified meals to pilgrims, families, and those in need without distinction.',
    ctaBecomeSponsor: 'Become a Sponsor',
    ctaContributeNow: 'Contribute Now',
    trustAudited: 'Audited Live Figures Only',
    trustReceipt: 'Official Acknowledgement & Certificate',
    trustLedger: 'Public Fund Utilisation Ledger',

    officialTargetEyebrow: 'Official Fundraising Target',
    campaignSubtitle: 'Fifteen Lakh Rupees · Hussaini Langar Campaign',
    verifiedFundsRaised: 'Verified Funds Raised',
    loadingLiveRecords: 'Loading live campaign records...',
    liveProgressNote:
      'Live progress reflects only verified contributions reconciled by Maulai Growh Foundation.',
    totalAmountRaised: 'Total Amount Raised',
    remainingAmount: 'Remaining Amount',
    totalSponsors: 'Total Sponsors',
    committedPledges: 'Committed Pledges',
    ctaRegisterSponsorship: 'Register Your Sponsorship',

    eventDetailsEyebrow: 'Official Event Details',
    eventDetailsHeading: 'Hussaini Langar at Jhalra Sharif, Ajmer Sharif Dargah',
    eventDetailsSubBeforeOccasion: 'Organised on the sacred occasion of',
    eventDetailsSubAfterOccasion: 'under the banner of Maulai Growh Foundation.',
    ctaSponsorEvent: 'Sponsor This Event',
    fieldEventName: 'Event Name',
    fieldOccasion: 'Occasion',
    fieldVenue: 'Venue',
    fieldLocation: 'Location',
    fieldOrganiser: 'Organiser',
    fieldFundraisingTarget: 'Fundraising Target',

    sevaImpactEyebrow: 'Hussaini Langar & Scale',
    sevaImpactHeading: '10,000 Guests · 30 Degs of Nahari & Fresh Tandoori Roti',
    sevaImpactSubtitle:
      'Every offering sustains the complete ₹15,00,000 Ashura Langar arrangement at Jhalra Sharif — freshly prepared Nahari, on-site Tandoor, Bisleri & Cold Drinks, and dignified dastarkhawan service.',
    sevaImpactTargetLabel: 'Official Langar Budget',
    sevaImpactFooterNote:
      'All funds are allocated strictly across the 10 official budget heads totaling ₹15,00,000 for 10,000 guests.',
    sevaImpactCtaSponsor: 'Sponsor Langar',
    sevaImpactCtaBudget: 'Inspect 10-Category Budget',
    sevaImpact1Tag: '30 Degs · Nahari',
    sevaImpact1Title: 'Nahari & 30-Deg Kitchen Setup',
    sevaImpact1Desc:
      'Bulk procurement and master kitchen operations preparing 30 full degs of rich Nahari for 10,000 guests.',
    sevaImpact2Tag: 'On-Site Tandoor',
    sevaImpact2Title: 'Fresh Tandoori Roti at Venue',
    sevaImpact2Desc:
      'Dedicated tandoor set up right at the Langar venue serving hot, fresh Tandoori Roti continuously.',
    sevaImpact3Tag: '50 Serving Staff',
    sevaImpact3Title: 'Dining Spread, Plates & Bowls',
    sevaImpact3Desc:
      'Floor dining spreads laid across shaded tent seating with plates, bowls, and 50 dedicated serving staff.',
    sevaImpact4Tag: 'Beverages & Care',
    sevaImpact4Title: 'Bisleri, Cold Drinks & Venue Setup',
    sevaImpact4Desc:
      'Chilled Bisleri water, cold drinks, tissues, lighting, electricity, transport, security, and continuous safai.',

    heritageCaption1: 'Jhalra Sharif, Ajmer Sharif Dargah',
    heritageCaption2: 'Community Langar & Dignified Hospitality',
    heritageCardEyebrow: 'Sacred Ashura Tradition',
    heritageCardTitle: 'Prepared & Served with Devotion',
    heritageCardBody:
      'Started in 2002 by Syed Yasir Hussain Gurdezi, President of Maulai Growh Foundation, the Youm-e-Ashura Langar at Jhalra Sharif, Ajmer Sharif Dargah fed thousands until its discontinuation in 2016 due to unavoidable reasons — and Maulai Growh Foundation now wishes to revive this blessed tradition once again.',
    messageEyebrow: 'The Message of Imam Hussain (AS)',
    messageHeading: 'Humanity, Compassion, Service & Feeding the Needy',
    messageQuote:
      'The supreme sacrifice of Imam Hussain (AS) on 10th Muharram calls every generation to uphold human dignity, extend mercy to the vulnerable, and serve humanity with selfless generosity.',
    messageBodyBeforeVenue: 'Hussaini Langar at',
    messageBodyBetweenVenueOccasion:
      'translates this eternal message into living action. Inspired by both the sacrifice of Karbala and the spiritual heritage of Khwaja Garib Nawaz (AS), every meal served on',
    messageBodyAfterOccasion:
      'honours every guest as an equal soul worthy of care and dignity.',
    pillar1Title: 'Compassion',
    pillar1Desc: 'Feeding every pilgrim and needy soul without distinction.',
    pillar2Title: 'Verified Receipts',
    pillar2Desc: 'Committed pledges separated from verified paid contributions.',
    pillar3Title: 'Live Fund Ledger',
    pillar3Desc: '10-category ₹15 Lakh budget with verified donor transparency.',
    linkReadMission: 'Read Full Mission Statement',
    linkInspectBudget: 'Inspect ₹15 Lakh Budget Breakdown',

    tiersEyebrow: 'Sponsorship Tiers',
    tiersHeading: 'Official Sponsorship Opportunities',
    tiersSubtitle:
      'Select any sponsorship tier below or contribute a custom amount. Categories are optional and designed to help patrons align with the ₹15,00,000 mission.',
    viewAll8Categories: 'View All 8 Categories',
    selectCategoryBtn: 'Select Category',

    closingHeading:
      'Join Maulai Growh Foundation in reviving and restarting the sacred tradition of Hussaini Langar.',
    openSponsorshipFormBtn: 'Open Sponsorship Form',
    recognitionWallBtn: 'Sponsor Recognition Wall',

    aboutEyebrow: 'About the Initiative',
    aboutHeading: 'Hussaini Langar — Serving Humanity in Sacred Remembrance',
    aboutPara1:
      'Hussaini Langar used to be organised regularly at Jhalra Sharif, Ajmer Sharif Dargah on the sacred occasion of 10th Muharram (Youm-e-Ashura). It was initiated in 2002 by Syed Yasir Hussain Gurdezi, President of Maulai Growh Foundation, serving pilgrims, families, labourers, and communities with dignity, reverence, and purity. In 2016, this blessed Langar was discontinued due to unavoidable reasons. Today, it is the sincere and heartfelt wish of Maulai Growh Foundation to revive and restart Hussaini Langar once again — inspired by the spiritual legacy of Hazrat Khwaja Moinuddin Hasan Chishti (AS), lovingly known as Khwaja Gharib Nawaz (AS), whose timeless message of love, compassion, generosity, and Khidmat-e-Khalq continues to illuminate Ajmer Sharif.',
    aboutPara2:
      'Rooted in the humanitarian teachings and supreme sacrifice of Imam Hussain (AS) at Karbala, the revived Langar seeks to welcome every guest with honour, irrespective of faith, background, or social standing. To restart and sustain this noble tradition with bulk food procurement, hygienic large-scale kitchen arrangements, and disciplined distribution, Maulai Growh Foundation has established a structured ₹15,00,000 (Fifteen Lakh Rupees) Fundraising and Patronage Campaign, inviting philanthropists, patrons, and well-wishers to help bring Hussaini Langar back to life.',
    aboutVenueCaptionPrefix: 'Venue:',
    aboutPillar1Title: 'Dignified Meal Service',
    aboutPillar1Desc:
      'Wholesome, freshly prepared meals cooked in traditional large cauldrons under strict hygiene and quality supervision.',
    aboutPillar2Title: 'Inclusive Philanthropy',
    aboutPillar2Desc:
      'From Main Langar Patrons contributing ₹5,00,000 to sincere individual offerings of any amount, every contribution is respected equally.',
    aboutPillar3Title: 'Institutional Accountability',
    aboutPillar3Desc:
      'Every sponsorship receives a unique reference number, bank-reconciled verification, digital receipt, and public utilisation reporting.',
    aboutReadyHeading: 'Ready to support the ₹15 Lakh Hussaini Langar initiative?',
    aboutExploreTiersBtn: 'Explore Sponsorship Tiers',

    oppEyebrow: 'Patronage & Contributions',
    oppHeading: 'Official Sponsorship Categories',
    oppSubtitleBeforeSpecial:
      'Choose a sponsorship tier below to pre-fill the official registration form, or select',
    oppSpecialName: 'Special Contribution',
    oppSubtitleAfterSpecial:
      'to enter any custom amount. Sponsorship categories are completely optional and never compulsory.',
    remainingCampaignTarget: 'Remaining Campaign Target',
    organiserAndTarget: 'Organiser & Target',
    acknowledgementLabel: 'Acknowledgement:',
    enterCustomAmountBtn: 'Enter Custom Amount',
    sponsorThisTierBtn: 'Sponsor This Tier',

    sponsorEyebrow: 'Official Sponsorship & Contribution Form',
    sponsorHeading: 'Become a Hussaini Langar Sponsor',
    sponsorSubtitleBeforeName: 'Support Maulai Growh Foundation’s heartfelt wish to revive',
    sponsorSubtitleBetweenNameOccasion:
      '— originally started in 2002 by Syed Yasir Hussain Gurdezi, President, and discontinued in 2016 due to unavoidable reasons — for',
    sponsorSubtitleBetweenOccasionVenue: 'at',
    sponsorSubtitleAfterVenue:
      'Complete the form below to receive your official Reference Number, Digital Acknowledgement, and Appreciation Certificate immediately.',
    sponsorMobileRevivalNote:
      'Started in 2002 by Syed Yasir Hussain Gurdezi (President) and discontinued in 2016 due to unavoidable reasons — join Maulai Growh Foundation’s heartfelt wish to revive Hussaini Langar again.',
    targetAssuranceEyebrow: 'Donor Amanat & Transparency Assurance',
    targetAssuranceTitle: '₹15,00,000 Target Assurance — Your Offering Is Always Safe',
    targetAssuranceNotMet:
      'If ₹15,00,000 (15 Lakh Rupees) is not collected by 10th Muharram (Youm-e-Ashura), your Hadiya (offering) will never go to waste — as per your wish, it will either be used in another charitable Khidmat (service) of Maulai Growh Foundation or refunded to you. Simply contact us and let us know what you prefer.',
    targetAssuranceMet:
      'If the ₹15,00,000 target is collected, you will be notified via Email or WhatsApp, InshaAllah.',
    sponsorStripOrganiser: 'Organiser: Maulai Growh Foundation · Target ₹15,00,000',
    lookupEyebrow: 'Verify Official Sponsorship Reference',
    lookupHeading: 'Check Payment Verification Status & Re-download Receipt',
    lookupPlaceholder: 'Enter Reference No. (e.g. MGF-HL-20260715-AB12CD)',
    lookupChecking: 'Checking...',
    lookupButton: 'Check Reference',
    lookupErrorShort: 'Please enter your official reference number (e.g. MGF-HL-...).',
    lookupErrorNotFound: 'No sponsorship record found for that reference.',
    lookupErrorNetwork: 'Unable to check reference status right now.',
    lookupCommitted: 'Committed:',
    lookupVerifiedReceived: 'Verified Received:',
    lookupMethod: 'Method:',
    lookupDownloadReceipt: 'Download Receipt',
    lookupCertificate: 'Certificate',

    wallEyebrow: 'Honouring Generosity with Consent',
    wallHeading: 'Sponsor Recognition Wall',
    wallSubtitle:
      'Only sponsors who explicitly grant consent are listed here. Contribution amounts are shown solely when permitted, and anonymous patrons are respected with privacy.',
    wallAllCategories: 'All Sponsorship Categories',
    wallJoinBtn: 'Join the Wall',
    wallEmptyTitle: 'Awaiting Founding Patrons & Sponsors',
    wallEmptyBody:
      'Maulai Growh Foundation never displays fabricated sponsor names. As soon as sponsors register and opt into public acknowledgement, their names and categories will be honoured here.',
    wallEmptyBtn: 'Become a Founding Sponsor',
    wallSponsorSingular: 'Sponsor',
    wallSponsorPlural: 'Sponsors',
    wallVerifiedBadge: 'Verified',
    wallContributionPrivate: 'Contribution Private',

    transEyebrow: 'Sacred Trust & Financial Transparency',
    transHeading: 'Hussaini Langar — ₹15 Lakh Budget & Fund Ledger',
    transSubtitle:
      'Every allocation for feeding 10,000 guests at Hussaini Langar under Maulai Growh Foundation is structured with dignity, clarity, and verified accountability.',
    transEstBudget: 'Official Fixed Budget',
    transEstBudgetSub: 'Exact ₹15 Lakh across 10 categories',
    transCollected: 'Total Collected (Verified)',
    transCollectedSubPrefix: 'Committed pledges:',
    transUtilised: 'Total Utilised',
    transUtilisedSub: 'Recorded expenditure across categories',
    transRemaining: 'Remaining Balance',
    transRemainingSub: 'Collected minus utilised',
    transBreakdownTitle: '10 Official Budget Categories',
    transLiveAudited: 'Official ₹15,00,000 Plan',
    transColEstimated: 'Estimated Budget',
    transColUtilised: 'Actual Spent',
    transAdminNote:
      'Authorised Foundation administrators maintain category budgets and real expense entries directly from the secured Admin Dashboard. Live collections, expenses, and progress bars unlock automatically for verified ₹5,000+ paid donors.',
    transContributeBtn: 'Contribute with Confidence',

    contactEyebrow: 'Sponsor Coordination Desk',
    contactHeading: 'Contact Maulai Growh Foundation',
    contactSubtitle:
      'For major patron coordination, institutional sponsorships, bank transfer confirmation, or official audit enquiries regarding the ₹15,00,000 Hussaini Langar initiative, please connect directly with our coordination desk.',
    contactPhoneTitle: 'Telephone & WhatsApp',
    contactWhatsappLink: 'Message on WhatsApp',
    contactEmailTitle: 'Official Email',
    contactEmailNote: 'For corporate CSR, patron memorandums & receipt verification',
    contactVenueTitle: 'Event Venue',
    contactOccasionPrefix: 'Occasion:',
    contactGeneralPageLink: 'Open General Contact Page',
    contactPatronTitle: 'Dedicated Institutional & Main Patron Coordination',
    contactPatronBody:
      'Main Langar Patrons (₹5,00,000) and Grand Sponsors (₹2,00,000) may also schedule a direct briefing with the Foundation Committee.',
    contactRegisterBtn: 'Register Sponsorship',

    form: {
      sectionALabel: 'Section A',
      sectionATitle: 'Sponsor Information',
      sectionBLabel: 'Section B',
      sectionBTitle: 'Sponsorship Details',
      sectionCLabel: 'Section C',
      sectionCTitle: 'Payment Information',
      sectionDLabel: 'Section C',
      sectionDTitle: 'Confirmation & Consent',

      fullNameLabel: 'Full Name / Organisation Name',
      fullNamePlaceholder: 'Enter individual, family, or institution name',
      mobileLabel: 'Mobile Number',
      mobilePlaceholder: '+91 98XXXXXXXX',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@organisation.org',
      cityLabel: 'City',
      cityPlaceholder: 'e.g. Ajmer, Mumbai, Hyderabad',
      countryLabel: 'Country',
      countryPlaceholder: 'India',
      addressLabel: 'Complete Address',
      addressPlaceholder: 'Street address, state, postal code (kept strictly confidential)',

      categoryLabel: 'Sponsorship Category',
      categoryOptionalHint: '(Optional — any custom amount is welcome)',
      amountLabel: 'Committed Contribution Amount (INR)',
      amountPlaceholder: 'Enter amount in ₹',
      contributionTypeLabel: 'Contribution Type',
      specialMessageLabel: 'Special Message / Intention / Esal-e-Sawab Names',
      specialMessagePlaceholder: "Share a message, family prayer intention, or loved ones' names...",

      paymentStatusLabel: 'Payment Status',
      paymentMethodLabel: 'Payment Method',
      utrLabel: 'Transaction Reference Number / UTR',
      utrOptionalLater: '(Optional if paying later)',
      utrPlaceholder: 'Enter 12-digit UTR / Bank IMPS / RTGS / UPI reference',
      proofUploadLabel: 'Payment Proof Upload',
      proofUploadHint: '(Optional — PNG, JPG, WebP, or PDF up to 3 MB)',
      proofDropzoneText: 'Choose payment screenshot or transfer receipt',
      removeProofAria: 'Remove proof file',

      declarationStrong: 'Sponsor Declaration:',
      declarationText:
        'I confirm that the contribution details declared above are genuine and offered voluntarily towards the Hussaini Langar initiative of Maulai Growh Foundation.',
      privacyStrong: 'Privacy & Data-Use Consent:',
      privacyText:
        'I consent to Maulai Growh Foundation storing my details securely for verification, receipt generation, and audit accountability. Private contact details are never displayed publicly.',
      recognitionWallHeading: 'Sponsor Recognition Wall Permissions',
      consentRecognitionLabel: 'Include my sponsorship on the public Sponsor Recognition Wall',
      consentAnonymousLabel: 'List me as an Anonymous Sponsor (hide my name and city)',
      consentShowAmountLabel:
        'Also display my contribution amount publicly alongside my category',
      submittingBtn: 'Recording Sponsorship...',
      submitBtn: 'Submit Official Sponsorship Registration',

      summaryEyebrow: 'Sponsorship Summary',
      summaryCommitted: 'Committed',
      summaryOccasion: 'Occasion',
      summaryVenue: 'Venue',
      summaryLocation: 'Location',
      summaryAuditNote:
        'Every contribution is verified against official Foundation banking records before updating the live fundraising total.',
      upiCardTitle: 'Official UPI & QR',
      upiQrAlt: 'Official Hussaini Langar UPI QR',
      upiIdLabel: 'UPI ID',
      copiedText: 'Copied',
      copyText: 'Copy',
      upiUnconfiguredTitle: 'Official UPI ID — Awaiting Foundation Configuration',
      upiUnconfiguredBodyBeforeCode:
        'Once Maulai Growh Foundation supplies the official Hussaini Langar UPI ID in server secrets (',
      upiUnconfiguredBodyAfterCode:
        '), the verified UPI handle and dynamic QR code will activate here automatically.',
      bankCardTitle: 'Bank Transfer (NEFT / RTGS)',
      bankHolder: 'Account Holder',
      bankName: 'Bank Name',
      bankAccountNumber: 'Account Number',
      bankIfsc: 'IFSC Code',
      bankBranch: 'Branch',
      bankUnconfiguredTitle: 'Official Bank Details — Placeholder Active',
      bankUnconfiguredBodyBeforeStatus:
        'Bank account holder, account number, and IFSC code will appear here once supplied by Maulai Growh Foundation in server environment configuration. You may still submit a pledge now with status',
      bankUnconfiguredBodyAfterStatus: '.',
      gatewayLabel: 'Online Payment Gateway:',
      gatewayActive: 'Active & ready for instant verification.',
      gatewayPending:
        'Direct UPI QR, Bank Transfer, and Offline Cash at Ajmer Sharif Office are active.',
      securityFooterNote:
        'All sponsor records are protected with server-side validation and audited by authorised Foundation administrators.',

      ackEyebrow: 'Official Registration Recorded · Pending Verification',
      ackGreetingPrefix: 'JazakAllah Khair,',
      ackBody:
        'Your Hussaini Langar sponsorship registration has been securely logged with Maulai Growh Foundation. Once verified against bank/UPI records by an authorised administrator, your verified amount will reflect in the live ₹15,00,000 fundraising tracker.',
      ackRefNumber: 'Official Reference Number',
      ackCommitted: 'Committed Contribution',
      ackCategory: 'Sponsorship Category',
      ackDeclaredStatus: 'Declared Payment Status',
      ackPaymentMethod: 'Payment Method',
      ackUtr: 'Transaction / UTR Ref',
      ackVerificationStatus: 'Verification Status',
      ackVerificationPendingValue: 'Pending Foundation Audit Verification',
      ackDownloadReceipt: 'Download Official Acknowledgement',
      ackDownloadCertificate: 'Download Appreciation Certificate',
      ackRegisterAnother: 'Register Another Sponsorship or Contribution',

      errName: 'Please enter your Full Name or Organisation Name.',
      errMobile: 'Please enter a valid mobile number (7–15 digits).',
      errEmail: 'Please enter a valid email address or leave blank.',
      errCity: 'Please enter your city.',
      errCountry: 'Please enter your country.',
      errAmount: 'Please enter a valid contribution amount (minimum ₹1).',
      errUtr: 'Please provide your Transaction Reference / UTR number for paid contributions.',
      errDeclaration: 'Please confirm your declared sponsorship commitment.',
      errPrivacy: 'Please accept the privacy and data-use consent.',
      errFormReview: 'Please review the highlighted fields before submitting.',
      errProofType: 'Please upload a PNG, JPG, WebP image, or PDF document.',
      errProofSize: 'Maximum file size is 3 MB.',
      errServerUnavailable:
        'Server endpoint unavailable. Please ensure the Foundation backend server is running.',
      errSubmitFailed: 'Could not submit registration. Please try again.',
      errNetwork: 'Network error while submitting registration. Please try again.',
    },

    categories: {
      main_patron: {
        title: 'Main Langar Patron',
        displayAmount: '₹5,00,000',
        tierLabel: 'Premier Institutional Patronage',
        description:
          'Lead patronage underwriting large-scale Hussaini Langar kitchen operations and primary community food service.',
        acknowledgement:
          'Official Foundation Seal Certificate, Verified Receipt & Audited Utilisation Report',
      },
      grand_sponsor: {
        title: 'Grand Sponsor',
        displayAmount: '₹2,00,000',
        tierLabel: 'Founding Pillar Sponsorship',
        description:
          'Sustains complete multi-session Langar preparation, procurement of finest grains, and dignified serving infrastructure.',
        acknowledgement:
          'Official Digital Appreciation Certificate, Verified Receipt & Audited Utilisation Summary',
      },
      associate_sponsor: {
        title: 'Associate Sponsor',
        displayAmount: '₹1,00,000',
        tierLabel: 'Major Community Partner',
        description:
          'Directly funds core food procurement and cauldron cooking logistics for thousands of guests and devotees.',
        acknowledgement:
          'Official Appreciation Certificate & Verified Donation Receipt',
      },
      supporting_sponsor: {
        title: 'Supporting Sponsor',
        displayAmount: '₹50,000',
        tierLabel: 'Dedicated Sustainer',
        description:
          'Supports essential ingredients, pure cooking supplies, and hygienic distribution across Langar counters.',
        acknowledgement:
          'Official Digital Appreciation Certificate & Verified Donation Receipt',
      },
      food_seva_sponsor: {
        title: 'Food Seva Sponsor',
        displayAmount: '₹25,000',
        tierLabel: 'Niyaz & Meal Sponsorship',
        description:
          'Sponsors bulk food rations and freshly prepared meals served in the sacred remembrance of Imam Hussain (AS).',
        acknowledgement:
          'Official Digital Acknowledgement & Appreciation Certificate',
      },
      langar_contributor: {
        title: 'Langar Contributor',
        displayAmount: '₹11,000',
        tierLabel: 'Community Contribution',
        description:
          'A meaningful family or individual contribution towards daily Hussaini Langar rations and drinking water service.',
        acknowledgement: 'Official Digital Receipt & Appreciation Certificate',
      },
      individual_contributor: {
        title: 'Individual Contributor',
        displayAmount: '₹5,000',
        tierLabel: 'Blessed Offering',
        description:
          'Every sincere offering joins the collective table of hospitality and humanitarian service.',
        acknowledgement: 'Official Digital Receipt & Appreciation Certificate',
      },
      special: {
        title: 'Special Contribution',
        displayAmount: 'Any Amount (₹1+)',
        tierLabel: 'Flexible Voluntary Offering',
        description:
          'Contribute any amount starting from ₹1 according to your capacity and intention — no category is compulsory.',
        acknowledgement:
          'Official Contribution Receipt & Appreciation Certificate',
      },
    },

    budgetCategories: {
      nahari_food_procurement: {
        label: 'Nahari & Food Procurement',
        description:
          'Bulk procurement of prime ingredients, spices, ghee & essentials for 30 degs of Nahari serving 10,000 guests.',
      },
      deg_kitchen_arrangements: {
        label: 'Deg & Kitchen Arrangements',
        description:
          '30 large degs, master bawarchis, fuel, cooking setup & complete kitchen operations at the Langar venue.',
      },
      tandoor_tandoori_roti: {
        label: 'Tandoor & Tandoori Roti',
        description:
          'On-site tandoor setup directly at the Langar venue, flour, fuel & continuous fresh Tandoori Roti preparation.',
      },
      plates_katoriyan_dastarkhawan: {
        label: 'Plates, Bowls & Dining Spread',
        description:
          'Floor dining spreads, plates & bowls for dignified seated serving across 10,000 guests.',
      },
      bisleri_cold_drinks_tissues: {
        label: 'Bisleri, Cold Drinks & Tissues',
        description:
          'Chilled Bisleri water bottles, cold drinks & tissue packs served alongside the Hussaini Langar.',
      },
      tent_lighting_electricity: {
        label: 'Tent, Lighting & Electricity',
        description:
          'Marquee tenting, shaded seated dining area, venue lighting & uninterrupted electricity/generator supply.',
      },
      serving_staff_20: {
        label: 'Serving Staff – 50 Persons',
        description:
          'Dedicated 50-person serving team managing seated dining layout and respectful plate & bowl service.',
      },
      transport_security_safai: {
        label: 'Transport, Security & Cleaning',
        description:
          'Supply transport, venue security arrangements & continuous cleaning and waste clearance.',
      },
      printing_signage: {
        label: 'Printing & Signage',
        description:
          'Langar venue banners, directional boards & informational event signage.',
      },
      emergency_contingency_reserve: {
        label: 'Emergency / Contingency Reserve',
        description:
          'Reserved strictly for unforeseen real venue or supply contingencies during the Langar.',
      },
    },

    contributionTypes: {
      'Full Sponsorship': 'Full Sponsorship',
      'Partial Contribution': 'Partial Contribution',
      'Pledge & Transfer Later': 'Pledge & Transfer Later',
      'Esal-e-Sawab / Memorial Offering': 'Esal-e-Sawab / Memorial Offering',
      'Institutional / Corporate Support': 'Institutional / Corporate Support',
    },

    paymentStatuses: {
      Paid: 'Paid',
      'Partially Paid': 'Partially Paid',
      Pending: 'Pending',
    },

    paymentMethods: {
      UPI: 'UPI',
      'Bank Transfer': 'Bank Transfer (NEFT / RTGS / IMPS)',
      'Online Gateway': 'Online Payment Gateway',
      'Offline Cash': 'Offline Cash Payment at Foundation',
      Other: 'Other / Office Coordination',
    },

    verificationStatuses: {
      VERIFIED: 'Verified',
      PARTIAL: 'Partial',
      PENDING: 'Pending Verification',
      REJECTED: 'Rejected',
    },
  },

  hi: {
    foundationName: 'मौलाई ग्रोह फाउंडेशन',
    hussainiLangar: 'हुसैनी लंगर',
    occasionShort: '10 मुहर्रम – यौम-ए-आशूरा',
    venueShort: 'झालरा शरीफ, अजमेर शरीफ दरगाह',
    locationFull: 'अजमेर, राजस्थान, भारत',
    targetLabelShort: 'लक्ष्य ₹15,00,000',
    targetAmountText: '₹15,00,000',
    targetWords: 'पंद्रह लाख रुपये · हुसैनी लंगर अभियान',
    mottoYaHussain: 'या हुसैन (अ.स.) · मौलाई ग्रोह फाउंडेशन',
    mottoLabbaik: 'लब्बैक या हुसैन (अ.स.)',
    heroTagline: 'इमाम हुसैन (अ.स.) की पाक याद में इंसानियत की खिदमत।',
    optionalTag: '(वैकल्पिक)',

    backToLangar: 'हुसैनी लंगर पेज पर वापस जाएँ',
    adminDashboard: 'एडमिन डैशबोर्ड',
    navAriaLabel: 'हुसैनी लंगर स्पॉन्सरशिप सेक्शन',
    nav: {
      home: 'अवलोकन',
      about: 'लंगर के बारे में',
      opportunities: 'स्पॉन्सरशिप श्रेणियाँ',
      sponsor: 'स्पॉन्सर बनें',
      recognition: 'सम्मान पट्टिका',
      transparency: 'फंड पारदर्शिता',
      contact: 'संपर्क करें',
    },

    heroEyebrow: 'या हुसैन (अ.स.) · मौलाई ग्रोह फाउंडेशन',
    specialOccasionLabel: 'विशेष अवसर',
    sacredVenueLabel: 'पावन स्थल',
    heroIntroBeforeVenue: 'हुसैनी लंगर का आयोजन पूर्व में',
    heroIntroBetweenVenueOccasion: 'पर',
    heroIntroAfterOccasion:
      'के पावन अवसर पर होता था, जिसकी शुरुआत 2002 में मौलाई ग्रोह फाउंडेशन के अध्यक्ष सैयद यासिर हुसैन गुरदेज़ी द्वारा की गई थी। 2016 में यह लंगर अपरिहार्य कारणों से बंद हो गया था; अब मौलाई ग्रोह फाउंडेशन की दिली ख्वाहिश है कि यह पावन लंगर फिर से शुरू हो और ज़ायरीन, परिवारों व ज़रूरतमंदों को बिना किसी भेदभाव के शुद्ध व सम्मानजनक भोजन परोसा जाए।',
    ctaBecomeSponsor: 'स्पॉन्सर बनें',
    ctaContributeNow: 'अभी योगदान करें',
    trustAudited: 'केवल सत्यापित लाइव आँकड़े',
    trustReceipt: 'आधिकारिक रसीद और प्रमाणपत्र',
    trustLedger: 'सार्वजनिक फंड उपयोग खाता',

    officialTargetEyebrow: 'आधिकारिक फंडरेजिंग लक्ष्य',
    campaignSubtitle: 'पंद्रह लाख रुपये · हुसैनी लंगर अभियान',
    verifiedFundsRaised: 'सत्यापित एकत्रित राशि',
    loadingLiveRecords: 'लाइव अभियान रिकॉर्ड लोड हो रहे हैं...',
    liveProgressNote:
      'लाइव प्रगति केवल मौलाई ग्रोह फाउंडेशन द्वारा बैंक से सत्यापित योगदान को दर्शाती है।',
    totalAmountRaised: 'कुल एकत्रित राशि',
    remainingAmount: 'शेष लक्ष्य राशि',
    totalSponsors: 'कुल स्पॉन्सर',
    committedPledges: 'संकल्पित योगदान',
    ctaRegisterSponsorship: 'अपनी स्पॉन्सरशिप दर्ज करें',

    eventDetailsEyebrow: 'आधिकारिक कार्यक्रम विवरण',
    eventDetailsHeading: 'झालरा शरीफ, अजमेर शरीफ दरगाह में हुसैनी लंगर',
    eventDetailsSubBeforeOccasion: 'यह पावन आयोजन',
    eventDetailsSubAfterOccasion: 'के अवसर पर मौलाई ग्रोह फाउंडेशन के बैनर तले किया जा रहा है।',
    ctaSponsorEvent: 'इस आयोजन के स्पॉन्सर बनें',
    fieldEventName: 'कार्यक्रम का नाम',
    fieldOccasion: 'अवसर',
    fieldVenue: 'स्थल',
    fieldLocation: 'स्थान',
    fieldOrganiser: 'आयोजक',
    fieldFundraisingTarget: 'फंडरेजिंग लक्ष्य',

    sevaImpactEyebrow: 'हुसैनी लंगर व्यवस्था',
    sevaImpactHeading: '10,000 मेहमान · 30 देग नहारी और ताज़ा तंदूरी रोटी',
    sevaImpactSubtitle:
      'आपका हर योगदान 10 मुहर्रम को झालरा शरीफ में 10,000 लोगों के लिए नहारी, मौके पर तंदूर, बिसलेरी व कोल्ड ड्रिंक्स और दस्तरख्वान इंतज़ाम में लगता है।',
    sevaImpactTargetLabel: 'आधिकारिक लंगर बजट',
    sevaImpactFooterNote:
      'संपूर्ण ₹15,00,000 बजट 10,000 मेहमानों की 10 आधिकारिक मदों के अनुसार निर्धारित किया गया है।',
    sevaImpactCtaSponsor: 'लंगर स्पॉन्सर करें',
    sevaImpactCtaBudget: '10-मद बजट देखें',
    sevaImpact1Tag: '30 देग · नहारी',
    sevaImpact1Title: 'नहारी व 30 देग किचन इंतज़ाम',
    sevaImpact1Desc:
      '10,000 मेहमानों के लिए 30 बड़ी देगों में स्वादिष्ट नहारी की संपूर्ण सामग्री और पकाई की व्यवस्था।',
    sevaImpact2Tag: 'मौके पर तंदूर',
    sevaImpact2Title: 'लंगर स्थल पर ताज़ा तंदूरी रोटी',
    sevaImpact2Desc:
      'लंगर स्थल पर ही तंदूर लगाकर लगातार गरमा-गरम ताज़ा तंदूरी रोटी तैयार की जाएगी।',
    sevaImpact3Tag: '50 सेवा कर्मी',
    sevaImpact3Title: 'पंगत बैठक, प्लेट एवं कटोरियाँ',
    sevaImpact3Desc:
      'पंगत की स्वच्छ चादरें बिछाकर प्लेट व कटोरियों में 50 सेवा कर्मियों द्वारा आदरपूर्वक लंगर परोसा जाएगा।',
    sevaImpact4Tag: 'पेयजल व व्यवस्था',
    sevaImpact4Title: 'बिसलेरी, कोल्ड ड्रिंक्स व टेंट व्यवस्था',
    sevaImpact4Desc:
      'ठंडी बिसलेरी, कोल्ड ड्रिंक्स, टिश्यू, टेंट, लाइटिंग, बिजली, ट्रांसपोर्ट, सिक्योरिटी और सफाई व्यवस्था।',

    heritageCaption1: 'झालरा शरीफ, अजमेर शरीफ दरगाह',
    heritageCaption2: 'सामुदायिक लंगर और सम्मानजनक आतिथ्य',
    heritageCardEyebrow: 'पावन आशूरा परंपरा',
    heritageCardTitle: 'अकीदत और मोहब्बत से तैयार व परोसा गया',
    heritageCardBody:
      'मौलाई ग्रोह फाउंडेशन के अध्यक्ष सैयद यासिर हुसैन गुरदेज़ी द्वारा 2002 में शुरू किया गया यह यौम-ए-आशूरा लंगर 2016 में अपरिहार्य कारणों से बंद हो गया था — अब मौलाई ग्रोह फाउंडेशन की दिली ख्वाहिश है कि झालरा शरीफ, अजमेर शरीफ दरगाह में यह बरकत वाला लंगर फिर से शुरू हो।',
    messageEyebrow: 'इमाम हुसैन (अ.स.) का पैग़ाम',
    messageHeading: 'इंसानियत, करुणा, खिदमत और ज़रूरतमंदों को भोजन',
    messageQuote:
      '10 मुहर्रम को इमाम हुसैन (अ.स.) की अज़ीम कुर्बानी हर पीढ़ी को इंसानियत की गरिमा बनाए रखने, कमज़ोरों पर रहम करने और निस्वार्थ उदारता से मानवता की सेवा करने की प्रेरणा देती है।',
    messageBodyBeforeVenue: 'झालरा शरीफ, अजमेर शरीफ दरगाह में',
    messageBodyBetweenVenueOccasion:
      'इसी अमर संदेश को जीवंत रूप देता है। कर्बला की कुर्बानी और ख्वाजा गरीब नवाज़ (अ.स.) की रूहानी विरासत से प्रेरित होकर,',
    messageBodyAfterOccasion:
      'को परोसा जाने वाला हर निवाला हर मेहमान को बराबरी और सम्मान के साथ अर्पित किया जाता है।',
    pillar1Title: 'करुणा व रहमदिली',
    pillar1Desc: 'हर ज़ायरीन और ज़रूरतमंद को बिना किसी भेदभाव के भोजन कराना।',
    pillar2Title: 'पूर्ण ऑडिट पारदर्शिता',
    pillar2Desc: 'संकल्पित राशि और बैंक से सत्यापित प्राप्तियों का अलग-अलग रिकॉर्ड।',
    pillar3Title: 'खुला लेखा-जोखा',
    pillar3Desc: 'श्रेणी-वार फंड उपयोग का विवरण सार्वजनिक रूप से प्रकाशित।',
    linkReadMission: 'पूरा मिशन विवरण पढ़ें',
    linkInspectBudget: '₹15 लाख बजट विवरण देखें',

    tiersEyebrow: 'स्पॉन्सरशिप श्रेणियाँ',
    tiersHeading: 'आधिकारिक स्पॉन्सरशिप अवसर',
    tiersSubtitle:
      'नीचे कोई भी स्पॉन्सरशिप श्रेणी चुनें या अपनी इच्छानुसार राशि दान करें। श्रेणियाँ पूरी तरह वैकल्पिक हैं और ₹15,00,000 के लक्ष्य में भागीदारी को सरल बनाने के लिए बनाई गई हैं।',
    viewAll8Categories: 'सभी 8 श्रेणियाँ देखें',
    selectCategoryBtn: 'यह श्रेणी चुनें',

    closingHeading:
      'हुसैनी लंगर की पावन परंपरा को फिर से शुरू करने में मौलाई ग्रोह फाउंडेशन का साथ दें।',
    openSponsorshipFormBtn: 'स्पॉन्सरशिप फ़ॉर्म खोलें',
    recognitionWallBtn: 'स्पॉन्सर सम्मान पट्टिका',

    aboutEyebrow: 'इस पहल के बारे में',
    aboutHeading: 'हुसैनी लंगर — पाक याद में इंसानियत की खिदमत',
    aboutPara1:
      'हुसैनी लंगर का आयोजन पूर्व में 10 मुहर्रम (यौम-ए-आशूरा) के पावन अवसर पर झालरा शरीफ, अजमेर शरीफ दरगाह में नियमित रूप से होता था। इसकी शुरुआत 2002 में मौलाई ग्रोह फाउंडेशन के अध्यक्ष सैयद यासिर हुसैन गुरदेज़ी द्वारा की गई थी, जिसके अंतर्गत ज़ायरीन, परिवारों, मज़दूरों और ज़रूरतमंदों को पूर्ण सम्मान, श्रद्धा और शुद्धता के साथ भोजन कराया जाता था। 2016 में यह लंगर अपरिहार्य कारणों से बंद हो गया था। अब हमारी मौलाई ग्रोह फाउंडेशन की दिली ख्वाहिश है कि यह पावन लंगर फिर से शुरू हो — हज़रत ख्वाजा मोइनुद्दीन हसन चिश्ती (अ.स.), जिन्हें मोहब्बत से ख्वाजा गरीब नवाज़ (अ.स.) कहा जाता है, की रूहानी विरासत और खिदमत-ए-ख़ल्क की महान परंपरा की रोशनी में।',
    aboutPara2:
      'कर्बला में इमाम हुसैन (अ.स.) की अज़ीम कुर्बानी और मानवतावादी शिक्षाओं से प्रेरित यह लंगर धर्म, जाति या सामाजिक स्थिति के भेदभाव के बिना हर मेहमान का स्वागत करता है। इस नेक परंपरा को फिर से शुरू करने तथा बड़े पैमाने पर खाद्य सामग्री की खरीद, स्वच्छ रसोई व्यवस्था और सुव्यवस्थित वितरण सुनिश्चित करने के लिए मौलाई ग्रोह फाउंडेशन ने ₹15,00,000 (पंद्रह लाख रुपये) का व्यवस्थित फंडरेजिंग और संरक्षण अभियान शुरू किया है, जिसमें समाजसेवियों और अकीदतमंदों से इस पावन पुनरारंभ का हिस्सा बनने की अपील की जाती है।',
    aboutVenueCaptionPrefix: 'स्थल:',
    aboutPillar1Title: 'सम्मानजनक भोजन सेवा',
    aboutPillar1Desc:
      'सख्त स्वच्छता और गुणवत्ता निगरानी के तहत पारंपरिक बड़ी देगों में तैयार ताज़ा और पौष्टिक भोजन।',
    aboutPillar2Title: 'समावेशी योगदान',
    aboutPillar2Desc:
      '₹5,00,000 के मुख्य लंगर संरक्षक से लेकर किसी भी राशि के सच्चे व्यक्तिगत योगदान तक, हर भेंट का समान सम्मान है।',
    aboutPillar3Title: 'संस्थागत जवाबदेही',
    aboutPillar3Desc:
      'हर स्पॉन्सरशिप को एक विशिष्ट रेफरेंस नंबर, बैंक-सत्यापित पुष्टि, डिजिटल रसीद और सार्वजनिक व्यय रिपोर्ट मिलती है।',
    aboutReadyHeading: 'क्या आप ₹15 लाख हुसैनी लंगर पहल का समर्थन करने के लिए तैयार हैं?',
    aboutExploreTiersBtn: 'स्पॉन्सरशिप श्रेणियाँ देखें',

    oppEyebrow: 'संरक्षण और योगदान',
    oppHeading: 'आधिकारिक स्पॉन्सरशिप श्रेणियाँ',
    oppSubtitleBeforeSpecial:
      'आधिकारिक पंजीकरण फ़ॉर्म को पहले से भरने के लिए नीचे कोई स्पॉन्सरशिप श्रेणी चुनें, या अपनी इच्छानुसार राशि दर्ज करने के लिए',
    oppSpecialName: 'विशेष योगदान',
    oppSubtitleAfterSpecial:
      'चुनें। स्पॉन्सरशिप श्रेणियाँ पूरी तरह वैकल्पिक हैं और अनिवार्य नहीं हैं।',
    remainingCampaignTarget: 'शेष अभियान लक्ष्य',
    organiserAndTarget: 'आयोजक और लक्ष्य',
    acknowledgementLabel: 'सम्मान व रसीद:',
    enterCustomAmountBtn: 'इच्छानुसार राशि दर्ज करें',
    sponsorThisTierBtn: 'इस श्रेणी को स्पॉन्सर करें',

    sponsorEyebrow: 'आधिकारिक स्पॉन्सरशिप एवं योगदान फ़ॉर्म',
    sponsorHeading: 'हुसैनी लंगर के स्पॉन्सर बनें',
    sponsorSubtitleBeforeName:
      '2002 में अध्यक्ष सैयद यासिर हुसैन गुरदेज़ी द्वारा शुरू और 2016 में अपरिहार्य कारणों से बंद हुए',
    sponsorSubtitleBetweenNameOccasion:
      'को फिर से शुरू करने की मौलाई ग्रोह फाउंडेशन की दिली ख्वाहिश में सहभागी बनें —',
    sponsorSubtitleBetweenOccasionVenue: 'को',
    sponsorSubtitleAfterVenue:
      'में। नीचे दिया गया फ़ॉर्म जमा करते ही आपको आधिकारिक रेफरेंस नंबर, डिजिटल रसीद और प्रशंसा प्रमाणपत्र प्राप्त होगा।',
    sponsorMobileRevivalNote:
      '2002 में अध्यक्ष सैयद यासिर हुसैन गुरदेज़ी द्वारा शुरू और 2016 में अपरिहार्य कारणों से बंद हुए हुसैनी लंगर को फिर से शुरू करने की मौलाई ग्रोह फाउंडेशन की दिली ख्वाहिश में साथ दें।',
    targetAssuranceEyebrow: 'दानदाता अमानत एवं पारदर्शिता आश्वासन',
    targetAssuranceTitle: '₹15,00,000 लक्ष्य नीति — आपका हदिया कभी ज़ाया नहीं जाएगा',
    targetAssuranceNotMet:
      'यदि 10 मुहर्रम (यौम-ए-आशूरा) तक ₹15,00,000 (15 लाख रुपये) जमा नहीं हो पाए, तो आपका हदिया (योगदान) ज़ाया नहीं जाएगा — आपकी इच्छानुसार इसे मौलाई ग्रोह फाउंडेशन की किसी अन्य नेक खिदमत में लगाया जाएगा या आपको रिफंड कर दिया जाएगा। आप जैसा चाहेंगे, हमसे संपर्क करके बता दीजिएगा।',
    targetAssuranceMet:
      'और यदि ₹15,00,000 जमा हो गए, तो आपको ईमेल या व्हाट्सएप के ज़रिए सूचित कर दिया जाएगा, इंशाअल्लाह।',
    sponsorStripOrganiser: 'आयोजक: मौलाई ग्रोह फाउंडेशन · लक्ष्य ₹15,00,000',
    lookupEyebrow: 'आधिकारिक स्पॉन्सरशिप रेफरेंस जाँचें',
    lookupHeading: 'भुगतान सत्यापन स्थिति देखें और रसीद पुनः डाउनलोड करें',
    lookupPlaceholder: 'रेफरेंस नंबर दर्ज करें (जैसे MGF-HL-20260715-AB12CD)',
    lookupChecking: 'जाँच हो रही है...',
    lookupButton: 'रेफरेंस जाँचें',
    lookupErrorShort: 'कृपया अपना आधिकारिक रेफरेंस नंबर दर्ज करें (जैसे MGF-HL-...)।',
    lookupErrorNotFound: 'इस रेफरेंस नंबर के लिए कोई स्पॉन्सरशिप रिकॉर्ड नहीं मिला।',
    lookupErrorNetwork: 'अभी रेफरेंस की स्थिति जाँचना संभव नहीं हो सका।',
    lookupCommitted: 'संकल्पित राशि:',
    lookupVerifiedReceived: 'सत्यापित प्राप्त राशि:',
    lookupMethod: 'माध्यम:',
    lookupDownloadReceipt: 'रसीद डाउनलोड करें',
    lookupCertificate: 'प्रमाणपत्र',

    wallEyebrow: 'सहमति के साथ उदारता का सम्मान',
    wallHeading: 'स्पॉन्सर सम्मान पट्टिका',
    wallSubtitle:
      'यहाँ केवल उन्हीं स्पॉन्सर का नाम प्रदर्शित होता है जो स्पष्ट सहमति देते हैं। राशि केवल अनुमति मिलने पर ही दिखाई जाती है और गुमनाम दानदाताओं की गोपनीयता का पूर्ण सम्मान किया जाता है।',
    wallAllCategories: 'सभी स्पॉन्सरशिप श्रेणियाँ',
    wallJoinBtn: 'पट्टिका में जुड़ें',
    wallEmptyTitle: 'संस्थापक संरक्षकों व स्पॉन्सर की प्रतीक्षा',
    wallEmptyBody:
      'मौलाई ग्रोह फाउंडेशन कभी भी काल्पनिक या नकली नाम प्रदर्शित नहीं करता। जैसे ही स्पॉन्सर पंजीकरण करेंगे और सार्वजनिक सम्मान की सहमति देंगे, उनके नाम और श्रेणियाँ यहाँ सम्मानित रूप से प्रदर्शित होंगी।',
    wallEmptyBtn: 'संस्थापक स्पॉन्सर बनें',
    wallSponsorSingular: 'स्पॉन्सर',
    wallSponsorPlural: 'स्पॉन्सर',
    wallVerifiedBadge: 'सत्यापित',
    wallContributionPrivate: 'योगदान राशि गोपनीय',

    transEyebrow: 'अमानत एवं वित्तीय पारदर्शिता',
    transHeading: 'हुसैनी लंगर — ₹15 लाख का बजट एवं पारदर्शी लेखा',
    transSubtitle:
      'मौलाई ग्रोह फाउंडेशन की देखरेख में 10,000 मेहमानों के हुसैनी लंगर की प्रत्येक मद पूर्ण ईमानदारी, गरिमा और स्पष्ट उत्तरदायित्व के साथ निर्धारित की गई है।',
    transEstBudget: 'निर्धारित कुल बजट',
    transEstBudgetSub: '10 आधिकारिक मदों का पूर्ण ₹15 लाख योग',
    transCollected: 'कुल एकत्रित राशि (सत्यापित)',
    transCollectedSubPrefix: 'संकल्पित योगदान:',
    transUtilised: 'कुल वास्तविक व्यय',
    transUtilisedSub: 'सभी मदों का दर्ज वास्तविक खर्च',
    transRemaining: 'शेष सुरक्षित राशि',
    transRemainingSub: 'एकत्रित राशि में से व्यय घटाकर',
    transBreakdownTitle: 'आधिकारिक बजट की 10 प्रमुख मदें',
    transLiveAudited: 'आधिकारिक ₹15,00,000 योजना',
    transColEstimated: 'अनुमानित बजट',
    transColUtilised: 'वास्तविक व्यय',
    transAdminNote:
      'अधिकृत फाउंडेशन एडमिन सुरक्षित डैशबोर्ड से सीधे बजट और वास्तविक खर्चों का विवरण दर्ज करते हैं। ₹5,000+ सत्यापित भुगतान दानदाताओं के लिए लाइव संग्रह, वास्तविक व्यय और प्रगति स्वतः अनलॉक हो जाती है।',
    transContributeBtn: 'विश्वास के साथ योगदान करें',

    contactEyebrow: 'स्पॉन्सर समन्वय डेस्क',
    contactHeading: 'मौलाई ग्रोह फाउंडेशन से संपर्क करें',
    contactSubtitle:
      '₹15,00,000 हुसैनी लंगर पहल के संबंध में मुख्य संरक्षक समन्वय, संस्थागत स्पॉन्सरशिप, बैंक ट्रांसफर पुष्टि या आधिकारिक ऑडिट पूछताछ के लिए हमारी समन्वय डेस्क से सीधे जुड़ें।',
    contactPhoneTitle: 'फ़ोन एवं व्हाट्सऐप',
    contactWhatsappLink: 'व्हाट्सऐप पर संदेश भेजें',
    contactEmailTitle: 'आधिकारिक ईमेल',
    contactEmailNote: 'कॉर्पोरेट CSR, संरक्षक समन्वय एवं रसीद सत्यापन के लिए',
    contactVenueTitle: 'कार्यक्रम स्थल',
    contactOccasionPrefix: 'अवसर:',
    contactGeneralPageLink: 'मुख्य संपर्क पेज खोलें',
    contactPatronTitle: 'समर्पित संस्थागत एवं मुख्य संरक्षक समन्वय',
    contactPatronBody:
      'मुख्य लंगर संरक्षक (₹5,00,000) और ग्रैंड स्पॉन्सर (₹2,00,000) फाउंडेशन समिति के साथ सीधी चर्चा का समय भी निर्धारित कर सकते हैं।',
    contactRegisterBtn: 'स्पॉन्सरशिप दर्ज करें',

    form: {
      sectionALabel: 'खंड A',
      sectionATitle: 'स्पॉन्सर की जानकारी',
      sectionBLabel: 'खंड B',
      sectionBTitle: 'स्पॉन्सरशिप विवरण',
      sectionCLabel: 'खंड C',
      sectionCTitle: 'भुगतान जानकारी',
      sectionDLabel: 'खंड C',
      sectionDTitle: 'पुष्टि एवं सहमति',

      fullNameLabel: 'पूरा नाम / संस्था का नाम',
      fullNamePlaceholder: 'व्यक्ति, परिवार या संस्था का नाम दर्ज करें',
      mobileLabel: 'मोबाइल नंबर',
      mobilePlaceholder: '+91 98XXXXXXXX',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'name@organisation.org',
      cityLabel: 'शहर',
      cityPlaceholder: 'जैसे अजमेर, मुंबई, हैदराबाद',
      countryLabel: 'देश',
      countryPlaceholder: 'भारत',
      addressLabel: 'पूरा पता',
      addressPlaceholder: 'गली/मोहल्ला, राज्य, पिनकोड (पूरी तरह गोपनीय रखा जाएगा)',

      categoryLabel: 'स्पॉन्सरशिप श्रेणी',
      categoryOptionalHint: '(वैकल्पिक — कोई भी इच्छानुसार राशि स्वीकार्य है)',
      amountLabel: 'संकल्पित योगदान राशि (INR)',
      amountPlaceholder: '₹ में राशि दर्ज करें',
      contributionTypeLabel: 'योगदान का प्रकार',
      specialMessageLabel: 'विशेष संदेश / नियत / ईसाल-ए-सवाब के नाम',
      specialMessagePlaceholder: 'कोई संदेश, परिवार की दुआ की नियत या मरहूमीन के नाम लिखें...',

      paymentStatusLabel: 'भुगतान की स्थिति',
      paymentMethodLabel: 'भुगतान का माध्यम',
      utrLabel: 'ट्रांज़ैक्शन रेफरेंस नंबर / UTR',
      utrOptionalLater: '(बाद में भुगतान करने पर वैकल्पिक)',
      utrPlaceholder: '12-अंकों का UTR / बैंक IMPS / RTGS / UPI रेफरेंस दर्ज करें',
      proofUploadLabel: 'भुगतान प्रमाण अपलोड करें',
      proofUploadHint: '(वैकल्पिक — PNG, JPG, WebP या PDF, अधिकतम 3 MB)',
      proofDropzoneText: 'भुगतान स्क्रीनशॉट या ट्रांसफर रसीद चुनें',
      removeProofAria: 'प्रमाण फ़ाइल हटाएँ',

      declarationStrong: 'स्पॉन्सर घोषणा:',
      declarationText:
        'मैं पुष्टि करता/करती हूँ कि ऊपर दिए गए योगदान विवरण सत्य हैं और मौलाई ग्रोह फाउंडेशन की हुसैनी लंगर पहल के लिए स्वेच्छा से अर्पित किए जा रहे हैं।',
      privacyStrong: 'गोपनीयता एवं डेटा उपयोग सहमति:',
      privacyText:
        'मैं सत्यापन, रसीद निर्माण और ऑडिट जवाबदेही के लिए मौलाई ग्रोह फाउंडेशन द्वारा मेरे विवरण सुरक्षित रूप से संग्रहीत करने की सहमति देता/देती हूँ। निजी संपर्क विवरण कभी सार्वजनिक नहीं किए जाते।',
      recognitionWallHeading: 'स्पॉन्सर सम्मान पट्टिका अनुमतियाँ',
      consentRecognitionLabel: 'मेरी स्पॉन्सरशिप को सार्वजनिक स्पॉन्सर सम्मान पट्टिका में शामिल करें',
      consentAnonymousLabel: 'मुझे गुमनाम स्पॉन्सर के रूप में सूचीबद्ध करें (मेरा नाम और शहर छुपाएँ)',
      consentShowAmountLabel: 'मेरी श्रेणी के साथ मेरी योगदान राशि भी सार्वजनिक रूप से दिखाएँ',
      submittingBtn: 'स्पॉन्सरशिप दर्ज की जा रही है...',
      submitBtn: 'आधिकारिक स्पॉन्सरशिप पंजीकरण जमा करें',

      summaryEyebrow: 'स्पॉन्सरशिप सारांश',
      summaryCommitted: 'संकल्पित राशि',
      summaryOccasion: 'अवसर',
      summaryVenue: 'स्थल',
      summaryLocation: 'स्थान',
      summaryAuditNote:
        'लाइव फंडरेजिंग कुल में जुड़ने से पहले हर योगदान का फाउंडेशन के आधिकारिक बैंक रिकॉर्ड से मिलान व सत्यापन किया जाता है।',
      upiCardTitle: 'आधिकारिक UPI एवं QR',
      upiQrAlt: 'आधिकारिक हुसैनी लंगर UPI QR',
      upiIdLabel: 'UPI आईडी',
      copiedText: 'कॉपी हो गया',
      copyText: 'कॉपी करें',
      upiUnconfiguredTitle: 'आधिकारिक UPI आईडी — फाउंडेशन कॉन्फ़िगरेशन प्रतीक्षित',
      upiUnconfiguredBodyBeforeCode:
        'जैसे ही मौलाई ग्रोह फाउंडेशन सर्वर सीक्रेट्स (',
      upiUnconfiguredBodyAfterCode:
        ') में आधिकारिक हुसैनी लंगर UPI आईडी जोड़ेगा, सत्यापित UPI हैंडल और डायनामिक QR कोड यहाँ स्वतः सक्रिय हो जाएगा।',
      bankCardTitle: 'बैंक ट्रांसफर (NEFT / RTGS)',
      bankHolder: 'खाताधारक का नाम',
      bankName: 'बैंक का नाम',
      bankAccountNumber: 'खाता संख्या',
      bankIfsc: 'IFSC कोड',
      bankBranch: 'शाखा',
      bankUnconfiguredTitle: 'आधिकारिक बैंक विवरण — कॉन्फ़िगरेशन प्रतीक्षित',
      bankUnconfiguredBodyBeforeStatus:
        'मौलाई ग्रोह फाउंडेशन द्वारा सर्वर कॉन्फ़िगरेशन में विवरण जोड़ते ही खाताधारक, खाता संख्या और IFSC कोड यहाँ दिखाई देंगे। आप अभी भी',
      bankUnconfiguredBodyAfterStatus: 'स्थिति के साथ अपना संकल्प दर्ज कर सकते हैं।',
      gatewayLabel: 'ऑनलाइन पेमेंट गेटवे:',
      gatewayActive: 'सक्रिय है और त्वरित सत्यापन के लिए तैयार है।',
      gatewayPending: 'सीधा UPI QR, बैंक ट्रांसफर और अजमेर शरीफ कार्यालय में ऑफ़लाइन नकद सक्रिय हैं।',
      securityFooterNote:
        'सभी स्पॉन्सर रिकॉर्ड सर्वर-साइड सत्यापन से सुरक्षित हैं और अधिकृत फाउंडेशन एडमिन द्वारा ऑडिट किए जाते हैं।',

      ackEyebrow: 'आधिकारिक पंजीकरण दर्ज · सत्यापन प्रतीक्षित',
      ackGreetingPrefix: 'जज़ाकल्लाह खैर,',
      ackBody:
        'आपका हुसैनी लंगर स्पॉन्सरशिप पंजीकरण मौलाई ग्रोह फाउंडेशन के पास सुरक्षित रूप से दर्ज हो गया है। अधिकृत एडमिन द्वारा बैंक/UPI रिकॉर्ड से सत्यापन के बाद आपकी सत्यापित राशि लाइव ₹15,00,000 फंडरेजिंग ट्रैकर में दिखाई देगी।',
      ackRefNumber: 'आधिकारिक रेफरेंस नंबर',
      ackCommitted: 'संकल्पित योगदान',
      ackCategory: 'स्पॉन्सरशिप श्रेणी',
      ackDeclaredStatus: 'घोषित भुगतान स्थिति',
      ackPaymentMethod: 'भुगतान का माध्यम',
      ackUtr: 'ट्रांज़ैक्शन / UTR रेफरेंस',
      ackVerificationStatus: 'सत्यापन स्थिति',
      ackVerificationPendingValue: 'फाउंडेशन ऑडिट सत्यापन प्रतीक्षित',
      ackDownloadReceipt: 'आधिकारिक रसीद डाउनलोड करें',
      ackDownloadCertificate: 'प्रशंसा प्रमाणपत्र डाउनलोड करें',
      ackRegisterAnother: 'एक और स्पॉन्सरशिप या योगदान दर्ज करें',

      errName: 'कृपया अपना पूरा नाम या संस्था का नाम दर्ज करें।',
      errMobile: 'कृपया वैध मोबाइल नंबर दर्ज करें (7–15 अंक)।',
      errEmail: 'कृपया वैध ईमेल पता दर्ज करें या खाली छोड़ दें।',
      errCity: 'कृपया अपना शहर दर्ज करें।',
      errCountry: 'कृपया अपना देश दर्ज करें।',
      errAmount: 'कृपया वैध योगदान राशि दर्ज करें (न्यूनतम ₹1)।',
      errUtr: 'भुगतान किए गए योगदान के लिए कृपया अपना ट्रांज़ैक्शन रेफरेंस / UTR नंबर दर्ज करें।',
      errDeclaration: 'कृपया अपनी घोषित स्पॉन्सरशिप प्रतिबद्धता की पुष्टि करें।',
      errPrivacy: 'कृपया गोपनीयता और डेटा-उपयोग सहमति स्वीकार करें।',
      errFormReview: 'कृपया जमा करने से पहले चिह्नित फ़ील्ड्स की जाँच करें।',
      errProofType: 'कृपया PNG, JPG, WebP इमेज या PDF दस्तावेज़ अपलोड करें।',
      errProofSize: 'अधिकतम फ़ाइल आकार 3 MB है।',
      errServerUnavailable:
        'सर्वर उपलब्ध नहीं है। कृपया सुनिश्चित करें कि फाउंडेशन बैकएंड सर्वर चल रहा है।',
      errSubmitFailed: 'पंजीकरण जमा नहीं हो सका। कृपया पुनः प्रयास करें।',
      errNetwork: 'पंजीकरण जमा करते समय नेटवर्क त्रुटि हुई। कृपया पुनः प्रयास करें।',
    },

    categories: {
      main_patron: {
        title: 'मुख्य लंगर संरक्षक',
        displayAmount: '₹5,00,000',
        tierLabel: 'प्रमुख संस्थागत संरक्षण',
        description:
          'बड़े पैमाने पर हुसैनी लंगर रसोई संचालन और मुख्य सामुदायिक भोजन सेवा का प्रमुख संरक्षण।',
        acknowledgement:
          'आधिकारिक फाउंडेशन सील प्रमाणपत्र, सत्यापित रसीद और ऑडिटेड उपयोग रिपोर्ट',
      },
      grand_sponsor: {
        title: 'ग्रैंड स्पॉन्सर',
        displayAmount: '₹2,00,000',
        tierLabel: 'आधार स्तंभ स्पॉन्सरशिप',
        description:
          'कई सत्रों की संपूर्ण लंगर तैयारी, उत्तम अनाज की खरीद और सम्मानजनक वितरण व्यवस्था को सहारा देता है।',
        acknowledgement:
          'आधिकारिक डिजिटल प्रशंसा प्रमाणपत्र, सत्यापित रसीद और ऑडिटेड उपयोग सारांश',
      },
      associate_sponsor: {
        title: 'एसोसिएट स्पॉन्सर',
        displayAmount: '₹1,00,000',
        tierLabel: 'प्रमुख सामुदायिक सहभागी',
        description:
          'हज़ारों मेहमानों और अकीदतमंदों के लिए मुख्य खाद्य सामग्री खरीद और बड़ी देगों में पकाने की व्यवस्था में सीधा सहयोग।',
        acknowledgement:
          'आधिकारिक प्रशंसा प्रमाणपत्र और सत्यापित दान रसीद',
      },
      supporting_sponsor: {
        title: 'सपोर्टिंग स्पॉन्सर',
        displayAmount: '₹50,000',
        tierLabel: 'समर्पित सहयोगी',
        description:
          'आवश्यक खाद्य सामग्री, शुद्ध रसोई आपूर्ति और लंगर काउंटरों पर स्वच्छ वितरण में सहयोग करता है।',
        acknowledgement:
          'आधिकारिक डिजिटल प्रशंसा प्रमाणपत्र और सत्यापित दान रसीद',
      },
      food_seva_sponsor: {
        title: 'फूड सेवा स्पॉन्सर',
        displayAmount: '₹25,000',
        tierLabel: 'नियाज़ एवं भोजन स्पॉन्सरशिप',
        description:
          'इमाम हुसैन (अ.स.) की पाक याद में परोसे जाने वाले थोक राशन और ताज़ा भोजन को स्पॉन्सर करता है।',
        acknowledgement:
          'आधिकारिक डिजिटल रसीद और प्रशंसा प्रमाणपत्र',
      },
      langar_contributor: {
        title: 'लंगर योगदानकर्ता',
        displayAmount: '₹11,000',
        tierLabel: 'सामुदायिक योगदान',
        description:
          'दैनिक हुसैनी लंगर राशन और पेयजल (सबील) सेवा के लिए एक सार्थक पारिवारिक या व्यक्तिगत योगदान।',
        acknowledgement: 'आधिकारिक डिजिटल रसीद और प्रशंसा प्रमाणपत्र',
      },
      individual_contributor: {
        title: 'व्यक्तिगत योगदानकर्ता',
        displayAmount: '₹5,000',
        tierLabel: 'मुबारक नज़राना',
        description:
          'हर सच्ची भेंट आतिथ्य और मानवता की सेवा के इस सामूहिक दस्तरख्वान का हिस्सा बनती है।',
        acknowledgement: 'आधिकारिक डिजिटल रसीद और प्रशंसा प्रमाणपत्र',
      },
      special: {
        title: 'विशेष योगदान',
        displayAmount: 'कोई भी राशि (₹1+)',
        tierLabel: 'स्वैच्छिक भेंट',
        description:
          'अपनी सामर्थ्य और नियत के अनुसार ₹1 से शुरू कर कोई भी राशि दान करें — कोई भी श्रेणी अनिवार्य नहीं है।',
        acknowledgement: 'आधिकारिक योगदान रसीद एवं प्रशंसा प्रमाणपत्र',
      },
    },

    budgetCategories: {
      nahari_food_procurement: {
        label: 'नहारी एवं खाद्य सामग्री',
        description:
          '10,000 मेहमानों के लिए 30 देग नहारी हेतु उत्तम सामग्री, शुद्ध घी, मसाले और संपूर्ण राशन की खरीद।',
      },
      deg_kitchen_arrangements: {
        label: 'देग एवं रसोई व्यवस्था',
        description:
          '30 विशाल देगें, अनुभवी बावर्ची, ईंधन और लंगर स्थल पर सुव्यवस्थित रसोई व पकाई का संपूर्ण प्रबंध।',
      },
      tandoor_tandoori_roti: {
        label: 'तंदूर एवं ताज़ा तंदूरी रोटी',
        description:
          'लंगर स्थल पर ही तंदूर की स्थापना, आटा, ईंधन और निरंतर गरमा-गरम ताज़ा तंदूरी रोटी की तैयारी।',
      },
      plates_katoriyan_dastarkhawan: {
        label: 'प्लेट, कटोरियाँ एवं पंगत बैठक',
        description:
          '10,000 मेहमानों को पंगत की चादरों पर बैठाकर सम्मानपूर्वक भोजन परोसने हेतु प्लेट एवं कटोरियाँ।',
      },
      bisleri_cold_drinks_tissues: {
        label: 'बिसलेरी जल, शीतल पेय एवं टिश्यू',
        description:
          'हुसैनी लंगर के साथ परोसने हेतु ठंडी बिसलेरी पानी की बोतलें, शीतल पेय और टिश्यू पैक।',
      },
      tent_lighting_electricity: {
        label: 'टेंट, रोशनी एवं बिजली व्यवस्था',
        description:
          'विशाल शामियाना टेंट, छायादार पंगत बैठक, समुचित प्रकाश और निर्बाध बिजली/जनरेटर व्यवस्था।',
      },
      serving_staff_20: {
        label: 'परोसने का स्टाफ — 50 व्यक्ति',
        description:
          'पंगत बैठक व्यवस्था तथा प्लेट और कटोरियों में आदरपूर्वक भोजन परोसने के लिए 50 लोगों की समर्पित टीम।',
      },
      transport_security_safai: {
        label: 'परिवहन, सुरक्षा एवं स्वच्छता',
        description:
          'सामग्री ढुलाई, स्थल सुरक्षा प्रबंध और कार्यक्रम के दौरान निरंतर स्वच्छता एवं सफाई व्यवस्था।',
      },
      printing_signage: {
        label: 'बैनर, प्रिंटिंग एवं दिशा-संकेत',
        description:
          'लंगर स्थल के बैनर, मार्गदर्शन बोर्ड और मेहमानों की सुविधा हेतु सूचनात्मक साइनेज।',
      },
      emergency_contingency_reserve: {
        label: 'आपातकालीन / आकस्मिक सुरक्षित निधि',
        description:
          'केवल लंगर के दौरान अचानक उत्पन्न होने वाले वास्तविक आकस्मिक खर्च के लिए सुरक्षित आरक्षित निधि।',
      },
    },

    contributionTypes: {
      'Full Sponsorship': 'पूर्ण स्पॉन्सरशिप',
      'Partial Contribution': 'आंशिक योगदान',
      'Pledge & Transfer Later': 'संकल्प (बाद में भुगतान)',
      'Esal-e-Sawab / Memorial Offering': 'ईसाल-ए-सवाब / मरहूमीन की याद में',
      'Institutional / Corporate Support': 'संस्थागत / कॉर्पोरेट सहयोग',
    },

    paymentStatuses: {
      Paid: 'भुगतान हो चुका',
      'Partially Paid': 'आंशिक भुगतान',
      Pending: 'बाकी / संकल्प',
    },

    paymentMethods: {
      UPI: 'UPI',
      'Bank Transfer': 'बैंक ट्रांसफर (NEFT / RTGS / IMPS)',
      'Online Gateway': 'ऑनलाइन पेमेंट गेटवे',
      'Offline Cash': 'फ़ाउंडेशन कार्यालय में ऑफ़लाइन नकद भुगतान',
      Other: 'अन्य / कार्यालय समन्वय',
    },

    verificationStatuses: {
      VERIFIED: 'सत्यापित',
      PARTIAL: 'आंशिक सत्यापित',
      PENDING: 'सत्यापन प्रतीक्षित',
      REJECTED: 'अस्वीकृत',
    },
  },

  ur: {
    foundationName: 'مولائی گروہ فاؤنڈیشن',
    hussainiLangar: 'حسینی لنگر',
    occasionShort: '10 محرم الحرام – یومِ عاشورہ',
    venueShort: 'جھالرا شریف، اجمیر شریف درگاہ',
    locationFull: 'اجمیر، راجستھان، انڈیا',
    targetLabelShort: 'ہدف ₹15,00,000',
    targetAmountText: '₹15,00,000',
    targetWords: 'پندرہ لاکھ روپے · حسینی لنگر مہم',
    mottoYaHussain: 'یا حسین (ع) · مولائی گروہ فاؤنڈیشن',
    mottoLabbaik: 'لبیک یا حسین (ع)',
    heroTagline: 'امام حسین (ع) کی مقدس یاد میں انسانیت کی خدمت۔',
    optionalTag: '(اختیاری)',

    backToLangar: 'حسینی لنگر صفحے پر واپس جائیں',
    adminDashboard: 'ایڈمن ڈیش بورڈ',
    navAriaLabel: 'حسینی لنگر اسپانسرشپ حصے',
    nav: {
      home: 'جائزہ',
      about: 'لنگر کے بارے میں',
      opportunities: 'اسپانسرشپ درجات',
      sponsor: 'اسپانسر بنیں',
      recognition: 'تقدیری تختی',
      transparency: 'فنڈ شفافیت',
      contact: 'رابطہ کریں',
    },

    heroEyebrow: 'یا حسین (ع) · مولائی گروہ فاؤنڈیشن',
    specialOccasionLabel: 'مقدس موقع',
    sacredVenueLabel: 'مبارک مقام',
    heroIntroBeforeVenue: 'حسینی لنگر کا انعقاد ماضی میں',
    heroIntroBetweenVenueOccasion: 'پر',
    heroIntroAfterOccasion:
      'کے مقدس موقع پر ہوتا تھا، جس کا آغاز 2002 میں مولائی گروہ فاؤنڈیشن کے صدر سید یاسر حسین گردیزی نے کیا تھا۔ 2016 میں یہ لنگر ناگزیر وجوہات کی بنا پر بند ہو گیا تھا؛ اب مولائی گروہ فاؤنڈیشن کی دلی خواہش ہے کہ یہ بابرکت لنگر دوبارہ شروع ہو اور زائرین، خاندانوں و ضرورت مندوں کو بلا امتیاز پاکیزہ اور باوقار طعام پیش کیا جائے۔',
    ctaBecomeSponsor: 'اسپانسر بنیں',
    ctaContributeNow: 'ابھی تعاون کریں',
    trustAudited: 'صرف تصدیق شدہ لائیو اعداد و شمار',
    trustReceipt: 'باضابطہ رسید اور اسناد',
    trustLedger: 'عوامی فنڈ استعمال کا کھاتہ',

    officialTargetEyebrow: 'باضابطہ فنڈ ریزنگ ہدف',
    campaignSubtitle: 'پندرہ لاکھ روپے · حسینی لنگر مہم',
    verifiedFundsRaised: 'تصدیق شدہ جمع شدہ رقم',
    loadingLiveRecords: 'لائیو مہم کا ریکارڈ لوڈ ہو رہا ہے...',
    liveProgressNote:
      'لائیو پیش رفت صرف ان تصدیق شدہ عطیات کو ظاہر کرتی ہے جن کی مولائی گروہ فاؤنڈیشن نے بینک سے تصدیق کی ہے۔',
    totalAmountRaised: 'کل جمع شدہ رقم',
    remainingAmount: 'بقیہ ہدف رقم',
    totalSponsors: 'کل اسپانسرز',
    committedPledges: 'عہد شدہ تعاون',
    ctaRegisterSponsorship: 'اپنی اسپانسرشپ درج کریں',

    eventDetailsEyebrow: 'باضابطہ تقریب کی تفصیلات',
    eventDetailsHeading: 'جھالرا شریف، اجمیر شریف درگاہ میں حسینی لنگر',
    eventDetailsSubBeforeOccasion: 'یہ مقدس اہتمام',
    eventDetailsSubAfterOccasion: 'کے موقع پر مولائی گروہ فاؤنڈیشن کے زیرِ اہتمام کیا جا رہا ہے۔',
    ctaSponsorEvent: 'اس تقریب کے اسپانسر بنیں',
    fieldEventName: 'تقریب کا نام',
    fieldOccasion: 'موقع',
    fieldVenue: 'مقام',
    fieldLocation: 'شہر و ملک',
    fieldOrganiser: 'منتظم',
    fieldFundraisingTarget: 'فنڈ ریزنگ ہدف',

    sevaImpactEyebrow: 'لنگرِ حسینی اور انتظامات',
    sevaImpactHeading: '10,000 مہمان · 30 دیگ نہاری اور تازہ تندوری روٹی',
    sevaImpactSubtitle:
      'آپ کا ہر نذرانہ 10 محرم کو جھالرا شریف میں 10,000 افراد کے لیے نہاری، موقع پر تندور، بسلیری و کولڈ ڈرنکس اور باوقار دسترخوان انتظامات میں صرف ہوتا ہے۔',
    sevaImpactTargetLabel: 'باضابطہ لنگر بجٹ',
    sevaImpactFooterNote:
      'مکمل ₹15,00,000 بجٹ 10,000 مہمانوں کی 10 باضابطہ مدوں کے مطابق ترتیب دیا گیا ہے۔',
    sevaImpactCtaSponsor: 'لنگر کے اسپانسر بنیں',
    sevaImpactCtaBudget: '10 مدوں کا بجٹ دیکھیں',
    sevaImpact1Tag: '30 دیگ · نہاری',
    sevaImpact1Title: 'نہاری اور 30 دیگ باورچی خانہ',
    sevaImpact1Desc:
      '10,000 مہمانوں کے لیے 30 بڑی دیگوں میں لذیذ نہاری کی خریداری اور پکوائی کا مکمل اہتمام۔',
    sevaImpact2Tag: 'موقع پر تندور',
    sevaImpact2Title: 'لنگر گاہ پر تازہ تندوری روٹی',
    sevaImpact2Desc:
      'لنگر کے مقام پر ہی تندور لگا کر مسلسل گرما گرم تازہ تندوری روٹی تیار کی جائے گی۔',
    sevaImpact3Tag: '50 خدمت گار عملہ',
    sevaImpact3Title: 'دسترخوان، پلیٹیں اور کٹوریاں',
    sevaImpact3Desc:
      'دسترخوان بچھا کر پلیٹوں اور کٹوریوں میں 50 خدمت گاروں کے ذریعے باعزت لنگر پیش کیا جائے گا۔',
    sevaImpact4Tag: 'مشروبات و انتظامات',
    sevaImpact4Title: 'بسلیری، کولڈ ڈرنکس اور ٹینٹ انتظامات',
    sevaImpact4Desc:
      'ٹھنڈی بسلیری، کولڈ ڈرنکس، ٹشو، ٹینٹ، لائٹنگ، بجلی، ٹرانسپورٹ، سیکیورٹی اور مسلسل صفائی۔',

    heritageCaption1: 'جھالرا شریف، اجمیر شریف درگاہ',
    heritageCaption2: 'اجتماعی لنگر اور باوقار میزبانی',
    heritageCardEyebrow: 'مقدس عاشورہ روایت',
    heritageCardTitle: 'عقیدت و محبت کے ساتھ تیار اور پیش کردہ',
    heritageCardBody:
      'مولائی گروہ فاؤنڈیشن کے صدر سید یاسر حسین گردیزی کی جانب سے 2002 میں شروع کیا گیا یہ یومِ عاشورہ لنگر 2016 میں ناگزیر وجوہات کی بنا پر بند ہو گیا تھا — اب مولائی گروہ فاؤنڈیشن کی دلی خواہش ہے کہ جھالرا شریف، اجمیر شریف درگاہ میں یہ بابرکت لنگر دوبارہ شروع ہو۔',
    messageEyebrow: 'امام حسین (ع) کا پیغام',
    messageHeading: 'انسانیت، رحم دلی، خدمت اور ضرورت مندوں کو طعام',
    messageQuote:
      '10 محرم کو امام حسین (ع) کی عظیم قربانی ہر نسل کو انسانی وقار کی حفاظت، کمزوروں پر رحم اور بے لوث سخاوت کے ساتھ انسانیت کی خدمت کی دعوت دیتی ہے۔',
    messageBodyBeforeVenue: 'جھالرا شریف، اجمیر شریف درگاہ میں',
    messageBodyBetweenVenueOccasion:
      'اس ابدی پیغام کو عملی صورت عطا کرتا ہے۔ کربلا کی قربانی اور خواجہ غریب نواز (ع) کے روحانی ورثے سے متاثر ہو کر،',
    messageBodyAfterOccasion:
      'کو پیش کیا جانے والا ہر لقمہ ہر مہمان کو برابری اور عزت کے ساتھ نذر کیا جاتا ہے۔',
    pillar1Title: 'ہمدردی و رحمت',
    pillar1Desc: 'ہر زائر اور ضرورت مند کو بلا امتیاز طعام پیش کرنا۔',
    pillar2Title: 'مکمل آڈٹ شفافیت',
    pillar2Desc: 'عہد شدہ رقوم اور بینک سے تصدیق شدہ وصولیوں کا علیحدہ حساب۔',
    pillar3Title: 'کھلا حساب کتاب',
    pillar3Desc: 'مد وار فنڈ کے استعمال کی تفصیل عوامی طور پر شائع۔',
    linkReadMission: 'مکمل مشن بیان پڑھیں',
    linkInspectBudget: '₹15 لاکھ بجٹ کی تفصیل دیکھیں',

    tiersEyebrow: 'اسپانسرشپ درجات',
    tiersHeading: 'باضابطہ اسپانسرشپ مواقع',
    tiersSubtitle:
      'نیچے کوئی بھی اسپانسرشپ درجہ منتخب کریں یا اپنی استطاعت کے مطابق کوئی بھی رقم عطیہ کریں۔ درجات مکمل طور پر اختیاری ہیں اور ₹15,00,000 کے مشن میں آسانی کے لیے بنائے گئے ہیں۔',
    viewAll8Categories: 'تمام 8 درجات دیکھیں',
    selectCategoryBtn: 'یہ درجہ منتخب کریں',

    closingHeading:
      'حسینی لنگر کی مقدس روایت کو دوبارہ شروع کرنے میں مولائی گروہ فاؤنڈیشن کا ساتھ دیں۔',
    openSponsorshipFormBtn: 'اسپانسرشپ فارم کھولیں',
    recognitionWallBtn: 'اسپانسر تقدیری تختی',

    aboutEyebrow: 'اس اقدام کے بارے میں',
    aboutHeading: 'حسینی لنگر — مقدس یاد میں انسانیت کی خدمت',
    aboutPara1:
      'حسینی لنگر کا انعقاد ماضی میں 10 محرم (یومِ عاشورہ) کے مقدس موقع پر جھالرا شریف، اجمیر شریف درگاہ میں باقاعدگی سے ہوتا تھا۔ اس کا آغاز 2002 میں مولائی گروہ فاؤنڈیشن کے صدر سید یاسر حسین گردیزی نے کیا تھا، جس کے تحت زائرین، خاندانوں، محنت کشوں اور ضرورت مندوں کو مکمل وقار، ادب اور پاکیزگی کے ساتھ طعام پیش کیا جاتا تھا۔ 2016 میں یہ بابرکت لنگر ناگزیر وجوہات کی بنا پر بند ہو گیا تھا۔ اب ہماری مولائی گروہ فاؤنڈیشن کی دلی خواہش ہے کہ یہ مقدس لنگر دوبارہ شروع ہو — حضرت خواجہ معین الدین حسن چشتی (ع)، جنہیں عقیدت سے خواجہ غریب نواز (ع) کہا جاتا ہے، کی روحانی میراث اور خدمتِ خلق کی عظیم روایت کی روشنی میں۔',
    aboutPara2:
      'کربلا میں امام حسین (ع) کی عظیم قربانی اور انسانی تعلیمات سے سرشار یہ لنگر مذہب، پس منظر یا سماجی حیثیت کی تفریق کے بغیر ہر مہمان کا احترام کے ساتھ استقبال کرتا ہے۔ اس نیک روایت کو دوبارہ شروع کرنے، بڑے پیمانے پر غذائی اجناس کی خریداری، پاکیزہ مطبخ کے انتظامات اور منظم تقسیم کو یقینی بنانے کے لیے مولائی گروہ فاؤنڈیشن نے ₹15,00,000 (پندرہ لاکھ روپے) کی منظم فنڈ ریزنگ اور سرپرستی مہم قائم کی ہے، جس میں مخیر حضرات اور عقیدت مندوں کو اس بابرکت احیاء کا حصہ بننے کی دعوت دی جاتی ہے۔',
    aboutVenueCaptionPrefix: 'مقام:',
    aboutPillar1Title: 'باوقار طعام کی خدمت',
    aboutPillar1Desc:
      'سخت صفائی اور معیار کی نگرانی میں روایتی بڑی دیگوں میں تیار تازہ اور غذائیت بخش طعام۔',
    aboutPillar2Title: 'ہمہ گیر شمولیت',
    aboutPillar2Desc:
      '₹5,00,000 کے مرکزی لنگر سرپرست سے لے کر کسی بھی رقم کے خلوص بھرے انفرادی نذرانے تک ہر تعاون برابر قابلِ قدر ہے۔',
    aboutPillar3Title: 'ادارہ جاتی جوابدہی',
    aboutPillar3Desc:
      'ہر اسپانسرشپ کو منفرد ریفرنس نمبر، بینک سے تصدیق شدہ اندراج، ڈیجیٹل رسید اور عوامی خرچ کی رپورٹ ملتی ہے۔',
    aboutReadyHeading: 'کیا آپ ₹15 لاکھ حسینی لنگر اقدام کی معاونت کے لیے تیار ہیں؟',
    aboutExploreTiersBtn: 'اسپانسرشپ درجات دیکھیں',

    oppEyebrow: 'سرپرستی اور تعاون',
    oppHeading: 'باضابطہ اسپانسرشپ درجات',
    oppSubtitleBeforeSpecial:
      'باضابطہ رجسٹریشن فارم کو خودکار بھرنے کے لیے نیچے کوئی درجہ منتخب کریں، یا اپنی پسند کی رقم درج کرنے کے لیے',
    oppSpecialName: 'خصوصی تعاون',
    oppSubtitleAfterSpecial:
      'منتخب کریں۔ اسپانسرشپ درجات مکمل طور پر اختیاری ہیں اور لازمی نہیں ہیں۔',
    remainingCampaignTarget: 'بقیہ مہم کا ہدف',
    organiserAndTarget: 'منتظم اور ہدف',
    acknowledgementLabel: 'تقدیر و رسید:',
    enterCustomAmountBtn: 'اپنی مرضی کی رقم درج کریں',
    sponsorThisTierBtn: 'اس درجے کو اسپانسر کریں',

    sponsorEyebrow: 'باضابطہ اسپانسرشپ و تعاون فارم',
    sponsorHeading: 'حسینی لنگر کے اسپانسر بنیں',
    sponsorSubtitleBeforeName:
      '2002 میں صدر سید یاسر حسین گردیزی کی جانب سے شروع اور 2016 میں ناگزیر وجوہات کی بنا پر بند ہونے والے',
    sponsorSubtitleBetweenNameOccasion:
      'کو دوبارہ شروع کرنے کی مولائی گروہ فاؤنڈیشن کی دلی خواہش میں شریک ہوں —',
    sponsorSubtitleBetweenOccasionVenue: 'کو',
    sponsorSubtitleAfterVenue:
      'میں۔ نیچے دیا گیا فارم جمع کراتے ہی آپ کو باضابطہ ریفرنس نمبر، ڈیجیٹل رسید اور توصیفی سند فوری طور پر مل جائے گی۔',
    sponsorMobileRevivalNote:
      '2002 میں صدر سید یاسر حسین گردیزی نے شروع کیا اور 2016 میں ناگزیر وجوہات سے بند ہوا — حسینی لنگر کو دوبارہ شروع کرنے کی مولائی گروہ فاؤنڈیشن کی دلی خواہش میں ساتھ دیں۔',
    targetAssuranceEyebrow: 'عطیہ کنندگان کی امانت اور شفافیت کی یقین دہانی',
    targetAssuranceTitle: '₹15,00,000 ہدف کی پالیسی — آپ کا ہدیہ کبھی ضائع نہیں جائے گا',
    targetAssuranceNotMet:
      'اگر 10 محرم الحرام (یومِ عاشورہ) تک ₹15,00,000 (15 لاکھ روپے) جمع نہ ہو پائے تو آپ کا ہدیہ ضائع نہیں جائے گا، بلکہ آپ کی مرضی کے مطابق مولائی گروہ فاؤنڈیشن کی کسی دوسری نیک خدمت میں لگا دیا جائے گا یا آپ کو ریفنڈ کر دیا جائے گا — آپ جیسا چاہیں ہم سے رابطہ کر کے بتا دیجیے گا۔',
    targetAssuranceMet:
      'اور اگر ₹15,00,000 جمع ہو گئے تو آپ کو ای میل یا واٹس ایپ کے ذریعے اطلاع دے دی جائے گی، ان شاء اللہ۔',
    sponsorStripOrganiser: 'منتظم: مولائی گروہ فاؤنڈیشن · ہدف ₹15,00,000',
    lookupEyebrow: 'باضابطہ اسپانسرشپ ریفرنس کی جانچ',
    lookupHeading: 'ادائیگی کی تصدیقی حالت دیکھیں اور رسید دوبارہ ڈاؤن لوڈ کریں',
    lookupPlaceholder: 'ریفرنس نمبر درج کریں (مثلاً MGF-HL-20260715-AB12CD)',
    lookupChecking: 'جانچ جاری ہے...',
    lookupButton: 'ریفرنس چیک کریں',
    lookupErrorShort: 'براہِ کرم اپنا باضابطہ ریفرنس نمبر درج کریں (مثلاً MGF-HL-...)۔',
    lookupErrorNotFound: 'اس ریفرنس نمبر کے لیے کوئی اسپانسرشپ ریکارڈ نہیں ملا۔',
    lookupErrorNetwork: 'اس وقت ریفرنس کی حالت چیک کرنا ممکن نہیں ہو سکا۔',
    lookupCommitted: 'عہد شدہ رقم:',
    lookupVerifiedReceived: 'تصدیق شدہ وصول شدہ:',
    lookupMethod: 'ذریعہ:',
    lookupDownloadReceipt: 'رسید ڈاؤن لوڈ کریں',
    lookupCertificate: 'توصیفی سند',

    wallEyebrow: 'رضامندی کے ساتھ سخاوت کا اعتراف',
    wallHeading: 'اسپانسر تقدیری تختی',
    wallSubtitle:
      'یہاں صرف ان اسپانسرز کے نام درج کیے جاتے ہیں جو واضح اجازت دیتے ہیں۔ رقم صرف اجازت کی صورت میں دکھائی جاتی ہے اور گمنام محسنوں کی رازداری کا مکمل احترام کیا جاتا ہے۔',
    wallAllCategories: 'تمام اسپانسرشپ درجات',
    wallJoinBtn: 'تختی میں شامل ہوں',
    wallEmptyTitle: 'بانی سرپرستوں اور اسپانسرز کے منتظر',
    wallEmptyBody:
      'مولائی گروہ فاؤنڈیشن کبھی بھی فرضی نام شائع نہیں کرتا۔ جیسے ہی اسپانسرز رجسٹریشن کریں گے اور عوامی اعتراف کی اجازت دیں گے، ان کے نام اور درجات یہاں عزت کے ساتھ درج کیے جائیں گے۔',
    wallEmptyBtn: 'بانی اسپانسر بنیں',
    wallSponsorSingular: 'اسپانسر',
    wallSponsorPlural: 'اسپانسرز',
    wallVerifiedBadge: 'تصدیق شدہ',
    wallContributionPrivate: 'تعاون کی رقم خفیہ',

    transEyebrow: 'امانت اور مالی شفافیت',
    transHeading: 'حسینی لنگر — 15 لاکھ روپے کا بجٹ اور شفاف مالی نظام',
    transSubtitle:
      'مولائی گروہ فاؤنڈیشن کی نگرانی میں 10,000 مہمانوں کے حسینی لنگر کی ہر مد مکمل امانت، وقار اور شفاف ذمہ داری کے ساتھ ترتیب دی گئی ہے۔',
    transEstBudget: 'مقررہ باضابطہ بجٹ',
    transEstBudgetSub: 'دس باضابطہ مدات کا مکمل 15 لاکھ میزان',
    transCollected: 'کل جمع شدہ نذرانہ (تصدیق شدہ)',
    transCollectedSubPrefix: 'عہد شدہ تعاون:',
    transUtilised: 'کل حقیقی مصارف',
    transUtilisedSub: 'مد وار درج شدہ حقیقی اخراجات',
    transRemaining: 'بقیہ محفوظ امانت',
    transRemainingSub: 'جمع شدہ نذرانے میں سے مصارف منہا کر کے',
    transBreakdownTitle: 'بجٹ کی دس باضابطہ مدات',
    transLiveAudited: 'باضابطہ ₹15,00,000 منصوبہ',
    transColEstimated: 'متوقع بجٹ',
    transColUtilised: 'حقیقی خرچ',
    transAdminNote:
      'فاؤنڈیشن کے مجاز منتظمین محفوظ ایڈمن ڈیش بورڈ سے براہِ راست بجٹ اور حقیقی اخراجات درج کرتے ہیں۔ ₹5,000 یا اس سے زائد ادا کرنے والے تصدیق شدہ عطیہ کنندگان کے لیے لائیو جمع شدہ رقم، مصارف اور پیش رفت خودکار کھل جاتی ہے۔',
    transContributeBtn: 'اطمینانِ قلب کے ساتھ تعاون فرمائیں',

    contactEyebrow: 'اسپانسر رابطہ ڈیسک',
    contactHeading: 'مولائی گروہ فاؤنڈیشن سے رابطہ کریں',
    contactSubtitle:
      '₹15,00,000 حسینی لنگر اقدام کے سلسلے میں مرکزی سرپرستی، ادارہ جاتی اسپانسرشپ، بینک ٹرانسفر کی تصدیق یا باضابطہ آڈٹ معلومات کے لیے ہماری رابطہ ڈیسک سے براہِ راست رابطہ فرمائیں۔',
    contactPhoneTitle: 'فون اور واٹس ایپ',
    contactWhatsappLink: 'واٹس ایپ پر پیغام بھیجیں',
    contactEmailTitle: 'باضابطہ ای میل',
    contactEmailNote: 'ادارہ جاتی تعاون، سرپرستی اور رسید تصدیق کے لیے',
    contactVenueTitle: 'مقامِ تقریب',
    contactOccasionPrefix: 'موقع:',
    contactGeneralPageLink: 'عام رابطہ صفحہ کھولیں',
    contactPatronTitle: 'خصوصی ادارہ جاتی اور مرکزی سرپرست رابطہ',
    contactPatronBody:
      'مرکزی لنگر سرپرست (₹5,00,000) اور گرینڈ اسپانسرز (₹2,00,000) فاؤنڈیشن کمیٹی کے ساتھ براہِ راست ملاقات یا بریفنگ بھی طے کر سکتے ہیں۔',
    contactRegisterBtn: 'اسپانسرشپ درج کریں',

    form: {
      sectionALabel: 'حصہ الف',
      sectionATitle: 'اسپانسر کی معلومات',
      sectionBLabel: 'حصہ ب',
      sectionBTitle: 'اسپانسرشپ کی تفصیلات',
      sectionCLabel: 'حصہ ج',
      sectionCTitle: 'ادائیگی کی معلومات',
      sectionDLabel: 'حصہ ج',
      sectionDTitle: 'تصدیق اور اجازت',

      fullNameLabel: 'پورا نام / ادارے کا نام',
      fullNamePlaceholder: 'فرد، خاندان یا ادارے کا نام درج کریں',
      mobileLabel: 'موبائل نمبر',
      mobilePlaceholder: '+91 98XXXXXXXX',
      emailLabel: 'ای میل پتہ',
      emailPlaceholder: 'name@organisation.org',
      cityLabel: 'شہر',
      cityPlaceholder: 'مثلاً اجمیر، ممبئی، حیدرآباد',
      countryLabel: 'ملک',
      countryPlaceholder: 'انڈیا',
      addressLabel: 'مکمل پتہ',
      addressPlaceholder: 'گلی/محلہ، ریاست، پن کوڈ (مکمل طور پر خفیہ رکھا جائے گا)',

      categoryLabel: 'اسپانسرشپ درجہ',
      categoryOptionalHint: '(اختیاری — کوئی بھی رقم قبول ہے)',
      amountLabel: 'عہد شدہ تعاون کی رقم (INR)',
      amountPlaceholder: '₹ میں رقم درج کریں',
      contributionTypeLabel: 'تعاون کی قسم',
      specialMessageLabel: 'خصوصی پیغام / نیت / ایصالِ ثواب کے نام',
      specialMessagePlaceholder: 'کوئی پیغام، خاندانی دعا کی نیت یا مرحومین کے نام تحریر کریں...',

      paymentStatusLabel: 'ادائیگی کی حالت',
      paymentMethodLabel: 'ادائیگی کا طریقہ',
      utrLabel: 'ٹرانزیکشن ریفرنس نمبر / UTR',
      utrOptionalLater: '(بعد میں ادائیگی کی صورت میں اختیاری)',
      utrPlaceholder: '12 ہندسوں کا UTR / بینک IMPS / RTGS / UPI ریفرنس درج کریں',
      proofUploadLabel: 'ادائیگی کا ثبوت اپ لوڈ کریں',
      proofUploadHint: '(اختیاری — PNG، JPG، WebP یا PDF، زیادہ سے زیادہ 3 MB)',
      proofDropzoneText: 'ادائیگی کا اسکرین شاٹ یا ٹرانسفر رسید منتخب کریں',
      removeProofAria: 'ثبوت کی فائل ہٹائیں',

      declarationStrong: 'اسپانسر اقرار نامہ:',
      declarationText:
        'میں تصدیق کرتا/کرتی ہوں کہ اوپر بیان کردہ تعاون کی تفصیلات درست ہیں اور مولائی گروہ فاؤنڈیشن کے حسینی لنگر اقدام کے لیے رضاکارانہ طور پر پیش کی جا رہی ہیں۔',
      privacyStrong: 'رازداری اور ڈیٹا استعمال کی اجازت:',
      privacyText:
        'میں تصدیق، رسید تیاری اور آڈٹ شفافیت کے لیے مولائی گروہ فاؤنڈیشن کو اپنی تفصیلات محفوظ رکھنے کی اجازت دیتا/دیتی ہوں۔ ذاتی رابطہ تفصیلات کبھی عوامی نہیں کی جاتیں۔',
      recognitionWallHeading: 'اسپانسر تقدیری تختی کی اجازتیں',
      consentRecognitionLabel: 'میری اسپانسرشپ کو عوامی اسپانسر تقدیری تختی میں شامل کریں',
      consentAnonymousLabel: 'مجھے گمنام اسپانسر کے طور پر درج کریں (میرا نام اور شہر پوشیدہ رکھیں)',
      consentShowAmountLabel: 'میرے درجے کے ساتھ میری تعاون کی رقم بھی عوامی طور پر دکھائیں',
      submittingBtn: 'اسپانسرشپ درج کی جا رہی ہے...',
      submitBtn: 'باضابطہ اسپانسرشپ رجسٹریشن جمع کرائیں',

      summaryEyebrow: 'اسپانسرشپ خلاصہ',
      summaryCommitted: 'عہد شدہ رقم',
      summaryOccasion: 'موقع',
      summaryVenue: 'مقام',
      summaryLocation: 'شہر و ملک',
      summaryAuditNote:
        'لائیو فنڈ ریزنگ کل میں شامل ہونے سے پہلے ہر تعاون کی فاؤنڈیشن کے باضابطہ بینک ریکارڈ سے تصدیق کی جاتی ہے۔',
      upiCardTitle: 'باضابطہ UPI اور QR',
      upiQrAlt: 'باضابطہ حسینی لنگر UPI QR',
      upiIdLabel: 'UPI آئی ڈی',
      copiedText: 'کاپی ہو گیا',
      copyText: 'کاپی کریں',
      upiUnconfiguredTitle: 'باضابطہ UPI آئی ڈی — فاؤنڈیشن ترتیب کی منتظر',
      upiUnconfiguredBodyBeforeCode:
        'جیسے ہی مولائی گروہ فاؤنڈیشن سرور سیٹنگز (',
      upiUnconfiguredBodyAfterCode:
        ') میں باضابطہ حسینی لنگر UPI آئی ڈی شامل کرے گا، تصدیق شدہ UPI ہینڈل اور QR کوڈ یہاں خودکار فعال ہو جائے گا۔',
      bankCardTitle: 'بینک ٹرانسفر (NEFT / RTGS)',
      bankHolder: 'اکاؤنٹ ہولڈر کا نام',
      bankName: 'بینک کا نام',
      bankAccountNumber: 'اکاؤنٹ نمبر',
      bankIfsc: 'IFSC کوڈ',
      bankBranch: 'برانچ',
      bankUnconfiguredTitle: 'باضابطہ بینک تفصیلات — ترتیب کی منتظر',
      bankUnconfiguredBodyBeforeStatus:
        'مولائی گروہ فاؤنڈیشن کی جانب سے سرور میں تفصیلات درج ہوتے ہی اکاؤنٹ ہولڈر، اکاؤنٹ نمبر اور IFSC کوڈ یہاں ظاہر ہوں گے۔ آپ اب بھی',
      bankUnconfiguredBodyAfterStatus: 'حالت کے ساتھ اپنا عہد درج کر سکتے ہیں۔',
      gatewayLabel: 'آن لائن پیمنٹ گیٹ وے:',
      gatewayActive: 'فعال ہے اور فوری تصدیق کے لیے تیار ہے۔',
      gatewayPending: 'براہِ راست UPI QR، بینک ٹرانسفر اور اجمیر شریف دفتر میں نقد ادائیگی فعال ہیں۔',
      securityFooterNote:
        'تمام اسپانسر ریکارڈ سرور سائیڈ جانچ سے محفوظ ہیں اور مجاز فاؤنڈیشن منتظمین کے زیرِ آڈٹ ہیں۔',

      ackEyebrow: 'باضابطہ رجسٹریشن درج · تصدیق زیرِ التواء',
      ackGreetingPrefix: 'جزاک اللہ خیر،',
      ackBody:
        'آپ کی حسینی لنگر اسپانسرشپ رجسٹریشن مولائی گروہ فاؤنڈیشن کے پاس محفوظ طریقے سے درج ہو گئی ہے۔ مجاز منتظم کی جانب سے بینک/UPI ریکارڈ سے تصدیق کے بعد آپ کی تصدیق شدہ رقم لائیو ₹15,00,000 فنڈ ریزنگ ٹریکر میں ظاہر ہو جائے گی۔',
      ackRefNumber: 'باضابطہ ریفرنس نمبر',
      ackCommitted: 'عہد شدہ تعاون',
      ackCategory: 'اسپانسرشپ درجہ',
      ackDeclaredStatus: 'بیان کردہ ادائیگی حالت',
      ackPaymentMethod: 'ادائیگی کا طریقہ',
      ackUtr: 'ٹرانزیکشن / UTR ریفرنس',
      ackVerificationStatus: 'تصدیق کی حالت',
      ackVerificationPendingValue: 'فاؤنڈیشن آڈٹ تصدیق زیرِ التواء',
      ackDownloadReceipt: 'باضابطہ رسید ڈاؤن لوڈ کریں',
      ackDownloadCertificate: 'توصیفی سند ڈاؤن لوڈ کریں',
      ackRegisterAnother: 'ایک اور اسپانسرشپ یا تعاون درج کریں',

      errName: 'براہِ کرم اپنا پورا نام یا ادارے کا نام درج کریں۔',
      errMobile: 'براہِ کرم درست موبائل نمبر درج کریں (7 تا 15 ہندسے)۔',
      errEmail: 'براہِ کرم درست ای میل پتہ درج کریں یا خالی چھوڑ دیں۔',
      errCity: 'براہِ کرم اپنا شہر درج کریں۔',
      errCountry: 'براہِ کرم اپنا ملک درج کریں۔',
      errAmount: 'براہِ کرم درست تعاون کی رقم درج کریں (کم از کم ₹1)۔',
      errUtr: 'ادا شدہ تعاون کے لیے براہِ کرم اپنا ٹرانزیکشن ریفرنس / UTR نمبر درج کریں۔',
      errDeclaration: 'براہِ کرم اپنے بیان کردہ اسپانسرشپ عہد کی تصدیق کریں۔',
      errPrivacy: 'براہِ کرم رازداری اور ڈیٹا استعمال کی اجازت قبول کریں۔',
      errFormReview: 'براہِ کرم جمع کرانے سے پہلے نشان زد خانوں کا جائزہ لیں۔',
      errProofType: 'براہِ کرم PNG، JPG، WebP تصویر یا PDF دستاویز اپ لوڈ کریں۔',
      errProofSize: 'فائل کا زیادہ سے زیادہ حجم 3 MB ہے۔',
      errServerUnavailable:
        'سرور دستیاب نہیں ہے۔ براہِ کرم یقینی بنائیں کہ فاؤنڈیشن بیک اینڈ سرور فعال ہے۔',
      errSubmitFailed: 'رجسٹریشن جمع نہیں ہو سکی۔ براہِ کرم دوبارہ کوشش کریں۔',
      errNetwork: 'رجسٹریشن جمع کراتے وقت نیٹ ورک خرابی پیش آئی۔ براہِ کرم دوبارہ کوشش کریں۔',
    },

    categories: {
      main_patron: {
        title: 'مرکزی لنگر سرپرست',
        displayAmount: '₹5,00,000',
        tierLabel: 'اعلیٰ ادارہ جاتی سرپرستی',
        description:
          'بڑے پیمانے پر حسینی لنگر کے مطبخ اور مرکزی اجتماعی طعام کی خدمت کی بنیادی سرپرستی۔',
        acknowledgement:
          'فاؤنڈیشن مہر شدہ سند، تصدیق شدہ رسید اور آڈٹ شدہ استعمال کی رپورٹ',
      },
      grand_sponsor: {
        title: 'گرینڈ اسپانسر',
        displayAmount: '₹2,00,000',
        tierLabel: 'بنیادی ستون اسپانسرشپ',
        description:
          'متعدد نشستوں کے مکمل لنگر کی تیاری، بہترین اجناس کی خریداری اور باوقار تقسیم کے انتظامات کی کفالت۔',
        acknowledgement:
          'باضابطہ ڈیجیٹل توصیفی سند، تصدیق شدہ رسید اور آڈٹ شدہ استعمال کا خلاصہ',
      },
      associate_sponsor: {
        title: 'ایسوسی ایٹ اسپانسر',
        displayAmount: '₹1,00,000',
        tierLabel: 'نمایاں کمیونٹی شراکت دار',
        description:
          'ہزاروں مہمانوں اور عقیدت مندوں کے لیے بنیادی غذائی اجناس اور بڑی دیگوں کی پکوائی کے اخراجات میں براہِ راست تعاون۔',
        acknowledgement: 'باضابطہ توصیفی سند اور تصدیق شدہ عطیہ رسید',
      },
      supporting_sponsor: {
        title: 'سپورٹنگ اسپانسر',
        displayAmount: '₹50,000',
        tierLabel: 'مخلص معاون',
        description:
          'ضروری غذائی اشیاء، پاکیزہ مطبخ سامان اور لنگر کاؤنٹرز پر صاف ستھری تقسیم میں تعاون۔',
        acknowledgement: 'باضابطہ ڈیجیٹل توصیفی سند اور تصدیق شدہ رسید',
      },
      food_seva_sponsor: {
        title: 'طعام خدمت اسپانسر',
        displayAmount: '₹25,000',
        tierLabel: 'نیاز اور طعام اسپانسرشپ',
        description:
          'امام حسین (ع) کی مقدس یاد میں پیش کیے جانے والے تھوک راشن اور تازہ طعام کی اسپانسرشپ۔',
        acknowledgement: 'باضابطہ ڈیجیٹل رسید اور توصیفی سند',
      },
      langar_contributor: {
        title: 'لنگر معاون',
        displayAmount: '₹11,000',
        tierLabel: 'سماجی تعاون',
        description:
          'روزانہ حسینی لنگر کے راشن اور سبیلِ آب کی خدمت کے لیے ایک بامعنی خاندانی یا انفرادی تعاون۔',
        acknowledgement: 'باضابطہ ڈیجیٹل رسید اور توصیفی سند',
      },
      individual_contributor: {
        title: 'انفرادی معاون',
        displayAmount: '₹5,000',
        tierLabel: 'مبارک نذرانہ',
        description:
          'ہر خلوص بھرا نذرانہ میزبانی اور انسانیت کی خدمت کے اس اجتماعی دسترخوان کا حصہ بنتا ہے۔',
        acknowledgement: 'باضابطہ ڈیجیٹل رسید اور توصیفی سند',
      },
      special: {
        title: 'خصوصی تعاون',
        displayAmount: 'کوئی بھی رقم (₹1+)',
        tierLabel: 'رضاکارانہ نذرانہ',
        description:
          'اپنی استطاعت اور نیت کے مطابق ₹1 سے شروع کر کے کوئی بھی رقم پیش کریں — کوئی بھی درجہ لازمی نہیں ہے۔',
        acknowledgement: 'باضابطہ تعاون رسید اور توصیفی سند',
      },
    },

    budgetCategories: {
      nahari_food_procurement: {
        label: 'نہاری اور غذائی اجناس',
        description:
          '10,000 مہمانوں کے لیے 30 دیگ نہاری کا عمدہ گوشت، خالص گھی، مصالحہ جات اور تمام غذائی اجناس کی خریداری۔',
      },
      deg_kitchen_arrangements: {
        label: 'دیگیں اور باورچی خانہ انتظام',
        description:
          '30 بڑی دیگیں، ماہر باورچی، ایندھن اور لنگر گاہ پر پکوائی کا منظم و مکمل بندوبست۔',
      },
      tandoor_tandoori_roti: {
        label: 'تندور اور تازہ تندوری روٹی',
        description:
          'لنگر گاہ کے مقام پر ہی تندور کی تنصیب، آٹا، ایندھن اور مسلسل گرما گرم تازہ تندوری روٹی کی تیاری۔',
      },
      plates_katoriyan_dastarkhawan: {
        label: 'پلیٹیں، کٹوریاں اور دسترخوان',
        description:
          '10,000 مہمانوں کو دسترخوان بچھا کر عزت و وقار کے ساتھ کھلانے کے لیے پلیٹیں، کٹوریاں اور دسترخوان۔',
      },
      bisleri_cold_drinks_tissues: {
        label: 'بسلیری پانی، مشروبات اور ٹشو',
        description:
          'حسینی لنگر کے ساتھ پیش کرنے کے لیے ٹھنڈی بسلیری پانی کی بوتلیں، مشروبات اور ٹشو پیپرز۔',
      },
      tent_lighting_electricity: {
        label: 'شامیانہ ٹینٹ، روشنی اور بجلی',
        description:
          'وسیع شامیانہ، سایہ دار دسترخوان نشست گاہ، بہترین روشنی اور بلا تعطل بجلی و جنریٹر کا انتظام۔',
      },
      serving_staff_20: {
        label: 'خدمت گار عملہ — 50 افراد',
        description:
          'دسترخوان بچھانے اور پلیٹ و کٹوریوں میں ادب و احترام کے ساتھ لنگر پیش کرنے کے لیے 50 افراد کا عملہ۔',
      },
      transport_security_safai: {
        label: 'نقل و حمل، سیکیورٹی اور صفائی',
        description:
          'سامان کی ترسیل، لنگر گاہ کی سیکیورٹی اور تقریب کے دوران مسلسل صفائی و ستھرائی کا اہتمام۔',
      },
      printing_signage: {
        label: 'بینرز، طباعت اور رہنمائی بورڈز',
        description:
          'لنگر گاہ کے بینرز، سمت نما بورڈز اور مہمانوں کی سہولت کے لیے معلوماتی سائن ایج۔',
      },
      emergency_contingency_reserve: {
        label: 'ہنگامی اور ناگہانی ریزرو فنڈ',
        description:
          'صرف لنگر کے دوران اچانک پیش آنے والے حقیقی ہنگامی مصارف کے لیے محفوظ رقم۔',
      },
    },

    contributionTypes: {
      'Full Sponsorship': 'مکمل اسپانسرشپ',
      'Partial Contribution': 'جزوی تعاون',
      'Pledge & Transfer Later': 'عہد (بعد میں ادائیگی)',
      'Esal-e-Sawab / Memorial Offering': 'ایصالِ ثواب / مرحومین کی یاد میں',
      'Institutional / Corporate Support': 'ادارہ جاتی / کارپوریٹ تعاون',
    },

    paymentStatuses: {
      Paid: 'ادا شدہ',
      'Partially Paid': 'جزوی ادا شدہ',
      Pending: 'باقی / عہد',
    },

    paymentMethods: {
      UPI: 'UPI',
      'Bank Transfer': 'بینک ٹرانسفر (NEFT / RTGS / IMPS)',
      'Online Gateway': 'آن لائن پیمنٹ گیٹ وے',
      'Offline Cash': 'فاؤنڈیشن میں نقد ادائیگی',
      Other: 'دیگر / دفتر سے رابطہ',
    },

    verificationStatuses: {
      VERIFIED: 'تصدیق شدہ',
      PARTIAL: 'جزوی تصدیق شدہ',
      PENDING: 'تصدیق زیرِ التواء',
      REJECTED: 'مسترد',
    },
  },

  ro: {
    foundationName: 'Maulai Growh Foundation',
    hussainiLangar: 'Hussaini Langar',
    occasionShort: '10 Muharram – Youm-e-Ashura',
    venueShort: 'Jhalra Sharif, Ajmer Sharif Dargah',
    locationFull: 'Ajmer, Rajasthan, India',
    targetLabelShort: 'Target ₹15,00,000',
    targetAmountText: '₹15,00,000',
    targetWords: 'Pandrah Lakh Rupaye · Hussaini Langar Muhim',
    mottoYaHussain: 'Ya Hussain (AS) · Maulai Growh Foundation',
    mottoLabbaik: 'LABBAIK YA HUSSAIN (AS)',
    heroTagline: 'Imam Hussain (AS) ki paak yaad mein insaniyat ki Khidmat.',
    optionalTag: '(Optional)',

    backToLangar: 'Hussaini Langar Par Wapas Jayein',
    adminDashboard: 'Admin Dashboard',
    navAriaLabel: 'Hussaini Langar Sponsorship Sections',
    nav: {
      home: 'Khulasa',
      about: 'Langar Ke Baare Mein',
      opportunities: 'Sponsorship Categories',
      sponsor: 'Sponsor Banein',
      recognition: 'Sponsors Wall',
      transparency: 'Fund Hisaab',
      contact: 'Rabta Karein',
    },

    heroEyebrow: 'Ya Hussain (AS) · Maulai Growh Foundation',
    specialOccasionLabel: 'Khaas Mauqa',
    sacredVenueLabel: 'Mubarak Maqam',
    heroIntroBeforeVenue: 'Hussaini Langar pehle baqaidgi se hota tha',
    heroIntroBetweenVenueOccasion: 'par',
    heroIntroAfterOccasion:
      'ke din — jiski shuruat 2002 mein Maulai Growh Foundation ke President Syed Yasir Hussain Gurdezi ne ki thi. Kuch na-guzeer wajuhaat ki wajah se 2016 mein yeh silsila ruk gaya tha, lekin ab Maulai Growh Foundation ki dili khwahish hai ke is mubarak Langar ko phir se zinda kiya jaye aur bagair kisi farq ke zaireen, khandanon aur zarooratmandon ko izzat ke saath khana khilaya jaye.',
    ctaBecomeSponsor: 'Sponsor Banein',
    ctaContributeNow: 'Abhi Taawun Karein',
    trustAudited: 'Sirf Tasdeeq Shuda Live Hisaab',
    trustReceipt: 'Official Receipt aur Certificate',
    trustLedger: 'Aam Fund Kharch Ka Hisaab',

    officialTargetEyebrow: 'Official Fundraising Target',
    campaignSubtitle: 'Pandrah Lakh Rupaye · Hussaini Langar Muhim',
    verifiedFundsRaised: 'Tasdeeq Shuda Jama Raqam',
    loadingLiveRecords: 'Live record load ho raha hai...',
    liveProgressNote:
      'Live progress mein sirf wahi raqam dikhai jati hai jo Maulai Growh Foundation ki taraf se verify ho chuki ho.',
    totalAmountRaised: 'Kul Jama Raqam',
    remainingAmount: 'Baqi Target',
    totalSponsors: 'Kul Sponsors',
    committedPledges: 'Wada Ki Gayi Raqam',
    ctaRegisterSponsorship: 'Apni Sponsorship Darj Karein',

    eventDetailsEyebrow: 'Official Event Tafseel',
    eventDetailsHeading: 'Hussaini Langar — Jhalra Sharif, Ajmer Sharif Dargah',
    eventDetailsSubBeforeOccasion: 'Is mubarak mauqe par munazzam:',
    eventDetailsSubAfterOccasion: 'Maulai Growh Foundation ke zere-ehtemam.',
    ctaSponsorEvent: 'Is Langar Ko Sponsor Karein',
    fieldEventName: 'Event Ka Naam',
    fieldOccasion: 'Mauqa',
    fieldVenue: 'Maqam (Venue)',
    fieldLocation: 'Pata',
    fieldOrganiser: 'Muntazim',
    fieldFundraisingTarget: 'Fundraising Target',

    sevaImpactEyebrow: 'Hussaini Langar Ka Intezam',
    sevaImpactHeading: '10,000 Mehman · 30 Degein Nahari aur Taaza Tandoori Roti',
    sevaImpactSubtitle:
      'Aap ka har taawun Jhalra Sharif par ₹15,00,000 ke poore Ashura Langar intezam mein madad karta hai — taaza pakki Nahari, maqam par laga Tandoor, Bisleri aur Cold Drinks, aur ba-izzat dastarkhwan ki khidmat.',
    sevaImpactTargetLabel: 'Official Langar Budget',
    sevaImpactFooterNote:
      'Pura fund 10,000 mehmanon ke liye tay shuda 10 official budget heads (kul ₹15,00,000) mein hi kharch hota hai.',
    sevaImpactCtaSponsor: 'Langar Sponsor Karein',
    sevaImpactCtaBudget: '10-Category Budget Dekhein',
    sevaImpact1Tag: '30 Degein · Nahari',
    sevaImpact1Title: 'Nahari aur 30-Deg Kitchen Intezam',
    sevaImpact1Desc:
      '10,000 mehmanon ke liye umda saaman aur mahir bawarchiyon ke zariye 30 badi Degon mein lazeez Nahari ki tayyari.',
    sevaImpact2Tag: 'Maqam Par Tandoor',
    sevaImpact2Title: 'Garam Taaza Tandoori Roti',
    sevaImpact2Desc:
      'Langar ki jagah par hi khaas Tandoor ka intezam jahan lagataar garam aur taaza Tandoori Roti tayyar hoti hai.',
    sevaImpact3Tag: '50 Khidmatgaar Staff',
    sevaImpact3Title: 'Dastarkhwan, Plates aur Katoriyan',
    sevaImpact3Desc:
      'Sayedaar tent ke neeche baith kar khane ka dastarkhwan, saaf plates-katoriyan aur 50 khidmatgaar staff ka intezam.',
    sevaImpact4Tag: 'Paani aur Dekhbhal',
    sevaImpact4Title: 'Bisleri, Cold Drinks aur Venue Intezam',
    sevaImpact4Desc:
      'Thanda Bisleri paani, cold drinks, tissues, lighting, bijli, transport, security aur lagataar safayi ka pura bandobast.',

    heritageCaption1: 'Jhalra Sharif, Ajmer Sharif Dargah',
    heritageCaption2: 'Samaji Langar aur Ba-Izzat Mehman-Nawazi',
    heritageCardEyebrow: 'Muqaddas Ashura Riwayat',
    heritageCardTitle: 'Aqeedat aur Khuloos Se Tayyar',
    heritageCardBody:
      '2002 mein Maulai Growh Foundation ke President Syed Yasir Hussain Gurdezi ki shuru ki hui Youm-e-Ashura Langar ki riwayat ne 2016 tak Jhalra Sharif, Ajmer Sharif Dargah par hazaron logon ko khana khilaya — aur ab Foundation ise phir se shuru karne ke liye koshish kar raha hai.',
    messageEyebrow: 'Imam Hussain (AS) Ka Paigham',
    messageHeading: 'Insaniyat, Hamdardi, Khidmat aur Zarooratmandon Ko Khana Khilana',
    messageQuote:
      '10 Muharram ko Imam Hussain (AS) ki azeem qurbani har nasl ko insani izzat ki hifazat, kamzoron par reham aur beswarth Khidmat-e-Khalq ka sabaq deti hai.',
    messageBodyBeforeVenue: 'Hussaini Langar,',
    messageBodyBetweenVenueOccasion:
      'par is abadi paigham ko amli shakl deta hai. Karbala ki qurbani aur Khwaja Garib Nawaz (AS) ki ruhani virasat se mutasir ho kar,',
    messageBodyAfterOccasion:
      'par pesh kiya gaya har khana har mehman ko barabar ki izzat aur mohabbat deta hai.',
    pillar1Title: 'Hamdardi',
    pillar1Desc: 'Bagair kisi farq ke har zaireen aur zarooratmand ko khana khilana.',
    pillar2Title: 'Tasdeeq Shuda Raseedein',
    pillar2Desc: 'Wada ki gayi raqam aur verify ho chuki jama raqam ka alag-alag hisaab.',
    pillar3Title: 'Live Fund Ledger',
    pillar3Desc: '10 categories wala ₹15 Lakh ka budget aur donor ke liye mukammal shaffafiyat.',
    linkReadMission: 'Pura Mission Padhein',
    linkInspectBudget: '₹15 Lakh Budget Ki Tafseel Dekhein',

    tiersEyebrow: 'Sponsorship Categories',
    tiersHeading: 'Official Sponsorship Ke Mauqe',
    tiersSubtitle:
      'Neeche koi bhi sponsorship category chunein ya apni marzi ki koi bhi raqam pesh karein. Categories sirf sahulat ke liye hain, zaroori nahi.',
    viewAll8Categories: 'Sabhi 8 Categories Dekhein',
    selectCategoryBtn: 'Category Chunein',

    closingHeading:
      'Hussaini Langar ki muqaddas riwayat ko dobara zinda karne mein Maulai Growh Foundation ka saath dein.',
    openSponsorshipFormBtn: 'Sponsorship Form Kholein',
    recognitionWallBtn: 'Sponsor Recognition Wall',

    aboutEyebrow: 'Is Muhim Ke Baare Mein',
    aboutHeading: 'Hussaini Langar — Paak Yaad Mein Insaniyat Ki Khidmat',
    aboutPara1:
      'Hussaini Langar pehle 10 Muharram (Youm-e-Ashura) ke mubarak mauqe par Jhalra Sharif, Ajmer Sharif Dargah par baqaidgi se hota tha. Iski shuruat 2002 mein Maulai Growh Foundation ke President Syed Yasir Hussain Gurdezi ne ki thi, jahan zaireen, khandanon, mazdooron aur aam logon ko izzat, adab aur pakizgi ke saath khana khilaya jata tha. 2016 mein kuch na-guzeer wajuhaat ki wajah se yeh silsila ruk gaya. Aaj Maulai Growh Foundation ki dili khwahish hai ke Hazrat Khwaja Moinuddin Hasan Chishti (AS) — Khwaja Garib Nawaz (AS) — ki mohabbat, hamdardi aur Khidmat-e-Khalq ki taleemat ke saye mein Hussaini Langar ko phir se shuru kiya jaye.',
    aboutPara2:
      'Karbala mein Imam Hussain (AS) ki insaniyat bhari taleemat aur azeem qurbani se mutasir ho kar, is dobara shuru hone wale Langar ka maqsad har mehman ka bagair mazhab ya haisiyat ke farq ke izzat se isteqbal karna hai. Is nek kaam ke liye badhe paimane par saaman, saaf-suthra kitchen aur munazzam taqseem ke liye Maulai Growh Foundation ne ₹15,00,000 (Pandrah Lakh Rupaye) ki ek munazzam muhim shuru ki hai.',
    aboutVenueCaptionPrefix: 'Maqam:',
    aboutPillar1Title: 'Ba-Izzat Khane Ki Khidmat',
    aboutPillar1Desc:
      'Badi degon mein puri safayi aur behtareen nigrani ke saath tayyar kiya gaya taaza aur umda khana.',
    aboutPillar2Title: 'Sab Ke Liye Barabar Izzat',
    aboutPillar2Desc:
      '₹5,00,000 ke Main Langar Patron se lekar apni haisiyat ke mutabiq kisi bhi chhote taawun tak, har peshkash barabar ki qadr rakhti hai.',
    aboutPillar3Title: 'Mukammal Shaffafiyat',
    aboutPillar3Desc:
      'Har sponsorship par alag reference number, bank se tasdeeq, digital receipt aur kharch ki shaffaf report milti hai.',
    aboutReadyHeading: 'Kya aap ₹15 Lakh Hussaini Langar muhim mein hissa lena chahte hain?',
    aboutExploreTiersBtn: 'Sponsorship Categories Dekhein',

    oppEyebrow: 'Sarparasti aur Taawun',
    oppHeading: 'Official Sponsorship Categories',
    oppSubtitleBeforeSpecial:
      'Form ko seedha bharne ke liye neeche koi category chunein, ya phir',
    oppSpecialName: 'Special Contribution',
    oppSubtitleAfterSpecial:
      'chun kar apni marzi ki koi bhi raqam likhein. Koi bhi category zaroori nahi hai.',
    remainingCampaignTarget: 'Baqi Muhim Ka Target',
    organiserAndTarget: 'Muntazim aur Target',
    acknowledgementLabel: 'Tashakkur:',
    enterCustomAmountBtn: 'Apni Marzi Ki Raqam Likhein',
    sponsorThisTierBtn: 'Is Category Ko Sponsor Karein',

    sponsorEyebrow: 'Official Sponsorship aur Taawun Form',
    sponsorHeading: 'Hussaini Langar Ke Sponsor Banein',
    sponsorSubtitleBeforeName: 'Maulai Growh Foundation ki dili khwahish ka saath dein aur dobara zinda karein',
    sponsorSubtitleBetweenNameOccasion:
      '— jise 2002 mein President Syed Yasir Hussain Gurdezi ne shuru kiya tha aur 2016 mein na-guzeer wajuhaat se ruk gaya tha —',
    sponsorSubtitleBetweenOccasionVenue: 'ke mauqe par,',
    sponsorSubtitleAfterVenue:
      'par. Neeche form bharein aur foran apna official Reference Number, Digital Receipt aur Appreciation Certificate haasil karein.',
    sponsorMobileRevivalNote:
      '2002 mein Syed Yasir Hussain Gurdezi (President) ne shuru kiya aur 2016 mein na-guzeer wajuhaat se ruk gaya — ab Hussaini Langar ko dobara shuru karne mein Maulai Growh Foundation ka saath dein.',
    targetAssuranceEyebrow: 'Donor Amanat aur Shaffafiyat Ki Guarantee',
    targetAssuranceTitle: '₹15,00,000 Target Ki Guarantee — Aap Ka Hadiya Hamesha Mehfooz Hai',
    targetAssuranceNotMet:
      'Agar 10 Muharram (Youm-e-Ashura) tak ₹15,00,000 (15 Lakh Rupaye) jama nahi ho paate, to aap ka Hadiya kabhi zaya nahi hoga — aap ki marzi ke mutabiq ya to ise Maulai Growh Foundation ke kisi aur falahi kaam (Khidmat) mein lagaya jayega ya aap ko wapas (refund) kar diya jayega. Bas humse rabta kar ke apni pasand bata dein.',
    targetAssuranceMet:
      'Jaise hi ₹15,00,000 ka target pura hoga, aap ko Email ya WhatsApp par ittilaa de di jayegi, InshaAllah.',
    sponsorStripOrganiser: 'Muntazim: Maulai Growh Foundation · Target ₹15,00,000',
    lookupEyebrow: 'Official Sponsorship Reference Check Karein',
    lookupHeading: 'Payment Verification Status Dekhein aur Receipt Dobara Download Karein',
    lookupPlaceholder: 'Reference No. likhein (jaise MGF-HL-20260715-AB12CD)',
    lookupChecking: 'Check ho raha hai...',
    lookupButton: 'Reference Check Karein',
    lookupErrorShort: 'Meherbani kar ke apna official reference number likhein (jaise MGF-HL-...).',
    lookupErrorNotFound: 'Is reference number ka koi sponsorship record nahi mila.',
    lookupErrorNetwork: 'Abhi reference status check nahi ho paa raha. Thodi der baad koshish karein.',
    lookupCommitted: 'Wada Ki Gayi Raqam:',
    lookupVerifiedReceived: 'Tasdeeq Shuda Jama:',
    lookupMethod: 'Tareeqa:',
    lookupDownloadReceipt: 'Receipt Download Karein',
    lookupCertificate: 'Certificate',

    wallEyebrow: 'Ijazat Ke Saath Sakhawat Ka Ehtiram',
    wallHeading: 'Sponsor Recognition Wall',
    wallSubtitle:
      'Yahan sirf unhi sponsors ke naam dikhaye jaate hain jinhone khud iski ijazat di ho. Raqam sirf ijazat hone par dikhai jati hai, aur naam chhupane wale sponsors ki privacy ka pura khayal rakha jata hai.',
    wallAllCategories: 'Sabhi Sponsorship Categories',
    wallJoinBtn: 'Wall Mein Shamil Hon',
    wallEmptyTitle: 'Bunyadi Sponsors Ka Intezar Hai',
    wallEmptyBody:
      'Maulai Growh Foundation kabhi bhi nakli sponsors ke naam nahi dikhata. Jaise hi sponsors apni registration kar ke public zikr ki ijazat denge, unke naam yahan adab ke saath dikhaye jayenge.',
    wallEmptyBtn: 'Bunyadi Sponsor Banein',
    wallSponsorSingular: 'Sponsor',
    wallSponsorPlural: 'Sponsors',
    wallVerifiedBadge: 'Verified',
    wallContributionPrivate: 'Raqam Posheeda',

    transEyebrow: 'Muqaddas Amanat aur Maali Shaffafiyat',
    transHeading: 'Hussaini Langar — ₹15 Lakh Budget aur Fund Hisaab',
    transSubtitle:
      'Maulai Growh Foundation ke tehat Hussaini Langar mein 10,000 mehmanon ko khana khilane ka har kharch safayi, wazahat aur zimmedari ke saath tay kiya gaya hai.',
    transEstBudget: 'Official Tay Shuda Budget',
    transEstBudgetSub: '10 categories mein pura ₹15 Lakh',
    transCollected: 'Kul Jama (Verified)',
    transCollectedSubPrefix: 'Wada ki gayi raqam:',
    transUtilised: 'Kul Kharch',
    transUtilisedSub: 'Sabhi categories mein darj kharch',
    transRemaining: 'Baqi Raqam',
    transRemainingSub: 'Jama minus kharch',
    transBreakdownTitle: '10 Official Budget Categories',
    transLiveAudited: 'Official ₹15,00,000 Plan',
    transColEstimated: 'Andazan Budget',
    transColUtilised: 'Asal Kharch',
    transAdminNote:
      'Foundation ke majaz admins Admin Dashboard se budget aur asli kharch darj karte hain. ₹5,000 ya usse zyada ke verified paid donors ke liye live collection, kharch aur progress bars khud-ba-khud khul jaate hain.',
    transContributeBtn: 'Bharose Ke Saath Taawun Karein',

    contactEyebrow: 'Sponsor Coordination Desk',
    contactHeading: 'Maulai Growh Foundation Se Rabta Karein',
    contactSubtitle:
      '₹15,00,000 Hussaini Langar muhim ke liye badi sponsorship, idara-jaati taawun, bank transfer ki tasdeeq ya kisi bhi official jaankari ke liye humare desk se seedhe rabta karein.',
    contactPhoneTitle: 'Phone aur WhatsApp',
    contactWhatsappLink: 'WhatsApp Par Message Karein',
    contactEmailTitle: 'Official Email',
    contactEmailNote: 'Corporate CSR, badi sponsorships aur receipt tasdeeq ke liye',
    contactVenueTitle: 'Langar Ka Maqam',
    contactOccasionPrefix: 'Mauqa:',
    contactGeneralPageLink: 'Aam Contact Page Kholein',
    contactPatronTitle: 'Bade Sponsors aur Idaron Ke Liye Khaas Rabta',
    contactPatronBody:
      'Main Langar Patrons (₹5,00,000) aur Grand Sponsors (₹2,00,000) Foundation Committee ke saath seedhi mulaqat ya baat-cheet ka waqt bhi tay kar sakte hain.',
    contactRegisterBtn: 'Sponsorship Darj Karein',

    form: {
      sectionALabel: 'Section A',
      sectionATitle: 'Sponsor Ki Jankari',
      sectionBLabel: 'Section B',
      sectionBTitle: 'Sponsorship Ki Tafseel',
      sectionCLabel: 'Section C',
      sectionCTitle: 'Payment Ki Jankari',
      sectionDLabel: 'Section C',
      sectionDTitle: 'Tasdeeq aur Ijazat',

      fullNameLabel: 'Pura Naam / Idare Ka Naam',
      fullNamePlaceholder: 'Apna, gharane ka ya idare ka naam likhein',
      mobileLabel: 'Mobile Number',
      mobilePlaceholder: '+91 98XXXXXXXX',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@organisation.org',
      cityLabel: 'Shehar (City)',
      cityPlaceholder: 'Jaise: Ajmer, Mumbai, Hyderabad',
      countryLabel: 'Mulk (Country)',
      countryPlaceholder: 'India',
      addressLabel: 'Pura Pata',
      addressPlaceholder: 'Gali/mohalla, state, pin code (bilkul posheeda rakha jayega)',

      categoryLabel: 'Sponsorship Category',
      categoryOptionalHint: '(Optional — apni marzi ki koi bhi raqam pesh kar sakte hain)',
      amountLabel: 'Taawun Ki Raqam (INR)',
      amountPlaceholder: '₹ mein raqam likhein',
      contributionTypeLabel: 'Taawun Ki Qism',
      specialMessageLabel: 'Khaas Paigham / Niyyat / Esal-e-Sawab Ke Naam',
      specialMessagePlaceholder: 'Koi paigham, ghar walon ke liye dua ya marhoomeen ke naam likhein...',

      paymentStatusLabel: 'Payment Status',
      paymentMethodLabel: 'Payment Ka Tareeqa',
      utrLabel: 'Transaction Reference Number / UTR',
      utrOptionalLater: '(Agar baad mein dena ho to optional)',
      utrPlaceholder: '12-digit UTR / Bank IMPS / RTGS / UPI reference likhein',
      proofUploadLabel: 'Payment Proof Upload Karein',
      proofUploadHint: '(Optional — PNG, JPG, WebP ya PDF, zyada se zyada 3 MB)',
      proofDropzoneText: 'Payment screenshot ya transfer receipt chunein',
      removeProofAria: 'Proof file hatayein',

      declarationStrong: 'Sponsor Ka Iqrar:',
      declarationText:
        'Main tasdeeq karta/karti hoon ke upar di gayi tafseel bilkul sahi hai aur yeh taawun Maulai Growh Foundation ke Hussaini Langar ke liye apni khushi se pesh kiya ja raha hai.',
      privacyStrong: 'Privacy aur Data Ijazat:',
      privacyText:
        'Main Maulai Growh Foundation ko tasdeeq, receipt banane aur hisaab ke liye apni tafseel mehfooz rakhne ki ijazat deta/deti hoon. Niji contact details kabhi public nahi ki jaati.',
      recognitionWallHeading: 'Sponsor Recognition Wall Ki Ijazat',
      consentRecognitionLabel: 'Meri sponsorship ko public Sponsor Recognition Wall par shamil karein',
      consentAnonymousLabel: 'Mujhe Anonymous Sponsor ke taur par dikhayein (mera naam aur shehar chhupayein)',
      consentShowAmountLabel:
        'Meri category ke saath mere taawun ki raqam bhi public dikhayein',
      submittingBtn: 'Sponsorship Darj Ho Rahi Hai...',
      submitBtn: 'Official Sponsorship Submit Karein',

      summaryEyebrow: 'Sponsorship Ka Khulasa',
      summaryCommitted: 'Taawun Ki Raqam',
      summaryOccasion: 'Mauqa',
      summaryVenue: 'Maqam',
      summaryLocation: 'Pata',
      summaryAuditNote:
        'Live fundraising total mein shamil hone se pehle har taawun ki tasdeeq Foundation ke official bank records se ki jati hai.',
      upiCardTitle: 'Official UPI aur QR',
      upiQrAlt: 'Official Hussaini Langar UPI QR',
      upiIdLabel: 'UPI ID',
      copiedText: 'Copy Ho Gaya',
      copyText: 'Copy',
      upiUnconfiguredTitle: 'Official UPI ID — Foundation Configuration Baqi',
      upiUnconfiguredBodyBeforeCode:
        'Jaise hi Maulai Growh Foundation server settings mein official Hussaini Langar UPI ID add karega (',
      upiUnconfiguredBodyAfterCode:
        '), verified UPI ID aur QR code yahan khud-ba-khud chalu ho jayega.',
      bankCardTitle: 'Bank Transfer (NEFT / RTGS)',
      bankHolder: 'Account Holder',
      bankName: 'Bank Ka Naam',
      bankAccountNumber: 'Account Number',
      bankIfsc: 'IFSC Code',
      bankBranch: 'Branch',
      bankUnconfiguredTitle: 'Official Bank Details — Abhi Update Ho Rahi Hain',
      bankUnconfiguredBodyBeforeStatus:
        'Maulai Growh Foundation ki taraf se bank details update hote hi yahan dikh jayengi. Aap abhi bhi apna wada is status ke saath darj kar sakte hain:',
      bankUnconfiguredBodyAfterStatus: '.',
      gatewayLabel: 'Online Payment Gateway:',
      gatewayActive: 'Chalu hai aur foran tasdeeq ke liye tayyar hai.',
      gatewayPending:
        'Direct UPI QR, Bank Transfer aur Ajmer Sharif Office mein Offline Cash abhi chalu hain.',
      securityFooterNote:
        'Sabhi sponsor records server-side jaanch ke saath mehfooz hain aur Foundation ke majaz admins unki nigrani karte hain.',

      ackEyebrow: 'Official Registration Darj Ho Gayi · Tasdeeq Baqi',
      ackGreetingPrefix: 'JazakAllah Khair,',
      ackBody:
        'Hussaini Langar ke liye aap ki sponsorship registration Maulai Growh Foundation mein mehfooz ho gayi hai. Bank/UPI record se tasdeeq hote hi aap ki raqam ₹15,00,000 ke live tracker mein shamil ho jayegi.',
      ackRefNumber: 'Official Reference Number',
      ackCommitted: 'Wada Ki Gayi Raqam',
      ackCategory: 'Sponsorship Category',
      ackDeclaredStatus: 'Bataya Gaya Payment Status',
      ackPaymentMethod: 'Payment Ka Tareeqa',
      ackUtr: 'Transaction / UTR Ref',
      ackVerificationStatus: 'Verification Status',
      ackVerificationPendingValue: 'Foundation Ki Tasdeeq Baqi Hai',
      ackDownloadReceipt: 'Official Receipt Download Karein',
      ackDownloadCertificate: 'Appreciation Certificate Download Karein',
      ackRegisterAnother: 'Ek Aur Sponsorship Darj Karein',

      errName: 'Meherbani kar ke apna Pura Naam ya Idare ka naam likhein.',
      errMobile: 'Meherbani kar ke sahi mobile number likhein (7–15 digits).',
      errEmail: 'Meherbani kar ke sahi email address likhein ya khali chhor dein.',
      errCity: 'Meherbani kar ke apne shehar ka naam likhein.',
      errCountry: 'Meherbani kar ke apne mulk ka naam likhein.',
      errAmount: 'Meherbani kar ke sahi raqam likhein (kam se kam ₹1).',
      errUtr: 'Ada ki gayi raqam ke liye Transaction Reference / UTR number likhna zaroori hai.',
      errDeclaration: 'Meherbani kar ke sponsorship iqrar par tik lagayein.',
      errPrivacy: 'Meherbani kar ke privacy aur data ijazat qabool karein.',
      errFormReview: 'Submit karne se pehle nishan lage hue khanon ko check karein.',
      errProofType: 'Meherbani kar ke PNG, JPG, WebP photo ya PDF file upload karein.',
      errProofSize: 'File ka size 3 MB se zyada nahi hona chahiye.',
      errServerUnavailable:
        'Abhi server se rabta nahi ho paa raha. Thodi der baad dobara koshish karein.',
      errSubmitFailed: 'Registration submit nahi ho saki. Meherbani kar ke dobara koshish karein.',
      errNetwork: 'Network ki dikkat aa gayi. Meherbani kar ke dobara koshish karein.',
    },

    categories: {
      main_patron: {
        title: 'Main Langar Patron',
        displayAmount: '₹5,00,000',
        tierLabel: 'Sabse Badi Sarparasti',
        description:
          'Bade paimane par Hussaini Langar ke kitchen aur bunyadi khana khilane ke intezam ki sarparasti.',
        acknowledgement:
          'Official Foundation Seal Certificate, Verified Receipt aur Audited Kharch Report',
      },
      grand_sponsor: {
        title: 'Grand Sponsor',
        displayAmount: '₹2,00,000',
        tierLabel: 'Bunyadi Satoon Sponsorship',
        description:
          'Kai dauron ke Langar ki tayyari, umda anaj ki kharidari aur ba-izzat khidmat ke intezam ka taawun.',
        acknowledgement:
          'Official Digital Appreciation Certificate, Verified Receipt aur Kharch Khulasa',
      },
      associate_sponsor: {
        title: 'Associate Sponsor',
        displayAmount: '₹1,00,000',
        tierLabel: 'Aham Samaji Saathi',
        description:
          'Hazaron mehmanon aur zaireen ke liye seedhe ration aur deg pakayi ke intezam mein taawun.',
        acknowledgement:
          'Official Appreciation Certificate aur Verified Donation Receipt',
      },
      supporting_sponsor: {
        title: 'Supporting Sponsor',
        displayAmount: '₹50,000',
        tierLabel: 'Khaas Madadgaar',
        description:
          'Zaroori saaman, khaalis pakayi ki cheezein aur Langar counters par saaf-suthri taqseem ka taawun.',
        acknowledgement:
          'Official Digital Appreciation Certificate aur Verified Donation Receipt',
      },
      food_seva_sponsor: {
        title: 'Food Seva Sponsor',
        displayAmount: '₹25,000',
        tierLabel: 'Niyaz aur Khane Ki Sponsorship',
        description:
          'Imam Hussain (AS) ki paak yaad mein ration aur taaza tayyar khane ki sponsorship.',
        acknowledgement:
          'Official Digital Receipt aur Appreciation Certificate',
      },
      langar_contributor: {
        title: 'Langar Contributor',
        displayAmount: '₹11,000',
        tierLabel: 'Samaji Taawun',
        description:
          'Hussaini Langar ke ration aur peene ke paani ki khidmat mein khandani ya zati taawun.',
        acknowledgement: 'Official Digital Receipt aur Appreciation Certificate',
      },
      individual_contributor: {
        title: 'Individual Contributor',
        displayAmount: '₹5,000',
        tierLabel: 'Mubarak Peshkash',
        description:
          'Har khuloos bhari peshkash mehman-nawazi aur insani khidmat ke is dastarkhwan ka hissa banti hai.',
        acknowledgement: 'Official Digital Receipt aur Appreciation Certificate',
      },
      special: {
        title: 'Special Contribution',
        displayAmount: 'Koi Bhi Raqam (₹1+)',
        tierLabel: 'Apni Marzi Ka Taawun',
        description:
          'Apni haisiyat aur niyyat ke mutabiq ₹1 se lekar koi bhi raqam pesh karein — koi category zaroori nahi.',
        acknowledgement:
          'Official Contribution Receipt aur Appreciation Certificate',
      },
    },

    budgetCategories: {
      nahari_food_procurement: {
        label: 'Nahari aur Khane Ka Saaman',
        description:
          '10,000 mehmanon ke liye 30 deg Nahari ka umda saaman, masale, ghee aur zaroori ration.',
      },
      deg_kitchen_arrangements: {
        label: 'Deg aur Kitchen Ka Intezam',
        description:
          '30 badi degein, mahir bawarchi, indhan, pakayi ka setup aur Langar par pura kitchen intezam.',
      },
      tandoor_tandoori_roti: {
        label: 'Tandoor aur Tandoori Roti',
        description:
          'Langar ki jagah par hi tandoor ka intezam, aata, indhan aur lagataar taaza Tandoori Roti ki tayyari.',
      },
      plates_katoriyan_dastarkhawan: {
        label: 'Plates, Katoriyan aur Dastarkhwan',
        description:
          '10,000 mehmanon ke baith kar ba-izzat khane ke liye dastarkhwan, plates aur katoriyan.',
      },
      bisleri_cold_drinks_tissues: {
        label: 'Bisleri, Cold Drinks aur Tissues',
        description:
          'Hussaini Langar ke saath thande Bisleri paani ki bottles, cold drinks aur tissue packs.',
      },
      tent_lighting_electricity: {
        label: 'Tent, Lighting aur Bijli',
        description:
          'Sayedaar tent, baithne ka intezam, roshni aur bina ruke bijli / generator ki sahulat.',
      },
      serving_staff_20: {
        label: 'Khidmatgaar Staff – 50 Afraad',
        description:
          'Dastarkhwan lagane aur adab ke saath plates-katoriyon mein Langar pesh karne ke liye 50 afraad ka staff.',
      },
      transport_security_safai: {
        label: 'Transport, Security aur Safayi',
        description:
          'Saaman laane-le jaane, maqam ki security aur taqreeb ke dauran lagataar safayi ka intezam.',
      },
      printing_signage: {
        label: 'Banners, Printing aur Boards',
        description:
          'Langar ke banners, rasta batane wale boards aur mehmanon ki sahulat ke liye maloomati signage.',
      },
      emergency_contingency_reserve: {
        label: 'Emergency Reserve Fund',
        description:
          'Sirf Langar ke dauran achanak pesh aane wale asli emergency kharchon ke liye mehfooz raqam.',
      },
    },

    contributionTypes: {
      'Full Sponsorship': 'Puri Sponsorship',
      'Partial Contribution': 'Hissa / Juzwi Taawun',
      'Pledge & Transfer Later': 'Wada (Baad Mein Payment)',
      'Esal-e-Sawab / Memorial Offering': 'Esal-e-Sawab / Marhoomeen Ki Yaad Mein',
      'Institutional / Corporate Support': 'Idara-Jaati / Corporate Taawun',
    },

    paymentStatuses: {
      Paid: 'Ada Ho Chuka (Paid)',
      'Partially Paid': 'Kuch Hissa Ada (Partially Paid)',
      Pending: 'Baqi / Wada (Pending)',
    },

    paymentMethods: {
      UPI: 'UPI',
      'Bank Transfer': 'Bank Transfer (NEFT / RTGS / IMPS)',
      'Online Gateway': 'Online Payment Gateway',
      'Offline Cash': 'Ajmer Office Mein Cash',
      Other: 'Koi Aur / Office Se Rabta',
    },

    verificationStatuses: {
      VERIFIED: 'Verified (Tasdeeq Shuda)',
      PARTIAL: 'Juzwi Tasdeeq Shuda',
      PENDING: 'Tasdeeq Baqi Hai',
      REJECTED: 'Radd (Rejected)',
    },
  },
};
