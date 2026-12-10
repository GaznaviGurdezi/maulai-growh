import type PDFDocumentType from "pdfkit";

type PDFDocumentConstructor = typeof PDFDocumentType;

let cachedPdfDocument: PDFDocumentConstructor | null = null;

// Preserve native runtime ESM import() even when esbuild bundles server code into CommonJS
// (such as Netlify Functions). pdfkit@0.21+ depends on fontkit@3 (ESM-only); loading pdfkit
// via CJS require() resolves pdfkit/js/pdfkit.js -> require("fontkit") which throws ERR_REQUIRE_ESM
// on AWS Lambda. Native dynamic import() resolves pdfkit/js/pdfkit.node.mjs cleanly.
const nativeDynamicImport = new Function(
  "specifier",
  "return import(specifier);"
) as (specifier: string) => Promise<{ default?: PDFDocumentConstructor } & Partial<PDFDocumentConstructor>>;

// Static dependency hint for Netlify's zip-it-and-ship-it bundler so node_modules/pdfkit
// and all transitive dependencies (fontkit, linebreak, png-js, etc.) are packaged into
// /var/task/node_modules without ever invoking CJS require("pdfkit") at runtime.
declare const require: ((id: string) => unknown) | undefined;
if (process.env.__MGF_TRACE_PDFKIT_ONLY__ === "1" && typeof require === "function") {
  require("pdfkit");
}

export async function loadPdfDocument(): Promise<PDFDocumentConstructor> {
  if (cachedPdfDocument) {
    return cachedPdfDocument;
  }
  const mod = await nativeDynamicImport("pdfkit");
  const ctor = (mod?.default || mod) as PDFDocumentConstructor;
  cachedPdfDocument = ctor;
  return ctor;
}
