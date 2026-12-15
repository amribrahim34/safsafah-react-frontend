import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // Ensure <head> always contains canonical, hreflang, and robots tags in initial HTML
  // (instead of streaming metadata into <body>) for all crawlers and audit tools.
  htmlLimitedBots: /.*/,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Keep resized product images cached for a week (default is 4 hours), so mobile
    // visitors rarely wait for an on-demand resize of the LCP image.
    minimumCacheTTL: 604800,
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
    inlineCss: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        // Pages can also be served as Markdown (see middleware.ts), so caches must key on Accept.
        source: '/:locale(ar|en)/:path*',
        headers: [{ key: 'Vary', value: 'Accept' }],
      },
      {
        source: '/.well-known/mcp/:path*',
        headers: [
          { key: 'Content-Type', value: 'application/json; charset=utf-8' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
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
  // Allow `next dev` (Turbopack) to run alongside the production-only `webpack` hook below.
  turbopack: {},
  webpack(config, { dev, isServer, webpack }) {
    // Strip Next.js legacy polyfill-module for modern browsers (Chrome 111+, Safari 16.4+).
    if (!isServer && !dev) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /build[/\\]polyfills[/\\]polyfill-module/,
          path.resolve(process.cwd(), "config/empty-polyfill.ts")
        )
      );
    }
    return config;
  },
};

export default nextConfig;
