import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// Icons are cached for a year. If the logo changes, give the new files new names.
const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
const weekCache = [{ key: "Cache-Control", value: "public, max-age=604800" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // PG photos live in Supabase Storage; Vercel resizes them and serves WebP or AVIF.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2592000,
    deviceSizes: [360, 480, 640, 828, 1080, 1280],
    imageSizes: [96, 160, 256],
  },
  experimental: {
    serverActions: {
      // Photos are shrunk in the browser before upload, so one photo stays well under this.
      bodySizeLimit: "4mb",
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/:icon(favicon-48x48.png|favicon-96x96.png|favicon-192x192.png|apple-touch-icon.png|icon-512x512.png|icon-maskable-512x512.png)", headers: longCache },
      { source: "/:icon(favicon.ico|icon.png|logo.png)", headers: weekCache },
      { source: "/site.webmanifest", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }, { key: "Content-Type", value: "application/manifest+json" }] },
    ];
  },
};

export default nextConfig;
