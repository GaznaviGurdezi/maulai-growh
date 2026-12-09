import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import {
  CANONICAL_INDEXABLE_ROUTES,
  getCanonicalUrl,
  getRouteSeo,
  injectSeoIntoHtml,
  PRERENDER_ROUTES,
  SITE_URL,
} from "../src/seo/seoConfig";

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, "dist");
const SSR_DIR = path.join(ROOT_DIR, "dist-ssr");

const FORBIDDEN_URL_PATTERNS = [
  /ais-pre-[a-z0-9-]+\.run\.app/i,
  /ais-dev-[a-z0-9-]+\.run\.app/i,
  /\.netlify\.app/i,
  /http:\/\/localhost/i,
];

interface RouteAuditResult {
  route: string;
  fileName: string;
  title: string;
  titleLen: number;
  descLen: number;
  canonical: string;
  robots: string;
  h1Count: number;
  h2Count: number;
  h3Count: number;
  wordCount: number;
  internalLinkCount: number;
  imgCount: number;
  missingAltCount: number;
  jsonLdValid: boolean;
  errors: string[];
}

function stripTagsToWords(html: string): number {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!withoutScripts) return 0;
  return withoutScripts.split(" ").length;
}

function decodeEntities(val: string): string {
  return val
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'");
}

function auditHtml(route: string, fileName: string, fullHtml: string, appHtml: string): RouteAuditResult {
  const errors: string[] = [];
  const is404 = route === "/404";
  const seo = getRouteSeo(route);
  const expectedCanonical = getCanonicalUrl(seo.canonicalPath);

  const titleMatch = fullHtml.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1].trim()) : "";
  const titleLen = title.length;

  const descMatch = fullHtml.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/?>/i);
  const desc = descMatch ? decodeEntities(descMatch[1].trim()) : "";
  const descLen = desc.length;

  const canonicalMatch = fullHtml.match(/<link\s+rel="canonical"\s+href="([^"]*)"\s*\/?>/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : "";

  const robotsMatch = fullHtml.match(/<meta\s+name="robots"\s+content="([^"]*)"\s*\/?>/i);
  const robots = robotsMatch ? robotsMatch[1].trim() : "";

  const h1Matches = appHtml.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
  const h2Matches = appHtml.match(/<h2\b[^>]*>[\s\S]*?<\/h2>/gi) || [];
  const h3Matches = appHtml.match(/<h3\b[^>]*>[\s\S]*?<\/h3>/gi) || [];

  const wordCount = stripTagsToWords(appHtml);
  const internalLinkMatches = appHtml.match(/<a\b[^>]*href="\/[^"]*"/gi) || [];

  const imgTags = appHtml.match(/<img\b[^>]*>/gi) || [];
  let missingAltCount = 0;
  for (const tag of imgTags) {
    const altMatch = tag.match(/\balt="([^"]*)"/i);
    if (!altMatch || altMatch[1].trim().length === 0) {
      missingAltCount++;
    }
  }

  let jsonLdValid = false;
  const jsonLdMatch = fullHtml.match(
    /<script\s+id="mgf-jsonld"\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i
  );
  if (jsonLdMatch) {
    try {
      const parsed = JSON.parse(jsonLdMatch[1]);
      jsonLdValid = Boolean(parsed && parsed["@context"] === "https://schema.org" && Array.isArray(parsed["@graph"]));
    } catch {
      jsonLdValid = false;
    }
  }

  if (!title || titleLen > 60) {
    errors.push(`Title length ${titleLen} out of optimal range (1..60): "${title}"`);
  }
  if (!desc || descLen < 100 || descLen > 160) {
    errors.push(`Meta description length ${descLen} out of optimal range (100..160)`);
  }
  if (canonical !== expectedCanonical) {
    errors.push(`Canonical mismatch: got "${canonical}", expected "${expectedCanonical}"`);
  }
  if (is404 && !robots.includes("noindex")) {
    errors.push(`404 page should have noindex robots directive, got "${robots}"`);
  }
  if (!is404 && !robots.includes("index")) {
    errors.push(`Indexable page missing index robots directive, got "${robots}"`);
  }
  if (h1Matches.length !== 1) {
    errors.push(`Expected exactly 1 <h1>, found ${h1Matches.length}`);
  }
  if (!is404 && h2Matches.length + h3Matches.length === 0) {
    errors.push(`Expected relevant <h2> or <h3> headings, found 0`);
  }
  if (wordCount < 60) {
    errors.push(`Rendered word count too low (${wordCount} words)`);
  }
  if (internalLinkMatches.length === 0) {
    errors.push(`No crawlable internal <a href="/..."> links found`);
  }
  if (missingAltCount > 0) {
    errors.push(`${missingAltCount} image(s) missing descriptive alt attribute`);
  }
  if (!jsonLdValid) {
    errors.push(`Invalid or missing JSON-LD structured data`);
  }
  for (const pattern of FORBIDDEN_URL_PATTERNS) {
    if (pattern.test(fullHtml)) {
      errors.push(`Forbidden preview/dev URL pattern matched: ${pattern}`);
    }
  }

  return {
    route,
    fileName,
    title,
    titleLen,
    descLen,
    canonical,
    robots,
    h1Count: h1Matches.length,
    h2Count: h2Matches.length,
    h3Count: h3Matches.length,
    wordCount,
    internalLinkCount: internalLinkMatches.length,
    imgCount: imgTags.length,
    missingAltCount,
    jsonLdValid,
    errors,
  };
}

async function run() {
  const templatePath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Client build template not found at ${templatePath}`);
  }

  const ssrEntryCandidates = [
    path.join(SSR_DIR, "entry-server.js"),
    path.join(SSR_DIR, "entry-server.mjs"),
    path.join(SSR_DIR, "entry-server.cjs"),
  ];
  const ssrEntryPath = ssrEntryCandidates.find((candidate) => fs.existsSync(candidate));
  if (!ssrEntryPath) {
    throw new Error(`SSR bundle not found in ${SSR_DIR}`);
  }

  const templateHtml = fs.readFileSync(templatePath, "utf-8");
  if (!templateHtml.includes('<div id="root"></div>')) {
    throw new Error('Could not find <div id="root"></div> mount point in dist/index.html');
  }
  // Preserve clean Vite HTML shell for the Cloudflare Pages SSR worker build step
  fs.writeFileSync(path.join(DIST_DIR, ".ssr-shell.html"), templateHtml, "utf-8");

  const serverModule = (await import(pathToFileURL(ssrEntryPath).href)) as {
    render: (url: string) => string;
  };
  if (typeof serverModule.render !== "function") {
    throw new Error("SSR entry did not export a render(url) function");
  }

  const routesToRender = [...PRERENDER_ROUTES, "/404"];
  const results: RouteAuditResult[] = [];
  const seenTitles = new Map<string, string>();
  const seenDescs = new Map<string, string>();

  for (const route of routesToRender) {
    const appHtml = serverModule.render(route);
    const seoInjected = injectSeoIntoHtml(templateHtml, route);
    const finalHtml = seoInjected.replace(
      '<div id="root"></div>',
      `<div id="root">${appHtml}</div>`
    );

    const fileName =
      route === "/"
        ? "index.html"
        : route === "/404"
        ? "404.html"
        : `${route.slice(1)}.html`;

    const outPath = path.join(DIST_DIR, fileName);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, finalHtml, "utf-8");

    const audit = auditHtml(route, fileName, finalHtml, appHtml);

    // Check uniqueness across canonical indexable routes
    if (CANONICAL_INDEXABLE_ROUTES.includes(route)) {
      if (seenTitles.has(audit.title)) {
        audit.errors.push(`Duplicate title with ${seenTitles.get(audit.title)}: "${audit.title}"`);
      } else {
        seenTitles.set(audit.title, route);
      }

      const descMatch = finalHtml.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/?>/i);
      const descVal = descMatch ? decodeEntities(descMatch[1].trim()) : "";
      if (seenDescs.has(descVal)) {
        audit.errors.push(`Duplicate meta description with ${seenDescs.get(descVal)}`);
      } else {
        seenDescs.set(descVal, route);
      }
    }

    results.push(audit);
  }

  // Verify static SEO files in dist/
  const staticErrors: string[] = [];
  const distRobotsPath = path.join(DIST_DIR, "robots.txt");
  const distSitemapPath = path.join(DIST_DIR, "sitemap.xml");
  const distFaviconPath = path.join(DIST_DIR, "favicon.ico");

  if (!fs.existsSync(distRobotsPath)) {
    staticErrors.push("dist/robots.txt is missing");
  } else {
    const robotsTxt = fs.readFileSync(distRobotsPath, "utf-8");
    if (!robotsTxt.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
      staticErrors.push("dist/robots.txt missing official HTTPS Sitemap directive");
    }
    for (const pattern of FORBIDDEN_URL_PATTERNS) {
      if (pattern.test(robotsTxt)) {
        staticErrors.push(`dist/robots.txt contains forbidden URL pattern: ${pattern}`);
      }
    }
  }

  if (!fs.existsSync(distSitemapPath)) {
    staticErrors.push("dist/sitemap.xml is missing");
  } else {
    const sitemapXml = fs.readFileSync(distSitemapPath, "utf-8");
    for (const route of CANONICAL_INDEXABLE_ROUTES) {
      const expectedUrl = getCanonicalUrl(route);
      if (!sitemapXml.includes(`<loc>${expectedUrl}</loc>`)) {
        staticErrors.push(`dist/sitemap.xml missing canonical URL: ${expectedUrl}`);
      }
    }
    for (const pattern of FORBIDDEN_URL_PATTERNS) {
      if (pattern.test(sitemapXml)) {
        staticErrors.push(`dist/sitemap.xml contains forbidden URL pattern: ${pattern}`);
      }
    }
  }

  if (!fs.existsSync(distFaviconPath)) {
    staticErrors.push("dist/favicon.ico is missing");
  } else {
    const header = fs.readFileSync(distFaviconPath).subarray(0, 4);
    const isValidIco = header[0] === 0 && header[1] === 0 && header[2] === 1 && header[3] === 0;
    if (!isValidIco) {
      staticErrors.push("dist/favicon.ico does not have a valid ICO binary header");
    }
  }

  // Clean temporary SSR build directory
  fs.rmSync(SSR_DIR, { recursive: true, force: true });

  // Print concise validation summary
  console.log("\n=== SSG Pre-render & Technical SEO Validation ===");
  for (const r of results) {
    const status = r.errors.length === 0 ? "PASS" : "FAIL";
    console.log(
      `[${status}] ${r.route.padEnd(24)} -> dist/${r.fileName.padEnd(28)} | title:${String(r.titleLen).padStart(2)} desc:${String(r.descLen).padStart(3)} H1:${r.h1Count} H2:${r.h2Count} H3:${r.h3Count} words:${String(r.wordCount).padStart(4)} links:${String(r.internalLinkCount).padStart(2)} imgs:${String(r.imgCount).padStart(2)}(noAlt:${r.missingAltCount}) LD:${r.jsonLdValid ? "OK" : "ERR"}`
    );
    for (const err of r.errors) {
      console.error(`   ! ${err}`);
    }
  }

  if (staticErrors.length > 0) {
    console.error("\nStatic SEO File Errors:");
    for (const err of staticErrors) {
      console.error(`   ! ${err}`);
    }
  }

  const totalErrors =
    staticErrors.length + results.reduce((sum, r) => sum + r.errors.length, 0);

  if (totalErrors > 0) {
    console.error(`\nSSG SEO validation failed with ${totalErrors} error(s).`);
    process.exit(1);
  }

  console.log(
    `\nAll ${results.length} pre-rendered routes (${CANONICAL_INDEXABLE_ROUTES.length} canonical + /social-welfare + /404) and static SEO assets passed validation.\n`
  );
}

run().catch((err) => {
  console.error("Prerender failed:", err);
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
  process.exit(1);
});
