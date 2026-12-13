import { AJMER_GUIDES, AJMER_GUIDES_BY_SLUG } from "../data/ajmerGuidesData";

export const SITE_URL = "https://maulaigrowhfoundation.com";
export const SITE_NAME = "Maulai Growh Foundation";
export const SITE_ALTERNATE_NAME = "Ajmer Sharif Markaz";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/ajmer-new-1.jpeg`;
export const ORG_LOGO_URL = `${SITE_URL}/logo.png`;

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface RelatedLinkItem {
  label: string;
  path: string;
}

export interface RouteSeoConfig {
  path: string;
  canonicalPath: string;
  title: string;
  description: string;
  keywords: string;
  h1: string;
  hasOwnH1: boolean;
  ogType: "website" | "article";
  ogImage: string;
  ogImageAlt: string;
  robots: string;
  breadcrumbs: BreadcrumbItem[];
  relatedLinks: RelatedLinkItem[];
  articleMeta?: {
    headline: string;
    description: string;
    image: string;
    section: string;
  };
}

const INDEX_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

export const ROUTE_SEO_MAP: Record<string, RouteSeoConfig> = {
  "/": {
    path: "/",
    canonicalPath: "/",
    title: "Maulai Growh Foundation | Ajmer Sharif Markaz & Khidmat",
    description:
      "Official website of Maulai Growh Foundation in Ajmer Sharif, Rajasthan. Dedicated to Khidmat-e-Khalq, Hussaini Langar, sacred Deg & Niyaz, and social welfare.",
    keywords:
      "Maulai Growh Foundation, Ajmer Sharif Dargah, Ajmer Sharif, Khwaja Garib Nawaz, Khwaja Saab Ajmer, Dargah Ajmer timing, Hussaini Langar, Bari Deg Ajmer Sharif, Chhoti Deg, Niyaz, Khuddam-e-Khwaja",
    h1: "Maulai Growh Foundation – Ajmer Sharif Markaz",
    hasOwnH1: true,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Maulai Growh Foundation at Ajmer Sharif Dargah, Rajasthan",
    robots: INDEX_ROBOTS,
    breadcrumbs: [{ name: "Home", path: "/" }],
    relatedLinks: [],
  },

  "/about": {
    path: "/about",
    canonicalPath: "/about",
    title: "About Maulai Growh Foundation | Ajmer Sharif",
    description:
      "Learn about Maulai Growh Foundation in Ajmer Sharif, Rajasthan—our spiritual heritage rooted in Khwaja Garib Nawaz (AS), Khuddam traditions, and humanity.",
    keywords:
      "About Maulai Growh Foundation, Ajmer Sharif Foundation, Khwaja Garib Nawaz heritage, Khuddam-e-Khwaja Ajmer, Sufi charitable trust Ajmer, Rajasthan",
    h1: "About Maulai Growh Foundation – Ajmer Sharif",
    hasOwnH1: false,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Ajmer Sharif Dargah and Maulai Growh Foundation heritage",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
    ],
    relatedLinks: [
      { label: "Ajmer Sharif Guides", path: "/ajmer-sharif-guides" },
      { label: "Ajmer Sharif Dargah Guide", path: "/ajmer-sharif-dargah-guide" },
      { label: "Hussaini Langar Ajmer", path: "/langar" },
      { label: "Contact Ajmer Office", path: "/contact" },
    ],
  },

  "/langar": {
    path: "/langar",
    canonicalPath: "/langar",
    title: "Hussaini Langar Ajmer | Maulai Growh Foundation",
    description:
      "Discover Hussaini Langar in Ajmer Sharif by Maulai Growh Foundation at Jhalra Sharif on 10th Muharram (Ashura), serving free meals in honour of Imam Hussain.",
    keywords:
      "Hussaini Langar Ajmer, Hussaini Langar Jhalra Sharif, 10th Muharram Ashura Ajmer, Imam Hussain Langar, Ajmer Sharif free meals, Maulai Growh Foundation",
    h1: "Hussaini Langar Ajmer – Jhalra Sharif, Ajmer Sharif Dargah",
    hasOwnH1: false,
    ogType: "article",
    ogImage: `${SITE_URL}/langar-fatimiyyah.jpg`,
    ogImageAlt: "Hussaini Langar community meal service in Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Hussaini Langar", path: "/langar" },
    ],
    relatedLinks: [
      { label: "Hussaini Langar Sponsorship Form", path: "/hussaini-langar-portal" },
      { label: "Ajmer Deg & Niyaz Services", path: "/activities" },
      { label: "Social Welfare in Ajmer", path: "/mission" },
      { label: "Donate Now", path: "/donate" },
    ],
    articleMeta: {
      headline: "Hussaini Langar Ajmer at Jhalra Sharif, Ajmer Sharif Dargah",
      description:
        "Tradition and charitable meal service of Hussaini Langar organised by Maulai Growh Foundation in Ajmer Sharif in sacred remembrance of Imam Hussain (AS).",
      image: `${SITE_URL}/langar-fatimiyyah.jpg`,
      section: "Charitable Initiatives",
    },
  },

  "/hussaini-langar-portal": {
    path: "/hussaini-langar-portal",
    canonicalPath: "/hussaini-langar-portal",
    title: "Hussaini Langar Sponsorship | Maulai Growh Foundation",
    description:
      "Sponsor or contribute to the 10th Muharram (Ashura) Hussaini Langar at Jhalra Sharif, Ajmer Sharif Dargah through Maulai Growh Foundation's official portal.",
    keywords:
      "Hussaini Langar Sponsorship, Hussaini Langar Ajmer Donation, 10th Muharram Jhalra Sharif, Ajmer Sharif Dargah Langar, Maulai Growh Foundation",
    h1: "Hussaini Langar Sponsorship & Contribution Portal",
    hasOwnH1: true,
    ogType: "website",
    ogImage: `${SITE_URL}/langar-fatimiyyah.jpg`,
    ogImageAlt: "Hussaini Langar sponsorship at Jhalra Sharif, Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Hussaini Langar", path: "/langar" },
      { name: "Sponsorship Form", path: "/hussaini-langar-portal" },
    ],
    relatedLinks: [
      { label: "About Hussaini Langar", path: "/langar" },
      { label: "Ajmer Deg & Niyaz Booking", path: "/deg-booking" },
      { label: "General Donation", path: "/donate" },
      { label: "Contact Ajmer Office", path: "/contact" },
    ],
  },

  "/activities": {
    path: "/activities",
    canonicalPath: "/activities",
    title: "Ajmer Deg & Niyaz Services | Maulai Growh Foundation",
    description:
      "Explore sacred Bari Deg and Chhoti Deg Niyaz services at Ajmer Sharif Dargah with Maulai Growh Foundation—cauldron capacities, ingredients, and booking FAQs.",
    keywords:
      "Ajmer Deg, Bari Deg Ajmer Sharif, Chhoti Deg Ajmer, Niyaz Ajmer Dargah, Mannati Deg booking, Khwaja Garib Nawaz Deg, Maulai Growh Foundation",
    h1: "Ajmer Deg & Niyaz Services – Sacred Bari Deg and Chhoti Deg",
    hasOwnH1: false,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-2.jpeg`,
    ogImageAlt: "Sacred Bari Deg and Chhoti Deg Niyaz services at Ajmer Sharif Dargah",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Deg & Niyaz Services", path: "/activities" },
    ],
    relatedLinks: [
      { label: "Book Sacred Deg Niyaz", path: "/deg-booking" },
      { label: "Bari & Chhoti Deg Guide", path: "/bari-deg-chhoti-deg-ajmer" },
      { label: "Ajmer Sharif Dargah Guide", path: "/ajmer-sharif-dargah-guide" },
      { label: "Contact Ajmer Office", path: "/contact" },
    ],
  },

  "/deg-booking": {
    path: "/deg-booking",
    canonicalPath: "/deg-booking",
    title: "Ajmer Sharif Deg Booking | Maulai Growh Foundation",
    description:
      "Book sacred Bari Deg, Chhoti Deg, or General Non-Veg Deg Niyaz at Ajmer Sharif Dargah through Maulai Growh Foundation with transparent receipt verification.",
    keywords:
      "Ajmer Deg Booking, Book Bari Deg Ajmer Sharif, Chhoti Deg Niyaz Online, General Non-Veg Deg Ajmer, Mannati Deg Ajmer Dargah, Maulai Growh Foundation",
    h1: "Ajmer Sharif Sacred Deg & Niyaz Booking Form",
    hasOwnH1: true,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-2.jpeg`,
    ogImageAlt: "Sacred Deg booking form at Ajmer Sharif Dargah",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Deg & Niyaz Services", path: "/activities" },
      { name: "Deg Booking", path: "/deg-booking" },
    ],
    relatedLinks: [
      { label: "Deg & Niyaz Details", path: "/activities" },
      { label: "Hussaini Langar Form", path: "/hussaini-langar-portal" },
      { label: "General Donation", path: "/donate" },
      { label: "Contact Ajmer Office", path: "/contact" },
    ],
  },

  "/mission": {
    path: "/mission",
    canonicalPath: "/mission",
    title: "Social Welfare in Ajmer | Maulai Growh Foundation",
    description:
      "Explore Maulai Growh Foundation's social welfare programmes in Ajmer Sharif—free meal drives, community nourishment, education aid, and humanitarian Khidmat.",
    keywords:
      "Social Welfare in Ajmer, Ajmer Sharif Charity, Khidmat-e-Khalq Ajmer, Community Welfare Rajasthan, Maulai Growh Foundation Mission",
    h1: "Social Welfare in Ajmer – Khidmat-e-Khalq & Humanitarian Mission",
    hasOwnH1: false,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Social welfare and humanitarian Khidmat in Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Social Welfare", path: "/mission" },
    ],
    relatedLinks: [
      { label: "About Maulai Growh Foundation", path: "/about" },
      { label: "Hussaini Langar Ajmer", path: "/langar" },
      { label: "Ajmer Deg & Niyaz Services", path: "/activities" },
      { label: "Support Our Mission", path: "/donate" },
    ],
  },

  "/social-welfare": {
    path: "/social-welfare",
    canonicalPath: "/mission",
    title: "Social Welfare in Ajmer | Maulai Growh Foundation",
    description:
      "Explore Maulai Growh Foundation's social welfare programmes in Ajmer Sharif—free meal drives, community nourishment, education aid, and humanitarian Khidmat.",
    keywords:
      "Social Welfare in Ajmer, Ajmer Sharif Charity, Khidmat-e-Khalq Ajmer, Community Welfare Rajasthan, Maulai Growh Foundation Mission",
    h1: "Social Welfare in Ajmer – Khidmat-e-Khalq & Humanitarian Mission",
    hasOwnH1: false,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Social welfare and humanitarian Khidmat in Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Social Welfare", path: "/mission" },
    ],
    relatedLinks: [
      { label: "About Maulai Growh Foundation", path: "/about" },
      { label: "Hussaini Langar Ajmer", path: "/langar" },
      { label: "Ajmer Deg & Niyaz Services", path: "/activities" },
      { label: "Support Our Mission", path: "/donate" },
    ],
  },

  "/contact": {
    path: "/contact",
    canonicalPath: "/contact",
    title: "Contact Maulai Growh Foundation | Ajmer",
    description:
      "Contact Maulai Growh Foundation in Ajmer Sharif, Rajasthan for Hussaini Langar, sacred Deg & Niyaz bookings, Ziyarat guidance, and charitable enquiries.",
    keywords:
      "Contact Maulai Growh Foundation, Ajmer Sharif contact number, Langar Khana Street Ajmer, Dargah Ajmer guidance, Maulai Growh phone WhatsApp",
    h1: "Contact Maulai Growh Foundation – Ajmer Sharif",
    hasOwnH1: true,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Contact Maulai Growh Foundation in Ajmer Sharif, Rajasthan",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Contact", path: "/contact" },
    ],
    relatedLinks: [
      { label: "About the Foundation", path: "/about" },
      { label: "Hussaini Langar Ajmer", path: "/langar" },
      { label: "Ajmer Deg & Niyaz Services", path: "/activities" },
      { label: "Donate Now", path: "/donate" },
    ],
  },

  "/chishty": {
    path: "/chishty",
    canonicalPath: "/chishty",
    title: "Khwaja Garib Nawaz Heritage | Maulai Growh Foundation",
    description:
      "Explore the life, teachings, and Sufi legacy of Hazrat Khwaja Moinuddin Chishti (AS), Khwaja Garib Nawaz of Ajmer Sharif, and the Chishty path of love.",
    keywords:
      "Khwaja Garib Nawaz, Hazrat Khwaja Moinuddin Chishti, Ajmer Sharif Dargah history, Chishty Sufi order, Ajmer spiritual heritage, Maulai Growh Foundation",
    h1: "Hazrat Khwaja Moinuddin Chishti (AS) – Ajmer Sharif Spiritual Heritage",
    hasOwnH1: false,
    ogType: "article",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Ajmer Sharif Dargah of Hazrat Khwaja Moinuddin Chishti (AS)",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
      { name: "Khwaja Garib Nawaz Heritage", path: "/chishty" },
    ],
    relatedLinks: [
      { label: "Khwaja Garib Nawaz & Urs Guide", path: "/khwaja-garib-nawaz-ajmer" },
      { label: "Ajmer Sharif Dargah Guide", path: "/ajmer-sharif-dargah-guide" },
      { label: "Bari & Chhoti Deg Guide", path: "/bari-deg-chhoti-deg-ajmer" },
      { label: "Khuddam-e-Khwaja Contact", path: "/khuddam-e-khwaja-ajmer-contact" },
    ],
    articleMeta: {
      headline: "Hazrat Khwaja Moinuddin Hasan Chishti (AS) and the Ajmer Sharif Tradition",
      description:
        "Spiritual biography, humanitarian message, and Chishty heritage of Hazrat Khwaja Garib Nawaz (AS) in Ajmer Sharif, Rajasthan.",
      image: `${SITE_URL}/ajmer-new-1.jpeg`,
      section: "Spiritual Heritage",
    },
  },

  "/leadership": {
    path: "/leadership",
    canonicalPath: "/leadership",
    title: "Leadership & Lineage | Maulai Growh Foundation Ajmer",
    description:
      "Meet the spiritual leadership and hereditary Khuddam custodians guiding Maulai Growh Foundation in Ajmer Sharif, preserving centuries of Khidmat and devotion.",
    keywords:
      "Maulai Growh Foundation Leadership, Khuddam-e-Khwaja Ajmer, Syed Gous Gaznavi Gurdezi, Ajmer Sharif spiritual custodians",
    h1: "Leadership & Spiritual Heritage – Maulai Growh Foundation",
    hasOwnH1: false,
    ogType: "website",
    ogImage: `${SITE_URL}/chairman.jpg`,
    ogImageAlt: "Leadership of Maulai Growh Foundation in Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
      { name: "Leadership", path: "/leadership" },
    ],
    relatedLinks: [
      { label: "About Maulai Growh Foundation", path: "/about" },
      { label: "Chairman Message", path: "/chairman" },
      { label: "Khwaja Garib Nawaz Heritage", path: "/chishty" },
      { label: "Contact Ajmer Office", path: "/contact" },
    ],
  },

  "/chairman": {
    path: "/chairman",
    canonicalPath: "/chairman",
    title: "Chairman Message | Maulai Growh Foundation Ajmer",
    description:
      "Read the Chairman's message from Maulai Growh Foundation in Ajmer Sharif on serving humanity, sustaining Hussaini Langar, and Khwaja Garib Nawaz's teachings.",
    keywords:
      "Maulai Growh Foundation Chairman, Syed Gous Gaznavi Gurdezi, Ajmer Sharif Markaz message, Khidmat-e-Khalq",
    h1: "Chairman Message – Maulai Growh Foundation Ajmer Sharif",
    hasOwnH1: false,
    ogType: "website",
    ogImage: `${SITE_URL}/chairman.jpg`,
    ogImageAlt: "Chairman of Maulai Growh Foundation, Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Leadership", path: "/leadership" },
      { name: "Chairman Message", path: "/chairman" },
    ],
    relatedLinks: [
      { label: "Leadership & Heritage", path: "/leadership" },
      { label: "About Maulai Growh Foundation", path: "/about" },
      { label: "Social Welfare in Ajmer", path: "/mission" },
      { label: "Contact Ajmer Office", path: "/contact" },
    ],
  },

  "/events": {
    path: "/events",
    canonicalPath: "/events",
    title: "Ajmer Sharif Events | Maulai Growh Foundation",
    description:
      "Stay informed about sacred gatherings, Muharram commemorations, Urs programmes, and community welfare events by Maulai Growh Foundation in Ajmer Sharif.",
    keywords:
      "Ajmer Sharif events, Muharram Ajmer, Urs Ajmer Sharif, Maulai Growh Foundation programmes, Sufi gatherings Rajasthan",
    h1: "Sacred Gatherings & Events – Maulai Growh Foundation Ajmer",
    hasOwnH1: false,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Sacred gatherings and events at Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Events", path: "/events" },
    ],
    relatedLinks: [
      { label: "Hussaini Langar Ajmer", path: "/langar" },
      { label: "Ajmer Deg & Niyaz Services", path: "/activities" },
      { label: "Photo & Video Gallery", path: "/gallery" },
      { label: "News & Updates", path: "/news" },
    ],
  },

  "/gallery": {
    path: "/gallery",
    canonicalPath: "/gallery",
    title: "Ajmer Sharif Gallery | Maulai Growh Foundation",
    description:
      "Browse photos and videos of Ajmer Sharif Dargah, Hussaini Langar meal distribution, sacred Deg Niyaz preparations, and social welfare drives in Ajmer.",
    keywords:
      "Ajmer Sharif photos, Hussaini Langar gallery, Bari Deg photos Ajmer, Maulai Growh Foundation gallery, Dargah Ajmer images",
    h1: "Ajmer Sharif & Khidmat Photo and Video Gallery",
    hasOwnH1: false,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-2.jpeg`,
    ogImageAlt: "Photo gallery of Maulai Growh Foundation and Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Gallery", path: "/gallery" },
    ],
    relatedLinks: [
      { label: "Hussaini Langar Ajmer", path: "/langar" },
      { label: "Ajmer Deg & Niyaz Services", path: "/activities" },
      { label: "Social Welfare in Ajmer", path: "/mission" },
      { label: "Donate Now", path: "/donate" },
    ],
  },

  "/news": {
    path: "/news",
    canonicalPath: "/news",
    title: "News & Updates | Maulai Growh Foundation Ajmer",
    description:
      "Read official announcements, seasonal relief drives, educational support updates, and community welfare reports from Maulai Growh Foundation in Ajmer Sharif.",
    keywords:
      "Maulai Growh Foundation news, Ajmer Sharif welfare updates, Ajmer charity news, winter relief Ajmer, blood donation Ajmer",
    h1: "News & Community Updates – Maulai Growh Foundation Ajmer",
    hasOwnH1: false,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Community welfare news from Maulai Growh Foundation, Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "News & Updates", path: "/news" },
    ],
    relatedLinks: [
      { label: "Social Welfare in Ajmer", path: "/mission" },
      { label: "Hussaini Langar Ajmer", path: "/langar" },
      { label: "Ajmer Deg & Niyaz Services", path: "/activities" },
      { label: "Contact Ajmer Office", path: "/contact" },
    ],
  },

  "/donate": {
    path: "/donate",
    canonicalPath: "/donate",
    title: "Donate to Maulai Growh Foundation | Ajmer Sharif",
    description:
      "Support Maulai Growh Foundation in Ajmer Sharif. Contribute towards Hussaini Langar, sacred Deg & Niyaz, food distribution, and social welfare in Ajmer.",
    keywords:
      "Donate Maulai Growh Foundation, Ajmer Sharif Donation, Charity in Ajmer, Langar donation Ajmer, Niyaz contribution Ajmer Dargah",
    h1: "Donate to Maulai Growh Foundation – Support Khidmat in Ajmer",
    hasOwnH1: true,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Donate to Maulai Growh Foundation in Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Donate", path: "/donate" },
    ],
    relatedLinks: [
      { label: "Hussaini Langar Form", path: "/hussaini-langar-portal" },
      { label: "Ajmer Deg & Niyaz Booking", path: "/deg-booking" },
      { label: "Social Welfare in Ajmer", path: "/mission" },
      { label: "Contact Ajmer Office", path: "/contact" },
    ],
  },

  "/privacy-policy": {
    path: "/privacy-policy",
    canonicalPath: "/privacy-policy",
    title: "Privacy Policy | Maulai Growh Foundation Ajmer",
    description:
      "Read the Privacy Policy of Maulai Growh Foundation explaining how donor information, Deg booking details, and website visitor data are safeguarded.",
    keywords:
      "Maulai Growh Foundation Privacy Policy, donor privacy Ajmer, Ajmer Sharif website policy",
    h1: "Privacy Policy – Maulai Growh Foundation",
    hasOwnH1: true,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Maulai Growh Foundation Privacy Policy",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Privacy Policy", path: "/privacy-policy" },
    ],
    relatedLinks: [
      { label: "Terms & Refund Policy", path: "/terms-and-refund-policy" },
      { label: "About Maulai Growh Foundation", path: "/about" },
      { label: "Contact Ajmer Office", path: "/contact" },
      { label: "Donate Now", path: "/donate" },
    ],
  },

  "/terms-and-refund-policy": {
    path: "/terms-and-refund-policy",
    canonicalPath: "/terms-and-refund-policy",
    title: "Terms & Refund Policy | Maulai Growh Foundation Ajmer",
    description:
      "Read the Terms of Service, Cancellation & Refund Policy of Maulai Growh Foundation in Ajmer Sharif for donations, Sacred Deg bookings, and Hussaini Langar.",
    keywords:
      "Maulai Growh Foundation Terms, Refund Policy Ajmer Sharif, Donation Cancellation Policy, Deg Booking Terms",
    h1: "Terms & Refund Policy – Maulai Growh Foundation",
    hasOwnH1: true,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Maulai Growh Foundation Terms and Refund Policy",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Terms & Refund Policy", path: "/terms-and-refund-policy" },
    ],
    relatedLinks: [
      { label: "Privacy Policy", path: "/privacy-policy" },
      { label: "Ajmer Sharif Guides", path: "/ajmer-sharif-guides" },
      { label: "Contact Ajmer Office", path: "/contact" },
      { label: "Donate Now", path: "/donate" },
    ],
  },

  "/ajmer-sharif-guides": {
    path: "/ajmer-sharif-guides",
    canonicalPath: "/ajmer-sharif-guides",
    title: "Ajmer Sharif Dargah & Khwaja Garib Nawaz Guides",
    description:
      "Complete Ajmer Sharif Dargah guides covering ziarat timings, Khwaja Garib Nawaz Urs, Bari & Chhoti Deg booking, Hussaini Langar, and Khuddam contact.",
    keywords:
      "Ajmer Sharif Dargah guide, Khwaja Garib Nawaz Ajmer, Khwaja Saab Ajmer, Ajmer Sharif timing, Ajmer Sharif Urs, Bari Deg Chhoti Deg Ajmer, Hussaini Langar Ajmer, Khuddam-e-Khwaja Ajmer",
    h1: "Ajmer Sharif Dargah & Khwaja Garib Nawaz Guides",
    hasOwnH1: true,
    ogType: "website",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Ajmer Sharif Dargah and Khwaja Garib Nawaz Guides by Maulai Growh Foundation",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Ajmer Sharif Guides", path: "/ajmer-sharif-guides" },
    ],
    relatedLinks: [
      { label: "Ajmer Sharif Dargah Guide", path: "/ajmer-sharif-dargah-guide" },
      { label: "Khwaja Garib Nawaz & Urs Guide", path: "/khwaja-garib-nawaz-ajmer" },
      { label: "Bari & Chhoti Deg Guide", path: "/bari-deg-chhoti-deg-ajmer" },
      { label: "Khuddam-e-Khwaja Contact", path: "/khuddam-e-khwaja-ajmer-contact" },
    ],
  },

  "/ajmer-sharif-dargah-guide": {
    path: "/ajmer-sharif-dargah-guide",
    canonicalPath: "/ajmer-sharif-dargah-guide",
    title: "Ajmer Sharif Dargah Timings, Ziarat & Visitor Guide",
    description:
      "Plan your Ajmer Sharif Dargah ziarat with summer & winter timings, Roshni ritual, Jannati Darwaza, how to reach Ajmer, etiquette, and verified FAQs.",
    keywords:
      "Ajmer Sharif Dargah, Ajmer Sharif Dargah timings, Ajmer Sharif ziarat guide, Ajmer Sharif Roshni timing, Jannati Darwaza Ajmer, Ajmer kaise jaye, Khwaja Saab Dargah Ajmer",
    h1: "Ajmer Sharif Dargah Visitor Guide: Timings, Gates, Rituals & Ziarat",
    hasOwnH1: true,
    ogType: "article",
    ogImage: `${SITE_URL}/ajmer-new-1.jpeg`,
    ogImageAlt: "Ajmer Sharif Dargah courtyard and ziarat visitor guide in Rajasthan",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Ajmer Sharif Guides", path: "/ajmer-sharif-guides" },
      { name: "Ajmer Sharif Dargah Guide", path: "/ajmer-sharif-dargah-guide" },
    ],
    relatedLinks: [
      { label: "Khwaja Garib Nawaz & Urs Guide", path: "/khwaja-garib-nawaz-ajmer" },
      { label: "Bari & Chhoti Deg Guide", path: "/bari-deg-chhoti-deg-ajmer" },
      { label: "Khuddam-e-Khwaja Contact", path: "/khuddam-e-khwaja-ajmer-contact" },
      { label: "Contact Ajmer Office", path: "/contact" },
    ],
    articleMeta: {
      headline: "Ajmer Sharif Dargah Visitor Guide: Timings, Gates, Rituals & Ziarat",
      description:
        "Complete Zaireen handbook covering Ajmer Sharif Dargah summer and winter timings, Roshni ceremony, Jannati Darwaza, travel directions, and sacred etiquette.",
      image: `${SITE_URL}/ajmer-new-1.jpeg`,
      section: "Ajmer Sharif Ziarat Guide",
    },
  },

  "/khwaja-garib-nawaz-ajmer": {
    path: "/khwaja-garib-nawaz-ajmer",
    canonicalPath: "/khwaja-garib-nawaz-ajmer",
    title: "Khwaja Garib Nawaz (AS): History, Urs & Teachings",
    description:
      "Read the biography of Hazrat Khwaja Moinuddin Chishti (Khwaja Saab) in Ajmer Sharif, Chishti Sufi teachings, annual Urs Sharif (1–6 Rajab), and FAQs.",
    keywords:
      "Khwaja Garib Nawaz, Khwaja Saab Ajmer, Khwaja Moinuddin Chishti biography, Ajmer Sharif Urs, Chhati Sharif Ajmer, Chishti Silsila teachings, Sultan ul Hind Ajmer",
    h1: "Khwaja Garib Nawaz (AS): Biography, Teachings & Annual Urs of Ajmer Sharif",
    hasOwnH1: true,
    ogType: "article",
    ogImage: `${SITE_URL}/lineage.jpg`,
    ogImageAlt: "Spiritual heritage and sacred lineage of Hazrat Khwaja Garib Nawaz in Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Ajmer Sharif Guides", path: "/ajmer-sharif-guides" },
      { name: "Khwaja Garib Nawaz & Urs Guide", path: "/khwaja-garib-nawaz-ajmer" },
    ],
    relatedLinks: [
      { label: "Khwaja Garib Nawaz Heritage", path: "/chishty" },
      { label: "Ajmer Sharif Dargah Guide", path: "/ajmer-sharif-dargah-guide" },
      { label: "Bari & Chhoti Deg Guide", path: "/bari-deg-chhoti-deg-ajmer" },
      { label: "Langar & Niyaz Guide", path: "/ajmer-sharif-langar-niyaz" },
    ],
    articleMeta: {
      headline: "Khwaja Garib Nawaz (AS): Biography, Teachings & Annual Urs of Ajmer Sharif",
      description:
        "Historical monograph on Hazrat Khwaja Moinuddin Chishti (AS), his arrival in Ajmer, core teachings of love and humanity, and the annual Urs Sharif schedule.",
      image: `${SITE_URL}/lineage.jpg`,
      section: "Spiritual Biography & Urs",
    },
  },

  "/bari-deg-chhoti-deg-ajmer": {
    path: "/bari-deg-chhoti-deg-ajmer",
    canonicalPath: "/bari-deg-chhoti-deg-ajmer",
    title: "Bari Deg & Chhoti Deg Ajmer: Niyaz & Booking Guide",
    description:
      "Complete guide to Bari Deg and Chhoti Deg at Ajmer Sharif Dargah—history, vegetarian saffron Niyaz ingredients, sponsorship tiers, and online booking.",
    keywords:
      "Bari Deg Ajmer Sharif, Chhoti Deg Ajmer, Ajmer Sharif Deg booking online, Mannati Deg price Ajmer, Ajmer Sharif Niyaz vegetarian, Shahi Deg Ajmer Dargah",
    h1: "Bari Deg & Chhoti Deg at Ajmer Sharif: History, Niyaz & Online Booking Guide",
    hasOwnH1: true,
    ogType: "article",
    ogImage: `${SITE_URL}/ajmer-new-2.jpeg`,
    ogImageAlt: "Sacred Bari Deg and Chhoti Deg cauldrons at Ajmer Sharif Dargah",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Ajmer Sharif Guides", path: "/ajmer-sharif-guides" },
      { name: "Bari & Chhoti Deg Guide", path: "/bari-deg-chhoti-deg-ajmer" },
    ],
    relatedLinks: [
      { label: "Book Sacred Deg Niyaz", path: "/deg-booking" },
      { label: "Ajmer Deg & Niyaz Services", path: "/activities" },
      { label: "Ajmer Sharif Dargah Guide", path: "/ajmer-sharif-dargah-guide" },
      { label: "Langar & Niyaz Guide", path: "/ajmer-sharif-langar-niyaz" },
    ],
    articleMeta: {
      headline: "Bari Deg & Chhoti Deg at Ajmer Sharif: History, Niyaz & Online Booking Guide",
      description:
        "Detailed guide to Ajmer Sharif's historic Bari Deg and Chhoti Deg, pure vegetarian saffron sweet rice Niyaz, sponsorship options, and online booking.",
      image: `${SITE_URL}/ajmer-new-2.jpeg`,
      section: "Sacred Deg & Niyaz",
    },
  },

  "/ajmer-sharif-langar-niyaz": {
    path: "/ajmer-sharif-langar-niyaz",
    canonicalPath: "/ajmer-sharif-langar-niyaz",
    title: "Ajmer Sharif Langar, Niyaz & Online Donation Guide",
    description:
      "Learn about Hussaini Langar at Jhalra Sharif, daily Niyaz and Sadqah traditions in Ajmer Sharif, and how to sponsor meals with Maulai Growh Foundation.",
    keywords:
      "Ajmer Sharif Langar, Hussaini Langar Ajmer, Jhalra Sharif Langar, Ajmer Sharif Niyaz donation, Ajmer Sharif online donation, 10th Muharram Ashura Ajmer",
    h1: "Hussaini Langar, Daily Niyaz & Ajmer Sharif Donation Guide",
    hasOwnH1: true,
    ogType: "article",
    ogImage: `${SITE_URL}/langar-fatimiyyah.jpg`,
    ogImageAlt: "Hussaini Langar and Niyaz meal service at Jhalra Sharif in Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Ajmer Sharif Guides", path: "/ajmer-sharif-guides" },
      { name: "Langar & Niyaz Guide", path: "/ajmer-sharif-langar-niyaz" },
    ],
    relatedLinks: [
      { label: "Hussaini Langar Sponsorship Form", path: "/hussaini-langar-portal" },
      { label: "Hussaini Langar Ajmer", path: "/langar" },
      { label: "Donate Now", path: "/donate" },
      { label: "Bari & Chhoti Deg Guide", path: "/bari-deg-chhoti-deg-ajmer" },
    ],
    articleMeta: {
      headline: "Hussaini Langar, Daily Niyaz & Ajmer Sharif Donation Guide",
      description:
        "Guide to Hussaini Langar at Jhalra Sharif on 10th Muharram Ashura, daily Niyaz and Sadqah feeding in Ajmer Sharif, and online meal sponsorship.",
      image: `${SITE_URL}/langar-fatimiyyah.jpg`,
      section: "Hussaini Langar & Charity",
    },
  },

  "/khuddam-e-khwaja-ajmer-contact": {
    path: "/khuddam-e-khwaja-ajmer-contact",
    canonicalPath: "/khuddam-e-khwaja-ajmer-contact",
    title: "Khuddam-e-Khwaja Ajmer & Official Contact Guide",
    description:
      "Connect with Khuddam-e-Khwaja at Maulai Growh Foundation near Ajmer Sharif Dargah for Ziarat guidance, Dua, Deg Niyaz, and official Ajmer office help.",
    keywords:
      "Khuddam-e-Khwaja Ajmer, Ajmer Sharif Khadim contact, Ajmer Sharif Dargah contact number, Langar Khana Street Ajmer, Maulai Growh Foundation Ajmer WhatsApp",
    h1: "Khuddam-e-Khwaja Ajmer Sharif: Heritage, Guidance & Official Contact",
    hasOwnH1: true,
    ogType: "article",
    ogImage: `${SITE_URL}/chairman.jpg`,
    ogImageAlt: "Khuddam-e-Khwaja heritage and Maulai Growh Foundation leadership in Ajmer Sharif",
    robots: INDEX_ROBOTS,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Ajmer Sharif Guides", path: "/ajmer-sharif-guides" },
      { name: "Khuddam-e-Khwaja Contact", path: "/khuddam-e-khwaja-ajmer-contact" },
    ],
    relatedLinks: [
      { label: "Contact Ajmer Office", path: "/contact" },
      { label: "Leadership & Heritage", path: "/leadership" },
      { label: "Ajmer Sharif Dargah Guide", path: "/ajmer-sharif-dargah-guide" },
      { label: "Bari & Chhoti Deg Guide", path: "/bari-deg-chhoti-deg-ajmer" },
    ],
    articleMeta: {
      headline: "Khuddam-e-Khwaja Ajmer Sharif: Heritage, Guidance & Official Contact",
      description:
        "Understand the hereditary Khuddam-e-Khwaja lineage at Ajmer Sharif Dargah and connect directly with Maulai Growh Foundation's verified Ajmer Markaz desk.",
      image: `${SITE_URL}/chairman.jpg`,
      section: "Khuddam-e-Khwaja & Guidance",
    },
  },
};

export const PRERENDER_ROUTES: string[] = Object.keys(ROUTE_SEO_MAP);
export const CANONICAL_INDEXABLE_ROUTES: string[] = Object.values(ROUTE_SEO_MAP)
  .filter((route) => route.path === route.canonicalPath)
  .map((route) => route.path);

const NOT_FOUND_SEO: RouteSeoConfig = {
  path: "/404",
  canonicalPath: "/",
  title: "Page Not Found | Maulai Growh Foundation",
  description:
    "The page you requested could not be found on Maulai Growh Foundation. Explore Ajmer Sharif heritage, Hussaini Langar, Deg & Niyaz services, and social welfare.",
  keywords: "Maulai Growh Foundation, Ajmer Sharif",
  h1: "Page Not Found – Maulai Growh Foundation",
  hasOwnH1: true,
  ogType: "website",
  ogImage: DEFAULT_OG_IMAGE,
  ogImageAlt: "Maulai Growh Foundation Ajmer Sharif",
  robots: "noindex, follow",
  breadcrumbs: [{ name: "Home", path: "/" }],
  relatedLinks: [],
};

export function normalizePathname(pathname: string): string {
  const withoutQuery = pathname.split("?")[0].split("#")[0];
  if (!withoutQuery || withoutQuery === "/") return "/";
  const trimmed = withoutQuery.replace(/\/+$/, "");
  return trimmed.startsWith("/") ? trimmed.toLowerCase() : `/${trimmed.toLowerCase()}`;
}

export function getCanonicalUrl(canonicalPath: string): string {
  if (!canonicalPath || canonicalPath === "/") {
    return `${SITE_URL}/`;
  }
  const clean = canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`;
  return `${SITE_URL}${clean}`;
}

const ADMIN_NOINDEX_SEO: Record<string, RouteSeoConfig> = {
  "/shahi-deg-admin": {
    path: "/shahi-deg-admin",
    canonicalPath: "/",
    title: "Shahi Deg Admin | Maulai Growh Foundation",
    description:
      "Authorized administrative dashboard for Maulai Growh Foundation Shahi Deg bookings.",
    keywords: "Maulai Growh Foundation",
    h1: "Shahi Deg Admin Dashboard",
    hasOwnH1: true,
    ogType: "website",
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: "Maulai Growh Foundation Ajmer Sharif",
    robots: "noindex, nofollow",
    breadcrumbs: [{ name: "Home", path: "/" }],
    relatedLinks: [],
  },
  "/hussaini-langar-admin": {
    path: "/hussaini-langar-admin",
    canonicalPath: "/",
    title: "Hussaini Langar Admin | Maulai Growh Foundation",
    description:
      "Authorized administrative dashboard for Maulai Growh Foundation Hussaini Langar portal.",
    keywords: "Maulai Growh Foundation",
    h1: "Hussaini Langar Admin Dashboard",
    hasOwnH1: true,
    ogType: "website",
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: "Maulai Growh Foundation Ajmer Sharif",
    robots: "noindex, nofollow",
    breadcrumbs: [{ name: "Home", path: "/" }],
    relatedLinks: [],
  },
};

export function getRouteSeo(pathname: string): RouteSeoConfig {
  const normalized = normalizePathname(pathname);
  return ROUTE_SEO_MAP[normalized] || ADMIN_NOINDEX_SEO[normalized] || NOT_FOUND_SEO;
}

const VERIFIED_DEG_FAQS = [
  {
    question: "What is a Mannati Deg?",
    answer:
      "A Mannati Deg is a sacred cauldron of blessed Saffroned Sweet Rice (Niyaz) sponsored by a devotee to fulfill a vow (Mannat) or express gratitude to Hazrat Khwaja Garib Nawaz (A.S.).",
  },
  {
    question: "How much does it cost to sponsor a Bari or Chhoti Deg?",
    answer:
      "Sponsoring a Bari Deg starts at ₹2,25,000, and a Chhoti Deg starts at ₹1,50,000. Various options are available depending on the quantity of Niyaz you wish to distribute.",
  },
  {
    question: "Can I contribute a partial amount?",
    answer:
      "Yes, you can contribute any amount according to your ability. Every donation, no matter how small, helps continue this centuries-old tradition.",
  },
  {
    question: "Is the Niyaz completely vegetarian?",
    answer:
      "Yes, the Saffroned Sweet Rice (Niyaz) prepared in the sacred Degs is 100% vegetarian.",
  },
  {
    question: "What is included in the sponsorship cost?",
    answer:
      "The cost includes premium ingredients (rice, pure ghee, saffron, dry fruits), preparation, cooking, labor, serving, and distribution among thousands of devotees.",
  },
];

const VERIFIED_NEWS_ARTICLES = [
  {
    headline: "New Welfare Initiative Launched for Winter",
    description:
      "Maulai Growh Foundation has initiated a blanket and food distribution drive across Ajmer.",
    datePublished: "2026-10-15",
    articleSection: "Announcement",
  },
  {
    headline: "Monthly Educational Support Distribution",
    description:
      "Scholarships and school supplies were provided to 50 deserving students in Ajmer.",
    datePublished: "2026-09-28",
    articleSection: "Activity Report",
  },
  {
    headline: "Successful Blood Donation Camp",
    description:
      "Over 200 units of blood were collected during Maulai Growh Foundation's annual donation camp near Ajmer Sharif Dargah.",
    datePublished: "2026-08-10",
    articleSection: "Community Update",
  },
];

export function buildJsonLdGraph(pathname: string): Record<string, unknown> {
  const seo = getRouteSeo(pathname);
  const canonicalUrl = getCanonicalUrl(seo.canonicalPath);
  const normalized = normalizePathname(pathname);

  const organizationNode = {
    "@type": ["Organization", "NGO", "LocalBusiness"],
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: [
      SITE_ALTERNATE_NAME,
      "Maulai Growh Foundation Ajmer Sharif",
      "Khuddam-e-Khwaja Ajmer",
    ],
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: ORG_LOGO_URL,
    },
    image: DEFAULT_OG_IMAGE,
    description:
      "Maulai Growh Foundation is a spiritual and humanitarian foundation rooted in Ajmer Sharif, Rajasthan, dedicated to Khidmat-e-Khalq, Hussaini Langar, sacred Deg & Niyaz services, and community welfare.",
    publishingPrinciples: `${SITE_URL}/privacy-policy`,
    telephone: "+91-9680872049",
    email: "syedgggurdezi@gmail.com",
    knowsLanguage: ["en", "hi", "ur"],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+91-9680872049",
        email: "syedgggurdezi@gmail.com",
        contactType: "customer support",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi", "Urdu"],
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Hotel Khwaja Mahal, Langar Khana Street",
      addressLocality: "Ajmer",
      addressRegion: "Rajasthan",
      postalCode: "305001",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 26.4563,
      longitude: 74.6283,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "08:00",
        closes: "21:00",
      },
    ],
    areaServed: [
      { "@type": "City", name: "Ajmer" },
      { "@type": "State", name: "Rajasthan" },
      { "@type": "Country", name: "India" },
    ],
    sameAs: [
      "https://www.instagram.com/maulai_growh",
      "https://youtube.com/@maulai_growh",
    ],
  };

  const websiteNode = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAME,
    description: ROUTE_SEO_MAP["/"].description,
    inLanguage: ["en", "hi", "ur"],
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  const graph: Record<string, unknown>[] = [organizationNode, websiteNode];

  const hasBreadcrumbs = seo.breadcrumbs.length > 1;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;

  if (hasBreadcrumbs) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: seo.breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: getCanonicalUrl(crumb.path),
      })),
    });
  }

  const webPageNode: Record<string, unknown> = {
    "@type":
      normalized === "/contact"
        ? "ContactPage"
        : normalized === "/about"
          ? "AboutPage"
          : normalized === "/ajmer-sharif-guides"
            ? "CollectionPage"
            : "WebPage",
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: seo.title,
    description: seo.description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: seo.ogImage,
    },
    inLanguage: "en-IN",
  };

  if (hasBreadcrumbs) {
    webPageNode.breadcrumb = { "@id": breadcrumbId };
  }

  graph.push(webPageNode);

  if (normalized === "/ajmer-sharif-guides") {
    graph.push({
      "@type": "ItemList",
      "@id": `${canonicalUrl}#guides-list`,
      name: "Ajmer Sharif Dargah & Khwaja Garib Nawaz Guides",
      numberOfItems: AJMER_GUIDES.length,
      itemListElement: AJMER_GUIDES.map((guide, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: guide.en.title,
        url: getCanonicalUrl(guide.slug),
      })),
    });
  }

  if (seo.articleMeta) {
    graph.push({
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      headline: seo.articleMeta.headline,
      description: seo.articleMeta.description,
      image: seo.articleMeta.image,
      articleSection: seo.articleMeta.section,
      inLanguage: "en-IN",
      mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` },
      author: { "@id": `${SITE_URL}/#organization` },
      publisher: { "@id": `${SITE_URL}/#organization` },
    });
  }

  if (normalized === "/activities") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      mainEntity: VERIFIED_DEG_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  const matchedGuide = AJMER_GUIDES_BY_SLUG[normalized];
  if (matchedGuide && matchedGuide.en.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      mainEntity: matchedGuide.en.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  if (normalized === "/news") {
    VERIFIED_NEWS_ARTICLES.forEach((article, idx) => {
      graph.push({
        "@type": "Article",
        "@id": `${canonicalUrl}#news-article-${idx + 1}`,
        headline: article.headline,
        description: article.description,
        datePublished: article.datePublished,
        articleSection: article.articleSection,
        image: DEFAULT_OG_IMAGE,
        inLanguage: "en-IN",
        mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` },
        author: { "@id": `${SITE_URL}/#organization` },
        publisher: { "@id": `${SITE_URL}/#organization` },
      });
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function serializeJsonLdForScript(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Injects route-specific SEO tags and JSON-LD directly into index.html for
 * initial HTTP responses (crawlers, social share unfurlers, and direct URL hits).
 */
export function injectSeoIntoHtml(html: string, pathname: string): string {
  const seo = getRouteSeo(pathname);
  const canonicalUrl = getCanonicalUrl(seo.canonicalPath);
  const jsonLd = serializeJsonLdForScript(buildJsonLdGraph(pathname));

  const title = escapeHtmlAttr(seo.title);
  const desc = escapeHtmlAttr(seo.description);
  const keywords = escapeHtmlAttr(seo.keywords);
  const robots = escapeHtmlAttr(seo.robots);
  const ogImage = escapeHtmlAttr(seo.ogImage);
  const ogImageAlt = escapeHtmlAttr(seo.ogImageAlt);
  const ogType = escapeHtmlAttr(seo.ogType);

  let updated = html;

  updated = updated.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  updated = updated.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${desc}" />`
  );
  updated = updated.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="keywords" content="${keywords}" />`
  );
  updated = updated.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${robots}" />`
  );
  updated = updated.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${ogType}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${title}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${desc}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${ogImage}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${ogImageAlt}" />`
  );
  updated = updated.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${title}" />`
  );
  updated = updated.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${desc}" />`
  );
  updated = updated.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${ogImage}" />`
  );
  updated = updated.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${ogImageAlt}" />`
  );
  updated = updated.replace(
    /<script\s+id="mgf-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="mgf-jsonld" type="application/ld+json">${jsonLd}</script>`
  );

  return updated;
}
