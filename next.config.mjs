/**
 * Sent with every response. No full Content-Security-Policy yet: Next.js
 * inline scripts would need nonces. These parts are safe without them.
 */
const securityHeaders = [
  // HTTPS only, for two years, subdomains included.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Browsers must trust the declared content type, never guess it.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // No other site may frame these pages (clickjacking). X-Frame-Options covers old browsers.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  // Other sites see only our origin, never full URLs with ids in them.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The microphone is for voice answers, on this site only. Everything else is off.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // @react-pdf/renderer ships CJS with Node-only internals; bundling it into the
  // server build breaks its font and stream handling.
  serverExternalPackages: ["@react-pdf/renderer"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "cdn.simpleicons.org" },
      { protocol: "https", hostname: "www.google.com" },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
