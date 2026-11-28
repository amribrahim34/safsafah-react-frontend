import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  // Ensure <head> always contains canonical, hreflang, and robots tags in initial HTML
  // (instead of streaming metadata into <body>) for all crawlers and audit tools.
  htmlLimitedBots: /.*/,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ hostname: '**' }],
    // The Next image optimizer (/_next/image) is uncached in dev, so a page full
    // of ProductCards fires dozens of on-demand fetch+resize jobs at once and the
    // dev server stalls (images fail to load and block the page). Bypass it in dev
    // so images are served straight from their origin; production keeps optimization.
    unoptimized: process.env.NODE_ENV === 'development',
  },
  allowedDevOrigins: ['127.0.0.1'],
  // typescript: {
  //   ignoreBuildErrors: true,
  // },
  experimental: {
    optimizeCss: true,
  },
  async headers() {
    return [
      {
        source: '/llms.txt',
        headers: [
          {
            key: 'Content-Type',
            value: 'text/plain; charset=utf-8',
          },
        ],
      },
    ];
  },
  async rewrites() {
    if (process.env.NODE_ENV === "development") return [];
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
  // This is required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
