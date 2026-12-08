"use client"

import { Printer } from "lucide-react"

export default function PrintButton({ label = "Print checklist" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-aqua-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
    >
      <Printer className="h-4 w-4" />
      {label}
    </button>
  )
}
