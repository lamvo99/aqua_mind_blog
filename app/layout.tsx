import type { Metadata } from "next"
import { Inter } from "next/font/google"
import Navbar from "./components/navbar"
import Footer from "./components/footer"
import BackToTop from "./components/BackToTop"
import RegisterSW from "./components/RegisterSW"
import OfflineNotice from "./components/OfflineNotice"
import AnalyticsProvider from "./components/AnalyticsProvider"
import { Analytics } from "@vercel/analytics/react"
import CookieConsentBanner from "./components/CookieConsentBanner"
import CookieSettings from "./components/CookieSettings"
import { JsonLd, websiteSchema, organizationSchema } from "@/lib/seo/jsonld"
import { getDatabaseCounts } from "@/lib/database-counts"
import { SITE_URL } from "@/lib/site"
import { TankContextProvider } from "@/lib/tank-context"
import strings from "@/lib/i18n/strings"
import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "optional",
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL

// Refresh database counts in the shared navigation without forcing every route dynamic.
export const revalidate = 300

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${strings.site.name} - ${strings.site.tagline}`,
    template: "%s | AquaMind",
  },
  description: strings.site.description,
  openGraph: {
    title: strings.site.name,
    description: strings.site.description,
    siteName: "AquaMind",
    type: "website",
    locale: "en_US",
    url: siteUrl,
  },
  twitter: { card: "summary_large_image", title: strings.site.name, description: strings.site.description },
  robots: { index: true, follow: true },
  alternates: { canonical: siteUrl },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const databaseCounts = await getDatabaseCounts()
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 transition-colors">
        <TankContextProvider>
          <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-aqua-600 focus:text-white focus:rounded-lg focus:outline-none">
            Skip to content
          </a>
          <Navbar databaseCounts={databaseCounts} />
          <main id="main-content" className="flex-1 min-h-[calc(100vh-4rem)]">{children}</main>
          <Footer />
          <BackToTop />
          <CookieConsentBanner />
          <CookieSettings />
          <JsonLd data={websiteSchema()} />
          <JsonLd data={organizationSchema()} />
          <Analytics />
          <AnalyticsProvider />
          <RegisterSW />
          <OfflineNotice />
        </TankContextProvider>
      </body>
    </html>
  )
}
