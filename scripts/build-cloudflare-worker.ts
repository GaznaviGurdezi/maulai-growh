import fs from 'fs';
import path from 'path';
import { build } from 'esbuild';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_SHELL_PATH = path.join(DIST_DIR, '.ssr-shell.html');
const DIST_INDEX_PATH = path.join(DIST_DIR, 'index.html');

async function run() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error(`Build output directory not found at ${DIST_DIR}. Run Vite build first.`);
  }

  let shellHtml = '';
  if (fs.existsSync(SSR_SHELL_PATH)) {
    shellHtml = fs.readFileSync(SSR_SHELL_PATH, 'utf-8');
  } else if (fs.existsSync(DIST_INDEX_PATH)) {
    // Strip any pre-rendered inner HTML inside #root so the SSR worker starts from a clean mount shell
    shellHtml = fs
      .readFileSync(DIST_INDEX_PATH, 'utf-8')
      .replace(/<div id="root">[\s\S]*?<\/div>\s*(?=<noscript>|<script)/i, '<div id="root"></div>\n    ');
  } else {
    throw new Error('Could not locate built index.html template for Cloudflare SSR Worker.');
  }

  const viteEnv: Record<string, string | boolean> = {
    MODE: 'production',
    BASE_URL: '/',
    PROD: true,
    DEV: false,
    SSR: true,
    VITE_ENABLE_RAZORPAY: process.env.VITE_ENABLE_RAZORPAY || 'false',
    VITE_RAZORPAY_KEY_ID: process.env.VITE_RAZORPAY_KEY_ID || '',
  };
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith('VITE_') && typeof value === 'string') {
      viteEnv[key] = value;
    }
  }

  await build({
    entryPoints: [path.join(ROOT_DIR, 'worker', 'index.ts')],
    outfile: path.join(DIST_DIR, '_worker.js'),
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    jsx: 'automatic',
    conditions: ['workerd', 'worker', 'browser', 'module', 'import'],
    mainFields: ['browser', 'module', 'main'],
    minify: true,
    sourcemap: false,
    define: {
      __SSR_HTML_TEMPLATE__: JSON.stringify(shellHtml),
      'import.meta.env': JSON.stringify(viteEnv),
      'process.env.NODE_ENV': JSON.stringify('production'),
    },
    logLevel: 'info',
  });

  // Emit Cloudflare Pages _routes.json so static assets bypass Worker invocations
  const routesConfig = {
    version: 1,
    include: ['/*'],
    exclude: [
      '/assets/*',
      '/fonts/*',
      '/gallery/*',
      '/favicon.ico',
      '/site.webmanifest',
      '/robots.txt',
      '/sitemap.xml',
      '/*.png',
      '/*.jpg',
      '/*.jpeg',
      '/*.webp',
      '/*.svg',
      '/*.ico',
      '/*.woff2',
    ],
  };
  fs.writeFileSync(
    path.join(DIST_DIR, '_routes.json'),
    `${JSON.stringify(routesConfig, null, 2)}\n`,
    'utf-8'
  );

  // Emit Cloudflare Pages _headers for static assets and security policies
  const headersContent = [
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/favicon.ico',
    '  Content-Type: image/x-icon',
    '  Cache-Control: public, max-age=604800, stale-while-revalidate=86400',
    '',
    '/*.png',
    '  Cache-Control: public, max-age=604800, stale-while-revalidate=86400',
    '',
    '/*.jpeg',
    '  Cache-Control: public, max-age=604800, stale-while-revalidate=86400',
    '',
    '/*.jpg',
    '  Cache-Control: public, max-age=604800, stale-while-revalidate=86400',
    '',
    '/sitemap.xml',
    '  Content-Type: application/xml; charset=utf-8',
    '  Cache-Control: public, max-age=3600',
    '',
    '/robots.txt',
    '  Content-Type: text/plain; charset=utf-8',
    '  Cache-Control: public, max-age=3600',
    '',
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
    '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headersContent, 'utf-8');

  // Remove temporary shell file so dist/ stays clean
  if (fs.existsSync(SSR_SHELL_PATH)) {
    fs.rmSync(SSR_SHELL_PATH, { force: true });
  }

  console.log('[Cloudflare Pages SSR] Built dist/_worker.js, dist/_routes.json, and dist/_headers.');
}

run().catch((err) => {
  console.error('[Cloudflare Pages SSR] Worker build failed:', err);
  process.exit(1);
});
