import { FormsApiProvider } from "@/components/shared/forms-api-provider";
import { Suspense } from "react";
import { connection } from "next/server";
import { TrafficTracker } from "@/components/analytics/traffic-tracker";
import { ClarityConsent } from "@/components/analytics/clarity-consent";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { GoogleTags } from "@/components/analytics/google-tags";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import {
  site,
  isIndexable,
  formsApiUrl,
  clarityProjectId,
  analyticsEnabled,
} from "@/lib/config";
import "./globals.css";
const newsreader = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2",
      style: "normal",
      weight: "200 800",
    },
    {
      path: "../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2",
      style: "italic",
      weight: "200 800",
    },
  ],
  variable: "--font-editorial",
  display: "swap",
  fallback: ["Georgia"],
});
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Practical Guides & Clear Answers`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  robots: { index: isIndexable, follow: true },
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // HTML is rendered per request; only validated public data is persisted.
  await connection();
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${GeistSans.variable} ${GeistMono.variable} ${newsreader.variable}`}
    >
      {/* Browser extensions can add attributes to these root elements before hydration. */}
      <body suppressHydrationWarning data-clarity-mask="true">
        <Suspense fallback={null}>
          <GoogleTags enabled={analyticsEnabled} />
        </Suspense>
        <Suspense fallback={null}>
          <ClarityConsent projectId={clarityProjectId} />
        </Suspense>
        <FormsApiProvider apiUrl={formsApiUrl}>
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <Suspense fallback={null}>
            <TrafficTracker />
          </Suspense>
          <Header />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </FormsApiProvider>
      </body>
    </html>
  );
}
