"use client"

import { useState } from "react"
import { CheckCircle2, Send } from "lucide-react"

const TYPES = [
  { value: "fish", label: "Fish" },
  { value: "plant", label: "Plant" },
  { value: "coral", label: "Coral" },
  { value: "invertebrate", label: "Invertebrate" },
  { value: "equipment", label: "Equipment" },
  { value: "problem", label: "Problem / disease" },
  { value: "tool", label: "Tool / calculator" },
  { value: "article", label: "Article" },
  { value: "other", label: "Other" },
]

export default function ContentRequestForm({
  defaultTitle = "",
  defaultType = "other",
  page = "/",
}: {
  defaultTitle?: string
  defaultType?: string
  page?: string
}) {
  const [title, setTitle] = useState(defaultTitle)
  const [requestType, setRequestType] = useState(defaultType)
  const [details, setDetails] = useState("")
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [message, setMessage] = useState("")

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === "sending") return
    setStatus("sending")
    setMessage("")
    try {
      const response = await fetch("/api/content-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          requestType,
          details,
          email,
          page,
          hp: (event.currentTarget.elements.namedItem("hp") as HTMLInputElement | null)?.value || "",
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data?.error || "Request failed")
      setStatus("sent")
      setMessage("Thanks — the request is on the list. It helps decide what to add next.")
      setTitle("")
      setDetails("")
      setEmail("")
    } catch (error) {
      setStatus("error")
      setMessage(error instanceof Error ? error.message : "Could not send the request.")
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4" /> Request received
        </p>
        <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-300">{message}</p>
      </div>
    )
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-gray-200 bg-white p-5 text-left dark:border-slate-700 dark:bg-slate-800"
    >
      <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">Can&apos;t find it? Request it.</h3>
      <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
        Tell us the species, product or question you were looking for. Requests help prioritise the next additions.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1.5fr_1fr]">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-600 dark:text-slate-300">Topic</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            minLength={3}
            maxLength={200}
            placeholder="e.g. Scarlet badis care"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-aqua-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-600 dark:text-slate-300">Type</span>
          <select
            value={requestType}
            onChange={(event) => setRequestType(event.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-aqua-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-3 block">
        <span className="mb-1 block text-xs font-medium text-gray-600 dark:text-slate-300">Details (optional)</span>
        <textarea
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="What were you trying to find or decide?"
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-aqua-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
      </label>

      <label className="mt-3 block">
        <span className="mb-1 block text-xs font-medium text-gray-600 dark:text-slate-300">Email (optional)</span>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={160}
          placeholder="Only if you want a reply"
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-aqua-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
      </label>

      <input type="text" name="hp" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {status === "error" && (
        <p role="alert" className="mt-2 text-xs text-red-600 dark:text-red-400">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-3 inline-flex items-center gap-2 rounded-xl bg-aqua-700 px-4 py-2 text-sm font-semibold text-white hover:bg-aqua-800 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {status === "sending" ? "Sending…" : "Send request"}
      </button>
    </form>
  )
}
