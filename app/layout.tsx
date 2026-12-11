import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import AnalyticsScripts from "@/components/AnalyticsScripts";
import FacebookPixelPageView from "@/components/FacebookPixelPageView";


const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
});
import "./globals.css";
import { Providers } from "./providers";
import { LocaleSync } from "./LocaleSync";

export const metadata: Metadata = {
  title: "Safsafah | صفصافة",
  description: "Discover Safsafah – your destination for premium cosmetics and skincare products. Shop trusted brands, expert-curated routines, and the latest beauty essentials. Enjoy fast delivery and exclusive deals every day.",
};

import { headers } from "next/headers";
import { dirFor } from '@/lib/locale-codes';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const locale = headersList.get("x-locale") || "ar";
  const dir = dirFor(locale === "ar");

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
      <link rel="icon" href="/favicons/favicon.ico" sizes="any" />
      <link rel="apple-touch-icon" sizes="180x180" href="/favicons/apple-touch-icon.png"></link>
      <link rel="icon" type="image/png" sizes="32x32" href="/favicons/favicon-32x32.png"></link>
      <link rel="icon" type="image/png" sizes="16x16" href="/favicons/favicon-16x16.png"></link>
      <link rel="manifest" href="/favicons/site.webmanifest"></link>
      {/* WebMCP Origin Trial Token — enables Agentic Browsing support for Chrome AI agents */}
      <meta httpEquiv="origin-trial" content="AskHdaDaI1JLZJ4pr3MRkba8qr2IPWu5bD7sbPOIArGrtGl0Rp9aTI5NGqA44rgBnmA/d1IFirhlh9Zq0QgrLQwAAABMeyJvcmlnaW4iOiJodHRwczovL3NhZnNhZmFoLmNvbTo0NDMiLCJmZWF0dXJlIjoiV2ViTUNQIiwiZXhwaXJ5IjoxODA2MzY0ODAwfQ==" />
      </head>

      <body
        className={`${cairo.variable} font-sans`}
      >

        {/* GTM noscript: must be first in body */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PNDN4S2Z"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        {process.env.NEXT_PUBLIC_FB_PIXEL_ID && (
          <noscript>
            {/* A tracking pixel for visitors without JavaScript; next/image needs JavaScript. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${process.env.NEXT_PUBLIC_FB_PIXEL_ID}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        )}
        <AnalyticsScripts fbPixelId={process.env.NEXT_PUBLIC_FB_PIXEL_ID} />
        <LocaleSync />
        <Suspense fallback={null}>
          <FacebookPixelPageView />
        </Suspense>
        <Providers>{children}</Providers>
        <Script
          src="https://agents.yozo.ai/widgets/yozo-widgets.js?v=1796301639246"
          strategy="afterInteractive"
          async
        />
      </body>
    </html>
  );
}
