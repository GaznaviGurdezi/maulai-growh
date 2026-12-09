/**
 * Client-side payment gateway feature flags.
 *
 * Razorpay UI (gateway tab, checkout script, and live auto-QR polling) is kept
 * hidden while formal trust registration is pending. All backend Razorpay
 * endpoints (/api/razorpay/*, webhook, and Netlify functions) remain intact.
 *
 * To re-enable Razorpay later once trust registration is complete:
 * 1. Configure RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and VITE_RAZORPAY_KEY_ID.
 * 2. Set VITE_ENABLE_RAZORPAY="true" in environment variables and rebuild.
 */
export const IS_RAZORPAY_UI_ENABLED: boolean =
  String(import.meta.env.VITE_ENABLE_RAZORPAY || '')
    .trim()
    .toLowerCase() === 'true';
