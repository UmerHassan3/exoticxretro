import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-server-only: without this, Next 16 blocks hydration/HMR for anyone
  // opening the dev server via an IP instead of "localhost" (127.0.0.1, or
  // the LAN address the dev server itself prints on start). No effect on
  // `next build`/`next start`.
  allowedDevOrigins: ["127.0.0.1", "192.168.100.154"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
      },
    ],
  },
  experimental: {
    // New Accounts uploads up to 3 images (screenshot1, screenshot2,
    // backupCodes) in one request, each up to the 20MB per-file cap in
    // lib/validations/file.ts, so the total body limit needs headroom
    // above 3x that.
    serverActions: {
      bodySizeLimit: "70mb",
    },
    // proxy.ts buffers every request body (auth gate runs on all routes); its
    // own 10MB default silently truncates multipart uploads before server
    // actions ever see them, independent of serverActions.bodySizeLimit above.
    proxyClientMaxBodySize: "70mb",
  },
};

export default nextConfig;
