import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
