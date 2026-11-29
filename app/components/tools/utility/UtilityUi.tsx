"use client"

import { AlertTriangle, CheckCircle2, CircleHelp, Info, ShieldAlert, Copy, Check } from "lucide-react"
import { useState } from "react"

export type UtilityStatus = "good" | "caution" | "urgent" | "unknown" | "info"

const STATUS: Record<UtilityStatus, { label: string; className: string; icon: React.ReactNode }> = {
  good: {
    label: "Good",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-200 dark:border-emerald-900",
    icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  caution: {
    label: "Caution",
    className: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-900",
    icon: <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  urgent: {
    label: "Urgent",
    className: "bg-red-50 text-red-800 border-red-200 dark:bg-red-950/30 dark:text-red-200 dark:border-red-900",
    icon: <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  unknown: {
    label: "Unknown",
    className: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    icon: <CircleHelp className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  info: {
    label: "Info",
    className: "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/30 dark:text-sky-200 dark:border-sky-900",
    icon: <Info className="w-3.5 h-3.5" aria-hidden="true" />,
  },
}

export function StatusBadge({ status, label }: { status: UtilityStatus; label?: string }) {
  const style = STATUS[status]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style.className}`}>
      {style.icon}
      {label ?? style.label}
    </span>
  )
}

export function CoverageNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
      {children}
    </div>
  )
}

export function SourceList({ sources }: { sources: { label: string; url: string }[] }) {
  if (!sources.length) return null
  return (
    <div className="mt-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400 mb-2">Sources</h3>
      <ul className="space-y-1">
        {sources.map((source) => (
          <li key={source.url} className="text-xs text-gray-500 dark:text-slate-400">
            <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-aqua-600 dark:hover:text-aqua-400">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function CopyResultButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700"
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? "Copied" : "Copy result"}
    </button>
  )
}

export function UtilitySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 border-t border-gray-200 dark:border-slate-700 pt-8">
      <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-3">{title}</h2>
      <div className="space-y-3 text-sm text-gray-600 dark:text-slate-300 leading-relaxed">{children}</div>
    </section>
  )
}
