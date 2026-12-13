import type { Language } from "../context/LanguageContext";

export type GuideCategory = "ziarat" | "khwaja" | "deg" | "langar" | "khuddam";

export interface GuideFact {
  label: string;
  value: string;
}

export interface GuideChapter {
  id: string;
  indexLabel: string;
  heading: string;
  paragraphs: string[];
  keyPoints?: string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideCta {
  label: string;
  to: string;
  external?: boolean;
}

export interface GuideLocalizedContent {
  kicker: string;
  title: string;
  subtitle: string;
  summary: string;
  readingTime: string;
  imageAlt: string;
  imageCaption: string;
  utilityFacts: GuideFact[];
  chapters: GuideChapter[];
  pullQuote: {
    text: string;
    attribution: string;
  };
  faqs: GuideFaq[];
  primaryCta: GuideCta;
  secondaryCta: GuideCta;
}

export interface AjmerGuideDefinition {
  slug: string;
  orderNumber: string;
  category: GuideCategory;
  image: string;
  accentCrimson?: boolean;
  en: GuideLocalizedContent;
  hi: GuideLocalizedContent;
  ur: GuideLocalizedContent;
}

export interface GuidesHubCopy {
  kicker: string;
  title: string;
  subtitle: string;
  utilityLocationLabel: string;
  utilityLocationValue: string;
  utilityHelplineLabel: string;
  utilityHelplineValue: string;
  utilityFocusLabel: string;
  utilityFocusValue: string;
  filterAll: string;
  filterZiarat: string;
  filterKhwaja: string;
  filterDeg: string;
  filterLangar: string;
  filterKhuddam: string;
  featuredLabel: string;
  readGuideLabel: string;
  archiveHeading: string;
  tableOfContentsLabel: string;
  faqHeading: string;
  faqSubheading: string;
  assistanceTitle: string;
  assistanceDesc: string;
  whatsappCta: string;
  relatedGuidesLabel: string;
  allGuidesBackLabel: string;
  quickFactsHeading: string;
}

export const GUIDES_HUB_COPY: Record<"en" | "hi" | "ur", GuidesHubCopy> = {
  en: {
    kicker: "Ajmer Sharif Editorial Archive · Maulai Growh Foundation",
    title: "Ajmer Sharif Dargah & Khwaja Garib Nawaz Guides",
    subtitle:
      "Authoritative visitor guides, historical monographs, and service handbooks for Zaireen seeking authentic guidance on Ajmer Sharif Dargah timings, Khwaja Saab Urs, Bari & Chhoti Deg Niyaz, Hussaini Langar, and Khuddam-e-Khwaja.",
    utilityLocationLabel: "Markaz Location",
    utilityLocationValue: "Hotel Khwaja Mahal, Langar Khana Street, Ajmer 305001",
    utilityHelplineLabel: "Official Desk",
    utilityHelplineValue: "+91 96808 72049",
    utilityFocusLabel: "Coverage",
    utilityFocusValue: "5 Verified Ajmer Sharif Guides",
    filterAll: "All Guides",
    filterZiarat: "Dargah & Ziarat",
    filterKhwaja: "Khwaja Saab & Urs",
    filterDeg: "Bari & Chhoti Deg",
    filterLangar: "Langar & Niyaz",
    filterKhuddam: "Khuddam & Contact",
    featuredLabel: "Featured Monograph",
    readGuideLabel: "Read Full Guide",
    archiveHeading: "Complete Ajmer Sharif Reference Library",
    tableOfContentsLabel: "In This Guide",
    faqHeading: "Frequently Asked Questions",
    faqSubheading: "Clear, verified answers for devotees and Zaireen visiting or connecting with Ajmer Sharif.",
    assistanceTitle: "Ajmer Sharif Markaz Assistance",
    assistanceDesc:
      "Need personal guidance for Ziarat, Dua, Shahi Deg Niyaz, or Hussaini Langar? Connect directly with our verified Ajmer Sharif office.",
    whatsappCta: "WhatsApp Ajmer Desk",
    relatedGuidesLabel: "Continue Exploring",
    allGuidesBackLabel: "All Ajmer Sharif Guides",
    quickFactsHeading: "Essential Facts at a Glance",
  },
  hi: {
    kicker: "अजमेर शरीफ़ मार्गदर्शिका संग्रह · मौलाई ग्रोह फ़ाउंडेशन",
    title: "अजमेर शरीफ़ दरगाह और ख्वाजा ग़रीब नवाज़ गाइड",
    subtitle:
      "अजमेर शरीफ़ दरगाह ज़ियारत का समय, ख्वाजा साहब का इतिहास व उर्स, बड़ी व छोटी देग नियाज़, हुसैनी लंगर और खुद्दाम-ए-ख्वाजा से संपर्क के लिए प्रामाणिक जानकारी।",
    utilityLocationLabel: "मरकज़ पता",
    utilityLocationValue: "होटल ख्वाजा महल, लंगर खाना स्ट्रीट, अजमेर 305001",
    utilityHelplineLabel: "आधिकारिक हेल्पलाइन",
    utilityHelplineValue: "+91 96808 72049",
    utilityFocusLabel: "संदर्भ संग्रह",
    utilityFocusValue: "5 प्रामाणिक अजमेर शरीफ़ गाइड",
    filterAll: "सभी गाइड",
    filterZiarat: "दरगाह व ज़ियारत",
    filterKhwaja: "ख्वाजा साहब व उर्स",
    filterDeg: "बड़ी व छोटी देग",
    filterLangar: "लंगर व नियाज़",
    filterKhuddam: "खुद्दाम व संपर्क",
    featuredLabel: "प्रमुख मार्गदर्शिका",
    readGuideLabel: "पूरी गाइड पढ़ें",
    archiveHeading: "संपूर्ण अजमेर शरीफ़ संदर्भ पुस्तकालय",
    tableOfContentsLabel: "इस गाइड में",
    faqHeading: "अक्सर पूछे जाने वाले प्रश्न",
    faqSubheading: "अजमेर शरीफ़ आने वाले ज़ायरीन और अक़ीदतमंदों के लिए स्पष्ट व प्रामाणिक उत्तर।",
    assistanceTitle: "अजमेर शरीफ़ मरकज़ सहायता",
    assistanceDesc:
      "ज़ियारत, दुआ, शाही देग नियाज़ या हुसैनी लंगर के लिए सीधे हमारे अजमेर शरीफ़ कार्यालय से संपर्क करें।",
    whatsappCta: "व्हाट्सएप अजमेर डेस्क",
    relatedGuidesLabel: "अन्य मार्गदर्शिकाएँ",
    allGuidesBackLabel: "सभी अजमेर शरीफ़ गाइड",
    quickFactsHeading: "मुख्य जानकारी एक नज़र में",
  },
  ur: {
    kicker: "اجمیر شریف رہنمائی کتب خانہ · مولائی گروہ فاؤنڈیشن",
    title: "اجمیر شریف درگاہ اور خواجہ غریب نوازؒ رہنمائی",
    subtitle:
      "اجمیر شریف درگاہ زیارت کے اوقات، خواجہ صاحبؒ کی سوانح و عرس مبارک، بڑی و چھوٹی دیگ نیاز، حسینی لنگر اور خدامِ خواجہ سے رابطے کی مستند معلومات۔",
    utilityLocationLabel: "مرکز پتہ",
    utilityLocationValue: "ہوٹل خواجہ محل، لنگر خانہ اسٹریٹ، اجمیر 305001",
    utilityHelplineLabel: "آفیشل ہیلپ لائن",
    utilityHelplineValue: "+91 96808 72049",
    utilityFocusLabel: "رہنمائی سلسلہ",
    utilityFocusValue: "5 مستند اجمیر شریف گائیڈز",
    filterAll: "تمام گائیڈز",
    filterZiarat: "درگاہ و زیارت",
    filterKhwaja: "خواجہ صاحبؒ و عرس",
    filterDeg: "بڑی و چھوٹی دیگ",
    filterLangar: "لنگر و نیاز",
    filterKhuddam: "خدام و رابطہ",
    featuredLabel: "نمایاں رہنمائی",
    readGuideLabel: "مکمل گائیڈ پڑھیں",
    archiveHeading: "مکمل اجمیر شریف رہنمائی کتب خانہ",
    tableOfContentsLabel: "اس گائیڈ کے ابواب",
    faqHeading: "اکثر پوچھے جانے والے سوالات",
    faqSubheading: "اجمیر شریف کی زیارت اور خدمات کے متعلق زائرین کے اہم سوالات کے واضح جوابات۔",
    assistanceTitle: "اجمیر شریف مرکز رہنمائی",
    assistanceDesc:
      "زیارت، دعا، شاہی دیگ نیاز یا حسینی لنگر کی معلومات کے لیے براہِ راست ہمارے اجمیر شریف دفتر سے رابطہ کریں۔",
    whatsappCta: "واٹس ایپ اجمیر ڈیسک",
    relatedGuidesLabel: "مزید رہنمائی",
    allGuidesBackLabel: "تمام اجمیر شریف گائیڈز",
    quickFactsHeading: "اہم معلومات ایک نظر میں",
  },
};

export const AJMER_GUIDES: AjmerGuideDefinition[] = [
  {
    slug: "/ajmer-sharif-dargah-guide",
    orderNumber: "01",
    category: "ziarat",
    image: "/ajmer-new-1.jpeg",
    en: {
      kicker: "Guide 01 · Ajmer Sharif Ziarat & Timings",
      title: "Ajmer Sharif Dargah Visitor Guide: Timings, Gates, Rituals & Ziarat",
      subtitle:
        "Everything devotees need before visiting the sacred Astana of Hazrat Khwaja Moinuddin Chishti (AS) in Ajmer, Rajasthan — including summer and winter darbar timings, Roshni and Karka traditions, key gates, and travel directions.",
      summary:
        "Complete Zaireen handbook covering Ajmer Sharif Dargah opening hours, Roshni ritual, Jannati Darwaza, how to reach Ajmer Junction, and sacred etiquette (Adab).",
      readingTime: "6 min read",
      imageAlt: "Courtyard of Ajmer Sharif Dargah of Hazrat Khwaja Garib Nawaz in Rajasthan",
      imageCaption: "Fig. 1 — Sacred courtyard and spiritual atmosphere of Ajmer Sharif Dargah, Rajasthan.",
      utilityFacts: [
        { label: "Summer Timings", value: "4:00 AM – 10:00 PM (approx.)" },
        { label: "Winter Timings", value: "5:00 AM – 9:00 PM (approx.)" },
        { label: "Afternoon Closure", value: "3:00 PM – 4:00 PM (Khidmat)" },
        { label: "Nearest Station", value: "Ajmer Junction (~1.8 km)" },
      ],
      chapters: [
        {
          id: "dargah-timings",
          indexLabel: "01",
          heading: "Ajmer Sharif Dargah Timings (Summer & Winter)",
          paragraphs: [
            "The sacred shrine of Hazrat Khwaja Moinuddin Hasan Chishti (AS) — reverently known across India and the world as Ajmer Sharif Dargah or Khwaja Saab Dargah — welcomes pilgrims of every faith throughout the year. Entry is completely free.",
            "In summer months (typically April to September), the Astana Sharif opens early around 4:00 AM after Khidmat and closes around 10:00 PM following the Karka ceremony. During winter months (October to March), gates open around 5:00 AM and close near 9:00 PM. Every afternoon, the inner sanctum closes briefly between roughly 3:00 PM and 4:00 PM for traditional cleaning and Khidmat-e-Mazar.",
          ],
          keyPoints: [
            "Roshni Ritual: Held every evening roughly 15 minutes before Maghrib (sunset), when ceremonial lamps are lit inside the dome while Naqara drums sound.",
            "Karka Ceremony: Performed nightly shortly before closing, when traditional Sufi verses are recited as the inner sanctum doors are respectfully closed.",
            "Best Hours for Peaceful Ziarat: Early morning right after Fajr or late evening after Isha, when the courtyard is serene and less crowded.",
          ],
        },
        {
          id: "sacred-gates",
          indexLabel: "02",
          heading: "Iconic Gates & Landmarks Inside the Dargah Complex",
          paragraphs: [
            "Walking through Dargah Bazaar leads Zaireen to the grand Nizam Gate (Main Gate), gifted in 1915 by Mir Osman Ali Khan, the Nizam of Hyderabad. Passing through Nizam Gate brings you before the towering Shahjahani Gate and the historic Buland Darwaza, where the ceremonial flag (Jhanda) is hoisted to announce the commencement of the Annual Urs Sharif.",
            "Inside the white marble courtyard stand the two iconic cauldrons — Bari Deg and Chhoti Deg — alongside the marble Akbari Masjid, Shahjahani Masjid, Mehfil Khana (where traditional Qawwali is rendered), and the silver-railed Jannati Darwaza (Gate of Paradise), which opens on four sacred occasions each year including the Annual Urs and Eid.",
          ],
        },
        {
          id: "how-to-reach",
          indexLabel: "03",
          heading: "How to Reach Ajmer Sharif Dargah (Train, Air & Road)",
          paragraphs: [
            "Ajmer is exceptionally well connected from Delhi, Mumbai, Jaipur, Ahmedabad, Hyderabad, and Kolkata. Ajmer Junction Railway Station (AII) is barely 1.5 to 2 kilometres from Nizam Gate — a quick 10-minute auto-rickshaw or e-rickshaw ride toward Dargah Bazaar or Langar Khana Street.",
            "For air travellers, Kishangarh Airport (KQH) is about 28 km away (45 minutes by cab), while Jaipur International Airport (JAI) lies approximately 135 km away via NH-48 (around 2.5 hours by highway).",
          ],
        },
        {
          id: "ziarat-adab",
          indexLabel: "04",
          heading: "Ziarat Etiquette (Adab) & Practical Tips for Zaireen",
          paragraphs: [
            "Approaching the Astana of Khwaja Garib Nawaz (AS) calls for humility, modesty, and respect. Both men and women are requested to cover their heads before entering the Dargah premises; modest attire is encouraged, and footwear must be removed at the designated shoe stands outside Nizam Gate.",
            "Devotees traditionally offer fresh roses, jasmine flowers, and a Chadar Sharif accompanied by heartfelt Dua. Keep mobile phones silent inside the sanctum, safeguard belongings in peak Urs or Thursday (Jumerat) crowds, and coordinate with trusted hereditary Khuddam-e-Khwaja if you need guided Ziarat, Dua, or Niyaz arrangements.",
          ],
        },
      ],
      pullQuote: {
        text: "At Ajmer Sharif, every heart arrives carrying a silent prayer and departs carrying peace, humility, and the timeless hospitality of Khwaja Garib Nawaz.",
        attribution: "Maulai Growh Foundation — Ajmer Sharif Markaz",
      },
      faqs: [
        {
          question: "What are the daily opening and closing timings of Ajmer Sharif Dargah?",
          answer:
            "Ajmer Sharif Dargah generally opens around 4:00 AM to 10:00 PM in summer and 5:00 AM to 9:00 PM in winter, with a brief afternoon closure from approximately 3:00 PM to 4:00 PM for Khidmat. Entry is free for people of all faiths.",
        },
        {
          question: "When does the famous Roshni ritual take place at Ajmer Sharif?",
          answer:
            "The Roshni ceremony takes place every evening about 15 minutes before sunset (Maghrib), when ceremonial lamps are carried into the Astana Sharif accompanied by traditional drumbeats and prayers.",
        },
        {
          question: "How far is Ajmer Sharif Dargah from Ajmer Railway Station?",
          answer:
            "Ajmer Sharif Dargah is approximately 1.8 km from Ajmer Junction Railway Station (AII). Auto-rickshaws and e-rickshaws take about 10 minutes to reach Dargah Bazaar and Langar Khana Street.",
        },
        {
          question: "Can people of all religions visit Ajmer Sharif Dargah?",
          answer:
            "Yes. Following Hazrat Khwaja Garib Nawaz's universal message of love towards all and malice towards none, Ajmer Sharif Dargah welcomes devotees of every religion, community, and background.",
        },
        {
          question: "When does Jannati Darwaza open in Ajmer Sharif?",
          answer:
            "The silver Jannati Darwaza opens four times a year: during the Annual Urs Sharif of Khwaja Garib Nawaz (1st to 6th Rajab), on Eid-ul-Fitr, on Eid-ul-Adha, and during the Urs of Hazrat Khwaja Qutbuddin Bakhtiyar Kaki (RA).",
        },
      ],
      primaryCta: { label: "Contact Ajmer Sharif Desk", to: "/contact" },
      secondaryCta: { label: "Explore Deg & Niyaz", to: "/bari-deg-chhoti-deg-ajmer" },
    },
    hi: {
      kicker: "गाइड 01 · अजमेर शरीफ़ ज़ियारत और समय",
      title: "अजमेर शरीफ़ दरगाह गाइड: समय, दरवाज़े, रस्में और ज़ियारत",
      subtitle:
        "हज़रत ख्वाजा मोइनुद्दीन चिश्ती (अ.स.) की बारगाह अजमेर शरीफ़ आने वाले ज़ायरीन के लिए गर्मी व सर्दी के समय, रोशनी रस्म, जन्नती दरवाज़ा और पहुंचने की पूरी जानकारी।",
      summary:
        "अजमेर शरीफ़ दरगाह खुलने-बंद होने का समय, रोशनी व कर्का रस्म, रेलवे स्टेशन से दूरी और ज़ियारत के अदब की संपूर्ण मार्गदर्शिका।",
      readingTime: "6 मिनट पठन",
      imageAlt: "अजमेर शरीफ़ दरगाह का पवित्र आंगन, राजस्थान",
      imageCaption: "चित्र 1 — अजमेर शरीफ़ दरगाह, राजस्थान का पावन आंगन और रूहानी माहौल।",
      utilityFacts: [
        { label: "गर्मी का समय", value: "सुबह 4:00 – रात 10:00 (लगभग)" },
        { label: "सर्दी का समय", value: "सुबह 5:00 – रात 9:00 (लगभग)" },
        { label: "दोपहर खिदमत बंद", value: "दोपहर 3:00 – 4:00 बजे" },
        { label: "निकटतम स्टेशन", value: "अजमेर जंक्शन (~1.8 किमी)" },
      ],
      chapters: [
        {
          id: "dargah-timings",
          indexLabel: "01",
          heading: "अजमेर शरीफ़ दरगाह के खुलने और बंद होने का समय",
          paragraphs: [
            "हज़रत ख्वाजा मोइनुद्दीन हसन चिश्ती (अ.स.) — जिन्हें पूरी दुनिया प्यार से ख्वाजा ग़रीब नवाज़ और ख्वाजा साहब कहती है — की दरगाह हर धर्म और वर्ग के लोगों के लिए साल भर खुली रहती है और प्रवेश पूरी तरह निःशुल्क है।",
            "गर्मियों में दरबार शरीफ़ लगभग सुबह 4:00 बजे खुलता है और रात 10:00 बजे कर्का रस्म के बाद बंद होता है। सर्दियों में सुबह 5:00 बजे से रात 9:00 बजे तक ज़ियारत होती है। हर रोज़ दोपहर लगभग 3:00 से 4:00 बजे के बीच खिदमत और सफ़ाई के लिए आस्ताना शरीफ़ थोड़ी देर बंद रहता है।",
          ],
          keyPoints: [
            "रोशनी की रस्म: हर शाम मगरिब (सूर्यास्त) से करीब 15 मिनट पहले नगाड़ों की गूंज के साथ रोशनी की दुआ होती है।",
            "कर्का रस्म: रात को आस्ताना बंद होने से पहले पारंपरिक सूफ़ी कलाम के साथ दरबार का समापन होता है।",
            "सुकून से ज़ियारत का समय: सुबह फ़ज्र के बाद या रात ईशा के बाद भीड़ कम रहती है।",
          ],
        },
        {
          id: "sacred-gates",
          indexLabel: "02",
          heading: "दरगाह परिसर के प्रमुख दरवाज़े और ऐतिहासिक स्थल",
          paragraphs: [
            "दरगाह बाज़ार से प्रवेश करते ही भव्य निज़ाम गेट दिखाई देता है। इसके आगे शाहजहानी दरवाज़ा और ऐतिहासिक बुलंद दरवाज़ा है, जहाँ सालाना उर्स के आगाज़ पर झंडा चढ़ाया जाता है।",
            "सफ़ेद संगमरमर के सहन में ऐतिहासिक बड़ी देग और छोटी देग, अकबरी मस्जिद, शाहजहानी मस्जिद, महफ़िल खाना और चाँदी का जन्नती दरवाज़ा स्थित है जो वर्ष में चार ख़ास मौक़ों पर खुलता है।",
          ],
        },
        {
          id: "how-to-reach",
          indexLabel: "03",
          heading: "अजमेर शरीफ़ दरगाह कैसे पहुँचें (ट्रेन, हवाई जहाज़ और सड़क)",
          paragraphs: [
            "अजमेर जंक्शन रेलवे स्टेशन दरगाह से केवल 1.5 से 2 किलोमीटर दूर है। स्टेशन से ऑटो या ई-रिक्शा द्वारा लगभग 10 मिनट में दरगाह बाज़ार और लंगर खाना स्ट्रीट पहुँचा जा सकता है।",
            "हवाई यात्रा के लिए किशनगढ़ एयरपोर्ट लगभग 28 किमी और जयपुर अंतरराष्ट्रीय हवाई अड्डा लगभग 135 किमी की दूरी पर स्थित है।",
          ],
        },
        {
          id: "ziarat-adab",
          indexLabel: "04",
          heading: "ज़ियारत का अदब और ज़ायरीन के लिए उपयोगी सुझाव",
          paragraphs: [
            "दरगाह शरीफ़ में प्रवेश करते समय सिर ढँकना, सादगी भरे वस्त्र पहनना और जूते-चप्पल बाहर निर्धारित स्थान पर रखना अदब का हिस्सा है।",
            "आप ताज़ा फूल और चादर शरीफ़ पेश कर सकते हैं। ज़ियारत, दुआ या देग नियाज़ के मार्गदर्शन के लिए विश्वसनीय खुद्दाम-ए-ख्वाजा से संपर्क करें।",
          ],
        },
      ],
      pullQuote: {
        text: "अजमेर शरीफ़ में हर दिल अपनी दुआ लेकर आता है और ख्वाजा ग़रीब नवाज़ के दर से सुकून और मोहब्बत का पैग़ाम लेकर लौटता है।",
        attribution: "मौलाई ग्रोह फ़ाउंडेशन — अजमेर शरीफ़ मरकज़",
      },
      faqs: [
        {
          question: "अजमेर शरीफ़ दरगाह रोज़ाना कितने बजे खुलती और बंद होती है?",
          answer:
            "गर्मियों में लगभग सुबह 4:00 से रात 10:00 बजे तक और सर्दियों में सुबह 5:00 से रात 9:00 बजे तक दरगाह खुली रहती है। दोपहर 3:00 से 4:00 बजे के बीच खिदमत के लिए कुछ समय बंद रहता है।",
        },
        {
          question: "अजमेर शरीफ़ में रोशनी की रस्म किस समय होती है?",
          answer:
            "रोशनी की रस्म हर शाम सूर्यास्त (मगरिब) से लगभग 15 मिनट पहले अदा की जाती है।",
        },
        {
          question: "अजमेर रेलवे स्टेशन से दरगाह कितनी दूर है?",
          answer:
            "अजमेर जंक्शन से दरगाह लगभग 1.8 किलोमीटर दूर है और ऑटो या ई-रिक्शा से 10 मिनट लगते हैं।",
        },
        {
          question: "क्या सभी धर्मों के लोग अजमेर शरीफ़ दरगाह जा सकते हैं?",
          answer:
            "जी हाँ, ख्वाजा ग़रीब नवाज़ की दरगाह हर धर्म, जाति और समुदाय के लोगों के लिए सदैव खुली है।",
        },
        {
          question: "जन्नती दरवाज़ा साल में कब खुलता है?",
          answer:
            "जन्नती दरवाज़ा साल में चार बार खुलता है: सालाना उर्स शरीफ़ (1 से 6 रजब), ईद-उल-फ़ित्र, ईद-उल-अज़हा और ख्वाजा क़ुतुबुद्दीन बख्तियार काकी के उर्स पर।",
        },
      ],
      primaryCta: { label: "अजमेर कार्यालय से संपर्क करें", to: "/contact" },
      secondaryCta: { label: "बड़ी व छोटी देग गाइड देखें", to: "/bari-deg-chhoti-deg-ajmer" },
    },
    ur: {
      kicker: "گائیڈ 01 · اجمیر شریف زیارت اور اوقات",
      title: "اجمیر شریف درگاہ وزٹر گائیڈ: اوقات، دروازے، رسومات اور زیارت",
      subtitle:
        "حضرت خواجہ معین الدین چشتیؒ (خواجہ غریب نوازؒ) کے آستانہ اجمیر شریف آنے والے زائرین کے لیے گرمی و سردی کے اوقات، روشنی کی رسم، جنتی دروازہ اور سفر کی مکمل رہنمائی۔",
      summary:
        "اجمیر شریف درگاہ کے کھلنے اور بند ہونے کے اوقات، روشنی و کرکا کی رسم، ریلوے اسٹیشن سے فاصلہ اور زیارت کے آداب۔",
      readingTime: "6 منٹ مطالعہ",
      imageAlt: "اجمیر شریف درگاہ کا مقدس صحن، راجستھان",
      imageCaption: "تصویر 1 — اجمیر شریف درگاہ، راجستھان کا پاکیزہ صحن اور روحانی ماحول۔",
      utilityFacts: [
        { label: "گرمی کے اوقات", value: "صبح 4:00 تا رات 10:00 (تقریباً)" },
        { label: "سردی کے اوقات", value: "صبح 5:00 تا رات 9:00 (تقریباً)" },
        { label: "دوپہر خدمت وقفہ", value: "دوپہر 3:00 تا 4:00 بجے" },
        { label: "قریبی اسٹیشن", value: "اجمیر جنکشن (~1.8 کلومیٹر)" },
      ],
      chapters: [
        {
          id: "dargah-timings",
          indexLabel: "01",
          heading: "اجمیر شریف درگاہ کے کھلنے اور بند ہونے کے اوقات",
          paragraphs: [
            "حضرت خواجہ معین الدین حسن چشتیؒ کی بارگاہِ اجمیر شریف تمام مذاہب اور انسانیت کے لیے سال بھر کھلی رہتی ہے اور داخلہ بالکل مفت ہے۔",
            "گرمیوں میں آستانہ شریف تقریباً صبح 4:00 بجے کھلتا ہے اور رات 10:00 بجے کرکا کی رسم کے بعد بند ہوتا ہے۔ سردیوں میں صبح 5:00 سے رات 9:00 بجے تک زیارت ہوتی ہے۔ روزانہ دوپہر تقریباً 3:00 سے 4:00 بجے کے درمیان خدمتِ مزار کے لیے اندرونی دروازے مختصر وقت کے لیے بند کیے جاتے ہیں۔",
          ],
          keyPoints: [
            "رسمِ روشنی: ہر شام مغرب سے تقریباً 15 منٹ پہلے نوبت اور دعا کے ساتھ روشنی کی تقریب ادا ہوتی ہے۔",
            "رسمِ کرکا: رات کو آستانہ بند ہونے سے پہلے صوفیانہ کلام کے ساتھ دروازے احترام سے بند کیے جاتے ہیں۔",
            "پُرسکون زیارت کا وقت: صبح فجر کے بعد یا رات عشاء کے بعد ماحول زیادہ پُرسکون ہوتا ہے۔",
          ],
        },
        {
          id: "sacred-gates",
          indexLabel: "02",
          heading: "درگاہ شریف کے تاریخی دروازے اور مقامات",
          paragraphs: [
            "درگاہ بازار سے داخل ہوتے ہی شاندار نظام گیٹ آتا ہے، جس کے بعد شاہجہانی دروازہ اور تاریخی بلند دروازہ واقع ہے جہاں سالانہ عرس کے آغاز پر جھنڈا چڑھایا جاتا ہے۔",
            "سنگِ مرمر کے صحن میں تاریخی بڑی دیگ اور چھوٹی دیگ، اکبری مسجد، شاہجہانی مسجد، محفل خانہ اور چاندی کا جنتی دروازہ واقع ہے جو سال میں چار مبارک مواقع پر کھلتا ہے۔",
          ],
        },
        {
          id: "how-to-reach",
          indexLabel: "03",
          heading: "اجمیر شریف درگاہ کیسے پہنچیں",
          paragraphs: [
            "اجمیر جنکشن ریلوے اسٹیشن درگاہ شریف سے صرف 1.8 کلومیٹر دور ہے۔ آٹو یا ای-رکشہ کے ذریعے تقریباً 10 منٹ میں درگاہ بازار اور لنگر خانہ اسٹریٹ پہنچا جا سکتا ہے۔",
            "ہوائی سفر کے لیے کشن گڑھ ایئرپورٹ تقریباً 28 کلومیٹر اور جے پور انٹرنیشنل ایئرپورٹ تقریباً 135 کلومیٹر کے فاصلے پر ہے۔",
          ],
        },
        {
          id: "ziarat-adab",
          indexLabel: "04",
          heading: "زیارت کے آداب اور زائرین کے لیے رہنمائی",
          paragraphs: [
            "درگاہ شریف میں داخل ہوتے وقت سر ڈھانپنا، باادب لباس پہننا اور جوتے باہر مقررہ جگہ پر اتارنا ضروری آداب میں شامل ہے۔",
            "آپ تازہ پھول اور چادر شریف پیش کر سکتے ہیں۔ زیارت، دعا یا دیگ نیاز کے لیے معتبر خدامِ خواجہ سے رابطہ کریں۔",
          ],
        },
      ],
      pullQuote: {
        text: "اجمیر شریف میں ہر دل اپنی دعا لے کر آتا ہے اور خواجہ غریب نوازؒ کے در سے سکون اور محبت کا پیغام لے کر لوٹتا ہے۔",
        attribution: "مولائی گروہ فاؤنڈیشن — اجمیر شریف مرکز",
      },
      faqs: [
        {
          question: "اجمیر شریف درگاہ روزانہ کس وقت کھلتی اور بند ہوتی ہے؟",
          answer:
            "گرمیوں میں صبح 4:00 سے رات 10:00 بجے تک اور سردیوں میں صبح 5:00 سے رات 9:00 بجے تک درگاہ کھلی رہتی ہے، جبکہ دوپہر 3:00 سے 4:00 بجے تک خدمت کے لیے مختصر وقفہ ہوتا ہے۔",
        },
        {
          question: "اجمیر شریف میں روشنی کی رسم کب ہوتی ہے؟",
          answer: "روشنی کی رسم ہر شام غروبِ آفتاب (مغرب) سے تقریباً 15 منٹ پہلے ادا کی جاتی ہے۔",
        },
        {
          question: "اجمیر ریلوے اسٹیشن سے درگاہ کتنی دور ہے؟",
          answer: "اجمیر جنکشن سے درگاہ شریف تقریباً 1.8 کلومیٹر دور ہے اور 10 منٹ میں پہنچا جا سکتا ہے۔",
        },
        {
          question: "کیا تمام مذاہب کے لوگ اجمیر شریف درگاہ آ سکتے ہیں؟",
          answer: "جی ہاں، خواجہ غریب نوازؒ کی درگاہ تمام مذاہب اور انسانیت کے لیے ہمیشہ کھلی ہے۔",
        },
        {
          question: "جنتی دروازہ سال میں کب کھلتا ہے؟",
          answer:
            "جنتی دروازہ سال میں چار مرتبہ کھلتا ہے: سالانہ عرس شریف (1 تا 6 رجب)، عید الفطر، عید الاضحی اور حضرت خواجہ قطب الدین بختیار کاکیؒ کے عرس پر۔",
        },
      ],
      primaryCta: { label: "اجمیر دفتر سے رابطہ کریں", to: "/contact" },
      secondaryCta: { label: "بڑی و چھوٹی دیگ گائیڈ", to: "/bari-deg-chhoti-deg-ajmer" },
    },
  },
  {
    slug: "/khwaja-garib-nawaz-ajmer",
    orderNumber: "02",
    category: "khwaja",
    image: "/lineage.jpg",
    en: {
      kicker: "Guide 02 · Khwaja Garib Nawaz (AS) & Urs Sharif",
      title: "Khwaja Garib Nawaz (AS): Biography, Teachings & Annual Urs of Ajmer Sharif",
      subtitle:
        "Explore the sacred life of Sultan-ul-Hind Hazrat Khwaja Moinuddin Hasan Chishti (Khwaja Saab), the founding of the Chishti Sufi order in India, the annual 1st–6th Rajab Urs Sharif, and monthly Chhati Sharif.",
      summary:
        "Historical monograph on Hazrat Khwaja Moinuddin Chishti (AS), his arrival in Ajmer, core teachings of Sulh-e-Kul, and the spiritual schedule of Ajmer Sharif Urs.",
      readingTime: "7 min read",
      imageAlt: "Spiritual heritage and sacred lineage of Hazrat Khwaja Moinuddin Chishti Ajmer Sharif",
      imageCaption: "Fig. 2 — Sacred Chishti spiritual lineage linking Ajmer Sharif to the Ahlul Bayt (AS).",
      utilityFacts: [
        { label: "Sacred Title", value: "Sultan-ul-Hind · Garib Nawaz" },
        { label: "Annual Urs Sharif", value: "1st – 6th Rajab (Islamic Calendar)" },
        { label: "Monthly Chhati Sharif", value: "6th of Every Islamic Month" },
        { label: "Sacred Lineage", value: "Hasani & Husaini Sayyid (Ahlul Bayt)" },
      ],
      chapters: [
        {
          id: "early-life",
          indexLabel: "01",
          heading: "Sacred Lineage & Early Life of Khwaja Moinuddin Chishti (AS)",
          paragraphs: [
            "Hazrat Khwaja Moinuddin Hasan Chishti (AS), lovingly called Khwaja Saab and Khwaja Garib Nawaz (Benefactor of the Poor), was born in Sijistan (Sistan, eastern Persia) around 536 AH / 1141–1142 CE into a noble Sayyid family tracing descent through both Imam Hasan (AS) and Imam Hussain (AS).",
            "After mastering Islamic jurisprudence, Quranic sciences, and spiritual philosophy in Samarqand and Bukhara, Khwaja Garib Nawaz became the devoted disciple and spiritual successor (Khalifa) of Hazrat Khwaja Usman Harooni (RA). Following decades of travel through Baghdad, Makkah, and Madinah, he arrived in Ajmer around 1191–1192 CE and made it the eternal spiritual heart of the Chishti order in South Asia.",
          ],
        },
        {
          id: "core-teachings",
          indexLabel: "02",
          heading: "Core Teachings of Khwaja Garib Nawaz (Love, Service & Humanity)",
          paragraphs: [
            "Khwaja Garib Nawaz transformed hearts not through worldly power, but through compassion, humility, and unconditional service to the poor (Khidmat-e-Khalq). He taught that the highest form of devotion to Allah is to remove the distress of the suffering, feed the hungry, and meet every human being with kindness.",
          ],
          keyPoints: [
            "River-Like Generosity: Give to all without distinction of creed, status, or background.",
            "Sun-Like Affection: Radiate warmth and mercy upon every creature without expecting return.",
            "Earth-Like Hospitality: Remain humble beneath every footstep, nurturing life and forgiveness.",
          ],
        },
        {
          id: "annual-urs",
          indexLabel: "03",
          heading: "Annual Ajmer Sharif Urs Sharif (1st to 6th Rajab) & Chhati Sharif",
          paragraphs: [
            "Every year in the Islamic month of Rajab, millions of Zaireen from India and across the globe gather in Ajmer Sharif for the Annual Urs Sharif commemorating the sacred union (Wisaal) of Hazrat Khwaja Garib Nawaz (AS). The festivities begin with the ceremonial hoisting of the flag (Jhanda) atop Buland Darwaza on the 25th of Jamadi-ul-Akhir.",
            "From the 1st to the 6th of Rajab, Jannati Darwaza opens, Mehfil-e-Sama (Qawwali) resonates nightly, Chadars are offered from around the world, and the 6th of Rajab culminates in the solemn Qul Sharif and Shajra Khwani (recitation of the sacred lineage) followed by collective Dua for universal peace. In addition, the 6th of every lunar month is observed as Chhati Sharif at the Dargah.",
          ],
        },
        {
          id: "chishti-legacy",
          indexLabel: "04",
          heading: "Living Legacy at Ajmer Sharif Today",
          paragraphs: [
            "More than eight centuries later, the message of Hazrat Khwaja Garib Nawaz (AS) lives through daily Langar, Mannati Deg Niyaz, Qawwali, education, and charitable welfare in Ajmer. Through Maulai Growh Foundation, hereditary Khuddam-e-Khwaja uphold this legacy by serving pilgrims, feeding thousands during Hussaini Langar, and supporting needy families year-round.",
          ],
        },
      ],
      pullQuote: {
        text: "Develop river-like generosity, sun-like affection, and earth-like hospitality — this is the highest form of devotion.",
        attribution: "Attributed Teaching of Hazrat Khwaja Garib Nawaz (AS)",
      },
      faqs: [
        {
          question: "Who was Hazrat Khwaja Moinuddin Chishti (Khwaja Garib Nawaz)?",
          answer:
            "Hazrat Khwaja Moinuddin Hasan Chishti (AS), titled Sultan-ul-Hind and Khwaja Garib Nawaz, was a 12th-century Sufi saint and founder of the Chishti order in India whose shrine in Ajmer Sharif attracts millions of devotees of all faiths.",
        },
        {
          question: "When is the Annual Urs of Ajmer Sharif celebrated?",
          answer:
            "The Annual Urs Sharif of Hazrat Khwaja Garib Nawaz (AS) is observed every year from the 1st to the 6th of Rajab in the Islamic lunar calendar, beginning with the Jhanda ceremony on 25th Jamadi-ul-Akhir and concluding with Qul Sharif on 6th Rajab.",
        },
        {
          question: "What is Chhati Sharif in Ajmer Sharif?",
          answer:
            "Chhati Sharif is observed on the 6th day of every Islamic lunar month at Ajmer Sharif Dargah with recitation of the Quran, Shajra Sharif, Fateha, and distribution of Tabarruk in honour of Khwaja Garib Nawaz (AS).",
        },
        {
          question: "Why is Khwaja Saab called Garib Nawaz?",
          answer:
            "He is honoured as 'Garib Nawaz' (Benefactor of the Poor) because he dedicated his entire life in Ajmer to feeding the hungry, sheltering the oppressed, and uplifting the poor regardless of religion or background.",
        },
      ],
      primaryCta: { label: "Read Full Chishti Heritage", to: "/chishty" },
      secondaryCta: { label: "Plan Dargah Ziarat", to: "/ajmer-sharif-dargah-guide" },
    },
    hi: {
      kicker: "गाइड 02 · ख्वाजा ग़रीब नवाज़ (अ.स.) और उर्स शरीफ़",
      title: "ख्वाजा ग़रीब नवाज़ (अ.स.): जीवनी, तालीमात और अजमेर शरीफ़ उर्स",
      subtitle:
        "सुल्तान-उल-हिंद हज़रत ख्वाजा मोइनुद्दीन हसन चिश्ती (ख्वाजा साहब) की पावन जीवनी, भारत में चिश्ती सिलसिले की स्थापना, सालाना उर्स शरीफ़ (1–6 रजब) और मासिक छठी शरीफ़ की पूरी जानकारी।",
      summary:
        "हज़रत ख्वाजा मोइनुद्दीन चिश्ती (अ.स.) का इतिहास, इंसानियत व मोहब्बत की तालीमात, और अजमेर शरीफ़ उर्स शरीफ़ का कार्यक्रम।",
      readingTime: "7 मिनट पठन",
      imageAlt: "हज़रत ख्वाजा मोइनुद्दीन चिश्ती अजमेर शरीफ़ की रूहानी विरासत",
      imageCaption: "चित्र 2 — अहलुल बैत (अ.स.) से जुड़ा अजमेर शरीफ़ का पवित्र चिश्ती सिलसिला।",
      utilityFacts: [
        { label: "पवित्र उपाधि", value: "सुल्तान-उल-हिंद · ग़रीब नवाज़" },
        { label: "सालाना उर्स शरीफ़", value: "1 से 6 रजब (इस्लामी कैलेंडर)" },
        { label: "मासिक छठी शरीफ़", value: "हर इस्लामी माह की 6 तारीख़" },
        { label: "पवित्र वंश", value: "हसनी व हुसैनी सैयद (अहलुल बैत)" },
      ],
      chapters: [
        {
          id: "early-life",
          indexLabel: "01",
          heading: "हज़रत ख्वाजा मोइनुद्दीन चिश्ती (अ.स.) का प्रारंभिक जीवन",
          paragraphs: [
            "हज़रत ख्वाजा मोइनुद्दीन हसन चिश्ती (अ.स.) — जिन्हें पूरी दुनिया ख्वाजा ग़रीब नवाज़ के नाम से जानती है — का जन्म सिजिस्तान (सीस्तान) में एक प्रतिष्ठित सैयद परिवार में हुआ।",
            "समरकंद, बुख़ारा और बग़दाद में इल्म और रूहानियत हासिल करने के बाद आप हज़रत ख्वाजा उस्मान हारूनी (र.अ.) के मुरीद व ख़लीफ़ा बने और लगभग 1191–1192 ई. में अजमेर तशरीफ़ लाए।",
          ],
        },
        {
          id: "core-teachings",
          indexLabel: "02",
          heading: "ख्वाजा ग़रीब नवाज़ की मुख्य तालीमात (मोहब्बत और खिदमत-ए-ख़ल्क़)",
          paragraphs: [
            "ख्वाजा साहब ने प्रेम, विनम्रता और ज़रूरतमंदों की सेवा के माध्यम से करोड़ों दिलों को जोड़ा। आपकी तालीम है कि अल्लाह के सबसे क़रीब वह है जो भूखों को खाना खिलाए और दुखियों का सहारा बने।",
          ],
          keyPoints: [
            "दरिया जैसी सख़ावत: बिना किसी भेदभाव के सबकी मदद करना।",
            "सूरज जैसी शफ़क़त: हर इंसान पर बराबर करुणा और प्रेम लुटाना।",
            "ज़मीन जैसी मेहमाननवाज़ी: हर हाल में विनम्रता और क्षमाशीलता बनाए रखना।",
          ],
        },
        {
          id: "annual-urs",
          indexLabel: "03",
          heading: "सालाना अजमेर शरीफ़ उर्स (1 से 6 रजब) और छठी शरीफ़",
          paragraphs: [
            "हर साल इस्लामी महीने रजब की 1 से 6 तारीख़ तक अजमेर शरीफ़ में सालाना उर्स शरीफ़ मनाया जाता है। इसका आगाज़ 25 जमादी-उल-आख़िर को बुलंद दरवाज़े पर झंडे की रस्म से होता है।",
            "उर्स के दौरान जन्नती दरवाज़ा खुलता है, महफ़िल-ए-समा (क़व्वाली) होती है और 6 रजब को क़ुल शरीफ़ व शजरा ख़्वानी के साथ विश्व शांति की दुआ होती है। इसके अलावा हर इस्लामी माह की 6 तारीख़ को छठी शरीफ़ मनाई जाती है।",
          ],
        },
        {
          id: "chishti-legacy",
          indexLabel: "04",
          heading: "अजमेर शरीफ़ में आज की जीवंत विरासत",
          paragraphs: [
            "आठ सौ से अधिक वर्षों बाद भी ख्वाजा ग़रीब नवाज़ का पैग़ाम अजमेर में रोज़ाना लंगर, मन्नती देग नियाज़ और जनकल्याण के कार्यों में जीवित है। मौलाई ग्रोह फ़ाउंडेशन इसी पावन परंपरा को आगे बढ़ा रहा है।",
          ],
        },
      ],
      pullQuote: {
        text: "दरिया जैसी सख़ावत, सूरज जैसी शफ़क़त और ज़मीन जैसी मेहमाननवाज़ी अपनाओ — यही सबसे ऊँची इबादत है।",
        attribution: "हज़रत ख्वाजा ग़रीब नवाज़ (अ.स.) की तालीम",
      },
      faqs: [
        {
          question: "हज़रत ख्वाजा मोइनुद्दीन चिश्ती (ख्वाजा ग़रीब नवाज़) कौन थे?",
          answer:
            "आप 12वीं सदी के महान सूफ़ी संत और भारत में चिश्ती सिलसिले के संस्थापक थे, जिनकी दरगाह अजमेर शरीफ़ में स्थित है।",
        },
        {
          question: "अजमेर शरीफ़ का सालाना उर्स कब मनाया जाता है?",
          answer:
            "सालाना उर्स शरीफ़ हर साल इस्लामी कैलेंडर के रजब महीने की 1 से 6 तारीख़ तक मनाया जाता है, और 6 रजब को क़ुल शरीफ़ होता है।",
        },
        {
          question: "अजमेर शरीफ़ में छठी शरीफ़ क्या होती है?",
          answer:
            "हर इस्लामी महीने की 6 तारीख़ को दरगाह में क़ुरआन ख़्वानी, शजरा शरीफ़, फ़ातिहा और तबर्रुक़ वितरण के साथ छठी शरीफ़ मनाई जाती है।",
        },
        {
          question: "ख्वाजा साहब को ग़रीब नवाज़ क्यों कहा जाता है?",
          answer:
            "क्योंकि आपने अपना संपूर्ण जीवन ग़रीबों, भूखों और असहायों की बिना किसी भेदभाव के सेवा करने में समर्पित किया।",
        },
      ],
      primaryCta: { label: "चिश्ती विरासत विस्तार से पढ़ें", to: "/chishty" },
      secondaryCta: { label: "दरगाह ज़ियारत गाइड", to: "/ajmer-sharif-dargah-guide" },
    },
    ur: {
      kicker: "گائیڈ 02 · خواجہ غریب نوازؒ اور عرس شریف",
      title: "خواجہ غریب نوازؒ: سوانح حیات، تعلیمات اور اجمیر شریف عرس مبارک",
      subtitle:
        "سلطان الہند حضرت خواجہ معین الدین حسن چشتیؒ کی مقدس حیات، برصغیر میں سلسلہ چشتیہ کی بنیاد، سالانہ عرس شریف (1 تا 6 رجب) اور ماہانہ چھٹی شریف کی تفصیلات۔",
      summary:
        "حضرت خواجہ معین الدین چشتیؒ کا تاریخی تعارف، محبت و انسانیت کی تعلیمات، اور سالانہ عرسِ اجمیر شریف کا روحانی نظام۔",
      readingTime: "7 منٹ مطالعہ",
      imageAlt: "حضرت خواجہ معین الدین چشتیؒ اجمیر شریف کی روحانی میراث",
      imageCaption: "تصویر 2 — اہلِ بیت علیہم السلام سے جڑا اجمیر شریف کا مقدس سلسلہ چشتیہ۔",
      utilityFacts: [
        { label: "مقدس لقب", value: "سلطان الہند · غریب نواز" },
        { label: "سالانہ عرس شریف", value: "1 تا 6 رجب (اسلامی تقویم)" },
        { label: "ماہانہ چھٹی شریف", value: "ہر اسلامی ماہ کی 6 تاریخ" },
        { label: "نسبِ پاک", value: "حسنی و حسینی سید (اہلِ بیت)" },
      ],
      chapters: [
        {
          id: "early-life",
          indexLabel: "01",
          heading: "حضرت خواجہ معین الدین چشتیؒ کا ابتدائی سفر",
          paragraphs: [
            "حضرت خواجہ معین الدین حسن چشتیؒ، جنہیں دنیا عقیدت سے خواجہ غریب نوازؒ اور خواجہ صاحبؒ کہتی ہے، سجستان کے ایک معزز سادات گھرانے میں پیدا ہوئے۔",
            "سمرقند و بخارا میں علومِ دینیہ کی تکمیل کے بعد آپ حضرت خواجہ عثمان ہارونیؒ کے مرید و خلیفہ بنے اور تقریباً 1191ء میں اجمیر تشریف لا کر سلسلہ چشتیہ کا دائمی روحانی مرکز قائم فرمایا۔",
          ],
        },
        {
          id: "core-teachings",
          indexLabel: "02",
          heading: "خواجہ غریب نوازؒ کی بنیادی تعلیمات",
          paragraphs: [
            "خواجہ غریب نوازؒ نے محبت، عاجزی اور خدمتِ خلق کے ذریعے دلوں کو فتح کیا۔ آپ کی تعلیم ہے کہ اللہ کی خوشنودی غریبوں کی مدد، بھوکوں کو کھانا کھلانے اور تمام انسانوں سے شفقت میں ہے۔",
          ],
          keyPoints: [
            "دریا جیسی سخاوت: بلا تفریق سب کی مدد کرنا۔",
            "سورج جیسی شفقت: ہر انسان پر یکساں مہربانی اور محبت۔",
            "زمین جیسی مہمان نوازی: عاجزی، برداشت اور درگزر کو شعار بنانا۔",
          ],
        },
        {
          id: "annual-urs",
          indexLabel: "03",
          heading: "سالانہ عرسِ اجمیر شریف (1 تا 6 رجب) اور چھٹی شریف",
          paragraphs: [
            "ہر سال یکم سے 6 رجب تک اجمیر شریف میں سالانہ عرس مبارک منعقد ہوتا ہے جس کا آغاز 25 جمادی الآخر کو بلند دروازے پر جھنڈے کی رسم سے ہوتا ہے۔",
            "عرس میں جنتی دروازہ کھلتا ہے، محفلِ سماع منعقد ہوتی ہے اور 6 رجب کو قل شریف اور شجرہ خوانی کے بعد امنِ عالم کی دعا کی جاتی ہے۔ ہر اسلامی مہینے کی 6 تاریخ کو چھٹی شریف بھی منائی جاتی ہے۔",
          ],
        },
        {
          id: "chishti-legacy",
          indexLabel: "04",
          heading: "آج اجمیر شریف میں زندہ روحانی روایت",
          paragraphs: [
            "آٹھ سو سال گزرنے کے بعد بھی خواجہ غریب نوازؒ کا پیغام لنگر، منت کی دیگ نیاز اور فلاحی خدمات کی صورت میں زندہ ہے جسے مولائی گروہ فاؤنڈیشن تسلسل کے ساتھ آگے بڑھا رہا ہے۔",
          ],
        },
      ],
      pullQuote: {
        text: "دریا جیسی سخاوت، سورج جیسی شفقت اور زمین جیسی مہمان نوازی اختیار کرو — یہی سب سے بلند عبادت ہے۔",
        attribution: "حضرت خواجہ غریب نوازؒ کی تعلیمات",
      },
      faqs: [
        {
          question: "حضرت خواجہ معین الدین چشتیؒ کون تھے؟",
          answer:
            "آپ بارہویں صدی کے عظیم صوفی بزرگ اور ہندوستان میں سلسلہ چشتیہ کے بانی ہیں جن کا مزار مبارک اجمیر شریف میں واقع ہے۔",
        },
        {
          question: "اجمیر شریف کا سالانہ عرس کب منایا جاتا ہے؟",
          answer:
            "سالانہ عرس شریف ہر سال اسلامی مہینے رجب کی 1 تا 6 تاریخ کو منایا جاتا ہے اور 6 رجب کو قل شریف ادا ہوتا ہے۔",
        },
        {
          question: "اجمیر شریف میں چھٹی شریف کیا ہے؟",
          answer:
            "ہر اسلامی مہینے کی 6 تاریخ کو درگاہ شریف میں قرآن خوانی، شجرہ شریف، فاتحہ اور تبرک کی تقسیم کے ساتھ چھٹی شریف منائی جاتی ہے۔",
        },
        {
          question: "خواجہ صاحبؒ کو غریب نواز کیوں کہا جاتا ہے؟",
          answer:
            "کیونکہ آپ نے پوری زندگی غریبوں، مسکینوں اور ضرورتمندوں کی بلا تفریق خدمت و دلجوئی فرمائی۔",
        },
      ],
      primaryCta: { label: "چشتی میراث تفصیل سے پڑھیں", to: "/chishty" },
      secondaryCta: { label: "درگاہ زیارت گائیڈ", to: "/ajmer-sharif-dargah-guide" },
    },
  },
  {
    slug: "/bari-deg-chhoti-deg-ajmer",
    orderNumber: "03",
    category: "deg",
    image: "/ajmer-new-2.jpeg",
    en: {
      kicker: "Guide 03 · Bari Deg, Chhoti Deg & Online Niyaz",
      title: "Bari Deg & Chhoti Deg at Ajmer Sharif: History, Niyaz & Online Booking Guide",
      subtitle:
        "Learn the 450-year-old heritage of Ajmer Sharif's giant sacred cauldrons (Bari Deg and Chhoti Deg), 100% vegetarian saffron sweet rice Niyaz ingredients, sponsorship tiers, and how to book your Mannati Deg online.",
      summary:
        "Detailed guide to Ajmer Sharif's Bari Deg and Chhoti Deg — Mughal origins, capacity, pure vegetarian saffron rice Niyaz, transparent contribution options, and verified online booking.",
      readingTime: "6 min read",
      imageAlt: "Sacred Bari Deg cauldron at Ajmer Sharif Dargah preparing blessed Niyaz",
      imageCaption: "Fig. 3 — The historic sacred Deg cauldron inside the courtyard of Ajmer Sharif Dargah.",
      utilityFacts: [
        { label: "Bari Deg Capacity", value: "Approx. 4,800 kg (120 Maunds)" },
        { label: "Chhoti Deg Capacity", value: "Approx. 2,400 kg (60 Maunds)" },
        { label: "Niyaz Nature", value: "100% Pure Vegetarian Sweet Rice" },
        { label: "Booking Options", value: "Full Deg or Partial Niyaz Share" },
      ],
      chapters: [
        {
          id: "deg-history",
          indexLabel: "01",
          heading: "The Sacred History of Bari Deg & Chhoti Deg in Ajmer Sharif",
          paragraphs: [
            "Standing prominently inside the courtyard near Buland Darwaza are two monumental cauldrons that have fed millions of devotees for over four centuries. The larger cauldron — Bari Deg — was presented by Mughal Emperor Akbar in 1567 CE after walking barefoot to Ajmer Sharif in gratitude for victory.",
            "The smaller cauldron — Chhoti Deg — was presented decades later by Emperor Jahangir in 1613 CE. Together, Bari Deg and Chhoti Deg embody Hazrat Khwaja Garib Nawaz's timeless promise that no pilgrim leaves Ajmer Sharif hungry.",
          ],
        },
        {
          id: "niyaz-ingredients",
          indexLabel: "02",
          heading: "What Is Cooked Inside the Sacred Deg? (100% Vegetarian Niyaz)",
          paragraphs: [
            "A common question from Zaireen is whether Ajmer Sharif Deg Niyaz is vegetarian. Yes — the blessed Tabarruk cooked in both Bari Deg and Chhoti Deg is 100% pure vegetarian saffron-infused sweet rice (Meethe Chawal / Zarda), allowing devotees of every faith and dietary tradition to partake with complete peace of mind.",
          ],
          keyPoints: [
            "Primary Ingredients: Fine basmati rice, pure desi ghee, sugar, fragrant Kashmiri saffron (Kesar), cardamom, almonds, cashews, pistachios, raisins, and rose water.",
            "Overnight Slow Cooking: Traditional Khidmatgars prepare and cook the cauldron overnight with continuous prayers and Durood Sharif.",
            "Mass Distribution: Once cooked and Fateha is recited, thousands of devotees, poor families, and Zaireen receive warm Niyaz right from the sacred courtyard.",
          ],
        },
        {
          id: "sponsorship-options",
          indexLabel: "03",
          heading: "Full Mannati Deg Sponsorship vs. Partial Niyaz Contribution",
          paragraphs: [
            "Sponsoring a complete Bari Deg (starting around ₹2,25,000) or Chhoti Deg (starting around ₹1,50,000) covers all premium ingredients, pure ghee, saffron, dry fruits, firewood, cooking labor, and distribution among thousands of people — often offered by families to fulfill a sacred vow (Mannat), celebrate a milestone, or seek Dua for loved ones.",
            "Devotees who wish to participate according to their personal capacity can also contribute any partial Niyaz share (Hissa) or sponsor smaller Shahi Deg packages directly through Maulai Growh Foundation's transparent Shahi Deg booking portal, receiving an official booking reference and verification.",
          ],
        },
        {
          id: "how-to-book",
          indexLabel: "04",
          heading: "How to Book Ajmer Sharif Deg Online Safely",
          paragraphs: [
            "You do not need to be physically present in Ajmer to offer Niyaz at the Astana of Khwaja Garib Nawaz (AS). Through our official Shahi Deg Booking Portal, select your preferred Deg package or custom Niyaz share, enter the donor name and Dua intention (Mannat / Esale Sawab), choose your preferred date, and confirm with our Ajmer Sharif office.",
            "Our Khuddam-e-Khwaja team coordinates the preparation, Fateha, and distribution in Ajmer Sharif and keeps you informed with official receipt documentation.",
          ],
        },
      ],
      pullQuote: {
        text: "To feed thousands at the threshold of Khwaja Garib Nawaz is to share directly in a four-hundred-year-old river of barakah and gratitude.",
        attribution: "Shahi Deg & Niyaz Desk — Maulai Growh Foundation",
      },
      faqs: [
        {
          question: "How much does Bari Deg and Chhoti Deg booking cost in Ajmer Sharif?",
          answer:
            "Sponsoring a full Bari Deg starts around ₹2,25,000 and a full Chhoti Deg starts around ₹1,50,000, covering all ingredients, cooking, and distribution. Devotees can also choose smaller Shahi Deg options or contribute any partial Niyaz share.",
        },
        {
          question: "Is Ajmer Sharif Deg Niyaz 100% vegetarian?",
          answer:
            "Yes. The blessed Saffroned Sweet Rice (Niyaz) cooked in Bari Deg and Chhoti Deg at Ajmer Sharif is strictly 100% vegetarian, prepared with rice, pure ghee, sugar, saffron, and dry fruits.",
        },
        {
          question: "Can I book Ajmer Sharif Deg Niyaz online if I live outside Ajmer or abroad?",
          answer:
            "Yes. Devotees from anywhere in India or worldwide can book a full Deg or contribute a partial Niyaz share online through Maulai Growh Foundation's Deg Booking Portal, with Fateha and distribution arranged in Ajmer Sharif.",
        },
        {
          question: "What is the capacity of Bari Deg and Chhoti Deg?",
          answer:
            "Bari Deg holds roughly 4,800 kg (about 120 maunds) of sweet rice Niyaz, while Chhoti Deg holds roughly 2,400 kg (about 60 maunds), feeding thousands of pilgrims and needy families in a single cooking.",
        },
      ],
      primaryCta: { label: "Book Shahi Deg Online", to: "/deg-booking" },
      secondaryCta: { label: "View All Deg Packages", to: "/activities" },
    },
    hi: {
      kicker: "गाइड 03 · बड़ी देग, छोटी देग और ऑनलाइन नियाज़",
      title: "अजमेर शरीफ़ की बड़ी देग और छोटी देग: इतिहास, नियाज़ और बुकिंग गाइड",
      subtitle:
        "अजमेर शरीफ़ दरगाह की 450 वर्ष पुरानी बड़ी देग और छोटी देग का इतिहास, 100% शुद्ध शाकाहारी केसरिया मीठे चावल की नियाज़, और ऑनलाइन मन्नती देग बुक करने की पूरी प्रक्रिया।",
      summary:
        "बड़ी देग और छोटी देग की क्षमता, शुद्ध शाकाहारी नियाज़ सामग्री, पारदर्शी सहयोग राशि और ऑनलाइन बुकिंग की संपूर्ण जानकारी।",
      readingTime: "6 मिनट पठन",
      imageAlt: "अजमेर शरीफ़ दरगाह की पवित्र बड़ी देग",
      imageCaption: "चित्र 3 — अजमेर शरीफ़ दरगाह के आंगन में स्थित ऐतिहासिक पवित्र देग।",
      utilityFacts: [
        { label: "बड़ी देग क्षमता", value: "लगभग 4,800 किग्रा (120 मन)" },
        { label: "छोटी देग क्षमता", value: "लगभग 2,400 किग्रा (60 मन)" },
        { label: "नियाज़ का प्रकार", value: "100% शुद्ध शाकाहारी मीठे चावल" },
        { label: "बुकिंग विकल्प", value: "पूर्ण देग या आंशिक नियाज़ हिस्सा" },
      ],
      chapters: [
        {
          id: "deg-history",
          indexLabel: "01",
          heading: "अजमेर शरीफ़ में बड़ी देग और छोटी देग का इतिहास",
          paragraphs: [
            "बुलंद दरवाज़े के पास दरगाह के आंगन में दो विशाल ऐतिहासिक देगें स्थापित हैं जो चार सदियों से लाखों ज़ायरीन को तबर्रुक़ बाँट रही हैं। बड़ी देग सम्राट अकबर ने 1567 ई. में भेंट की थी।",
            "छोटी देग सम्राट जहाँगीर द्वारा 1613 ई. में भेंट की गई थी। ये दोनों देगें ख्वाजा ग़रीब नवाज़ की उस परंपरा का प्रतीक हैं कि उनके दर से कोई भूखा नहीं लौटता।",
          ],
        },
        {
          id: "niyaz-ingredients",
          indexLabel: "02",
          heading: "पवित्र देग में क्या बनता है? (100% शुद्ध शाकाहारी नियाज़)",
          paragraphs: [
            "बड़ी देग और छोटी देग में पकाई जाने वाली नियाज़ 100% शुद्ध शाकाहारी केसरिया मीठे चावल (ज़रदा) होती है, जिसे हर धर्म और समुदाय के श्रद्धालु पूरी श्रद्धा से ग्रहण करते हैं।",
          ],
          keyPoints: [
            "शुद्ध सामग्री: उत्तम बासमती चावल, शुद्ध देसी घी, चीनी, कश्मीरी केसर, इलायची, बादाम, काजू, पिस्ता और किशमिश।",
            "रात भर पारंपरिक पाक: पारंपरिक खिदमतगार दुआ और दरूद के साथ रात भर इसे तैयार करते हैं।",
            "हज़ारों में वितरण: फ़ातिहा के बाद हज़ारों ज़ायरीन और ज़रूरतमंद परिवारों में गरम नियाज़ बाँटी जाती है।",
          ],
        },
        {
          id: "sponsorship-options",
          indexLabel: "03",
          heading: "पूर्ण मन्नती देग और आंशिक नियाज़ हिस्सा",
          paragraphs: [
            "पूर्ण बड़ी देग की शुरुआत लगभग ₹2,25,000 और छोटी देग की शुरुआत लगभग ₹1,50,000 से होती है, जिसमें संपूर्ण सामग्री, पकाने की सेवा और वितरण शामिल है।",
            "श्रद्धालु अपनी सामर्थ्य के अनुसार छोटी शाही देग या किसी भी राशि का आंशिक नियाज़ हिस्सा भी ऑनलाइन बुक कर सकते हैं।",
          ],
        },
        {
          id: "how-to-book",
          indexLabel: "04",
          heading: "ऑनलाइन अजमेर शरीफ़ देग कैसे बुक करें",
          paragraphs: [
            "अजमेर से बाहर या विदेश में रहने वाले अक़ीदतमंद भी हमारे शाही देग बुकिंग पोर्टल से ऑनलाइन बुकिंग कर सकते हैं। अपना पैकेज चुनें, दुआ या मन्नत का विवरण दर्ज करें और आधिकारिक रसीद प्राप्त करें।",
          ],
        },
      ],
      pullQuote: {
        text: "ख्वाजा ग़रीब नवाज़ के आस्ताने पर हज़ारों लोगों को नियाज़ खिलाना सदियों पुरानी बरकत और शुक्रगुज़ारी की परंपरा में शामिल होना है।",
        attribution: "शाही देग एवं नियाज़ डेस्क — मौलाई ग्रोह फ़ाउंडेशन",
      },
      faqs: [
        {
          question: "अजमेर शरीफ़ में बड़ी देग और छोटी देग बुकिंग का खर्च कितना है?",
          answer:
            "पूर्ण बड़ी देग लगभग ₹2,25,000 से और छोटी देग लगभग ₹1,50,000 से शुरू होती है। इसके अलावा श्रद्धालु अपनी इच्छा अनुसार आंशिक नियाज़ हिस्सा भी दे सकते हैं।",
        },
        {
          question: "क्या अजमेर शरीफ़ की देग नियाज़ पूरी तरह शाकाहारी होती है?",
          answer:
            "जी हाँ, बड़ी और छोटी देग में तैयार होने वाले केसरिया मीठे चावल 100% शुद्ध शाकाहारी होते हैं।",
        },
        {
          question: "क्या मैं घर बैठे ऑनलाइन देग नियाज़ बुक कर सकता हूँ?",
          answer:
            "जी हाँ, भारत या विदेश से कोई भी श्रद्धालु हमारे आधिकारिक देग बुकिंग पोर्टल के माध्यम से ऑनलाइन देग या नियाज़ हिस्सा बुक कर सकता है।",
        },
        {
          question: "बड़ी देग और छोटी देग की क्षमता कितनी है?",
          answer:
            "बड़ी देग में लगभग 4,800 किग्रा (120 मन) और छोटी देग में लगभग 2,400 किग्रा (60 मन) मीठे चावल तैयार होते हैं।",
        },
      ],
      primaryCta: { label: "ऑनलाइन शाही देग बुक करें", to: "/deg-booking" },
      secondaryCta: { label: "देग एवं नियाज़ विवरण देखें", to: "/activities" },
    },
    ur: {
      kicker: "گائیڈ 03 · بڑی دیگ، چھوٹی دیگ اور آن لائن نیاز",
      title: "اجمیر شریف کی بڑی دیگ اور چھوٹی دیگ: تاریخ، نیاز اور آن لائن بکنگ گائیڈ",
      subtitle:
        "اجمیر شریف درگاہ کی چار سو سال سے زائد قدیم بڑی دیگ اور چھوٹی دیگ کی تاریخ، سو فیصد سبزی خور زعفرانی میٹھے چاول کی نیاز اور آن لائن منت کی دیگ بک کرنے کا مکمل طریقہ۔",
      summary:
        "بڑی اور چھوٹی دیگ کی گنجائش، خالص سبزی خور زعفرانی نیاز کے اجزاء، شفاف تعاون اور آن لائن بکنگ کی مکمل رہنمائی۔",
      readingTime: "6 منٹ مطالعہ",
      imageAlt: "اجمیر شریف درگاہ کی مقدس بڑی دیگ",
      imageCaption: "تصویر 3 — اجمیر شریف درگاہ کے صحن میں واقع تاریخی مقدس دیگ۔",
      utilityFacts: [
        { label: "بڑی دیگ گنجائش", value: "تقریباً 4,800 کلوگرام (120 من)" },
        { label: "چھوٹی دیگ گنجائش", value: "تقریباً 2,400 کلوگرام (60 من)" },
        { label: "نیاز کی نوعیت", value: "100% خالص سبزی خور میٹھے چاول" },
        { label: "بکنگ سہولت", value: "مکمل دیگ یا جزوی نیاز حصہ" },
      ],
      chapters: [
        {
          id: "deg-history",
          indexLabel: "01",
          heading: "اجمیر شریف میں بڑی اور چھوٹی دیگ کی تاریخ",
          paragraphs: [
            "بلند دروازے کے قریب درگاہ شریف کے صحن میں دو عظیم الشان تاریخی دیگیں موجود ہیں جو چار صدیوں سے لاکھوں زائرین میں نیاز تقسیم کر رہی ہیں۔ بڑی دیگ 1567ء میں شہنشاہ اکبر نے پیش کی تھی۔",
            "چھوٹی دیگ 1613ء میں شہنشاہ جہانگیر نے نذر کی۔ یہ دونوں دیگیں خواجہ غریب نوازؒ کی مہمان نوازی کی زندہ علامت ہیں۔",
          ],
        },
        {
          id: "niyaz-ingredients",
          indexLabel: "02",
          heading: "مقدس دیگ میں کیا تیار ہوتا ہے؟ (100% سبزی خور نیاز)",
          paragraphs: [
            "بڑی اور چھوٹی دیگ میں پکائی جانے والی نیاز سو فیصد خالص سبزی خور زعفرانی میٹھے چاول (زردہ) ہوتی ہے، جسے ہر مذہب اور عقیدے کے لوگ پورے اطمینان سے تناول فرماتے ہیں۔",
          ],
          keyPoints: [
            "اعلیٰ اجزاء: عمدہ باسمتی چاول، خالص دیسی گھی، چینی، کشمیری زعفران، الائچی اور خشک میوہ جات۔",
            "رات بھر تیاری: روایتی خدمتگار دعا اور درود شریف کے ساتھ رات بھر نیاز تیار کرتے ہیں۔",
            "عوام میں تقسیم: فاتحہ کے بعد ہزاروں زائرین اور مستحقین میں گرم تبرک تقسیم کیا جاتا ہے۔",
          ],
        },
        {
          id: "sponsorship-options",
          indexLabel: "03",
          heading: "مکمل منت کی دیگ یا جزوی نیاز کا حصہ",
          paragraphs: [
            "مکمل بڑی دیگ کا تعاون تقریباً ₹2,25,000 اور چھوٹی دیگ کا تقریباً ₹1,50,000 سے شروع ہوتا ہے، جس میں تمام اجزاء، پکوائی اور تقسیم شامل ہے۔",
            "عقیدت مند اپنی استطاعت کے مطابق چھوٹی شاہی دیگ یا کسی بھی رقم کا جزوی نیاز حصہ بھی آن لائن بک کر سکتے ہیں۔",
          ],
        },
        {
          id: "how-to-book",
          indexLabel: "04",
          heading: "آن لائن اجمیر شریف دیگ کیسے بک کریں",
          paragraphs: [
            "اگر آپ اجمیر سے باہر یا بیرونِ ملک مقیم ہیں تب بھی ہمارے آفیشل شاہی دیگ بکنگ پورٹل کے ذریعے آن لائن بکنگ کر کے مستند رسید حاصل کر سکتے ہیں۔",
          ],
        },
      ],
      pullQuote: {
        text: "خواجہ غریب نوازؒ کے در پر ہزاروں لوگوں کو نیاز کھلانا چار سو سالہ برکت اور شکرگزاری کے دریا میں شامل ہونا ہے۔",
        attribution: "شاہی دیگ و نیاز ڈیسک — مولائی گروہ فاؤنڈیشن",
      },
      faqs: [
        {
          question: "اجمیر شریف میں بڑی اور چھوٹی دیگ بکنگ کی رقم کتنی ہے؟",
          answer:
            "مکمل بڑی دیگ تقریباً ₹2,25,000 اور چھوٹی دیگ تقریباً ₹1,50,000 سے شروع ہوتی ہے، جبکہ عقیدت مند کسی بھی رقم کا جزوی حصہ بھی شامل کر سکتے ہیں۔",
        },
        {
          question: "کیا اجمیر شریف کی دیگ نیاز مکمل سبزی خور ہوتی ہے؟",
          answer: "جی ہاں، بڑی اور چھوٹی دیگ میں پکنے والے زعفرانی میٹھے چاول سو فیصد سبزی خور ہوتے ہیں۔",
        },
        {
          question: "کیا اجمیر سے باہر رہ کر آن لائن دیگ بک کی جا سکتی ہے؟",
          answer:
            "جی ہاں، دنیا بھر سے زائرین مولائی گروہ فاؤنڈیشن کے آن لائن پورٹل کے ذریعے دیگ یا نیاز کا حصہ بک کر سکتے ہیں۔",
        },
        {
          question: "بڑی دیگ اور چھوٹی دیگ کی گنجائش کتنی ہے؟",
          answer: "بڑی دیگ میں تقریباً 4,800 کلوگرام اور چھوٹی دیگ میں تقریباً 2,400 کلوگرام نیاز تیار ہوتی ہے۔",
        },
      ],
      primaryCta: { label: "آن لائن شاہی دیگ بک کریں", to: "/deg-booking" },
      secondaryCta: { label: "دیگ اور نیاز تفصیلات", to: "/activities" },
    },
  },
  {
    slug: "/ajmer-sharif-langar-niyaz",
    orderNumber: "04",
    category: "langar",
    image: "/langar-fatimiyyah.jpg",
    accentCrimson: true,
    en: {
      kicker: "Guide 04 · Hussaini Langar, Niyaz & Ajmer Donation",
      title: "Hussaini Langar, Daily Niyaz & Ajmer Sharif Donation Guide",
      subtitle:
        "Discover the sacred tradition of Hussaini Langar at Jhalra Sharif near Ajmer Sharif Dargah on 10th Muharram (Ashura), year-round Khidmat-e-Khalq food drives, and transparent ways to sponsor meals or donate online.",
      summary:
        "Complete guide to Hussaini Langar at Jhalra Sharif Ajmer, Ashura meal service in memory of Imam Hussain (AS), Niyaz & Sadqah feeding, and online sponsorship.",
      readingTime: "5 min read",
      imageAlt: "Hussaini Langar community meal distribution organised by Maulai Growh Foundation in Ajmer Sharif",
      imageCaption: "Fig. 4 — Devotees and families receiving warm Hussaini Langar meals in Ajmer Sharif.",
      utilityFacts: [
        { label: "Sacred Venue", value: "Jhalra Sharif, Ajmer Sharif Dargah" },
        { label: "Flagship Occasion", value: "10th Muharram (Yaum-e-Ashura)" },
        { label: "Year-Round Welfare", value: "Daily Food, Education & Relief" },
        { label: "Receipt & Records", value: "Official Sponsorship Confirmation" },
      ],
      chapters: [
        {
          id: "hussaini-langar-tradition",
          indexLabel: "01",
          heading: "The Sacred Tradition of Hussaini Langar at Jhalra Sharif, Ajmer",
          paragraphs: [
            "Rooted deeply in love for the Ahlul Bayt (AS) and Hazrat Khwaja Garib Nawaz's own devotion to Imam Hussain (AS), Maulai Growh Foundation organises the annual Hussaini Langar at historic Jhalra Sharif adjacent to Ajmer Sharif Dargah on the 10th of Muharram (Yaum-e-Ashura).",
            "Thousands of pilgrims, Azadars, local families, daily-wage workers, and travellers are served freshly prepared warm meals with utmost dignity and zero distinction — honouring the eternal sacrifice of Karbala through compassion and nourishment.",
          ],
        },
        {
          id: "year-round-niyaz",
          indexLabel: "02",
          heading: "Daily Niyaz, Sadqah & Community Welfare in Ajmer Sharif",
          paragraphs: [
            "Beyond Ashura and Ayyam-e-Fatimiyyah, the Foundation's humanitarian mission continues throughout the year across Ajmer and Rajasthan. Contributions directly sustain regular Langar and Niyaz feeding for the hungry, winter blanket distributions, educational scholarships for deserving children, and medical relief camps.",
          ],
          keyPoints: [
            "Hussaini Langar Sponsorship: Sponsor dedicated meal quantities or contribute toward the grand 10th Muharram Jhalra Sharif Langar.",
            "Esale Sawab & Sadqah Niyaz: Offer food distribution in memory of departed loved ones or for health, peace, and barakah.",
            "General Welfare Donation: Support education, healthcare, and seasonal humanitarian drives across Ajmer.",
          ],
        },
        {
          id: "how-to-sponsor",
          indexLabel: "03",
          heading: "How to Sponsor Hussaini Langar or Donate Online in Ajmer Sharif",
          paragraphs: [
            "Donors across India and abroad can participate cleanly through our dedicated Hussaini Langar Sponsorship Portal or General Donation page. Every registered sponsorship generates a verifiable reference number and official acknowledgment record from our Ajmer Sharif Markaz.",
          ],
        },
      ],
      pullQuote: {
        text: "Serving warm food in the name of Imam Hussain (AS) at Ajmer Sharif turns remembrance into living mercy for every hungry soul.",
        attribution: "Hussaini Langar Initiative — Jhalra Sharif, Ajmer",
      },
      faqs: [
        {
          question: "Where is Hussaini Langar held in Ajmer Sharif?",
          answer:
            "Maulai Growh Foundation organises the flagship Hussaini Langar at Jhalra Sharif, right near Ajmer Sharif Dargah in Ajmer, Rajasthan, especially on 10th Muharram (Yaum-e-Ashura).",
        },
        {
          question: "How can I sponsor Hussaini Langar or Niyaz in Ajmer Sharif online?",
          answer:
            "You can register your meal sponsorship directly through the Hussaini Langar Portal on our website, select your contribution option, include your Dua or Esale Sawab intention, and receive an official reference acknowledgment.",
        },
        {
          question: "Who receives the food from Ajmer Sharif Langar and donations?",
          answer:
            "Meals are served freely and respectfully to visiting Zaireen, local needy families, daily-wage earners, orphans, and anyone arriving at the Langar without discrimination.",
        },
        {
          question: "Can I make a general donation for education and winter relief in Ajmer?",
          answer:
            "Yes. Our General Donation page supports year-round Khidmat-e-Khalq initiatives in Ajmer including food packs, winter blanket drives, student scholarships, and healthcare support.",
        },
      ],
      primaryCta: { label: "Sponsor Hussaini Langar", to: "/hussaini-langar-portal" },
      secondaryCta: { label: "Make a General Donation", to: "/donate" },
    },
    hi: {
      kicker: "गाइड 04 · हुसैनी लंगर, नियाज़ और अजमेर दान",
      title: "हुसैनी लंगर, दैनिक नियाज़ और अजमेर शरीफ़ दान गाइड",
      subtitle:
        "10 मुहर्रम (आशूरा) पर अजमेर शरीफ़ के झालरा शरीफ़ में आयोजित होने वाले हुसैनी लंगर, वर्ष भर की खिदमत-ए-ख़ल्क़ और ऑनलाइन भोजन सेवा में सहयोग करने की पूरी जानकारी।",
      summary:
        "झालरा शरीफ़ अजमेर में हुसैनी लंगर की परंपरा, नियाज़ व सदक़ा भोजन सेवा और ऑनलाइन दान की पारदर्शी प्रक्रिया।",
      readingTime: "5 मिनट पठन",
      imageAlt: "अजमेर शरीफ़ में मौलाई ग्रोह फ़ाउंडेशन द्वारा हुसैनी लंगर वितरण",
      imageCaption: "चित्र 4 — अजमेर शरीफ़ में ज़ायरीन और ज़रूरतमंदों के बीच हुसैनी लंगर का वितरण।",
      utilityFacts: [
        { label: "पावन स्थल", value: "झालरा शरीफ़, अजमेर शरीफ़ दरगाह" },
        { label: "प्रमुख अवसर", value: "10 मुहर्रम (यौम-ए-आशूरा)" },
        { label: "वर्ष भर सेवा", value: "भोजन, शिक्षा और चिकित्सा सहायता" },
        { label: "आधिकारिक रिकॉर्ड", value: "प्रमाणित रसीद व संदर्भ संख्या" },
      ],
      chapters: [
        {
          id: "hussaini-langar-tradition",
          indexLabel: "01",
          heading: "अजमेर के झालरा शरीफ़ में हुसैनी लंगर की पावन परंपरा",
          paragraphs: [
            "अहलुल बैत (अ.स.) की मोहब्बत और इमाम हुसैन (अ.स.) की याद में मौलाई ग्रोह फ़ाउंडेशन हर साल 10 मुहर्रम (आशूरा) को अजमेर शरीफ़ दरगाह के पास ऐतिहासिक झालरा शरीफ़ में विशाल हुसैनी लंगर का आयोजन करता है।",
            "हज़ारों ज़ायरीन, अज़ादार और ज़रूरतमंद परिवारों को बिना किसी भेदभाव के सम्मानपूर्वक ताज़ा भोजन परोसा जाता है।",
          ],
        },
        {
          id: "year-round-niyaz",
          indexLabel: "02",
          heading: "अजमेर शरीफ़ में दैनिक नियाज़, सदक़ा और समाज कल्याण",
          paragraphs: [
            "आशूरा के अलावा भी फ़ाउंडेशन पूरे वर्ष अजमेर में भोजन वितरण, सर्दियों में कंबल सेवा, ज़रूरतमंद बच्चों की शिक्षा और स्वास्थ्य शिविरों के माध्यम से खिदमत-ए-ख़ल्क़ जारी रखता है।",
          ],
          keyPoints: [
            "हुसैनी लंगर प्रायोजन: 10 मुहर्रम के लंगर में भोजन का सीधा सहयोग करें।",
            "ईसाल-ए-सवाब व सदक़ा नियाज़: अपने बुज़ुर्गों की याद या परिवार की सलामती के लिए भोजन वितरण।",
            "सामान्य जनकल्याण दान: शिक्षा, चिकित्सा और मानवीय सहायता के लिए योगदान।",
          ],
        },
        {
          id: "how-to-sponsor",
          indexLabel: "03",
          heading: "ऑनलाइन हुसैनी लंगर प्रायोजन और दान कैसे करें",
          paragraphs: [
            "भारत और विदेश से श्रद्धालु हमारे आधिकारिक हुसैनी लंगर पोर्टल या दान पृष्ठ के माध्यम से सहयोग दर्ज कर सकते हैं और तुरंत आधिकारिक संदर्भ संख्या प्राप्त कर सकते हैं।",
          ],
        },
      ],
      pullQuote: {
        text: "अजमेर शरीफ़ में इमाम हुसैन (अ.स.) के नाम पर भूखों को भोजन कराना इंसानियत और रहमत की सबसे पाक सेवा है।",
        attribution: "हुसैनी लंगर पहल — झालरा शरीफ़, अजमेर",
      },
      faqs: [
        {
          question: "अजमेर शरीफ़ में हुसैनी लंगर कहाँ आयोजित होता है?",
          answer:
            "मौलाई ग्रोह फ़ाउंडेशन द्वारा 10 मुहर्रम (आशूरा) को अजमेर शरीफ़ दरगाह के पास झालरा शरीफ़ में भव्य हुसैनी लंगर आयोजित किया जाता है।",
        },
        {
          question: "ऑनलाइन हुसैनी लंगर में हिस्सा कैसे लें?",
          answer:
            "आप हमारी वेबसाइट के हुसैनी लंगर पोर्टल पर जाकर अपना सहयोग विकल्प चुन सकते हैं और आधिकारिक रसीद प्राप्त कर सकते हैं।",
        },
        {
          question: "अजमेर शरीफ़ लंगर का भोजन किन्हें मिलता है?",
          answer:
            "लंगर का भोजन ज़ायरीन, ज़रूरतमंद परिवारों, मजदूरों और हर आने वाले व्यक्ति को बिना किसी भेदभाव के सम्मानपूर्वक परोसा जाता है।",
        },
        {
          question: "क्या शिक्षा और कंबल वितरण के लिए भी दान किया जा सकता है?",
          answer:
            "जी हाँ, सामान्य दान पृष्ठ के माध्यम से अजमेर में शिक्षा, चिकित्सा और सर्दियों की राहत सेवाओं में सहयोग किया जा सकता है।",
        },
      ],
      primaryCta: { label: "हुसैनी लंगर में सहयोग करें", to: "/hussaini-langar-portal" },
      secondaryCta: { label: "सामान्य दान करें", to: "/donate" },
    },
    ur: {
      kicker: "گائیڈ 04 · حسینی لنگر، نیاز اور اجمیر عطیات",
      title: "حسینی لنگر، روزانہ نیاز اور اجمیر شریف عطیات گائیڈ",
      subtitle:
        "10 محرم (یومِ عاشورہ) پر اجمیر شریف درگاہ کے قریب جھالرا شریف میں منعقد ہونے والے حسینی لنگر، سال بھر کی خدمتِ خلق اور آن لائن تعاون کا مکمل طریقہ۔",
      summary:
        "جھالرا شریف اجمیر میں حسینی لنگر کی روایت، امام حسین علیہ السلام کی یاد میں طعام اور آن لائن اسپانسرشپ کی رہنمائی۔",
      readingTime: "5 منٹ مطالعہ",
      imageAlt: "اجمیر شریف میں مولائی گروہ فاؤنڈیشن کی جانب سے حسینی لنگر کی تقسیم",
      imageCaption: "تصویر 4 — اجمیر شریف میں زائرین اور مستحقین میں حسینی لنگر کی تقسیم۔",
      utilityFacts: [
        { label: "مقدس مقام", value: "جھالرا شریف، اجمیر شریف درگاہ" },
        { label: "مرکزی موقع", value: "10 محرم الحرام (یومِ عاشورہ)" },
        { label: "سال بھر خدمات", value: "طعام، تعلیم اور طبی امداد" },
        { label: "مستند ریکارڈ", value: "آفیشل رسید اور ریفرنس نمبر" },
      ],
      chapters: [
        {
          id: "hussaini-langar-tradition",
          indexLabel: "01",
          heading: "جھالرا شریف، اجمیر میں حسینی لنگر کی مقدس روایت",
          paragraphs: [
            "اہلِ بیت علیہم السلام کی عقیدت اور امام حسین علیہ السلام کی یاد میں مولائی گروہ فاؤنڈیشن ہر سال 10 محرم کو اجمیر شریف درگاہ کے قریب تاریخی جھالرا شریف میں عظیم الشان حسینی لنگر کا اہتمام کرتا ہے۔",
            "ہزاروں زائرین، عزاداروں اور مستحق خاندانوں کو بلا تفریق انتہائی عزت و احترام کے ساتھ تازہ طعام پیش کیا جاتا ہے۔",
          ],
        },
        {
          id: "year-round-niyaz",
          indexLabel: "02",
          heading: "اجمیر شریف میں روزانہ نیاز، صدقہ اور فلاحی خدمات",
          paragraphs: [
            "عاشورہ کے علاوہ بھی فاؤنڈیشن سال بھر اجمیر میں طعام، سردیوں میں کمبل تقسیم، مستحق طلبہ کے تعلیمی وظائف اور طبی کیمپس کے ذریعے خدمتِ خلق انجام دیتا ہے۔",
          ],
          keyPoints: [
            "حسینی لنگر اسپانسرشپ: 10 محرم کے لنگر میں طعام کا براہِ راست حصہ بنیں۔",
            "ایصالِ ثواب و صدقہ نیاز: مرحومین کے ایصالِ ثواب یا صحت و برکت کے لیے لنگر۔",
            "عمومی فلاحی عطیہ: تعلیم، صحت اور انسانی ہمدردی کے کاموں میں تعاون۔",
          ],
        },
        {
          id: "how-to-sponsor",
          indexLabel: "03",
          heading: "آن لائن حسینی لنگر اسپانسرشپ اور عطیہ کیسے کریں",
          paragraphs: [
            "دنیا بھر سے عقیدت مند ہمارے آفیشل حسینی لنگر پورٹل یا عطیات کے صفحے پر جا کر اپنا تعاون درج کرا سکتے ہیں اور مستند ریفرنس رسید حاصل کر سکتے ہیں۔",
          ],
        },
      ],
      pullQuote: {
        text: "اجمیر شریف میں امام حسین علیہ السلام کے نام پر بھوکوں کو طعام کھلانا انسانیت اور رحمت کی سب سے پاکیزہ خدمت ہے۔",
        attribution: "حسینی لنگر اقدام — جھالرا شریف، اجمیر",
      },
      faqs: [
        {
          question: "اجمیر شریف میں حسینی لنگر کہاں منعقد ہوتا ہے؟",
          answer:
            "مولائی گروہ فاؤنڈیشن ہر سال 10 محرم (یومِ عاشورہ) کو اجمیر شریف درگاہ کے قریب جھالرا شریف میں حسینی لنگر منعقد کرتا ہے۔",
        },
        {
          question: "آن لائن حسینی لنگر میں حصہ کیسے شامل کریں؟",
          answer:
            "ہماری ویب سائٹ کے حسینی لنگر پورٹل پر جا کر اپنا حصہ منتخب کریں اور آفیشل ریفرنس رسید حاصل کریں۔",
        },
        {
          question: "اجمیر شریف لنگر کا طعام کن لوگوں کو دیا جاتا ہے؟",
          answer:
            "لنگر کا طعام تمام زائرین، مستحق خاندانوں، مزدوروں اور ہر آنے والے کو بلا تفریق احترام کے ساتھ پیش کیا جاتا ہے۔",
        },
        {
          question: "کیا تعلیم اور سردیوں کی امداد کے لیے بھی عطیہ دیا جا سکتا ہے؟",
          answer:
            "جی ہاں، عمومی عطیات کے صفحے کے ذریعے اجمیر میں تعلیم، صحت اور فلاحی خدمات میں تعاون کیا جا سکتا ہے۔",
        },
      ],
      primaryCta: { label: "حسینی لنگر اسپانسر کریں", to: "/hussaini-langar-portal" },
      secondaryCta: { label: "عمومی عطیہ کریں", to: "/donate" },
    },
  },
  {
    slug: "/khuddam-e-khwaja-ajmer-contact",
    orderNumber: "05",
    category: "khuddam",
    image: "/chairman.jpg",
    en: {
      kicker: "Guide 05 · Khuddam-e-Khwaja & Official Ajmer Contact",
      title: "Khuddam-e-Khwaja Ajmer Sharif: Heritage, Guidance & Official Contact",
      subtitle:
        "Understand the 800-year ancestral role of Khuddam-e-Khwaja (Khadim Sahib) at Ajmer Sharif Dargah and connect directly with Maulai Growh Foundation's verified office on Langar Khana Street, Ajmer.",
      summary:
        "Guide to the hereditary Khuddam-e-Khwaja lineage at Ajmer Sharif Dargah, verified Markaz office address, official phone/WhatsApp desk, and Ziarat & Dua assistance.",
      readingTime: "5 min read",
      imageAlt: "Syed Gous Gaznavi Gurdezi, Chairman of Maulai Growh Foundation and Khuddam-e-Khwaja heritage in Ajmer Sharif",
      imageCaption: "Fig. 5 — Leadership of Maulai Growh Foundation upholding Khuddam-e-Khwaja traditions in Ajmer Sharif.",
      utilityFacts: [
        { label: "Ajmer Markaz", value: "Hotel Khwaja Mahal, Langar Khana St." },
        { label: "City & PIN", value: "Ajmer, Rajasthan 305001, India" },
        { label: "Verified Phone / WA", value: "+91 96808 72049" },
        { label: "Official Email", value: "syedgggurdezi@gmail.com" },
      ],
      chapters: [
        {
          id: "who-are-khuddam",
          indexLabel: "01",
          heading: "Who Are the Khuddam-e-Khwaja of Ajmer Sharif?",
          paragraphs: [
            "For more than eight centuries, the hereditary Khuddam-e-Khwaja (descendants of the earliest companions and disciples of Hazrat Khwaja Moinuddin Chishti) have served as the spiritual caretakers of the Astana Sharif in Ajmer. From performing daily Khidmat-e-Mazar, Roshni, and Karka to guiding visiting Zaireen in offering Chadar, Fateha, and Dua, the Khuddam preserve the authentic centuries-old protocol of the shrine.",
          ],
        },
        {
          id: "how-we-assist",
          indexLabel: "02",
          heading: "How Maulai Growh Foundation Assists Visiting & Remote Zaireen",
          paragraphs: [
            "Headquartered steps away from Ajmer Sharif Dargah at Hotel Khwaja Mahal, Langar Khana Street, Maulai Growh Foundation bridges sacred heritage with organised humanitarian service. Whether you are planning your first pilgrimage to Ajmer or connecting from another city or country, our Ajmer desk assists with:",
          ],
          keyPoints: [
            "Ziarat & Dargah Guidance: Timings, Adab, and respectful guidance for families, elders, and international visitors.",
            "Chadar, Dua & Niyaz Coordination: Transparent arrangement of Shahi Deg Niyaz, Fateha, and Hussaini Langar sponsorship.",
            "Community & Charitable Support: Connecting donors directly with genuine food, education, and relief work in Ajmer Sharif.",
          ],
        },
        {
          id: "verified-contact",
          indexLabel: "03",
          heading: "Official Ajmer Sharif Markaz Contact Details",
          paragraphs: [
            "To avoid confusion or unverified intermediaries, always communicate directly via our official channels listed on maulaigrowhfoundation.com. Our Ajmer Sharif office is located at Hotel Khwaja Mahal, Langar Khana Street, Ajmer, Rajasthan 305001, and our direct Phone / WhatsApp assistance desk is +91 96808 72049.",
          ],
        },
      ],
      pullQuote: {
        text: "True Khidmat at Ajmer Sharif is anchored in sincerity, transparency, and welcoming every guest of Khwaja Garib Nawaz as family.",
        attribution: "Maulai Growh Foundation — Langar Khana Street, Ajmer Sharif",
      },
      faqs: [
        {
          question: "How can I contact an official Khadim or Ajmer Sharif guidance desk?",
          answer:
            "You can contact Maulai Growh Foundation's Ajmer Sharif Markaz directly via phone or WhatsApp at +91 96808 72049, by email at syedgggurdezi@gmail.com, or by visiting Hotel Khwaja Mahal, Langar Khana Street, Ajmer 305001.",
        },
        {
          question: "What is the role of Khuddam-e-Khwaja at Ajmer Sharif Dargah?",
          answer:
            "Khuddam-e-Khwaja are the hereditary spiritual caretakers who perform daily rituals inside the Astana Sharif, guide devotees in Ziarat and Dua, and preserve the 800-year-old Chishti traditions of Ajmer Sharif.",
        },
        {
          question: "Where is Maulai Growh Foundation located relative to Ajmer Sharif Dargah?",
          answer:
            "The Foundation's office is located at Hotel Khwaja Mahal on Langar Khana Street, right in the immediate Dargah area of Ajmer, Rajasthan (PIN 305001).",
        },
        {
          question: "Can international devotees request Dua, Deg Niyaz, or Langar through the Ajmer desk?",
          answer:
            "Yes. Devotees from across India and overseas regularly connect via WhatsApp (+91 96808 72049) or our online Deg & Hussaini Langar portals to coordinate authentic Niyaz and Langar services in Ajmer Sharif.",
        },
      ],
      primaryCta: { label: "Open Official Contact Page", to: "/contact" },
      secondaryCta: { label: "Meet Leadership & Heritage", to: "/leadership" },
    },
    hi: {
      kicker: "गाइड 05 · खुद्दाम-ए-ख्वाजा और आधिकारिक अजमेर संपर्क",
      title: "खुद्दाम-ए-ख्वाजा अजमेर शरीफ़: विरासत, मार्गदर्शन और आधिकारिक संपर्क",
      subtitle:
        "अजमेर शरीफ़ दरगाह में खुद्दाम-ए-ख्वाजा की 800 वर्ष पुरानी पावन विरासत जानें और लंगर खाना स्ट्रीट, अजमेर स्थित मौलाई ग्रोह फ़ाउंडेशन के आधिकारिक कार्यालय से सीधे जुड़ें।",
      summary:
        "खुद्दाम-ए-ख्वाजा की भूमिका, ज़ियारत व दुआ मार्गदर्शन, और अजमेर शरीफ़ मरकज़ के प्रामाणिक संपर्क विवरण।",
      readingTime: "5 मिनट पठन",
      imageAlt: "मौलाई ग्रोह फ़ाउंडेशन के चेयरमैन और अजमेर शरीफ़ खुद्दाम-ए-ख्वाजा विरासत",
      imageCaption: "चित्र 5 — अजमेर शरीफ़ में खुद्दाम-ए-ख्वाजा की परंपरा को आगे बढ़ाता मौलाई ग्रोह फ़ाउंडेशन।",
      utilityFacts: [
        { label: "अजमेर मरकज़", value: "होटल ख्वाजा महल, लंगर खाना स्ट्रीट" },
        { label: "शहर व पिनकोड", value: "अजमेर, राजस्थान 305001, भारत" },
        { label: "फ़ोन / व्हाट्सएप", value: "+91 96808 72049" },
        { label: "आधिकारिक ईमेल", value: "syedgggurdezi@gmail.com" },
      ],
      chapters: [
        {
          id: "who-are-khuddam",
          indexLabel: "01",
          heading: "अजमेर शरीफ़ के खुद्दाम-ए-ख्वाजा कौन हैं?",
          paragraphs: [
            "आठ सदियों से अधिक समय से खुद्दाम-ए-ख्वाजा हज़रत ख्वाजा मोइनुद्दीन चिश्ती (अ.स.) के आस्ताने की दैनिक खिदमत, रोशनी व कर्का रस्मों का संचालन और ज़ायरीन को ज़ियारत व दुआ में मार्गदर्शन प्रदान करते आ रहे हैं।",
          ],
        },
        {
          id: "how-we-assist",
          indexLabel: "02",
          heading: "मौलाई ग्रोह फ़ाउंडेशन ज़ायरीन की सहायता कैसे करता है",
          paragraphs: [
            "दरगाह शरीफ़ के पास लंगर खाना स्ट्रीट स्थित हमारा मरकज़ अजमेर आने वाले और दूर-दराज़ से जुड़ने वाले सभी अक़ीदतमंदों की पारदर्शी सहायता करता है:",
          ],
          keyPoints: [
            "ज़ियारत व दरगाह मार्गदर्शन: परिवारों और पहली बार आने वाले ज़ायरीन के लिए सही समय व अदब की जानकारी।",
            "चादर, दुआ और देग नियाज़: शाही देग और हुसैनी लंगर का प्रामाणिक व पारदर्शी प्रबंधन।",
            "सामाजिक व मानवीय सेवा: अजमेर में शिक्षा, भोजन और ज़रूरतमंदों की सीधी मदद।",
          ],
        },
        {
          id: "verified-contact",
          indexLabel: "03",
          heading: "आधिकारिक अजमेर शरीफ़ मरकज़ संपर्क विवरण",
          paragraphs: [
            "किसी भी भ्रम से बचने के लिए हमेशा हमारी आधिकारिक वेबसाइट पर दिए गए नंबर (+91 96808 72049) और पते (होटल ख्वाजा महल, लंगर खाना स्ट्रीट, अजमेर 305001) पर ही संपर्क करें।",
          ],
        },
      ],
      pullQuote: {
        text: "अजमेर शरीफ़ में सच्ची खिदमत ईमानदारी, पारदर्शिता और ख्वाजा ग़रीब नवाज़ के हर मेहमान के आदर-सत्कार में है।",
        attribution: "मौलाई ग्रोह फ़ाउंडेशन — लंगर खाना स्ट्रीट, अजमेर शरीफ़",
      },
      faqs: [
        {
          question: "अजमेर शरीफ़ मार्गदर्शन या आधिकारिक डेस्क से कैसे संपर्क करें?",
          answer:
            "आप सीधे +91 96808 72049 (फ़ोन/व्हाट्सएप), syedgggurdezi@gmail.com या होटल ख्वाजा महल, लंगर खाना स्ट्रीट, अजमेर 305001 पर संपर्क कर सकते हैं।",
        },
        {
          question: "अजमेर शरीफ़ दरगाह में खुद्दाम-ए-ख्वाजा की क्या भूमिका है?",
          answer:
            "खुद्दाम-ए-ख्वाजा सदियों से आस्ताना शरीफ़ की दैनिक खिदमत, पारंपरिक रस्मों और ज़ायरीन की ज़ियारत व दुआ में मार्गदर्शन करते हैं।",
        },
        {
          question: "मौलाई ग्रोह फ़ाउंडेशन का कार्यालय दरगाह से कितनी दूर है?",
          answer:
            "हमारा कार्यालय दरगाह क्षेत्र में ही होटल ख्वाजा महल, लंगर खाना स्ट्रीट, अजमेर (305001) में स्थित है।",
        },
        {
          question: "क्या विदेश से भी दुआ, देग नियाज़ या लंगर के लिए संपर्क किया जा सकता है?",
          answer:
            "जी हाँ, भारत और विदेश के श्रद्धालु व्हाट्सएप (+91 96808 72049) या हमारे ऑनलाइन पोर्टल से जुड़ सकते हैं।",
        },
      ],
      primaryCta: { label: "आधिकारिक संपर्क पृष्ठ खोलें", to: "/contact" },
      secondaryCta: { label: "नेतृत्व और विरासत देखें", to: "/leadership" },
    },
    ur: {
      kicker: "گائیڈ 05 · خدامِ خواجہ اور آفیشل اجمیر رابطہ",
      title: "خدامِ خواجہ اجمیر شریف: میراث، رہنمائی اور آفیشل رابطہ",
      subtitle:
        "اجمیر شریف درگاہ میں خدامِ خواجہ کی آٹھ سو سالہ مقدس خدمت کو جانیں اور لنگر خانہ اسٹریٹ، اجمیر میں واقع مولائی گروہ فاؤنڈیشن کے مستند دفتر سے براہِ راست رابطہ کریں۔",
      summary:
        "خدامِ خواجہ کی روحانی ذمہ داریاں، زیارت و دعا کی رہنمائی، اور اجمیر شریف مرکز کے مستند رابطہ تفصیلات۔",
      readingTime: "5 منٹ مطالعہ",
      imageAlt: "مولائی گروہ فاؤنڈیشن کے چیئرمین اور اجمیر شریف خدامِ خواجہ کی میراث",
      imageCaption: "تصویر 5 — اجمیر شریف میں خدامِ خواجہ کی روایت کو آگے بڑھاتی مولائی گروہ فاؤنڈیشن کی قیادت۔",
      utilityFacts: [
        { label: "اجمیر مرکز", value: "ہوٹل خواجہ محل، لنگر خانہ اسٹریٹ" },
        { label: "شہر و پن کوڈ", value: "اجمیر، راجستھان 305001، بھارت" },
        { label: "فون / واٹس ایپ", value: "+91 96808 72049" },
        { label: "آفیشل ای میل", value: "syedgggurdezi@gmail.com" },
      ],
      chapters: [
        {
          id: "who-are-khuddam",
          indexLabel: "01",
          heading: "اجمیر شریف کے خدامِ خواجہ کون ہیں؟",
          paragraphs: [
            "آٹھ صدیوں سے خدامِ خواجہ حضرت خواجہ معین الدین چشتیؒ کے آستانہ شریف کی روزانہ خدمت، رسمِ روشنی و کرکا کی ادائیگی اور زائرین کو زیارت، چادر اور دعا کی رہنمائی فراہم کرتے آ رہے ہیں۔",
          ],
        },
        {
          id: "how-we-assist",
          indexLabel: "02",
          heading: "مولائی گروہ فاؤنڈیشن زائرین کی رہنمائی کیسے کرتا ہے",
          paragraphs: [
            "درگاہ شریف کے قریب لنگر خانہ اسٹریٹ پر واقع ہمارا مرکز اجمیر آنے والے اور بیرونِ شہر و بیرونِ ملک مقیم عقیدت مندوں کی شفاف رہنمائی کرتا ہے:",
          ],
          keyPoints: [
            "زیارت و درگاہ رہنمائی: خاندانوں اور نئے زائرین کے لیے اوقات اور آداب کی مکمل مدد۔",
            "چادر، دعا اور دیگ نیاز: شاہی دیگ نیاز اور حسینی لنگر کا مستند انتظام۔",
            "سماجی و فلاحی خدمت: اجمیر شریف میں طعام، تعلیم اور مستحقین کی براہِ راست امداد۔",
          ],
        },
        {
          id: "verified-contact",
          indexLabel: "03",
          heading: "اجمیر شریف مرکز کے آفیشل رابطہ تفصیلات",
          paragraphs: [
            "کسی بھی الجھن سے بچنے کے لیے ہمیشہ ہمارے آفیشل فون / واٹس ایپ (+91 96808 72049) اور مرکز کے پتے (ہوٹل خواجہ محل، لنگر خانہ اسٹریٹ، اجمیر 305001) پر رابطہ فرمائیں۔",
          ],
        },
      ],
      pullQuote: {
        text: "اجمیر شریف میں سچی خدمت خلوص، شفافیت اور خواجہ غریب نوازؒ کے ہر مہمان کے احترام میں ہے۔",
        attribution: "مولائی گروہ فاؤنڈیشن — لنگر خانہ اسٹریٹ، اجمیر شریف",
      },
      faqs: [
        {
          question: "اجمیر شریف رہنمائی یا آفیشل دفتر سے کیسے رابطہ کریں؟",
          answer:
            "آپ براہِ راست +91 96808 72049 (فون یا واٹس ایپ)، syedgggurdezi@gmail.com یا ہوٹل خواجہ محل، لنگر خانہ اسٹریٹ، اجمیر 305001 پر رابطہ کر سکتے ہیں۔",
        },
        {
          question: "اجمیر شریف درگاہ میں خدامِ خواجہ کی کیا ذمہ داری ہے؟",
          answer:
            "خدامِ خواجہ صدیوں سے آستانہ شریف کی روزانہ خدمت، روایتی رسومات اور زائرین کی زیارت و دعا میں رہنمائی کرتے ہیں۔",
        },
        {
          question: "مولائی گروہ فاؤنڈیشن کا دفتر درگاہ سے کتنا قریب ہے؟",
          answer: "ہمارا دفتر درگاہ کے بالکل قریب ہوٹل خواجہ محل، لنگر خانہ اسٹریٹ، اجمیر (305001) میں واقع ہے۔",
        },
        {
          question: "کیا بیرونِ ملک سے بھی دعا، دیگ نیاز یا لنگر کے لیے رابطہ ممکن ہے؟",
          answer:
            "جی ہاں، دنیا بھر سے زائرین واٹس ایپ (+91 96808 72049) یا ہمارے آن لائن پورٹلز کے ذریعے رابطہ کر سکتے ہیں۔",
        },
      ],
      primaryCta: { label: "آفیشل رابطہ صفحہ کھولیں", to: "/contact" },
      secondaryCta: { label: "قیادت اور میراث دیکھیں", to: "/leadership" },
    },
  },
];

export const AJMER_GUIDES_BY_SLUG: Record<string, AjmerGuideDefinition> = Object.fromEntries(
  AJMER_GUIDES.map((guide) => [guide.slug, guide])
);

export function getGuideLangKey(language: Language): "en" | "hi" | "ur" {
  if (language === "hi" || language === "ur") {
    return language;
  }
  return "en";
}
