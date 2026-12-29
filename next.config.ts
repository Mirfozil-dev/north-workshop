import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Local images live in /public and are optimized on demand.
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    globalNotFound: true,
  },
};

export default nextConfig;
