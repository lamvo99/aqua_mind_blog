import Link from "next/link"
import { ArrowRight, AlertTriangle } from "lucide-react"
import { JsonLd, howToSchema, breadcrumbSchema, faqSchema, webApplicationSchema } from "@/lib/seo/jsonld"
import Breadcrumb from "@/app/components/Breadcrumb"
import ToolRelationships from "./ToolRelationships"
import TankContextBar from "./TankContextBar"
import { getToolContent } from "@/lib/tool-content"
import { formatDate } from "@/lib/utils"

export interface ToolSection {
  title: string
  body: string[]
}

export interface ToolFaq {
  question: string
  answer: string
}

interface CalculatorLayoutProps {
  title: string
  description: string
  children: React.ReactNode
  disclaimer?: string
  related?: { href: string; label: string }[]
  learn?: { href: string; label: string }[]
  /** Sanity tool document slug; omit for static-only tool routes. */
  toolSlug?: string
  howTo?: { url: string; steps: { name: string; text: string }[] }
  /** Canonical path used for tool schema; defaults to howTo.url. */
  schemaUrl?: string
  sections?: ToolSection[]
  faqs?: ToolFaq[]
  lastUpdated?: string
}

export default async function CalculatorLayout({
  title,
  description,
  children,
  disclaimer,
  related = [],
  learn = [],
  toolSlug,
  howTo,
  schemaUrl,
  sections = [],
  faqs = [],
  lastUpdated = "2026-12-08",
}: CalculatorLayoutProps) {
  const content = getToolContent(schemaUrl || howTo?.url)
  const resolvedSections = sections.length > 0 ? sections : content?.sections ?? []
  const resolvedFaqs = faqs.length > 0 ? faqs : content?.faqs ?? []

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {howTo && howTo.steps.length > 0 && (
        <JsonLd data={howToSchema(title, description, howTo.steps, howTo.url)} />
      )}
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Tools", href: "/tools" },
          { label: title },
        ])}
      />
      <JsonLd
        data={webApplicationSchema({
          name: title,
          description,
          url: schemaUrl || howTo?.url || "/tools",
        })}
      />
      {resolvedFaqs.length > 0 && <JsonLd data={faqSchema(resolvedFaqs)} />}
      <div className="mb-8">
        <div className="mb-2">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Tools", href: "/tools" }, { label: title }]} />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">{title}</h1>
        <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed">{description}</p>
        {lastUpdated && (
          <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">
            Last updated {formatDate(lastUpdated)} · AquaMind editorial
          </p>
        )}
      </div>

      <TankContextBar />

      {children}

      {resolvedSections.length > 0 && (
        <div className="mt-10 space-y-7">
          {resolvedSections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-2">{section.title}</h2>
              <div className="space-y-2">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {resolvedFaqs.length > 0 && (
        <section className="mt-10" aria-labelledby="tool-faq">
          <h2 id="tool-faq" className="mb-4 text-xl font-bold text-gray-900 dark:text-slate-100">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {resolvedFaqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
              >
                <summary className="cursor-pointer list-none font-semibold text-gray-900 dark:text-slate-100">
                  {faq.question}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {disclaimer && (
        <div className="mt-8 flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-200 leading-relaxed">{disclaimer}</p>
        </div>
      )}

      {related.length > 0 && (
        <div className="mt-8 p-5 rounded-2xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">Related tools</h2>
          <div className="flex flex-wrap gap-2">
            {related.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 text-sm text-aqua-700 dark:text-aqua-300 border border-aqua-100 dark:border-aqua-900/50 hover:bg-aqua-50 dark:hover:bg-aqua-950/50 transition-colors"
              >
                {item.label}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <ToolRelationships toolSlug={toolSlug} fallbackGuides={learn} />
    </div>
  )
}
