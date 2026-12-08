"use client"

import Link from "next/link"
import Image from "next/image"
import { Mail } from "lucide-react"
import strings from "@/lib/i18n/strings"
import { SOCIAL_LINKS } from "@/lib/site"

const socialProfiles = [
  { href: SOCIAL_LINKS.facebook, label: "Facebook", short: "FB" },
  { href: SOCIAL_LINKS.instagram, label: "Instagram", short: "IG" },
  { href: SOCIAL_LINKS.twitter, label: "X (Twitter)", short: "X" },
  { href: SOCIAL_LINKS.youtube, label: "YouTube", short: "YT" },
]

const surfaces = [
  { href: "/start-here", label: "Start Here" },
  { href: "/learn", label: "Learning Paths" },
  { href: "/posts", label: "Articles" },
  { href: "/videos", label: "Videos" },
  { href: "/checklist", label: "Beginner Checklist" },
  { href: "/methodology", label: "Methodology" },
]

const explore = [
  { href: "/database", label: "Database" },
  { href: "/wiki", label: "Wiki" },
  { href: "/species", label: "Fish" },
  { href: "/plants", label: "Plants" },
  { href: "/corals", label: "Corals" },
  { href: "/invertebrates", label: "Invertebrates" },
  { href: "/equipment", label: "Equipment" },
]

const solveAndTools = [
  { href: "/problems", label: "Problems" },
  { href: "/tools", label: "Tools" },
  { href: "/tools/filter-finder", label: "Filter Finder" },
  { href: "/tools/algae-identifier", label: "Algae Identifier" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/finder", label: "Stocking Finder" },
]

export default function Footer() {
  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Image
                src="/logo-3d.png"
                alt=""
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg"
              />
              <span className="text-lg font-bold text-white">{strings.site.name}</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              {strings.footer.description}
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Learn</h3>
            <ul className="space-y-2.5">
              {surfaces.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-aqua-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Explore</h3>
            <ul className="space-y-2.5">
              {explore.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-aqua-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Solve &amp; Tools</h3>
            <ul className="space-y-2.5">
              {solveAndTools.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-aqua-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">{strings.footer.follow}</h3>
            <p className="text-sm text-slate-400 mb-4">
              {strings.footer.getLatest}
            </p>
            <Link
              href="/#newsletter"
              className="inline-flex items-center gap-2 px-4 py-2.5 gradient-bg text-white text-sm font-medium rounded-lg hover:opacity-90 transition-all"
            >
              <Mail className="w-4 h-4" />
              {strings.newsletter.submit}
            </Link>
            <div className="mt-4 flex items-center gap-2">
              {socialProfiles.map(({ href, label, short }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  aria-label={`${short} — AquaMind on ${label}`}
                  title={`AquaMind on ${label}`}
                  className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-slate-800 px-2 text-[11px] font-bold text-slate-300 transition-colors hover:bg-aqua-600 hover:text-white"
                >
                  {short}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} {strings.site.name}. {strings.footer.copyright}</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-aqua-400 transition-colors">{strings.footer.privacy}</Link>
            <Link href="/terms-of-service" className="hover:text-aqua-400 transition-colors">{strings.footer.terms}</Link>
            <Link href="/cookie-policy" className="hover:text-aqua-400 transition-colors">{strings.footer.cookie}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
