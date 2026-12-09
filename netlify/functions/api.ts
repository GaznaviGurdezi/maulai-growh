import fs from "fs";
import path from "path";
import serverless from "serverless-http";
import { connectLambda, getStore } from "@netlify/blobs";
import { createApiApp, type ApiAppContext } from "../../server/apiApp";
import { getDefaultDbPath } from "../../server/runtimePaths";

const DB_BLOB_STORE = "mgf-database";
const DB_BLOB_KEY = "donations.db";

let apiContext: ApiAppContext | null = null;
let cachedHandler: serverless.Handler | null = null;
let cachedBlobEtag: string | null = null;

function getSafeBlobStore(event: any) {
  try {
    if (event && typeof event === "object" && event.blobs) {
      connectLambda(event);
    }
    return getStore({ name: DB_BLOB_STORE, consistency: "strong" });
  } catch {
    return null;
  }
}

function getFileSignature(filePath: string): string {
  try {
    const stat = fs.statSync(filePath);
    return `${stat.size}:${stat.mtimeMs}`;
  } catch {
    return "";
  }
}

function ensureAppInitialized(dbPath: string) {
  if (!apiContext || !cachedHandler) {
    apiContext = createApiApp({ dbPath });
    cachedHandler = serverless(apiContext.app, {
      binary: ["application/pdf", "image/*", "application/octet-stream"],
    });
  }
}

function resetAppInstance() {
  if (apiContext) {
    apiContext.close();
  }
  apiContext = null;
  cachedHandler = null;
}

async function syncDbFromBlobs(store: ReturnType<typeof getSafeBlobStore>, dbPath: string) {
  if (!store) return;
  try {
    const meta = await store.getMetadata(DB_BLOB_KEY, { consistency: "strong" });
    if (meta?.etag && (meta.etag !== cachedBlobEtag || !fs.existsSync(dbPath))) {
      const arrayBuf = await store.get(DB_BLOB_KEY, {
        type: "arrayBuffer",
        consistency: "strong",
      });
      if (arrayBuf && arrayBuf.byteLength > 0) {
        resetAppInstance();
        fs.mkdirSync(path.dirname(dbPath), { recursive: true });
        const tmpPath = `${dbPath}.sync`;
        fs.writeFileSync(tmpPath, Buffer.from(arrayBuf));
        fs.renameSync(tmpPath, dbPath);
        cachedBlobEtag = meta.etag;
      }
    }
  } catch (err) {
    console.warn("[Netlify API] Blob pull skipped:", (err as Error)?.message || err);
  }
}

async function syncDbToBlobs(store: ReturnType<typeof getSafeBlobStore>, dbPath: string) {
  if (!store || !fs.existsSync(dbPath)) return;
  try {
    const fileBuf = fs.readFileSync(dbPath);
    if (fileBuf.length === 0) return;
    const ab = fileBuf.buffer.slice(
      fileBuf.byteOffset,
      fileBuf.byteOffset + fileBuf.byteLength
    );
    const writeRes = await store.set(DB_BLOB_KEY, ab);
    if (writeRes?.etag) {
      cachedBlobEtag = writeRes.etag;
    }
  } catch (err) {
    console.warn("[Netlify API] Blob push skipped:", (err as Error)?.message || err);
  }
}

function normalizeNetlifyApiPath(rawPath: string): string {
  let cleanPath = String(rawPath || "/").trim();
  if (!cleanPath.startsWith("/")) {
    cleanPath = `/${cleanPath}`;
  }
  if (cleanPath.startsWith("/.netlify/functions/api")) {
    cleanPath = cleanPath.slice("/.netlify/functions/api".length) || "/";
    if (!cleanPath.startsWith("/")) {
      cleanPath = `/${cleanPath}`;
    }
  }
  if (cleanPath === "/api" || cleanPath.startsWith("/api/")) {
    return cleanPath;
  }
  if (cleanPath === "/") {
    return "/api";
  }
  return `/api${cleanPath}`;
}

function normalizeNetlifyEvent(event: any): any {
  if (!event || typeof event !== "object") return event;
  const sourcePath = event.requestPath || event.rawPath || event.path || "/";
  const normalizedPath = normalizeNetlifyApiPath(sourcePath);
  let normalizedRawUrl = event.rawUrl;
  if (typeof event.rawUrl === "string" && event.rawUrl) {
    try {
      const parsed = new URL(event.rawUrl);
      parsed.pathname = normalizedPath;
      normalizedRawUrl = parsed.toString();
    } catch {
      // Leave rawUrl unchanged if malformed
    }
  }
  return {
    ...event,
    path: normalizedPath,
    ...(typeof event.rawPath === "string" ? { rawPath: normalizedPath } : {}),
    ...(typeof event.requestPath === "string" ? { requestPath: normalizedPath } : {}),
    ...(normalizedRawUrl ? { rawUrl: normalizedRawUrl } : {}),
  };
}

export const handler = async (event: any, context: any) => {
  if (context && typeof context === "object") {
    context.callbackWaitsForEmptyEventLoop = false;
  }

  try {
    const dbPath = getDefaultDbPath();
    const store = getSafeBlobStore(event);

    await syncDbFromBlobs(store, dbPath);
    ensureAppInitialized(dbPath);

    const beforeSig = getFileSignature(dbPath);
    const method = String(event?.httpMethod || "GET").toUpperCase();
    const normalizedEvent = normalizeNetlifyEvent(event);

    const response = await cachedHandler!(normalizedEvent, context);

    const afterSig = getFileSignature(dbPath);
    const isMutating = method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
    if (store && (isMutating || !cachedBlobEtag || afterSig !== beforeSig)) {
      await syncDbToBlobs(store, dbPath);
    }

    return response;
  } catch (err) {
    console.error("[Netlify API] Unhandled function error:", err);
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
      body: JSON.stringify({
        error: "Internal server error while processing API request.",
      }),
    };
  }
};
