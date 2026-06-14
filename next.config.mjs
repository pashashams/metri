/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";

/*
 * Content-Security-Policy.
 * - 'unsafe-inline' for scripts/styles is required by Next.js App Router
 *   hydration bootstrap and inline style attributes (no nonce middleware here).
 * - 'unsafe-eval' is only needed by the dev server (HMR); omitted in production.
 * - img-src allows the optimizer-configured Unsplash host + data/blob URIs.
 * - connect-src 'self' keeps the browser talking only to the same-origin BFF.
 * Tightening to a nonce-based policy requires middleware — see deploy/README.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  // HSTS is only meaningful (and safe) over production HTTPS.
  ...(isProd
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

const nextConfig = {
  reactStrictMode: true,
  // Emit a self-contained server bundle for the production Docker image.
  // Harmless for local `next dev` / `next start`.
  output: "standalone",
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Compatibility redirects: the customer web app moved under the /app/*
  // namespace. Old dashboard URLs redirect to their new canonical paths.
  async redirects() {
    return [
      // Legacy dashboard URLs → canonical /app/* screens. Reports & settings
      // were consolidated (reports → documents, settings → profile), so the
      // public aliases point straight at the final destinations.
      { source: "/dashboard", destination: "/app/home", permanent: false },
      { source: "/wallet", destination: "/app/wallet", permanent: false },
      { source: "/investments", destination: "/app/portfolio", permanent: false },
      { source: "/kyc", destination: "/app/kyc", permanent: false },
      { source: "/documents", destination: "/app/documents", permanent: false },
      { source: "/reports", destination: "/app/documents", permanent: false },
      { source: "/settings", destination: "/app/profile", permanent: false },
      { source: "/profile", destination: "/app/profile", permanent: false },
      { source: "/secondary-market", destination: "/app/sell-requests", permanent: false },
    ];
  },
};

export default nextConfig;
