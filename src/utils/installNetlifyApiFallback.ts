/**
 * Client-side resilience fallback for Netlify deployments.
 *
 * All frontend API calls target `/api/*`, which `netlify.toml` and `dist/_redirects`
 * rewrite directly to `/.netlify/functions/api/:splat` (status 200, forced).
 *
 * If an environment serves static HTML 404 for `/api/*` (for example if rewrites were
 * not applied), this lightweight wrapper retries the exact same request against
 * `/.netlify/functions/api/*` transparently. When `/api/*` responds normally (local
 * Express server or Netlify with active rewrites), zero extra requests are made.
 */

const NETLIFY_API_PREFIX = '/.netlify/functions/api';

let installed = false;

function toNetlifyFunctionUrl(rawUrl: string): string | null {
  if (rawUrl.startsWith('/api/')) {
    return `${NETLIFY_API_PREFIX}${rawUrl.slice('/api'.length)}`;
  }
  if (rawUrl === '/api' || rawUrl.startsWith('/api?')) {
    return `${NETLIFY_API_PREFIX}${rawUrl.slice('/api'.length)}`;
  }

  if (typeof window !== 'undefined' && rawUrl.startsWith(window.location.origin)) {
    const relative = rawUrl.slice(window.location.origin.length);
    if (relative.startsWith('/api/')) {
      return `${window.location.origin}${NETLIFY_API_PREFIX}${relative.slice('/api'.length)}`;
    }
    if (relative === '/api' || relative.startsWith('/api?')) {
      return `${window.location.origin}${NETLIFY_API_PREFIX}${relative.slice('/api'.length)}`;
    }
  }

  return null;
}

export function installNetlifyApiFallback(): void {
  if (installed || typeof window === 'undefined' || typeof window.fetch !== 'function') {
    return;
  }
  installed = true;

  const nativeFetch = window.fetch.bind(window);

  const wrappedFetch: typeof window.fetch = async (
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> => {
    const rawUrl =
      typeof input === 'string'
        ? input
        : input instanceof URL
        ? input.toString()
        : input instanceof Request
        ? input.url
        : '';

    const fallbackUrl = rawUrl ? toNetlifyFunctionUrl(rawUrl) : null;
    if (!fallbackUrl) {
      return nativeFetch(input, init);
    }

    const primaryResponse = await nativeFetch(input, init);
    const contentType = (primaryResponse.headers.get('content-type') || '').toLowerCase();
    const isHtmlNotFound =
      primaryResponse.status === 404 && contentType.includes('text/html');

    if (!isHtmlNotFound) {
      return primaryResponse;
    }

    // Retry directly against Netlify Function endpoint when static 404 HTML intercepted /api/*
    if (input instanceof Request) {
      return nativeFetch(new Request(fallbackUrl, input), init);
    }
    return nativeFetch(fallbackUrl, init);
  };

  try {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'fetch');
    if (descriptor && !descriptor.writable && descriptor.set === undefined) {
      if (descriptor.configurable) {
        Object.defineProperty(window, 'fetch', {
          value: wrappedFetch,
          writable: true,
          configurable: true,
        });
      }
      return;
    }
    window.fetch = wrappedFetch;
  } catch {
    // Environments with a non-configurable getter-only window.fetch (e.g. sandboxed preview)
    // serve /api/* directly via Express and do not need the Netlify fallback override.
  }
}
