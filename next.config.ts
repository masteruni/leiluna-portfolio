import type { NextConfig } from "next";

// Sensible security headers for a static marketing site.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  // public/ (about 330MB, mostly videos) is served straight from the CDN, so it never belongs in a server function.
  // Without this, any route that reads a file at runtime can pull the whole folder into its bundle.
  outputFileTracingExcludes: {
    "/*": ["public/**/*"],
  },
  // The preview card of a shortlist is drawn when it's asked for, from these files.
  outputFileTracingIncludes: {
    "/picks/card": ["src/app/fonts/**/*", "src/app/og-library/**/*"],
  },
  images: {
    // AVIF first (smaller), WebP as the fallback; both are served automatically by next/image.
    formats: ["image/avif", "image/webp"],
    // The widths a picture is made in. Close together where most of ours are shown (covers of 200 to 480px), so nobody
    // downloads far more than they see, and nothing above 1600, the width of our largest file.
    imageSizes: [48, 96, 160, 256, 320, 384, 480],
    deviceSizes: [640, 828, 1080, 1280, 1600],
  },
  // Every piece lives under /library and every story under /work, so people try those addresses too. (Not for good: they may
  // become pages of their own one day. What follows a ? goes along, so /library?format=reels opens on the reels.)
  async redirects() {
    return [
      { source: "/library", destination: "/#library", permanent: false },
      { source: "/work", destination: "/#work", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Videos, posters and brand files change rarely and are large: let browsers keep them for a day and the
      // CDN for a year (Vercel clears its cache on every deploy, so a replaced file still goes live immediately).
      // (Files only: the case-study pages live under /work too, and a page has to change when the site does.)
      { source: "/:dir(library|brand|team|work|clients|recent|certs)/:file(.*\\.(?:mp4|webm|webp|avif|jpg|jpeg|png|svg|pdf|vtt))", headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800" }] },
    ];
  },
  experimental: {
    // Upgrade reminders from `next dev` / `next build`: only for published security advisories.
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
