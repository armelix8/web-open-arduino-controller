import os from "os";
import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

function lanDevOrigins() {
  const hosts = ["localhost", "127.0.0.1", "*.local"];
  for (const addrs of Object.values(os.networkInterfaces())) {
    for (const a of addrs || []) {
      // Node 18+ types `family` as "IPv4"|"IPv6"; older runtimes used numeric 4/6.
      const family = a.family as unknown as string | number;
      const v4 = family === "IPv4" || family === 4;
      if (v4 && !a.internal) hosts.push(a.address);
    }
  }
  return hosts;
}

// SW is disabled in `next dev` so HMR keeps working. Production `next start` enables PWA.
// Override: ENABLE_PWA=1 npm run dev
const withPWA = withPWAInit({
  dest: "public",
  disable:
    process.env.ENABLE_PWA === "1"
      ? false
      : process.env.NODE_ENV === "development",
  register: true,
  fallbacks: {
    document: "/offline",
  },
});

// Docker/self-host uses standalone + .next-local. OpenNext/Cloudflare Workers needs the
// default Next output under `.next` (set OPEN_NEXT=1 in the Cloudflare build).
const openNext = process.env.OPEN_NEXT === "1";

const nextConfig: NextConfig = {
  ...(openNext
    ? {}
    : {
        output: "standalone" as const,
        // Avoid the locked `.next` folder Nextcloud holds open on Windows
        distDir: ".next-local",
      }),
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: lanDevOrigins(),
  // next-pwa injects webpack; Next 16 defaults to Turbopack — use `next build --webpack`
  turbopack: {},
  redirects: async () => [
    { source: "/dashboard", destination: "/bluetooth", permanent: false },
    { source: "/projects", destination: "/bluetooth", permanent: false },
    { source: "/settings", destination: "/bluetooth", permanent: false },
    { source: "/login", destination: "/bluetooth", permanent: false },
    { source: "/admin", destination: "/bluetooth", permanent: false },
    { source: "/profile", destination: "/bluetooth", permanent: false },
  ],
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

const config =
  process.env.NODE_ENV === "production" || process.env.ENABLE_PWA === "1"
    ? withPWA(nextConfig)
    : nextConfig;

export default config;

// Enable Cloudflare bindings during local `next dev` when present.
initOpenNextCloudflareForDev();
