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

const nextConfig: NextConfig = {
  images: {
    remotePatterns,
  },
};

export default nextConfig;
