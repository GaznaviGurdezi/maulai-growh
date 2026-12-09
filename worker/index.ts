import { Hono } from 'hono';
import { render } from '../src/entry-server';
import {
  injectSeoIntoHtml,
  normalizePathname,
  ROUTE_SEO_MAP,
} from '../src/seo/seoConfig';
import {
  parseCombinedMobile,
  validateEmailAddress,
  validateFullName,
  validateLocationText,
  validateMobileNumber,
  validatePanNumber,
} from '../src/utils/donationValidation';

declare const __SSR_HTML_TEMPLATE__: string;

export interface AssetsFetcher {
  fetch(input: Request | URL | string, init?: RequestInit): Promise<Response>;
}

export interface CloudflareEnv {
  ASSETS: AssetsFetcher;
  API_ORIGIN?: string;
  RAZORPAY_KEY_ID?: string;
  VITE_RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  RAZORPAY_MONTHLY_PLAN_ID?: string;
  RAZORPAY_INTERNATIONAL_ENABLED?: string;
  RAZORPAY_WEBHOOK_SECRET?: string;
  LANGAR_ADMIN_PASSCODE?: string;
  SHAHI_DEG_ADMIN_PASSCODE?: string;
  SMTP_HOST?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  RESEND_API_KEY?: string;
}

const FOUNDATION_PAYMENT_CONFIG = {
  upi: {
    id: 'syedgggurdezi@okicici',
    payeeName: 'Shah Sufi Syed Gous Gaznavi Gurdezi',
  },
  bank: {
    accountHolder: 'SYED GHOUS GHAZNAVI GURDEZI',
    bankName: 'ICICI BANK',
    accountType: 'Savings Account',
    accountNumber: '768401500538',
    ifsc: 'ICIC0007684',
  },
  whatsapp: '919680872049',
};

const ADMIN_SPA_ROUTES = new Set(['/shahi-deg-admin', '/hussaini-langar-admin']);

const STATIC_EXT_PATTERN = /\/[^/]+\.[a-z0-9]{1,8}$/i;

function cleanEnv(val: string | undefined): string {
  return String(val || '')
    .trim()
    .replace(/^['"]|['"]$/g, '');
}

function applySecurityHeaders(headers: Headers, pathname: string): void {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (pathname.startsWith('/api/') || pathname === '/api' || ADMIN_SPA_ROUTES.has(pathname)) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
}

async function resolveHtmlTemplate(env: CloudflareEnv, requestUrl: URL): Promise<string> {
  if (typeof __SSR_HTML_TEMPLATE__ === 'string' && __SSR_HTML_TEMPLATE__.includes('<div id="root">')) {
    return __SSR_HTML_TEMPLATE__;
  }
  if (env.ASSETS) {
    const assetRes = await env.ASSETS.fetch(new Request(new URL('/index.html', requestUrl.origin)));
    if (assetRes.ok) {
      return await assetRes.text();
    }
  }
  return '<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>Maulai Growh Foundation</title></head><body><div id="root"></div></body></html>';
}

async function proxyApiToOrigin(request: Request, apiOrigin: string): Promise<Response> {
  const incomingUrl = new URL(request.url);
  const baseOrigin = apiOrigin.replace(/\/+$/, '');
  const targetUrl = `${baseOrigin}${incomingUrl.pathname}${incomingUrl.search}`;

  const forwardedHeaders = new Headers(request.headers);
  forwardedHeaders.delete('host');
  forwardedHeaders.delete('cf-connecting-ip');
  forwardedHeaders.set('x-forwarded-host', incomingUrl.host);
  forwardedHeaders.set('x-forwarded-proto', incomingUrl.protocol.replace(':', ''));

  const method = request.method.toUpperCase();
  const hasBody = method !== 'GET' && method !== 'HEAD';

  const upstreamRes = await fetch(targetUrl, {
    method,
    headers: forwardedHeaders,
    body: hasBody ? request.body : undefined,
    redirect: 'manual',
  });

  const responseHeaders = new Headers(upstreamRes.headers);
  applySecurityHeaders(responseHeaders, incomingUrl.pathname);

  return new Response(upstreamRes.body, {
    status: upstreamRes.status,
    statusText: upstreamRes.statusText,
    headers: responseHeaders,
  });
}

const app = new Hono<{ Bindings: CloudflareEnv }>();

// Apply standard security headers to every Worker response
app.use('*', async (c, next) => {
  await next();
  const pathname = normalizePathname(new URL(c.req.url).pathname);
  applySecurityHeaders(c.res.headers, pathname);
});

// Proxy all /api/* traffic to API_ORIGIN when configured (Node/Express SQLite/PDF/SMTP backend)
app.all('/api/*', async (c, next) => {
  const apiOrigin = cleanEnv(c.env?.API_ORIGIN);
  if (apiOrigin) {
    return proxyApiToOrigin(c.req.raw, apiOrigin);
  }
  await next();
});

// Edge-native /api/health
app.get('/api/health', (c) => {
  return c.json(
    {
      status: 'ok',
      runtime: 'cloudflare-pages-worker',
      apiOriginConfigured: Boolean(cleanEnv(c.env?.API_ORIGIN)),
    },
    200,
    { 'Cache-Control': 'no-store' }
  );
});

// Edge-native /api/donations/config
app.get('/api/donations/config', (c) => {
  const keyId =
    cleanEnv(c.env?.RAZORPAY_KEY_ID) || cleanEnv(c.env?.VITE_RAZORPAY_KEY_ID);
  const keySecret = cleanEnv(c.env?.RAZORPAY_KEY_SECRET);
  const razorpayEnabled = Boolean(keyId && keySecret);
  const smtpConfigured = Boolean(
    cleanEnv(c.env?.SMTP_HOST) && cleanEnv(c.env?.SMTP_USER) && cleanEnv(c.env?.SMTP_PASS)
  );
  const resendConfigured = Boolean(cleanEnv(c.env?.RESEND_API_KEY));

  return c.json(
    {
      razorpayEnabled,
      razorpayMode: keyId.startsWith('rzp_live_')
        ? 'live'
        : keyId.startsWith('rzp_test_')
        ? 'test'
        : 'unconfigured',
      autoQrEnabled: razorpayEnabled,
      qrAddonActive: false,
      recurringPlanConfigured: Boolean(
        cleanEnv(c.env?.RAZORPAY_MONTHLY_PLAN_ID) && razorpayEnabled
      ),
      internationalEnabled: cleanEnv(c.env?.RAZORPAY_INTERNATIONAL_ENABLED) === 'true',
      emailReceiptEnabled: smtpConfigured || resendConfigured,
      smtpConfigured,
      resendConfigured,
      webhookConfigured: Boolean(cleanEnv(c.env?.RAZORPAY_WEBHOOK_SECRET)),
      adminPasscodeConfigured: Boolean(
        cleanEnv(c.env?.LANGAR_ADMIN_PASSCODE) || cleanEnv(c.env?.SHAHI_DEG_ADMIN_PASSCODE)
      ),
      razorpayKeyId: keyId,
      ...FOUNDATION_PAYMENT_CONFIG,
    },
    200,
    { 'Cache-Control': 'no-store' }
  );
});

// Edge-native /api/donations/validate-donor
app.post('/api/donations/validate-donor', async (c) => {
  try {
    const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
    const donorName = String(body.donorName || body.fullName || '').trim();
    const donorEmail = String(body.donorEmail || body.email || '').trim();
    const countryCode = String(body.countryCode || '').trim();
    const mobileRaw = body.mobile !== undefined ? String(body.mobile) : undefined;
    const donorMobile = String(body.donorMobile || '').trim();
    const country = String(body.country || '').trim();
    const city = String(body.city || '').trim();
    const pan = String(body.pan || '').trim();

    const fieldErrors: Record<string, string> = {};

    const nameErr = validateFullName(donorName);
    if (nameErr) {
      fieldErrors.fullName =
        nameErr === 'required'
          ? 'Full name is required.'
          : 'Please enter a valid full name (at least 2 letters).';
    }

    const emailCheck = validateEmailAddress(donorEmail);
    if (emailCheck.errorCode) {
      if (emailCheck.errorCode === 'required') {
        fieldErrors.email = 'Email address is required.';
      } else if (emailCheck.errorCode === 'typo_domain' && emailCheck.suggestion) {
        fieldErrors.email = `Invalid email domain. Did you mean ${emailCheck.suggestion}?`;
      } else if (emailCheck.errorCode === 'disposable_email') {
        fieldErrors.email =
          'Disposable or temporary email addresses are not accepted. Please use a real email.';
      } else {
        fieldErrors.email = 'Please enter a valid email address (e.g. name@gmail.com).';
      }
    }

    const parsedPhone =
      countryCode && mobileRaw !== undefined
        ? { countryCode, digits: mobileRaw }
        : parseCombinedMobile(donorMobile);

    const mobileCheck = validateMobileNumber(parsedPhone.countryCode, parsedPhone.digits);
    if (mobileCheck.errorCode) {
      if (mobileCheck.errorCode === 'required') {
        fieldErrors.mobile = 'Mobile number is required.';
      } else if (mobileCheck.errorCode === 'non_digits') {
        fieldErrors.mobile = 'Mobile number must contain digits only.';
      } else if (mobileCheck.errorCode === 'fake_mobile_pattern') {
        fieldErrors.mobile =
          'Please enter a real, active mobile number (repeated or sequential test numbers are not allowed).';
      } else if (mobileCheck.errorCode === 'invalid_indian_mobile') {
        fieldErrors.mobile =
          'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
      } else {
        fieldErrors.mobile = `Please enter a valid mobile number for ${parsedPhone.countryCode}.`;
      }
    }

    if (validateLocationText(country)) {
      fieldErrors.country = 'Please enter a valid country name.';
    }
    if (validateLocationText(city)) {
      fieldErrors.city = 'Please enter a valid city name.';
    }
    if (validatePanNumber(pan, false) === 'invalid_pan') {
      fieldErrors.pan = 'Invalid PAN format. Expected 10 characters like ABCDE1234F.';
    }

    const valid = Object.keys(fieldErrors).length === 0;
    if (!valid) {
      return c.json(
        {
          valid: false,
          fieldErrors,
          error: Object.values(fieldErrors)[0] || 'Invalid donor details.',
        },
        400,
        { 'Cache-Control': 'no-store' }
      );
    }

    return c.json(
      {
        valid: true,
        normalizedMobile: `${parsedPhone.countryCode}${mobileCheck.digits}`,
      },
      200,
      { 'Cache-Control': 'no-store' }
    );
  } catch {
    return c.json({ valid: false, error: 'Invalid request payload.' }, 400);
  }
});

// Fallback for database-backed /api/* routes when API_ORIGIN is not set
app.all('/api/*', (c) => {
  return c.json(
    {
      error:
        'This database-backed API endpoint requires API_ORIGIN to be configured in Cloudflare Pages environment variables pointing to your Node.js API server.',
      code: 'API_ORIGIN_NOT_CONFIGURED',
    },
    503,
    { 'Cache-Control': 'no-store' }
  );
});

// Cloudflare Pages SSR + static asset handler
app.all('*', async (c) => {
  const url = new URL(c.req.url);
  const method = c.req.method.toUpperCase();
  const normalized = normalizePathname(url.pathname);

  // Serve static files directly from Cloudflare Pages Assets binding
  if (
    (method !== 'GET' && method !== 'HEAD') ||
    STATIC_EXT_PATTERN.test(url.pathname) ||
    url.pathname.startsWith('/assets/')
  ) {
    if (c.env?.ASSETS) {
      return c.env.ASSETS.fetch(c.req.raw);
    }
    return c.notFound();
  }

  const templateHtml = await resolveHtmlTemplate(c.env, url);

  // Admin dashboards render client-side SPA shell with strict noindex headers
  if (ADMIN_SPA_ROUTES.has(normalized)) {
    const html = injectSeoIntoHtml(templateHtml, normalized);
    return c.html(html, 200, {
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    });
  }

  const isKnownRoute = Boolean(ROUTE_SEO_MAP[normalized]);
  const renderPath = isKnownRoute ? normalized : '/404';
  const statusCode = isKnownRoute ? 200 : 404;

  try {
    const appHtml = render(renderPath);
    const seoHtml = injectSeoIntoHtml(templateHtml, renderPath);
    const finalHtml = seoHtml.includes('<div id="root"></div>')
      ? seoHtml.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
      : seoHtml.replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root">${appHtml}</div>`);

    return c.html(finalHtml, statusCode, {
      'Cache-Control': 'public, max-age=0, must-revalidate',
    });
  } catch (err) {
    console.error('[Cloudflare Pages SSR] Render error:', err);
    const fallbackHtml = injectSeoIntoHtml(templateHtml, renderPath);
    return c.html(fallbackHtml, statusCode, {
      'Cache-Control': 'no-store',
    });
  }
});

export default app;
