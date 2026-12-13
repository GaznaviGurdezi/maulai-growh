export interface DegBookingTranslation {
  backToDegs: string;
  kickerLocation: string;
  kickerTradition: string;
  kickerVeg: string;
  kickerNonVeg: string;
  kickerNormalVeg: string;
  pageTitle: string;
  pageSubtitle: string;
  step1Label: string;
  step2Label: string;
  step3Label: string;
  chooseDegHeading: string;
  vegBadge: string;
  nonVegBadge: string;
  normalVegTab: string;
  normalNonVegTab: string;
  bariDegName: string;
  bariDegSub: string;
  bariDegMeta: string;
  bariDegHistory: string;
  chhotiDegName: string;
  chhotiDegSub: string;
  chhotiDegMeta: string;
  chhotiDegHistory: string;
  nonVegDegName: string;
  normalVegDegName: string;
  normalNonVegDegName: string;
  nonVegDegSub: string;
  nonVegDegMeta: string;
  nonVegDegHistory: string;
  nonVegKitchenNote: string;
  normalVegKitchenNote: string;
  nonVegDishHeading: string;
  nonVegDishes: {
    mutton_biryani: { name: string; desc: string };
    mutton_korma: { name: string; desc: string };
    mutton_nahari: { name: string; desc: string };
    mutton_haleem: { name: string; desc: string };
    chicken_biryani: { name: string; desc: string };
    custom_menu: { name: string; desc: string };
    veg_tahari: { name: string; desc: string };
    veg_aalu_pulao: { name: string; desc: string };
    veg_daal_chawal: { name: string; desc: string };
    veg_kheer: { name: string; desc: string };
    veg_custom: { name: string; desc: string };
  };
  nonVegSizes: {
    small: string;
    medium: string;
    large: string;
  };
  degQuantityLabel: string;
  degUnitSingular: string;
  degUnitPlural: string;
  distributionLabel: string;
  distributions: {
    needy_ajmer: string;
    madrasa_orphanage: string;
    family_and_needy: string;
  };
  selectTierHeading: string;
  fullSponsorshipTab: string;
  partialShareTab: string;
  recommendedLabel: string;
  royalPrepLabel: string;
  grandLangarLabel: string;
  servingApprox: string;
  peopleUnit: string;
  customAmountLabel: string;
  customAmountPlaceholder: string;
  estimatedMealsNote: string;
  ceremonyDetailsHeading: string;
  occasionLabel: string;
  occasions: {
    mannat: string;
    shukrana: string;
    esal: string;
    urs: string;
    wellbeing: string;
    other: string;
  };
  preferredDateLabel: string;
  flexibleDateLabel: string;
  flexibleDateValue: string;
  duaNamesLabel: string;
  duaNamesPlaceholder: string;
  duaNamesHint: string;
  mediaProofLabel: string;
  mediaProofDesc: string;
  continueToSponsorBtn: string;
  sponsorDetailsHeading: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  mobileLabel: string;
  mobilePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  countryLabel: string;
  cityLabel: string;
  cityPlaceholder: string;
  panLabel: string;
  panPlaceholder: string;
  require80gLabel: string;
  specialNotesLabel: string;
  specialNotesPlaceholder: string;
  backBtn: string;
  continueToPaymentBtn: string;
  validatingText: string;
  paymentHeading: string;
  paymentIntro: string;
  tabBank: string;
  tabUpi: string;
  tabCoordinate: string;
  bankRecommendedNote: string;
  accountHolderLabel: string;
  bankNameLabel: string;
  accountNumberLabel: string;
  ifscLabel: string;
  accountTypeLabel: string;
  copyBtn: string;
  copiedBtn: string;
  upiLimitNote: string;
  upiIdLabel: string;
  payeeNameLabel: string;
  openUpiAppBtn: string;
  utrLabel: string;
  utrPlaceholder: string;
  utrHint: string;
  confirmBookingBtn: string;
  submittingText: string;
  coordinateTitle: string;
  coordinateDesc: string;
  coordinateSteps: string[];
  reserveViaDeskBtn: string;
  summaryHeading: string;
  summaryDegLabel: string;
  summaryDishLabel: string;
  summarySizeQtyLabel: string;
  summaryDistributionLabel: string;
  summaryPackageLabel: string;
  summaryAmountLabel: string;
  summaryDevoteesLabel: string;
  summaryOccasionLabel: string;
  summaryDateLabel: string;
  summaryDuaLabel: string;
  notSpecified: string;
  includedHeading: string;
  includedItems: string[];
  nonVegIncludedItems: string[];
  normalVegIncludedItems: string[];
  nonVegEstimatedMealsNote: string;
  normalVegEstimatedMealsNote: string;
  nonVegBankNote: string;
  helplineHeading: string;
  helplineSub: string;
  callDeskBtn: string;
  whatsappDeskBtn: string;
  receiptStatusPending: string;
  receiptStatusReserved: string;
  receiptTitle: string;
  receiptSubtitle: string;
  bookingRefLabel: string;
  txnRefLabel: string;
  sponsorNameLabel: string;
  locationLabel: string;
  paymentModeLabel: string;
  modeBank: string;
  modeUpi: string;
  modeDesk: string;
  downloadSlipBtn: string;
  sendWhatsappBtn: string;
  newBookingBtn: string;
  errAmount: string;
  errRequired: string;
  errInvalidName: string;
  errInvalidEmail: string;
  errDisposableEmail: string;
  errEmailTypo: string;
  errNonDigits: string;
  errInvalidIndianMobile: string;
  errInvalidMobileLength: string;
  errFakeMobilePattern: string;
  errInvalidLocation: string;
  errInvalidPan: string;
  errPanRequired80G: string;
  errFillFields: string;
  errUtrRequired: string;
  didYouMean: string;
  kgUnit: string;
  footerOrgName: string;
  shahiAdminDashboardLink: string;
  slipOrgTitle: string;
  slipOrgSub: string;
  slipRecordedOnLabel: string;
  slipContactLabel: string;
  slipEmailLabel: string;
  slipMediaProofLabel: string;
  slipRequested: string;
  slipNotRequested: string;
  slipPanLabel: string;
  slipSpecialNotesLabel: string;
  slipHelplineLabel: string;
  slipBankLabel: string;
}

export const degBookingTranslations: Record<'en' | 'ur' | 'hi' | 'ro', DegBookingTranslation> = {
  en: {
    backToDegs: 'Back to Sacred Degs',
    kickerLocation: 'Dargah Ajmer Sharif',
    kickerTradition: 'Mannati Deg Sponsorship',
    kickerVeg: '100% Vegetarian Niyaz',
    kickerNonVeg: '100% Zabiha Halal Non-Veg Langar',
    kickerNormalVeg: '100% Pure Veg Langar Deg',
    pageTitle: 'Sacred & General Deg Sponsorship Form',
    pageSubtitle:
      'Reserve a historic vegetarian Bari Deg or Chhoti Deg at Dargah Ajmer Sharif, or book a Normal Deg (Pure Veg or Halal Non-Veg) prepared fresh in our community Langar kitchen under Maulai Growh Foundation.',
    step1Label: '01. Deg & Niyaz',
    step2Label: '02. Sponsor Details',
    step3Label: '03. Payment & Booking',
    chooseDegHeading: 'Select Deg Category',
    vegBadge: '100% Veg · Dargah Cauldron',
    nonVegBadge: 'Veg & Halal Non-Veg · Langar Kitchen',
    normalVegTab: '100% Pure Veg',
    normalNonVegTab: 'Halal Non-Veg',
    bariDegName: 'Bari Deg (Shahi Deg)',
    bariDegSub: 'Capacity: 4,800 kg Niyaz · Diameter: 37 ft',
    bariDegMeta: 'Gifted by Emperor Akbar (1567 A.D.)',
    bariDegHistory: 'Serves 15,000 to 35,000 devotees per preparation',
    chhotiDegName: 'Chhoti Deg',
    chhotiDegSub: 'Capacity: 2,400 kg Niyaz · Diameter: 22 ft',
    chhotiDegMeta: 'Gifted by Emperor Jahangir (1613 A.D.)',
    chhotiDegHistory: 'Serves 10,000 to 25,000 devotees per preparation',
    nonVegDegName: 'Normal Deg (Veg & Non-Veg Langar)',
    normalVegDegName: 'Normal Deg — Pure Veg Langar',
    normalNonVegDegName: 'Normal Deg — Halal Non-Veg Langar',
    nonVegDegSub: 'Sizes: 10 kg, 20 kg & 40 kg Rice Degs · Veg or Halal Non-Veg',
    nonVegDegMeta: 'Dedicated Community Langar Kitchen · Ajmer Sharif',
    nonVegDegHistory:
      'Choose Pure Veg (Tahari, Aalu Pulao, Daal Chawal & Sweet Kheer) or Halal Non-Veg (Mutton Biryani, Korma, Mutton Nahari, Shahi Haleem, Chicken Biryani) for 100 to 450+ guests per Deg',
    nonVegKitchenNote:
      'Prepared with 100% Zabiha Halal meat in our dedicated community Langar kitchen outside the historic vegetarian Dargah cauldrons, maintaining full spiritual respect and strict hygiene.',
    normalVegKitchenNote:
      'Prepared with 100% Pure Vegetarian ingredients, pure ghee, aged Basmati rice, and fresh spices in our hygienic community Langar kitchen in Ajmer Sharif.',
    nonVegDishHeading: 'Select Veg or Non-Veg Menu',
    nonVegDishes: {
      mutton_biryani: {
        name: 'Mutton Biryani / Yakhni Pulao',
        desc: 'Traditional Ajmeri Basmati Deg with tender Halal mutton & whole spices',
      },
      mutton_korma: {
        name: 'Mutton Korma & Tandoori Roti',
        desc: 'Slow-cooked shahi Halal mutton korma served with fresh rotis/naan',
      },
      mutton_nahari: {
        name: 'Mutton Nahari & Tandoori Roti',
        desc: 'Slow-simmered traditional Ajmeri Halal Mutton Nahari served with fresh rotis/naan',
      },
      mutton_haleem: {
        name: 'Shahi Haleem (Mutton / Daleem)',
        desc: 'Rich slow-cooked Halal mutton, wheat & lentil Haleem garnished with desi ghee & fried onions',
      },
      chicken_biryani: {
        name: 'Chicken Biryani / Pulao',
        desc: 'Fragrant long-grain Basmati Deg prepared with fresh Halal chicken',
      },
      custom_menu: {
        name: 'Custom Non-Veg Menu',
        desc: 'Discuss custom meat-to-rice ratio, dishes, or catering with our Ajmer desk',
      },
      veg_tahari: {
        name: 'Tahari (Veg Spiced Rice)',
        desc: 'Traditional Ajmeri fragrant Basmati Tahari cooked with fresh seasonal vegetables & whole spices',
      },
      veg_aalu_pulao: {
        name: 'Aalu Pulao',
        desc: 'Aromatic long-grain Basmati Aalu Pulao prepared with spiced potatoes, pure ghee & fresh herbs',
      },
      veg_daal_chawal: {
        name: 'Daal Chawal (Lentils & Steamed Rice)',
        desc: 'Wholesome slow-simmered spiced Daal tempered with pure desi ghee, served with fragrant steamed Basmati rice',
      },
      veg_kheer: {
        name: 'Shahi Kheer (Sweet / Meetha)',
        desc: 'Rich slow-simmered milk & Basmati rice Kheer garnished with saffron, cardamom & dry fruits',
      },
      veg_custom: {
        name: 'Custom Pure Veg Menu',
        desc: 'Discuss custom vegetarian dishes, dry-fruit upgrades, or catering with our Ajmer desk',
      },
    },
    nonVegSizes: {
      small: '10 kg Deg (Standard)',
      medium: '20 kg Deg (Family / Community)',
      large: '40 kg Deg (Grand Langar)',
    },
    degQuantityLabel: 'Number of Degs',
    degUnitSingular: 'Deg',
    degUnitPlural: 'Degs',
    distributionLabel: 'Niyaz / Langar Distribution Preference',
    distributions: {
      needy_ajmer: 'Distribute to Zaireen, Poor & Needy in Ajmer Sharif',
      madrasa_orphanage: 'Serve to Madrasa / Orphanage Students & Needy Families',
      family_and_needy: 'Share with Family / Gathering & Distribute Remaining to Needy',
    },
    selectTierHeading: 'Choose Sponsorship Package',
    fullSponsorshipTab: 'Full Deg Packages',
    partialShareTab: 'Shared / Custom Contribution',
    recommendedLabel: 'Most Chosen',
    royalPrepLabel: 'Grand Royal Niyaz',
    grandLangarLabel: 'Grand Langar Deg',
    servingApprox: 'Serving approx.',
    peopleUnit: 'devotees',
    customAmountLabel: 'Enter Your Contribution Amount (INR)',
    customAmountPlaceholder: 'e.g. 21000',
    estimatedMealsNote: 'Approx. {count} devotees will receive blessed Tabarruk (₹15 per person)',
    ceremonyDetailsHeading: 'Niyaz & Ceremony Details',
    occasionLabel: 'Purpose / Niyyat',
    occasions: {
      mannat: 'Mannat (Fulfillment of Vow)',
      shukrana: 'Shukrana (Gratitude & Thanksgiving)',
      esal: 'Esal-e-Sawab (In Memory of Loved Ones)',
      urs: 'Urs / Chhatti Sharif Offering',
      wellbeing: 'Family Wellbeing, Health & Barkat',
      other: 'Other Special Occasion',
    },
    preferredDateLabel: 'Preferred Date for Deg Preparation',
    flexibleDateLabel: 'Flexible — Schedule on the next auspicious date',
    flexibleDateValue: 'Next Available Auspicious Date',
    duaNamesLabel: 'Name(s) for Special Dua & Fatiha',
    duaNamesPlaceholder: 'Enter full name(s) of family members or Marhoom for Dua...',
    duaNamesHint: 'Our Khadim-e-Khas will offer special Fatiha and Dua in these names before distribution.',
    mediaProofLabel: 'Receive Preparation Photos & Video on WhatsApp',
    mediaProofDesc: 'You will receive photos and videos of your sponsored Deg cooking and Niyaz distribution.',
    continueToSponsorBtn: 'Continue to Sponsor Details',
    sponsorDetailsHeading: 'Sponsor Information',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    mobileLabel: 'Mobile / WhatsApp Number',
    mobilePlaceholder: '10-digit WhatsApp number',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@example.com',
    countryLabel: 'Country',
    cityLabel: 'City',
    cityPlaceholder: 'Enter or select your city',
    panLabel: 'PAN Number (Optional)',
    panPlaceholder: 'ABCDE1234F',
    require80gLabel: '',
    specialNotesLabel: 'Special Instructions for the Khadim Office (Optional)',
    specialNotesPlaceholder: 'Mention any preferred timing, dry-fruit preference, or coordination note...',
    backBtn: 'Back',
    continueToPaymentBtn: 'Proceed to Payment & Confirmation',
    validatingText: 'Verifying details...',
    paymentHeading: 'Complete Deg Sponsorship',
    paymentIntro:
      'Choose NEFT / RTGS Bank Transfer (recommended for full Deg sponsorships), UPI QR, or reserve your slot directly with our Ajmer Sharif coordinator desk.',
    tabBank: 'Bank Transfer (RTGS / NEFT)',
    tabUpi: 'UPI QR / App',
    tabCoordinate: 'Reserve & Coordinate on Desk',
    bankRecommendedNote:
      'Recommended for full Deg sponsorships (₹1,50,000 – ₹5,25,000) with zero UPI transaction caps.',
    accountHolderLabel: 'Account Holder',
    bankNameLabel: 'Bank Name',
    accountNumberLabel: 'Account Number',
    ifscLabel: 'IFSC Code',
    accountTypeLabel: 'Account Type',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    upiLimitNote:
      'Note: Most Indian banks limit single UPI transfers to ₹1,00,000/day. For full Deg amounts, please use Bank Transfer (NEFT/RTGS) or split transfers.',
    upiIdLabel: 'Official UPI ID',
    payeeNameLabel: 'Payee Name',
    openUpiAppBtn: 'Open UPI Payment App',
    utrLabel: 'Transaction / UTR Reference Number',
    utrPlaceholder: 'Enter 12-digit UTR / IMPS / RTGS Reference No.',
    utrHint: 'After completing your transfer, enter the UTR reference to generate your official Deg Booking Slip.',
    confirmBookingBtn: 'Submit & Generate Official Booking Slip',
    submittingText: 'Recording Sponsorship...',
    coordinateTitle: 'Direct Ajmer Sharif Coordinator Desk',
    coordinateDesc:
      'Need date confirmation, custom dry-fruit/saffron upgrades, or international wire instructions before transferring? Reserve your Mannati Deg booking right now and connect directly with our office.',
    coordinateSteps: [
      'Your Deg type, serving package, preferred date, and Dua names are recorded immediately.',
      'An official Reference Number & printable booking slip is generated for your records.',
      'Send the pre-filled slip to our Ajmer Sharif WhatsApp desk for instant date confirmation & RTGS/wire assistance.',
    ],
    reserveViaDeskBtn: 'Reserve Booking Slot & Generate Slip',
    summaryHeading: 'Sponsorship Summary',
    summaryDegLabel: 'Selected Deg',
    summaryDishLabel: 'Selected Menu',
    summarySizeQtyLabel: 'Deg Size & Qty',
    summaryDistributionLabel: 'Distribution',
    summaryPackageLabel: 'Niyaz Tier',
    summaryAmountLabel: 'Total Sponsorship',
    summaryDevoteesLabel: 'Estimated Serving',
    summaryOccasionLabel: 'Purpose / Niyyat',
    summaryDateLabel: 'Preferred Date',
    summaryDuaLabel: 'Dua / Fatiha Names',
    notSpecified: 'To be confirmed',
    includedHeading: 'Included in Preparation',
    includedItems: [
      '100% Pure Vegetarian Saffroned Sweet Rice (Zarda Niyaz)',
      'Finest Basmati Rice, Pure Desi Ghee, Kashmiri Saffron & Dry Fruits',
      'Traditional 10–12 hour wood-fire preparation & devoted labor',
      'Blessed distribution as Tabarruk among thousands of pilgrims',
      'Special Fatiha & Dua in your family’s name',
    ],
    nonVegIncludedItems: [
      '100% Fresh Zabiha Halal Meat & Aged Long-Grain Basmati Rice',
      'Traditional Ajmeri Spices, Desi Ghee/Oil & Hygienic Deg Cooking',
      'Prepared in Dedicated Halal Langar Kitchen (Separate from Dargah Veg Cauldrons)',
      'Organized Distribution among Needy Families, Zaireen, or Chosen Venue',
      'Special Fatiha & Dua in your family’s name before distribution',
    ],
    normalVegIncludedItems: [
      '100% Pure Vegetarian Ingredients & Aged Long-Grain Basmati Rice',
      'Pure Desi Ghee/Oil, Kashmiri Saffron, Dry Fruits & Traditional Spices',
      'Freshly Cooked in Hygienic Community Langar Kitchen at Ajmer Sharif',
      'Organized Distribution among Needy Families, Zaireen, or Chosen Venue',
      'Special Fatiha & Dua in your family’s name before distribution',
    ],
    nonVegEstimatedMealsNote:
      'Approx. {count} people will receive freshly cooked Halal Non-Veg Langar meals',
    normalVegEstimatedMealsNote:
      'Approx. {count} people will receive freshly cooked 100% Pure Veg Langar meals',
    nonVegBankNote:
      'Use NEFT / IMPS / RTGS Bank Transfer for larger or multi-Deg bookings, or switch to UPI QR for instant payment.',
    helplineHeading: 'Need Assistance with Deg Booking?',
    helplineSub: 'Speak directly with Maulai Growh Foundation Office, Ajmer Sharif.',
    callDeskBtn: 'Call +91 9680872049',
    whatsappDeskBtn: 'WhatsApp Desk',
    receiptStatusPending: 'Payment Verification Pending',
    receiptStatusReserved: 'Booking Request Reserved',
    receiptTitle: 'Mannati Deg Booking Recorded',
    receiptSubtitle:
      'May Hazrat Khwaja Gharib Nawaz (A.S.) accept your noble offering, {name}. Please save your official Deg Sponsorship Slip below.',
    bookingRefLabel: 'Booking Reference No.',
    txnRefLabel: 'Transaction / UTR ID',
    sponsorNameLabel: 'Sponsor Name',
    locationLabel: 'Location',
    paymentModeLabel: 'Booking Mode',
    modeBank: 'Bank Transfer (NEFT/RTGS)',
    modeUpi: 'UPI Transfer',
    modeDesk: 'Direct Ajmer Desk Reservation',
    downloadSlipBtn: 'Download Official Deg Slip',
    sendWhatsappBtn: 'Confirm on WhatsApp Desk',
    newBookingBtn: 'Book Another Deg',
    errAmount: 'Please select a package or enter a valid contribution amount (minimum ₹150).',
    errRequired: 'This field is required.',
    errInvalidName: 'Please enter a valid full name (at least 2 letters).',
    errInvalidEmail: 'Please enter a valid email address.',
    errDisposableEmail: 'Temporary or disposable email addresses are not accepted.',
    errEmailTypo: 'Did you mean {suggestion}?',
    errNonDigits: 'Please enter numbers only.',
    errInvalidIndianMobile: 'Enter a valid 10-digit Indian mobile number starting with 6–9.',
    errInvalidMobileLength: 'Please enter a valid mobile number for the selected country.',
    errFakeMobilePattern: 'Please enter a real active mobile number.',
    errInvalidLocation: 'Please enter a valid country or city name.',
    errInvalidPan: 'Enter a valid 10-character PAN (e.g. ABCDE1234F).',
    errPanRequired80G: 'Enter a valid 10-character PAN (e.g. ABCDE1234F).',
    errFillFields: 'Please correct the highlighted fields to continue.',
    errUtrRequired: 'Please enter a valid UTR / Transaction Reference number (at least 6 characters).',
    didYouMean: 'Use',
    kgUnit: 'kg',
    footerOrgName: 'Maulai Growh Foundation · Ajmer Sharif',
    shahiAdminDashboardLink: 'Shahi Deg Admin Dashboard',
    slipOrgTitle: 'Maulai Growh Foundation',
    slipOrgSub: 'Under the Spiritual Guidance of Khadim-e-Khas · Ajmer Sharif, Rajasthan, India',
    slipRecordedOnLabel: 'Recorded On',
    slipContactLabel: 'Contact / WhatsApp',
    slipEmailLabel: 'Email',
    slipMediaProofLabel: 'WhatsApp Photo/Video Proof',
    slipRequested: 'Requested',
    slipNotRequested: 'Not requested',
    slipPanLabel: 'PAN Number',
    slipSpecialNotesLabel: 'Special Instructions',
    slipHelplineLabel: 'Ajmer Sharif Helpline',
    slipBankLabel: 'Bank',
  },
  ur: {
    backToDegs: 'مقدس دیگوں پر واپس جائیں',
    kickerLocation: 'درگاہ اجمیر شریف',
    kickerTradition: 'منتی دیگ بکنگ فارم',
    kickerVeg: '100% سبزی خور نیاز',
    kickerNonVeg: '100% حلال نان ویج لنگر',
    kickerNormalVeg: '100% خالص سبزی خور لنگر دیگ',
    pageTitle: 'مقدس اور عمومی دیگ اسپانسرشپ فارم',
    pageSubtitle:
      'درگاہ اجمیر شریف میں تاریخی سبزی خور بڑی یا چھوٹی دیگ، یا مولائی گروہ فاؤنڈیشن کے کمیونٹی لنگر کچن میں تازہ نارمل دیگ (ویج یا حلال نان ویج) کی بکنگ درج کریں۔',
    step1Label: '01. دیگ اور نیاز',
    step2Label: '02. اسپانسر کی تفصیلات',
    step3Label: '03. ادائیگی اور تصدیق',
    chooseDegHeading: 'دیگ کی قسم منتخب کریں',
    vegBadge: '100% سبزی خور · درگاہ دیگ',
    nonVegBadge: 'ویج اور حلال نان ویج · لنگر کچن',
    normalVegTab: '100% خالص ویج',
    normalNonVegTab: 'حلال نان ویج',
    bariDegName: 'بڑی دیگ (شاہی دیگ)',
    bariDegSub: 'گنجائش: 4,800 کلو نیاز · قطر: 37 فٹ',
    bariDegMeta: 'شہنشاہ اکبر کی جانب سے پیش کردہ (1567ء)',
    bariDegHistory: 'ایک تیاری میں 15,000 سے 35,000 زائرین کے لیے تبرک',
    chhotiDegName: 'چھوٹی دیگ',
    chhotiDegSub: 'گنجائش: 2,400 کلو نیاز · قطر: 22 فٹ',
    chhotiDegMeta: 'شہنشاہ جہانگیر کی جانب سے پیش کردہ (1613ء)',
    chhotiDegHistory: 'ایک تیاری میں 10,000 سے 25,000 زائرین کے لیے تبرک',
    nonVegDegName: 'نارمل دیگ (ویج اور نان ویج لنگر)',
    normalVegDegName: 'نارمل دیگ — خالص ویج لنگر',
    normalNonVegDegName: 'نارمل دیگ — حلال نان ویج لنگر',
    nonVegDegSub: 'سائز: 10 کلو، 20 کلو اور 40 کلو چاول دیگ · ویج یا حلال نان ویج',
    nonVegDegMeta: 'مخصوص کمیونٹی لنگر کچن · اجمیر شریف',
    nonVegDegHistory:
      'خالص ویج (تہری، آلو پلاؤ، دال چاول اور میٹھے میں کھیر) یا حلال نان ویج (مٹن بریانی، قورمہ، مٹن نہاری، شاہی حلیم، چکن بریانی) — فی دیگ 100 سے 450+ افراد کے لیے',
    nonVegKitchenNote:
      'یہ دیگ درگاہ شریف کی تاریخی سبزی خور دیگوں سے علیحدہ، ہمارے مخصوص حلال کمیونٹی لنگر کچن میں 100% ذبیحہ حلال گوشت اور مکمل صفائی کے ساتھ تیار کی جاتی ہے۔',
    normalVegKitchenNote:
      'یہ دیگ اجمیر شریف میں ہمارے صاف ستھرے کمیونٹی لنگر کچن میں 100% خالص سبزی خور اشیاء، باسمتی چاول اور خالص گھی کے ساتھ تازہ تیار کی جاتی ہے۔',
    nonVegDishHeading: 'ویج یا نان ویج مینیو منتخب کریں',
    nonVegDishes: {
      mutton_biryani: {
        name: 'مٹن بریانی / یخنی پلاؤ',
        desc: 'روایتی اجمیری باسمتی دیگ، تازہ حلال مٹن اور خوشبودار مصالحہ جات کے ساتھ',
      },
      mutton_korma: {
        name: 'مٹن قورمہ اور تندوری روٹی',
        desc: 'شاہی حلال مٹن قورمہ تازہ روٹی یا نان کے ساتھ',
      },
      mutton_nahari: {
        name: 'مٹن نہاری اور تندوری روٹی',
        desc: 'دھیمی آنچ پر پکی روایتی اجمیری حلال مٹن نہاری تازہ روٹی یا نان کے ساتھ',
      },
      mutton_haleem: {
        name: 'شاہی حلیم (مٹن / دلیم)',
        desc: 'خالص دیسی گھی، حلال مٹن، گندم اور دالوں سے دھیمی آنچ پر تیار لذیذ شاہی حلیم',
      },
      chicken_biryani: {
        name: 'چکن بریانی / پلاؤ',
        desc: 'اعلیٰ باسمتی چاول اور تازہ حلال چکن کی خوشبودار دیگ',
      },
      custom_menu: {
        name: 'اپنی مرضی کا نان ویج مینیو',
        desc: 'گوشت اور چاول کی مقدار یا خاص ڈش اجمیر آفس کے ساتھ طے کریں',
      },
      veg_tahari: {
        name: 'تہری (ویج دیگ)',
        desc: 'تازہ موسمی سبزیوں، اعلیٰ باسمتی چاول اور روایتی خوشبودار مصالحوں سے تیار اجمیری تہری',
      },
      veg_aalu_pulao: {
        name: 'آلو پلاؤ',
        desc: 'اعلیٰ باسمتی چاول، مصالحہ دار آلو اور خالص دیسی گھی کے ساتھ خوشبودار آلو پلاؤ',
      },
      veg_daal_chawal: {
        name: 'دال چاول (خالص ویج لنگر)',
        desc: 'خالص دیسی گھی کے تڑکے والی لذیذ دال اور خوشبودار باسمتی چاول کے ساتھ مکمل غذائیت بخش لنگر',
      },
      veg_kheer: {
        name: 'میٹھے میں کھیر (شاہی کھیر)',
        desc: 'گاڑھے دودھ، باسمتی چاول، زعفران، الائچی اور خشک میوہ جات سے تیار لذیذ شاہی کھیر',
      },
      veg_custom: {
        name: 'اپنی مرضی کا ویج مینیو',
        desc: 'اپنی پسند کی سبزی خور ڈش یا خشک میوہ جات اجمیر آفس کے ساتھ طے کریں',
      },
    },
    nonVegSizes: {
      small: '10 کلو دیگ (اسٹینڈرڈ)',
      medium: '20 کلو دیگ (فیملی / کمیونٹی)',
      large: '40 کلو دیگ (بڑا لنگر)',
    },
    degQuantityLabel: 'دیگوں کی تعداد',
    degUnitSingular: 'دیگ',
    degUnitPlural: 'دیگیں',
    distributionLabel: 'لنگر / نیاز کی تقسیم کی ترجیح',
    distributions: {
      needy_ajmer: 'اجمیر شریف میں زائرین، غرباء اور مستحقین میں تقسیم',
      madrasa_orphanage: 'مدرسہ / یتیم خانہ کے طلباء اور مستحق خاندانوں میں تقسیم',
      family_and_needy: 'اہلِ خانہ / تقریب میں پیش کش اور بقیہ مستحقین میں تقسیم',
    },
    selectTierHeading: 'اسپانسرشپ پیکیج منتخب کریں',
    fullSponsorshipTab: 'مکمل دیگ پیکیجز',
    partialShareTab: 'حصہ / اپنی مرضی کی رقم',
    recommendedLabel: 'سب سے زیادہ منتخب',
    royalPrepLabel: 'مکمل شاہی تیاری',
    grandLangarLabel: 'بڑا لنگر پیکیج',
    servingApprox: 'تقریباً',
    peopleUnit: 'افراد کے لیے',
    customAmountLabel: 'اپنی مرضی کی رقم درج کریں (روپے)',
    customAmountPlaceholder: 'مثلاً 21000',
    estimatedMealsNote: 'تقریباً {count} زائرین کو مبارک تبرک پیش کیا جائے گا (₹15 فی کس)',
    ceremonyDetailsHeading: 'نیاز اور دعا کی تفصیلات',
    occasionLabel: 'نیت / مقصد',
    occasions: {
      mannat: 'منت پوری ہونے پر (منتی دیگ)',
      shukrana: 'شکرانہ اور اظہارِ تشکر',
      esal: 'ایصالِ ثواب (مرحومین کے لیے)',
      urs: 'عرس یا چھٹی شریف کی نیاز',
      wellbeing: 'اہلِ خانہ کی خیر و برکت اور صحت',
      other: 'دیگر خاص موقع',
    },
    preferredDateLabel: 'دیگ کی تیاری کی مجوزہ تاریخ',
    flexibleDateLabel: 'کوئی بھی مناسب بابرکت تاریخ مقرر کریں',
    flexibleDateValue: 'آئندہ دستیاب بابرکت تاریخ',
    duaNamesLabel: 'خصوصی فاتحہ اور دعا کے لیے نام',
    duaNamesPlaceholder: 'اہلِ خانہ یا مرحومین کے نام تحریر کریں جن کے لیے دعا کرانی ہے...',
    duaNamesHint: 'نیاز کی تقسیم سے قبل ان ناموں پر خصوصی فاتحہ اور دعا کی جائے گی۔',
    mediaProofLabel: 'واٹس ایپ پر دیگ کی تیاری کی تصاویر اور ویڈیو حاصل کریں',
    mediaProofDesc: 'آپ کو اپنی اسپانسر شدہ دیگ کی تیاری اور نیاز کی تقسیم کی تصاویر اور ویڈیوز مل جائیں گی۔',
    continueToSponsorBtn: 'اسپانسر کی تفصیلات کی طرف بڑھیں',
    sponsorDetailsHeading: 'اسپانسر کی معلومات',
    fullNameLabel: 'مکمل نام',
    fullNamePlaceholder: 'اپنا مکمل نام درج کریں',
    mobileLabel: 'موبائل / واٹس ایپ نمبر',
    mobilePlaceholder: '10 ہندسوں کا واٹس ایپ نمبر',
    emailLabel: 'ای میل ایڈریس',
    emailPlaceholder: 'you@example.com',
    countryLabel: 'ملک',
    cityLabel: 'شہر',
    cityPlaceholder: 'اپنا شہر منتخب یا درج کریں',
    panLabel: 'پین نمبر (اختیاری)',
    panPlaceholder: 'ABCDE1234F',
    require80gLabel: '',
    specialNotesLabel: 'خادم آفس کے لیے خصوصی ہدایت (اختیاری)',
    specialNotesPlaceholder: 'وقت، میوہ جات یا کسی خاص انتظام سے متعلق نوٹ لکھیں...',
    backBtn: 'واپس',
    continueToPaymentBtn: 'ادائیگی اور تصدیق کی طرف بڑھیں',
    validatingText: 'تفصیلات کی جانچ ہو رہی ہے...',
    paymentHeading: 'دیگ کی بکنگ مکمل کریں',
    paymentIntro:
      'مکمل دیگ کے لیے بینک ٹرانسفر (NEFT / RTGS) سب سے بہتر ہے، یا UPI QR کے ذریعے ادائیگی کریں، یا براہِ راست اجمیر شریف آفس سے تاریخ کنفرم کر کے بکنگ محفوظ کریں۔',
    tabBank: 'بینک ٹرانسفر (RTGS / NEFT)',
    tabUpi: 'UPI کیو آر / ایپ',
    tabCoordinate: 'آفس ڈیسک پر بکنگ محفوظ کریں',
    bankRecommendedNote:
      'مکمل دیگ کی رقم (₹1,50,000 تا ₹5,25,000) کے لیے بینک ٹرانسفر (NEFT/RTGS) بہترین اور بغیر کسی حد کے ہے۔',
    accountHolderLabel: 'اکاؤنٹ ہولڈر',
    bankNameLabel: 'بینک کا نام',
    accountNumberLabel: 'اکاؤنٹ نمبر',
    ifscLabel: 'IFSC کوڈ',
    accountTypeLabel: 'اکاؤنٹ کی قسم',
    copyBtn: 'کاپی کریں',
    copiedBtn: 'کاپی ہو گیا',
    upiLimitNote:
      'نوٹ: بیشتر بینکوں میں UPI کی روزانہ حد ₹1,00,000 ہوتی ہے۔ بڑی رقم کے لیے بینک ٹرانسفر (NEFT/RTGS) استعمال کریں۔',
    upiIdLabel: 'آفیشل UPI آئی ڈی',
    payeeNameLabel: 'وصول کنندہ کا نام',
    openUpiAppBtn: 'UPI ایپ کھولیں',
    utrLabel: 'ٹرانزیکشن / UTR ریفرنس نمبر',
    utrPlaceholder: '12 ہندسوں کا UTR / RTGS ریفرنس نمبر درج کریں',
    utrHint: 'رقم منتقل کرنے کے بعد UTR نمبر درج کریں تاکہ آپ کی آفیشل بکنگ سلپ تیار ہو سکے۔',
    confirmBookingBtn: 'بکنگ جمع کریں اور سلپ حاصل کریں',
    submittingText: 'بکنگ محفوظ کی جا رہی ہے...',
    coordinateTitle: 'براہِ راست اجمیر شریف کوآرڈینیٹر ڈیسک',
    coordinateDesc:
      'اگر آپ رقم منتقل کرنے سے پہلے تاریخ کی دستیابی، خشک میوہ جات یا بیرونِ ملک سے ٹرانسفر کے بارے میں بات کرنا چاہتے ہیں تو ابھی اپنی بکنگ درخواست محفوظ کریں اور ہمارے آفس سے رابطہ کریں۔',
    coordinateSteps: [
      'آپ کی منتخب دیگ، پیکیج، مجوزہ تاریخ اور دعا کے نام فوری طور پر محفوظ ہو جائیں گے۔',
      'آپ کے ریکارڈ کے لیے آفیشل بکنگ ریفرنس نمبر اور پرنٹ ہونے والی سلپ تیار ہو جائے گی۔',
      'ایک کلک میں مکمل بکنگ تفصیل اجمیر شریف واٹس ایپ ڈیسک پر بھیج کر تاریخ کی تصدیق حاصل کریں۔',
    ],
    reserveViaDeskBtn: 'بکنگ محفوظ کریں اور سلپ بنائیں',
    summaryHeading: 'دیگ بکنگ کا خلاصہ',
    summaryDegLabel: 'منتخب دیگ',
    summaryDishLabel: 'منتخب مینیو',
    summarySizeQtyLabel: 'سائز اور تعداد',
    summaryDistributionLabel: 'تقسیم کا طریقہ',
    summaryPackageLabel: 'نیاز پیکیج',
    summaryAmountLabel: 'کل رقم',
    summaryDevoteesLabel: 'متوقع تقسیم',
    summaryOccasionLabel: 'نیت / مقصد',
    summaryDateLabel: 'مجوزہ تاریخ',
    summaryDuaLabel: 'دعا کے نام',
    notSpecified: 'تصدیق طلب',
    includedHeading: 'تیاری میں شامل امور',
    includedItems: [
      '100% خالص سبزی خور زعفرانی زردہ (نیاز)',
      'اعلیٰ باسمتی چاول، خالص دیسی گھی، کشمیری زعفران اور خشک میوہ جات',
      'لکڑی کی آگ پر روایتی 10 تا 12 گھنٹے کی تیاری اور عملہ',
      'ہزاروں زائرین اور مستحقین میں بطور تبرک تقسیم',
      'آپ کے اہلِ خانہ کے نام پر خصوصی فاتحہ اور دعا',
    ],
    nonVegIncludedItems: [
      '100% تازہ ذبیحہ حلال گوشت اور اعلیٰ باسمتی چاول',
      'روایتی اجمیری مصالحے، خالص گھی/تیل اور صاف ستھری دیگ پکائی',
      'مخصوص حلال لنگر کچن میں تیاری (درگاہ کی سبزی خور دیگوں سے علیحدہ)',
      'زائرین، غرباء، مدرسہ یا منتخب مقام پر منظم تقسیم',
      'تقسیم سے قبل آپ کے اہلِ خانہ کے نام پر خصوصی فاتحہ اور دعا',
    ],
    normalVegIncludedItems: [
      '100% خالص سبزی خور اشیاء اور اعلیٰ باسمتی چاول',
      'خالص دیسی گھی/تیل، کشمیری زعفران، خشک میوہ جات اور روایتی مصالحے',
      'اجمیر شریف میں صاف ستھرے کمیونٹی لنگر کچن میں تازہ تیاری',
      'زائرین، غرباء، مدرسہ یا منتخب مقام پر منظم تقسیم',
      'تقسیم سے قبل آپ کے اہلِ خانہ کے نام پر خصوصی فاتحہ اور دعا',
    ],
    nonVegEstimatedMealsNote:
      'تقریباً {count} افراد کو تازہ پکا ہوا حلال نان ویج لنگر پیش کیا جائے گا',
    normalVegEstimatedMealsNote:
      'تقریباً {count} افراد کو تازہ پکا ہوا 100% خالص سبزی خور لنگر پیش کیا جائے گا',
    nonVegBankNote:
      'بڑی یا ایک سے زیادہ دیگ بکنگ کے لیے بینک ٹرانسفر (NEFT/RTGS) یا فوری ادائیگی کے لیے UPI QR استعمال کریں۔',
    helplineHeading: 'دیگ بکنگ میں رہنمائی چاہیے؟',
    helplineSub: 'مولائی گروہ فاؤنڈیشن آفس، اجمیر شریف سے براہِ راست رابطہ کریں۔',
    callDeskBtn: 'کال کریں +91 9680872049',
    whatsappDeskBtn: 'واٹس ایپ ڈیسک',
    receiptStatusPending: 'ادائیگی کی تصدیق زیرِ عمل ہے',
    receiptStatusReserved: 'بکنگ درخواست محفوظ ہو گئی',
    receiptTitle: 'منتی دیگ بکنگ درج ہو گئی',
    receiptSubtitle:
      'اللہ تعالیٰ حضرت خواجہ غریب نواز (ع) کے صدقے آپ کی اس مبارک نذر کو قبول فرمائے، {name}۔ نیچے اپنی آفیشل دیگ بکنگ سلپ محفوظ کریں۔',
    bookingRefLabel: 'بکنگ ریفرنس نمبر',
    txnRefLabel: 'ٹرانزیکشن / UTR نمبر',
    sponsorNameLabel: 'اسپانسر کا نام',
    locationLabel: 'مقام',
    paymentModeLabel: 'بکنگ کا طریقہ',
    modeBank: 'بینک ٹرانسفر (NEFT/RTGS)',
    modeUpi: 'UPI ٹرانسفر',
    modeDesk: 'اجمیر ڈیسک بکنگ درخواست',
    downloadSlipBtn: 'آفیشل دیگ سلپ ڈاؤن لوڈ کریں',
    sendWhatsappBtn: 'واٹس ایپ ڈیسک پر تصدیق کریں',
    newBookingBtn: 'نئی دیگ بک کریں',
    errAmount: 'براہِ کرم پیکیج منتخب کریں یا درست رقم درج کریں (کم از کم ₹150)۔',
    errRequired: 'یہ خانہ پُر کرنا ضروری ہے۔',
    errInvalidName: 'براہِ کرم درست مکمل نام درج کریں۔',
    errInvalidEmail: 'براہِ کرم درست ای میل ایڈریس درج کریں۔',
    errDisposableEmail: 'عارضی ای میل ایڈریس قابلِ قبول نہیں ہیں۔',
    errEmailTypo: 'کیا آپ کا مطلب {suggestion} تھا؟',
    errNonDigits: 'صرف ہندسے درج کریں۔',
    errInvalidIndianMobile: '6 سے 9 سے شروع ہونے والا درست 10 ہندسوں کا بھارتی موبائل نمبر درج کریں۔',
    errInvalidMobileLength: 'منتخب ملک کے لیے درست موبائل نمبر درج کریں۔',
    errFakeMobilePattern: 'براہِ کرم درست فعال موبائل نمبر درج کریں۔',
    errInvalidLocation: 'براہِ کرم ملک یا شہر کا درست نام درج کریں۔',
    errInvalidPan: 'درست 10 حروف کا PAN درج کریں (مثلاً ABCDE1234F)۔',
    errPanRequired80G: 'درست 10 حروف کا PAN درج کریں (مثلاً ABCDE1234F)۔',
    errFillFields: 'آگے بڑھنے کے لیے نشان زد خانوں کو درست کریں۔',
    errUtrRequired: 'براہِ کرم درست UTR / ٹرانزیکشن نمبر درج کریں (کم از کم 6 حروف)۔',
    didYouMean: 'استعمال کریں',
    kgUnit: 'کلو',
    footerOrgName: 'مولائی گروہ فاؤنڈیشن · اجمیر شریف',
    shahiAdminDashboardLink: 'شاہی دیگ ایڈمن ڈیش بورڈ',
    slipOrgTitle: 'مولائی گروہ فاؤنڈیشن',
    slipOrgSub: 'زیرِ سرپرستی خادمِ خاص · اجمیر شریف، راجستھان، انڈیا',
    slipRecordedOnLabel: 'اندراج کی تاریخ و وقت',
    slipContactLabel: 'موبائل / واٹس ایپ',
    slipEmailLabel: 'ای میل',
    slipMediaProofLabel: 'واٹس ایپ تصویر / ویڈیو اپ ڈیٹس',
    slipRequested: 'درخواست کی گئی',
    slipNotRequested: 'درخواست نہیں کی گئی',
    slipPanLabel: 'پین نمبر',
    slipSpecialNotesLabel: 'خصوصی ہدایات',
    slipHelplineLabel: 'اجمیر شریف ہیلپ لائن',
    slipBankLabel: 'بینک',
  },
  hi: {
    backToDegs: 'पवित्र देगों पर वापस जाएं',
    kickerLocation: 'दरगाह अजमेर शरीफ',
    kickerTradition: 'मन्नती देग प्रायोजन फॉर्म',
    kickerVeg: '100% शाकाहारी नियाज़',
    kickerNonVeg: '100% हलाल नॉन-वेज लंगर',
    kickerNormalVeg: '100% शुद्ध शाकाहारी लंगर देग',
    pageTitle: 'पवित्र एवं सामान्य देग प्रायोजन फॉर्म',
    pageSubtitle:
      'दरगाह अजमेर शरीफ में ऐतिहासिक शाकाहारी बड़ी या छोटी देग, अथवा मौलाई ग्रोह फाउंडेशन की सामुदायिक लंगर रसोई में ताज़ा नॉर्मल देग (शुद्ध वेज या हलाल नॉन-वेज) की बुकिंग दर्ज करें।',
    step1Label: '01. देग व नियाज़',
    step2Label: '02. प्रायोजक विवरण',
    step3Label: '03. भुगतान व पुष्टि',
    chooseDegHeading: 'देग श्रेणी चुनें',
    vegBadge: '100% शाकाहारी · दरगाह देग',
    nonVegBadge: 'वेज एवं हलाल नॉन-वेज · लंगर रसोई',
    normalVegTab: '100% शुद्ध वेज',
    normalNonVegTab: 'हलाल नॉन-वेज',
    bariDegName: 'बड़ी देग (शाही देग)',
    bariDegSub: 'क्षमता: 4,800 किलो नियाज़ · व्यास: 37 फीट',
    bariDegMeta: 'सम्राट अकबर द्वारा भेंट (1567 ई.)',
    bariDegHistory: 'एक बार की तैयारी में 15,000 से 35,000 श्रद्धालुओं के लिए तबर्रुक',
    chhotiDegName: 'छोटी देग',
    chhotiDegSub: 'क्षमता: 2,400 किलो नियाज़ · व्यास: 22 फीट',
    chhotiDegMeta: 'सम्राट जहाँगीर द्वारा भेंट (1613 ई.)',
    chhotiDegHistory: 'एक बार की तैयारी में 10,000 से 25,000 श्रद्धालुओं के लिए तबर्रुक',
    nonVegDegName: 'नॉर्मल देग (वेज एवं नॉन-वेज लंगर)',
    normalVegDegName: 'नॉर्मल देग — शुद्ध वेज लंगर',
    normalNonVegDegName: 'नॉर्मल देग — हलाल नॉन-वेज लंगर',
    nonVegDegSub: 'आकार: 10 किलो, 20 किलो व 40 किलो चावल देग · वेज या हलाल नॉन-वेज',
    nonVegDegMeta: 'समर्पित सामुदायिक लंगर रसोई · अजमेर शरीफ',
    nonVegDegHistory:
      'शुद्ध वेज (तहरी, आलू पुलाव, दाल चावल और मीठे में खीर) या हलाल नॉन-वेज (मटन बिरयानी, कोरमा, मटन निहारी, शाही हलीम, चिकन बिरयानी) — प्रति देग 100 से 450+ लोगों के लिए',
    nonVegKitchenNote:
      'दरगाह शरीफ की ऐतिहासिक शाकाहारी देगों से अलग, हमारी समर्पित हलाल लंगर रसोई में 100% ज़बीहा हलाल मीट और पूर्ण स्वच्छता के साथ तैयार की जाती है।',
    normalVegKitchenNote:
      'अजमेर शरीफ में हमारी स्वच्छ सामुदायिक लंगर रसोई में 100% शुद्ध शाकाहारी सामग्री, उत्तम बासमती चावल और शुद्ध घी के साथ ताज़ा तैयार की जाती है।',
    nonVegDishHeading: 'वेज या नॉन-वेज व्यंजन / मेन्यू चुनें',
    nonVegDishes: {
      mutton_biryani: {
        name: 'मटन बिरयानी / यखनी पुलाव',
        desc: 'पारंपरिक अजमेरी बासमती देग, ताज़ा हलाल मटन और खड़े मसालों के साथ',
      },
      mutton_korma: {
        name: 'मटन कोरमा एवं तंदूरी रोटी',
        desc: 'धीमी आंच पर पका शाही हलाल मटन कोरमा ताज़ा रोटी/नान के साथ',
      },
      mutton_nahari: {
        name: 'मटन निहारी एवं तंदूरी रोटी',
        desc: 'धीमी आंच पर पकी पारंपरिक अजमेरी हलाल मटन निहारी ताज़ा रोटी/नान के साथ',
      },
      mutton_haleem: {
        name: 'शाही हलीम (मटन / दलीम)',
        desc: 'शुद्ध देसी घी, हलाल मटन, गेहूं और दालों से धीमी आंच पर तैयार स्वादिष्ट शाही हलीम',
      },
      chicken_biryani: {
        name: 'चिकन बिरयानी / पुलाव',
        desc: 'खुशबूदार बासमती चावल और ताज़ा हलाल चिकन की स्वादिष्ट देग',
      },
      custom_menu: {
        name: 'कस्टम नॉन-वेज मेन्यू',
        desc: 'अजमेर कार्यालय के साथ अपनी पसंद के व्यंजन और मात्रा तय करें',
      },
      veg_tahari: {
        name: 'तहरी (वेज देग)',
        desc: 'ताज़ा मौसमी सब्ज़ियों, उत्तम बासमती चावल और पारंपरिक खड़े मसालों से बनी स्वादिष्ट तहरी',
      },
      veg_aalu_pulao: {
        name: 'आलू पुलाव',
        desc: 'उत्तम बासमती चावल, मसालेदार आलू और शुद्ध देसी घी के साथ तैयार खुशबूदार आलू पुलाव',
      },
      veg_daal_chawal: {
        name: 'दाल चावल (शुद्ध वेज लंगर)',
        desc: 'शुद्ध देसी घी के तड़के वाली स्वादिष्ट दाल और खुशबूदार बासमती चावल के साथ पौष्टिक लंगर',
      },
      veg_kheer: {
        name: 'मीठे में खीर (शाही खीर)',
        desc: 'गाढ़े दूध, बासमती चावल, केसर, इलायची और सूखे मेवों से तैयार स्वादिष्ट शाही खीर',
      },
      veg_custom: {
        name: 'कस्टम शुद्ध वेज मेन्यू',
        desc: 'अजमेर कार्यालय के साथ अपनी पसंद के शाकाहारी व्यंजन और मेवे तय करें',
      },
    },
    nonVegSizes: {
      small: '10 किलो देग (स्टैंडर्ड)',
      medium: '20 किलो देग (परिवार / समुदाय)',
      large: '40 किलो देग (विशाल लंगर)',
    },
    degQuantityLabel: 'देग की संख्या',
    degUnitSingular: 'देग',
    degUnitPlural: 'देग',
    distributionLabel: 'नियाज़ / लंगर वितरण प्राथमिकता',
    distributions: {
      needy_ajmer: 'अजमेर शरीफ में ज़ायरीन, गरीबों व जरूरतमंदों में वितरण',
      madrasa_orphanage: 'मदरसा / अनाथालय के विद्यार्थियों एवं जरूरतमंद परिवारों में वितरण',
      family_and_needy: 'परिवार / आयोजन के साथ साझा कर शेष जरूरतमंदों में वितरण',
    },
    selectTierHeading: 'प्रायोजन पैकेज चुनें',
    fullSponsorshipTab: 'पूर्ण देग पैकेज',
    partialShareTab: 'आंशिक / स्वेच्छा योगदान',
    recommendedLabel: 'सबसे लोकप्रिय',
    royalPrepLabel: 'भव्य शाही नियाज़',
    grandLangarLabel: 'विशाल लंगर पैकेज',
    servingApprox: 'लगभग',
    peopleUnit: 'लोगों के लिए',
    customAmountLabel: 'अपनी योगदान राशि दर्ज करें (₹)',
    customAmountPlaceholder: 'जैसे 21000',
    estimatedMealsNote: 'लगभग {count} श्रद्धालुओं को पवित्र तबर्रुक प्राप्त होगा (₹15 प्रति व्यक्ति)',
    ceremonyDetailsHeading: 'नियाज़ एवं दुआ विवरण',
    occasionLabel: 'उद्देश्य / नियत',
    occasions: {
      mannat: 'मन्नत पूर्ण होने पर (मन्नती देग)',
      shukrana: 'शुक्राना एवं आभार',
      esal: 'ईसाल-ए-सवाब (दिवंगत परिजनों की स्मृति में)',
      urs: 'उर्स / छठी शरीफ की नियाज़',
      wellbeing: 'परिवार की सुख-समृद्धि एवं बरकत',
      other: 'अन्य विशेष अवसर',
    },
    preferredDateLabel: 'देग तैयारी की पसंदीदा तिथि',
    flexibleDateLabel: 'लचीली तिथि — अगली शुभ उपलब्ध तिथि तय करें',
    flexibleDateValue: 'अगली उपलब्ध शुभ तिथि',
    duaNamesLabel: 'विशेष दुआ एवं फातिहा के लिए नाम',
    duaNamesPlaceholder: 'परिवार के सदस्यों या मरहूम का नाम लिखें जिनके नाम पर दुआ करनी है...',
    duaNamesHint: 'नियाज़ वितरण से पहले इन नामों पर विशेष फातिहा और दुआ की जाएगी।',
    mediaProofLabel: 'व्हाट्सऐप पर देग तैयारी की फोटो और वीडियो प्राप्त करें',
    mediaProofDesc: 'आपको अपनी प्रायोजित देग की तैयारी और नियाज़ वितरण की फोटो और वीडियो मिल जाएँगी।',
    continueToSponsorBtn: 'प्रायोजक विवरण की ओर बढ़ें',
    sponsorDetailsHeading: 'प्रायोजक की जानकारी',
    fullNameLabel: 'पूरा नाम',
    fullNamePlaceholder: 'अपना पूरा नाम दर्ज करें',
    mobileLabel: 'मोबाइल / व्हाट्सऐप नंबर',
    mobilePlaceholder: '10 अंकों का व्हाट्सऐप नंबर',
    emailLabel: 'ईमेल पता',
    emailPlaceholder: 'you@example.com',
    countryLabel: 'देश',
    cityLabel: 'शहर',
    cityPlaceholder: 'अपना शहर चुनें या लिखें',
    panLabel: 'पैन नंबर (वैकल्पिक)',
    panPlaceholder: 'ABCDE1234F',
    require80gLabel: '',
    specialNotesLabel: 'खादिम कार्यालय के लिए विशेष निर्देश (वैकल्पिक)',
    specialNotesPlaceholder: 'समय, मेवे या समन्वय से जुड़ा कोई विशेष नोट लिखें...',
    backBtn: 'पीछे',
    continueToPaymentBtn: 'भुगतान और पुष्टि की ओर बढ़ें',
    validatingText: 'विवरण सत्यापित किया जा रहा है...',
    paymentHeading: 'देग प्रायोजन पूर्ण करें',
    paymentIntro:
      'पूर्ण देग के लिए बैंक ट्रांसफर (NEFT / RTGS) सबसे उपयुक्त है, या UPI QR से भुगतान करें, या सीधे अजमेर शरीफ कार्यालय डेस्क से तिथि तय करके स्लॉट आरक्षित करें।',
    tabBank: 'बैंक ट्रांसफर (RTGS / NEFT)',
    tabUpi: 'UPI क्यूआर / ऐप',
    tabCoordinate: 'ऑफिस डेस्क पर बुकिंग आरक्षित करें',
    bankRecommendedNote:
      'पूर्ण देग राशि (₹1,50,000 – ₹5,25,000) के लिए बैंक ट्रांसफर (NEFT/RTGS) बिना किसी सीमा के सबसे सुरक्षित है।',
    accountHolderLabel: 'खाताधारक का नाम',
    bankNameLabel: 'बैंक का नाम',
    accountNumberLabel: 'खाता संख्या',
    ifscLabel: 'IFSC कोड',
    accountTypeLabel: 'खाते का प्रकार',
    copyBtn: 'कॉपी करें',
    copiedBtn: 'कॉपी हुआ',
    upiLimitNote:
      'नोट: अधिकांश बैंकों में UPI की दैनिक सीमा ₹1,00,000 होती है। पूर्ण देग राशि के लिए बैंक ट्रांसफर (NEFT/RTGS) का उपयोग करें।',
    upiIdLabel: 'आधिकारिक UPI आईडी',
    payeeNameLabel: 'प्राप्तकर्ता का नाम',
    openUpiAppBtn: 'UPI ऐप खोलें',
    utrLabel: 'ट्रांजैक्शन / UTR संदर्भ संख्या',
    utrPlaceholder: '12 अंकों का UTR / RTGS संदर्भ नंबर दर्ज करें',
    utrHint: 'भुगतान पूरा करने के बाद अपनी आधिकारिक देग बुकिंग स्लिप पाने के लिए UTR नंबर दर्ज करें।',
    confirmBookingBtn: 'बुकिंग सबमिट करें और स्लिप पाएं',
    submittingText: 'बुकिंग दर्ज की जा रही है...',
    coordinateTitle: 'सीधा अजमेर शरीफ समन्वय डेस्क',
    coordinateDesc:
      'यदि आप भुगतान से पहले तिथि की उपलब्धता, सामग्री या अंतरराष्ट्रीय ट्रांसफर की जानकारी लेना चाहते हैं, तो अभी अपना देग स्लॉट आरक्षित करें और सीधे हमारे कार्यालय से जुड़ें।',
    coordinateSteps: [
      'आपकी चुनी गई देग, पैकेज, पसंदीदा तिथि और दुआ के नाम तुरंत दर्ज हो जाते हैं।',
      'आपके रिकॉर्ड के लिए आधिकारिक बुकिंग संदर्भ संख्या और प्रिंट करने योग्य स्लिप बनती है।',
      'एक क्लिक में पूरी बुकिंग स्लिप अजमेर शरीफ व्हाट्सऐप डेस्क पर भेजकर तिथि की पुष्टि प्राप्त करें।',
    ],
    reserveViaDeskBtn: 'बुकिंग स्लॉट आरक्षित करें व स्लिप बनाएं',
    summaryHeading: 'प्रायोजन सारांश',
    summaryDegLabel: 'चुनी गई देग',
    summaryDishLabel: 'चुना गया मेन्यू',
    summarySizeQtyLabel: 'आकार व संख्या',
    summaryDistributionLabel: 'वितरण माध्यम',
    summaryPackageLabel: 'नियाज़ पैकेज',
    summaryAmountLabel: 'कुल प्रायोजन राशि',
    summaryDevoteesLabel: 'अनुमानित वितरण',
    summaryOccasionLabel: 'उद्देश्य / नियत',
    summaryDateLabel: 'पसंदीदा तिथि',
    summaryDuaLabel: 'दुआ / फातिहा के नाम',
    notSpecified: 'पुष्टि हेतु',
    includedHeading: 'तैयारी में सम्मिलित',
    includedItems: [
      '100% शुद्ध शाकाहारी केसरिया मीठे चावल (ज़र्दा नियाज़)',
      'उत्तम बासमती चावल, शुद्ध देसी घी, कश्मीरी केसर व सूखे मेवे',
      'लकड़ी की आंच पर पारंपरिक 10–12 घंटे की तैयारी और सेवा',
      'हजारों श्रद्धालुओं एवं जरूरतमंदों में तबर्रुक का वितरण',
      'आपके परिवार के नाम पर विशेष फातिहा और दुआ',
    ],
    nonVegIncludedItems: [
      '100% ताज़ा ज़बीहा हलाल मीट और उत्तम लंबे दाने वाले बासमती चावल',
      'पारंपरिक अजमेरी मसाले, शुद्ध घी/तेल एवं स्वच्छ देग तैयारी',
      'समर्पित हलाल लंगर रसोई में तैयारी (दरगाह की शाकाहारी देगों से अलग)',
      'ज़ायरीन, गरीब परिवारों, मदरसे या चुने गए स्थान पर सुव्यवस्थित वितरण',
      'वितरण से पूर्व आपके परिवार के नाम पर विशेष फातिहा और दुआ',
    ],
    normalVegIncludedItems: [
      '100% शुद्ध शाकाहारी सामग्री और उत्तम लंबे दाने वाले बासमती चावल',
      'शुद्ध देसी घी/तेल, कश्मीरी केसर, सूखे मेवे एवं पारंपरिक मसाले',
      'अजमेर शरीफ की स्वच्छ सामुदायिक लंगर रसोई में ताज़ा तैयारी',
      'ज़ायरीन, गरीब परिवारों, मदरसे या चुने गए स्थान पर सुव्यवस्थित वितरण',
      'वितरण से पूर्व आपके परिवार के नाम पर विशेष फातिहा और दुआ',
    ],
    nonVegEstimatedMealsNote:
      'लगभग {count} लोगों को ताज़ा पका हलाल नॉन-वेज लंगर भोजन प्राप्त होगा',
    normalVegEstimatedMealsNote:
      'लगभग {count} लोगों को ताज़ा पका 100% शुद्ध शाकाहारी लंगर भोजन प्राप्त होगा',
    nonVegBankNote:
      'बड़ी या एक से अधिक देग बुकिंग के लिए बैंक ट्रांसफर (NEFT/RTGS) या त्वरित भुगतान हेतु UPI QR का उपयोग करें।',
    helplineHeading: 'देग बुकिंग में सहायता चाहिए?',
    helplineSub: 'मौलाई ग्रोह फाउंडेशन कार्यालय, अजमेर शरीफ से सीधे बात करें।',
    callDeskBtn: 'कॉल करें +91 9680872049',
    whatsappDeskBtn: 'व्हाट्सऐप डेस्क',
    receiptStatusPending: 'भुगतान सत्यापन प्रक्रिया में',
    receiptStatusReserved: 'बुकिंग अनुरोध आरक्षित',
    receiptTitle: 'मन्नती देग बुकिंग दर्ज हो गई',
    receiptSubtitle:
      'हज़रत ख्वाजा गरीब नवाज़ (अ.स.) आपकी इस पाक भेंट को स्वीकार करें, {name}। कृपया नीचे अपनी आधिकारिक देग बुकिंग स्लिप सुरक्षित रखें।',
    bookingRefLabel: 'बुकिंग संदर्भ संख्या',
    txnRefLabel: 'ट्रांजैक्शन / UTR आईडी',
    sponsorNameLabel: 'प्रायोजक का नाम',
    locationLabel: 'स्थान',
    paymentModeLabel: 'बुकिंग माध्यम',
    modeBank: 'बैंक ट्रांसफर (NEFT/RTGS)',
    modeUpi: 'UPI ट्रांसफर',
    modeDesk: 'अजमेर डेस्क बुकिंग अनुरोध',
    downloadSlipBtn: 'आधिकारिक देग स्लिप डाउनलोड करें',
    sendWhatsappBtn: 'व्हाट्सऐप डेस्क पर पुष्टि करें',
    newBookingBtn: 'अन्य देग बुक करें',
    errAmount: 'कृपया पैकेज चुनें या मान्य राशि दर्ज करें (न्यूनतम ₹150)।',
    errRequired: 'यह फ़ील्ड आवश्यक है।',
    errInvalidName: 'कृपया मान्य पूरा नाम दर्ज करें।',
    errInvalidEmail: 'कृपया मान्य ईमेल पता दर्ज करें।',
    errDisposableEmail: 'अस्थायी ईमेल पते स्वीकार नहीं किए जाते।',
    errEmailTypo: 'क्या आपका मतलब {suggestion} था?',
    errNonDigits: 'कृपया केवल अंक दर्ज करें।',
    errInvalidIndianMobile: '6–9 से शुरू होने वाला मान्य 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।',
    errInvalidMobileLength: 'चयनित देश के लिए मान्य मोबाइल नंबर दर्ज करें।',
    errFakeMobilePattern: 'कृपया वास्तविक सक्रिय मोबाइल नंबर दर्ज करें।',
    errInvalidLocation: 'कृपया देश या शहर का मान्य नाम दर्ज करें।',
    errInvalidPan: 'मान्य 10 अक्षरों का PAN दर्ज करें (उदा. ABCDE1234F)।',
    errPanRequired80G: 'मान्य 10 अक्षरों का PAN दर्ज करें (उदा. ABCDE1234F)।',
    errFillFields: 'आगे बढ़ने के लिए चिह्नित फ़ील्ड सही करें।',
    errUtrRequired: 'कृपया मान्य UTR / संदर्भ संख्या दर्ज करें (कम से कम 6 अक्षर)।',
    didYouMean: 'उपयोग करें',
    kgUnit: 'किलो',
    footerOrgName: 'मौलाई ग्रोह फाउंडेशन · अजमेर शरीफ',
    shahiAdminDashboardLink: 'शाही देग एडमिन डैशबोर्ड',
    slipOrgTitle: 'मौलाई ग्रोह फाउंडेशन',
    slipOrgSub: 'खादिम-ए-खास के आध्यात्मिक मार्गदर्शन में · अजमेर शरीफ, राजस्थान, भारत',
    slipRecordedOnLabel: 'दर्ज होने का समय',
    slipContactLabel: 'संपर्क / व्हाट्सऐप',
    slipEmailLabel: 'ईमेल',
    slipMediaProofLabel: 'व्हाट्सऐप फोटो / वीडियो अपडेट',
    slipRequested: 'अनुरोधित',
    slipNotRequested: 'अनुरोधित नहीं',
    slipPanLabel: 'पैन नंबर',
    slipSpecialNotesLabel: 'विशेष निर्देश',
    slipHelplineLabel: 'अजमेर शरीफ हेल्पलाइन',
    slipBankLabel: 'बैंक',
  },
  ro: {
    backToDegs: 'Shahi Degon Par Wapas Jayein',
    kickerLocation: 'Dargah Ajmer Sharif',
    kickerTradition: 'Mannati Deg Sponsorship',
    kickerVeg: '100% Pure Veg Niyaz',
    kickerNonVeg: '100% Zabiha Halal Non-Veg Langar',
    kickerNormalVeg: '100% Pure Veg Langar Deg',
    pageTitle: 'Shahi aur Normal Deg Booking Form',
    pageSubtitle:
      'Dargah Ajmer Sharif mein tareekhi vegetarian Bari Deg ya Chhoti Deg book karein, ya Maulai Growh Foundation ke community Langar kitchen mein taaza Normal Deg (Pure Veg ya Halal Non-Veg) ki booking karayein.',
    step1Label: '01. Deg aur Niyaz',
    step2Label: '02. Sponsor Tafseel',
    step3Label: '03. Payment aur Booking',
    chooseDegHeading: 'Deg Ki Qism Chunein',
    vegBadge: '100% Veg · Dargah Ki Deg',
    nonVegBadge: 'Veg aur Halal Non-Veg · Langar Kitchen',
    normalVegTab: '100% Pure Veg',
    normalNonVegTab: 'Halal Non-Veg',
    bariDegName: 'Bari Deg (Shahi Deg)',
    bariDegSub: 'Gunjayish: 4,800 kg Niyaz · Ghera: 37 ft',
    bariDegMeta: 'Badshah Akbar ki taraf se pesh (1567 Eesvi)',
    bariDegHistory: 'Ek tayyari mein 15,000 se 35,000 zaireen ke liye Tabarruk',
    chhotiDegName: 'Chhoti Deg',
    chhotiDegSub: 'Gunjayish: 2,400 kg Niyaz · Ghera: 22 ft',
    chhotiDegMeta: 'Badshah Jahangir ki taraf se pesh (1613 Eesvi)',
    chhotiDegHistory: 'Ek tayyari mein 10,000 se 25,000 zaireen ke liye Tabarruk',
    nonVegDegName: 'Normal Deg (Veg & Non-Veg Langar)',
    normalVegDegName: 'Normal Deg — Pure Veg Langar',
    normalNonVegDegName: 'Normal Deg — Halal Non-Veg Langar',
    nonVegDegSub: 'Sizes: 10 kg, 20 kg aur 40 kg Chawal Deg · Veg ya Halal Non-Veg',
    nonVegDegMeta: 'Khaas Community Langar Kitchen · Ajmer Sharif',
    nonVegDegHistory:
      'Pure Veg (Tahari, Aalu Pulao, Daal Chawal aur Meethe mein Kheer) ya Halal Non-Veg (Mutton Biryani, Korma, Mutton Nahari, Shahi Haleem, Chicken Biryani) — har Deg mein 100 se 450+ logon ke liye',
    nonVegKitchenNote:
      'Yeh Deg Dargah Sharif ki tareekhi vegetarian Degon se alag, humare khaas Halal community Langar kitchen mein 100% Zabiha Halal gosht aur puri safayi ke saath tayyar ki jati hai.',
    normalVegKitchenNote:
      'Yeh Deg Ajmer Sharif mein humare saaf-suthre community Langar kitchen mein 100% pure veg saaman, umda Basmati chawal aur khaalis ghee ke saath taaza tayyar ki jati hai.',
    nonVegDishHeading: 'Veg ya Non-Veg Menu Chunein',
    nonVegDishes: {
      mutton_biryani: {
        name: 'Mutton Biryani / Yakhni Pulao',
        desc: 'Riwayati Ajmeri Basmati Deg, taaza Halal mutton aur khushbudar khade masalon ke saath',
      },
      mutton_korma: {
        name: 'Mutton Korma aur Tandoori Roti',
        desc: 'Dheemi aanch par paka shahi Halal mutton korma, taaza roti ya naan ke saath',
      },
      mutton_nahari: {
        name: 'Mutton Nahari aur Tandoori Roti',
        desc: 'Dheemi aanch par paki riwayati Ajmeri Halal Mutton Nahari, taaza roti ya naan ke saath',
      },
      mutton_haleem: {
        name: 'Shahi Haleem (Mutton / Daleem)',
        desc: 'Khaalis desi ghee, Halal mutton, gehun aur daalon se dheemi aanch par tayyar lazeez Shahi Haleem',
      },
      chicken_biryani: {
        name: 'Chicken Biryani / Pulao',
        desc: 'Umda lambe daane wale Basmati chawal aur taaza Halal chicken ki khushbudar Deg',
      },
      custom_menu: {
        name: 'Apni Marzi Ka Non-Veg Menu',
        desc: 'Gosht-chawal ka hisaab ya apni pasand ki dish humare Ajmer desk ke saath tay karein',
      },
      veg_tahari: {
        name: 'Tahari (Veg Masaledar Chawal)',
        desc: 'Taaza mausami sabziyon, umda Basmati chawal aur khade masalon se bani Ajmeri Tahari',
      },
      veg_aalu_pulao: {
        name: 'Aalu Pulao',
        desc: 'Khushbudar Basmati chawal, masaledar aalu aur khaalis desi ghee se bana Aalu Pulao',
      },
      veg_daal_chawal: {
        name: 'Daal Chawal (Pure Veg Langar)',
        desc: 'Khaalis desi ghee ke tadke wali lazeez Daal aur khushbudar Basmati chawal ka mukammal Langar',
      },
      veg_kheer: {
        name: 'Shahi Kheer (Meetha)',
        desc: 'Gaadhe doodh, Basmati chawal, zafran, elaichi aur dry fruits se tayyar lazeez Shahi Kheer',
      },
      veg_custom: {
        name: 'Apni Marzi Ka Pure Veg Menu',
        desc: 'Apni pasand ki vegetarian dish ya dry-fruit upgrade humare Ajmer desk ke saath tay karein',
      },
    },
    nonVegSizes: {
      small: '10 kg Deg (Standard)',
      medium: '20 kg Deg (Family / Community)',
      large: '40 kg Deg (Bada Langar)',
    },
    degQuantityLabel: 'Degon Ki Tadaad',
    degUnitSingular: 'Deg',
    degUnitPlural: 'Degein',
    distributionLabel: 'Niyaz / Langar Taqseem Ki Pasand',
    distributions: {
      needy_ajmer: 'Ajmer Sharif mein Zaireen, Ghareebon aur Zarooratmandon mein taqseem',
      madrasa_orphanage: 'Madrasa / Yateemkhana ke bachon aur zarooratmand khandanon mein taqseem',
      family_and_needy: 'Apne parivar / mehfil mein pesh aur baqi zarooratmandon mein taqseem',
    },
    selectTierHeading: 'Sponsorship Package Chunein',
    fullSponsorshipTab: 'Puri Deg Ke Packages',
    partialShareTab: 'Hissa / Apni Marzi Ki Raqam',
    recommendedLabel: 'Sabse Zyada Pasandida',
    royalPrepLabel: 'Shahi Niyaz Package',
    grandLangarLabel: 'Bada Langar Package',
    servingApprox: 'Taqreeban',
    peopleUnit: 'logon ke liye',
    customAmountLabel: 'Apne Taawun Ki Raqam Likhein (INR)',
    customAmountPlaceholder: 'Jaise: 21000',
    estimatedMealsNote: 'Taqreeban {count} zaireen ko mubarak Tabarruk milega (₹15 har fard par)',
    ceremonyDetailsHeading: 'Niyaz aur Dua Ki Tafseel',
    occasionLabel: 'Niyyat / Maqsad',
    occasions: {
      mannat: 'Mannat (Mannat Puri Hone Par)',
      shukrana: 'Shukrana (Shukrguzari Ke Liye)',
      esal: 'Esal-e-Sawab (Marhoomeen Ki Yaad Mein)',
      urs: 'Urs / Chhatti Sharif Ki Niyaz',
      wellbeing: 'Ghar Walon Ki Khair-o-Barkat aur Sehat',
      other: 'Koi Aur Khaas Mauqa',
    },
    preferredDateLabel: 'Deg Pakwane Ki Pasandida Tareekh',
    flexibleDateLabel: 'Koi bhi mubarak tareekh — agle munasib din rakh dein',
    flexibleDateValue: 'Agli Dastiyab Mubarak Tareekh',
    duaNamesLabel: 'Khaas Dua aur Fatiha Ke Liye Naam',
    duaNamesPlaceholder: 'Ghar walon ya Marhoomeen ke naam likhein jin ke liye Dua karwani ho...',
    duaNamesHint: 'Taqseem se pehle humare Khadim-e-Khas in naamon par khaas Fatiha aur Dua farmaenge.',
    mediaProofLabel: 'WhatsApp Par Deg Ki Tayyari Ke Photos aur Video Paayein',
    mediaProofDesc: 'Aap ko aap ki sponsor ki gayi Deg ki pakayi aur Niyaz taqseem ke photos aur videos milenge.',
    continueToSponsorBtn: 'Sponsor Ki Tafseel Par Badhein',
    sponsorDetailsHeading: 'Sponsor Ki Jankari',
    fullNameLabel: 'Pura Naam',
    fullNamePlaceholder: 'Apna pura naam likhein',
    mobileLabel: 'Mobile / WhatsApp Number',
    mobilePlaceholder: '10-digit WhatsApp number',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@example.com',
    countryLabel: 'Mulk (Country)',
    cityLabel: 'Shehar (City)',
    cityPlaceholder: 'Apna shehar chunein ya likhein',
    panLabel: 'PAN Number (Optional)',
    panPlaceholder: 'ABCDE1234F',
    require80gLabel: '',
    specialNotesLabel: 'Khadim Office Ke Liye Khaas Hidayat (Optional)',
    specialNotesPlaceholder: 'Waqt, dry-fruit ki pasand ya koi aur khaas baat yahan likhein...',
    backBtn: 'Wapas',
    continueToPaymentBtn: 'Payment aur Booking Ki Taraf Badhein',
    validatingText: 'Tafseelat Check Ho Rahi Hain...',
    paymentHeading: 'Deg Sponsorship Mukammal Karein',
    paymentIntro:
      'Puri Deg ke liye Bank Transfer (NEFT / RTGS) behtareen hai, ya UPI QR se payment karein, ya seedhe humare Ajmer Sharif office desk par apna slot reserve karein.',
    tabBank: 'Bank Transfer (RTGS / NEFT)',
    tabUpi: 'UPI QR / App',
    tabCoordinate: 'Office Desk Par Reserve Karein',
    bankRecommendedNote:
      'Puri Deg sponsorship (₹1,50,000 – ₹5,25,000) ke liye Bank Transfer sabse behtar hai — ismein koi UPI limit nahi hoti.',
    accountHolderLabel: 'Account Holder',
    bankNameLabel: 'Bank Ka Naam',
    accountNumberLabel: 'Account Number',
    ifscLabel: 'IFSC Code',
    accountTypeLabel: 'Account Type',
    copyBtn: 'Copy',
    copiedBtn: 'Copy Ho Gaya',
    upiLimitNote:
      'Note: Zyadatar Indian banks mein rozana UPI limit ₹1,00,000 hoti hai. Badi raqam ke liye Bank Transfer (NEFT/RTGS) istemal karein.',
    upiIdLabel: 'Official UPI ID',
    payeeNameLabel: 'Payee Ka Naam',
    openUpiAppBtn: 'UPI Payment App Kholein',
    utrLabel: 'Transaction / UTR Reference Number',
    utrPlaceholder: '12-digit UTR / IMPS / RTGS Reference No. likhein',
    utrHint: 'Transfer karne ke baad UTR number likhein taaki aap ki official Deg Booking Slip ban sake.',
    confirmBookingBtn: 'Submit Karein aur Official Booking Slip Paayein',
    submittingText: 'Booking Darj Ho Rahi Hai...',
    coordinateTitle: 'Direct Ajmer Sharif Coordinator Desk',
    coordinateDesc:
      'Agar aap transfer se pehle tareekh confirm karna chahte hain, dry-fruit/zafran upgrade ya bidesh se transfer ki tafseel chahiye, to abhi apni booking reserve karein aur seedhe office se baat karein.',
    coordinateSteps: [
      'Aap ki chuni hui Deg, package, pasandida tareekh aur Dua ke naam foran darj ho jaate hain.',
      'Aap ke record ke liye official Reference Number aur printable booking slip ban jati hai.',
      'Ek click mein apni slip Ajmer Sharif WhatsApp desk par bhejein aur foran tareekh confirm karein.',
    ],
    reserveViaDeskBtn: 'Booking Slot Reserve Karein aur Slip Banayein',
    summaryHeading: 'Sponsorship Ka Khulasa',
    summaryDegLabel: 'Chuni Hui Deg',
    summaryDishLabel: 'Chuna Hua Menu',
    summarySizeQtyLabel: 'Size aur Tadaad',
    summaryDistributionLabel: 'Taqseem Ka Tareeqa',
    summaryPackageLabel: 'Niyaz Package',
    summaryAmountLabel: 'Kul Raqam',
    summaryDevoteesLabel: 'Andazan Taqseem',
    summaryOccasionLabel: 'Niyyat / Maqsad',
    summaryDateLabel: 'Pasandida Tareekh',
    summaryDuaLabel: 'Dua / Fatiha Ke Naam',
    notSpecified: 'Confirm hona baqi',
    includedHeading: 'Tayyari Mein Shamil Cheezein',
    includedItems: [
      '100% Pure Vegetarian Zafrani Meethe Chawal (Zarda Niyaz)',
      'Behtareen Basmati Chawal, Khaalis Desi Ghee, Kashmiri Zafran aur Dry Fruits',
      'Lakdi ki aag par riwayati 10–12 ghante ki pakayi aur khidmatgaar amla',
      'Hazaron zaireen mein Tabarruk ke taur par mubarak taqseem',
      'Aap ke ghar walon ke naam par khaas Fatiha aur Dua',
    ],
    nonVegIncludedItems: [
      '100% Taaza Zabiha Halal Gosht aur Umda Lambe Daane Wale Basmati Chawal',
      'Riwayati Ajmeri Masale, Desi Ghee/Oil aur Saaf-Suthri Deg Pakayi',
      'Khaas Halal Langar Kitchen mein tayyari (Dargah ki Veg Degon se bilkul alag)',
      'Zarooratmand khandanon, zaireen ya chuni hui jagah par munazzam taqseem',
      'Taqseem se pehle aap ke ghar walon ke naam par khaas Fatiha aur Dua',
    ],
    normalVegIncludedItems: [
      '100% Pure Vegetarian Saaman aur Umda Lambe Daane Wale Basmati Chawal',
      'Khaalis Desi Ghee/Oil, Kashmiri Zafran, Dry Fruits aur Riwayati Masale',
      'Ajmer Sharif mein humare saaf-suthre Community Langar Kitchen mein taaza pakayi',
      'Zarooratmand khandanon, zaireen ya chuni hui jagah par munazzam taqseem',
      'Taqseem se pehle aap ke ghar walon ke naam par khaas Fatiha aur Dua',
    ],
    nonVegEstimatedMealsNote:
      'Taqreeban {count} logon ko taaza paka hua Halal Non-Veg Langar milega',
    normalVegEstimatedMealsNote:
      'Taqreeban {count} logon ko taaza paka hua 100% Pure Veg Langar milega',
    nonVegBankNote:
      'Badi ya ek se zyada Deg booking ke liye NEFT / IMPS / RTGS Bank Transfer istemal karein, ya foran payment ke liye UPI QR chunein.',
    helplineHeading: 'Deg Booking Mein Madad Chahiye?',
    helplineSub: 'Maulai Growh Foundation Office, Ajmer Sharif se seedhe baat karein.',
    callDeskBtn: 'Call Karein +91 9680872049',
    whatsappDeskBtn: 'WhatsApp Desk',
    receiptStatusPending: 'Payment Tasdeeq Baqi Hai',
    receiptStatusReserved: 'Booking Request Reserve Ho Gayi',
    receiptTitle: 'Mannati Deg Booking Darj Ho Gayi',
    receiptSubtitle:
      'Allah Taala Hazrat Khwaja Garib Nawaz (A.S.) ke sadqe aap ki is nek peshkash ko qabool farmaye, {name}. Neeche apni official Deg Sponsorship Slip save kar lein.',
    bookingRefLabel: 'Booking Reference No.',
    txnRefLabel: 'Transaction / UTR ID',
    sponsorNameLabel: 'Sponsor Ka Naam',
    locationLabel: 'Shehar / Mulk',
    paymentModeLabel: 'Booking Ka Tareeqa',
    modeBank: 'Bank Transfer (NEFT/RTGS)',
    modeUpi: 'UPI Transfer',
    modeDesk: 'Direct Ajmer Desk Reservation',
    downloadSlipBtn: 'Official Deg Slip Download Karein',
    sendWhatsappBtn: 'WhatsApp Desk Par Confirm Karein',
    newBookingBtn: 'Ek Aur Deg Book Karein',
    errAmount: 'Meherbani kar ke package chunein ya sahi raqam likhein (kam se kam ₹150).',
    errRequired: 'Yeh khana bharna zaroori hai.',
    errInvalidName: 'Meherbani kar ke sahi pura naam likhein (kam se kam 2 letters).',
    errInvalidEmail: 'Meherbani kar ke sahi email address likhein.',
    errDisposableEmail: 'Temporary ya nakli email addresses qabool nahi kiye jaate.',
    errEmailTypo: 'Kya aap ka matlab {suggestion} tha?',
    errNonDigits: 'Meherbani kar ke sirf numbers likhein.',
    errInvalidIndianMobile: '6–9 se shuru hone wala sahi 10-digit Indian mobile number likhein.',
    errInvalidMobileLength: 'Chune gaye mulk ke hisaab se sahi mobile number likhein.',
    errFakeMobilePattern: 'Meherbani kar ke apna asli active mobile number likhein.',
    errInvalidLocation: 'Meherbani kar ke mulk ya shehar ka sahi naam likhein.',
    errInvalidPan: 'Sahi 10-character PAN likhein (jaise: ABCDE1234F).',
    errPanRequired80G: 'Sahi 10-character PAN likhein (jaise: ABCDE1234F).',
    errFillFields: 'Aage badhne ke liye nishan lage khanon ko sahi karein.',
    errUtrRequired: 'Meherbani kar ke sahi UTR / Transaction Reference number likhein (kam se kam 6 characters).',
    didYouMean: 'Istemal karein',
    kgUnit: 'kg',
    footerOrgName: 'Maulai Growh Foundation · Ajmer Sharif',
    shahiAdminDashboardLink: 'Shahi Deg Admin Dashboard',
    slipOrgTitle: 'Maulai Growh Foundation',
    slipOrgSub: 'Khadim-e-Khas Ki Ruhani Sarparasti Mein · Ajmer Sharif, Rajasthan, India',
    slipRecordedOnLabel: 'Darj Hone Ka Waqt',
    slipContactLabel: 'Contact / WhatsApp',
    slipEmailLabel: 'Email',
    slipMediaProofLabel: 'WhatsApp Photo/Video Proof',
    slipRequested: 'Darkhwast Ki Gayi',
    slipNotRequested: 'Darkhwast Nahi Ki Gayi',
    slipPanLabel: 'PAN Number',
    slipSpecialNotesLabel: 'Khaas Hidayat',
    slipHelplineLabel: 'Ajmer Sharif Helpline',
    slipBankLabel: 'Bank',
  },
};
