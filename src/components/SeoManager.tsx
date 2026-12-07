import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import {
  buildJsonLdGraph,
  getCanonicalUrl,
  getRouteSeo,
  SITE_NAME,
} from "../seo/seoConfig";

function upsertMetaTag(
  selector: string,
  attributeName: "name" | "property",
  attributeValue: string,
  content: string
) {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attributeName, attributeValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function upsertLinkTag(rel: string, href: string) {
  let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", rel);
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function SeoManager() {
  const { pathname } = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    const seo = getRouteSeo(pathname);
    const canonicalUrl = getCanonicalUrl(seo.canonicalPath);
    const ogLocale =
      language === "hi" ? "hi_IN" : language === "ur" ? "ur_IN" : "en_IN";

    document.title = seo.title;

    upsertMetaTag('meta[name="description"]', "name", "description", seo.description);
    upsertMetaTag('meta[name="keywords"]', "name", "keywords", seo.keywords);
    upsertMetaTag('meta[name="robots"]', "name", "robots", seo.robots);
    upsertLinkTag("canonical", canonicalUrl);

    // OpenGraph
    upsertMetaTag('meta[property="og:type"]', "property", "og:type", seo.ogType);
    upsertMetaTag('meta[property="og:site_name"]', "property", "og:site_name", SITE_NAME);
    upsertMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMetaTag('meta[property="og:title"]', "property", "og:title", seo.title);
    upsertMetaTag('meta[property="og:description"]', "property", "og:description", seo.description);
    upsertMetaTag('meta[property="og:image"]', "property", "og:image", seo.ogImage);
    upsertMetaTag('meta[property="og:image:alt"]', "property", "og:image:alt", seo.ogImageAlt);
    upsertMetaTag('meta[property="og:locale"]', "property", "og:locale", ogLocale);

    // Twitter Card
    upsertMetaTag('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    upsertMetaTag('meta[name="twitter:title"]', "name", "twitter:title", seo.title);
    upsertMetaTag('meta[name="twitter:description"]', "name", "twitter:description", seo.description);
    upsertMetaTag('meta[name="twitter:image"]', "name", "twitter:image", seo.ogImage);
    upsertMetaTag('meta[name="twitter:image:alt"]', "name", "twitter:image:alt", seo.ogImageAlt);

    // JSON-LD Structured Data
    const jsonLdData = buildJsonLdGraph(pathname);
    let script = document.getElementById("mgf-jsonld") as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = "mgf-jsonld";
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLdData);
  }, [pathname, language]);

  return null;
}
