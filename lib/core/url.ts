/**
 * Canonical base URL for SEO metadata, sitemap, robots.txt, and OpenRouter headers.
 * Prefers explicit NEXT_PUBLIC_APP_URL, falls back to Vercel's auto-injected
 * production domain (e.g. whynotupsc.vercel.app), and defaults cleanly to the
 * live Vercel URL instead of an unconfigured custom domain.
 */
export function getAppBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return "https://whynotupsc.vercel.app";
}
