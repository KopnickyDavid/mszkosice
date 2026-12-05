import type { NextConfig } from "next";

const r2Url = process.env.R2_PUBLIC_BASE_URL;

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];

if (r2Url) {
  try {
    const parsed = new URL(r2Url);
    remotePatterns.push({
      protocol: parsed.protocol.replace(":", "") as "http" | "https",
      hostname: parsed.hostname,
      port: parsed.port,
      pathname: `${parsed.pathname.replace(/\/$/, "")}/**`,
    });
  } catch {
    remotePatterns.push({
      protocol: "https",
      hostname: "*.r2.dev",
      pathname: "/**",
    });
  }
} else {
  remotePatterns.push({
    protocol: "https",
    hostname: "*.r2.dev",
    pathname: "/**",
  });
}

// Admin forms post photos through Server Actions. The default 1 MB body limit rejected
// ordinary phone photos, so admins had to shrink images by hand (low quality). Photos are
// downscaled in the browser and compressed again on the server; this limit covers a
// multi-photo article even when client-side compression is unavailable.
const ADMIN_UPLOAD_BODY_LIMIT = '60mb';

const nextConfig: NextConfig = {
  images: {
    remotePatterns,
    // 75 = Next.js default for thumbnails/cards, 90 = fullscreen lightbox.
    qualities: [75, 90],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: ADMIN_UPLOAD_BODY_LIMIT,
    },
    // proxy.ts matches /admin/*, so admin action POSTs pass through it. Its default 10 MB cap
    // would silently truncate larger bodies, so it must match the Server Action limit.
    proxyClientMaxBodySize: ADMIN_UPLOAD_BODY_LIMIT,
  },
};

export default nextConfig;
