import { siteConfig } from "@/lib/seo/metadata";

/**
 * Default OpenGraph image.
 *
 * Implemented as a dependency-free SVG rather than `next/og`/@vercel/og: the
 * latter resolves bundled font assets via the filesystem and throws at build
 * time when the project lives under a non-ASCII directory (this repo:
 * a non-ASCII brand name). An SVG renders the same premium black-on-white brand card,
 * builds anywhere, and needs no network or font fetch. If a rasterized PNG is
 * required for a specific scraper later, swap this for a `next/og` route once
 * the app builds from an ASCII path (e.g. the production container).
 */
export const alt = siteConfig.defaultTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/svg+xml";

export default function Image() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g1" cx="20%" cy="18%" r="55%">
      <stop offset="0%" stop-color="#f7f7f4"/>
      <stop offset="100%" stop-color="#ffffff"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g1)"/>
  <g transform="translate(534 176)">
    <rect width="132" height="132" rx="32" fill="#050505"/>
    <rect x="26" y="62" width="22" height="44" rx="6" fill="#ffffff"/>
    <rect x="55" y="40" width="22" height="66" rx="6" fill="#ffffff"/>
    <rect x="84" y="76" width="22" height="30" rx="6" fill="#ffffff"/>
  </g>
  <text x="600" y="408" text-anchor="middle" font-family="Vazirmatn, Tahoma, Arial, sans-serif" font-size="92" font-weight="700" fill="#080808" direction="rtl">متری</text>
  <text x="600" y="474" text-anchor="middle" font-family="Vazirmatn, Tahoma, Arial, sans-serif" font-size="34" fill="#6f6f6f" direction="rtl">سرمایه‌گذاری متری در املاک</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
