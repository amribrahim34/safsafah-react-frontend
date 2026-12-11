import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import AnalyticsScripts from "@/components/AnalyticsScripts";
import FacebookPixelPageView from "@/components/FacebookPixelPageView";
import TikTokPixelPageView from "@/components/TikTokPixelPageView";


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
          <TikTokPixelPageView />
        </Suspense>
        <Providers>{children}</Providers>
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`!function (w, d, t) {
            w.TiktokAnalyticsObject = t;
            var ttq = w[t] = w[t] || [];
            ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
            ttq.setAndDefer = function (t, e) {
              t[e] = function () {
                t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
              };
            };
            for (var i = 0; i < ttq.methods.length; i++) {
              ttq.setAndDefer(ttq, ttq.methods[i]);
            }
            ttq.instance = function (t) {
              for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) {
                ttq.setAndDefer(e, ttq.methods[n]);
              }
              return e;
            };
            ttq.load = function (e, n) {
              var r = "https://analytics.tiktok.com/i18n/pixel/events.js";
              ttq._i = ttq._i || {};
              ttq._i[e] = [];
              ttq._i[e]._u = r;
              ttq._t = ttq._t || {};
              ttq._t[e] = +new Date();
              ttq._o = ttq._o || {};
              ttq._o[e] = n || {};
              var script = d.createElement("script");
              script.type = "text/javascript";
              script.async = true;
              script.src = r + "?sdkid=" + e + "&lib=" + t;
              var firstScript = d.getElementsByTagName("script")[0];
              firstScript.parentNode.insertBefore(script, firstScript);
            };
            ttq.load("DCE8B53C77UAC0I9EBE0");
            ttq.page();
          }(window, document, "ttq");`}
        </Script>
        <Script
          src="https://agents.yozo.ai/widgets/yozo-widgets.js?v=1796301639246"
          strategy="afterInteractive"
          async
        />
      </body>
    </html>
  );
}
