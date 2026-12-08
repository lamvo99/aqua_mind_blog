import { NextRequest, NextResponse } from "next/server"
import { sanityClient } from "@/lib/sanity-server"
import { checkRateLimit, sanitizeUserText } from "@/lib/rate-limit"

export const runtime = "nodejs"

const REQUEST_TYPES = new Set([
  "fish",
  "plant",
  "coral",
  "invertebrate",
  "equipment",
  "problem",
  "tool",
  "article",
  "other",
])

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for") || ""
  return forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
}

export async function POST(request: NextRequest) {
  let body: any = {}
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  // Honeypot: silently accept obvious bots.
  if (body?.hp) return NextResponse.json({ success: true })

  const title = sanitizeUserText(String(body?.title || "")).slice(0, 200)
  if (title.length < 3) {
    return NextResponse.json({ error: "Please describe the topic in at least 3 characters." }, { status: 400 })
  }

  const requestType = REQUEST_TYPES.has(String(body?.requestType)) ? String(body.requestType) : "other"
  const details = sanitizeUserText(String(body?.details || "")).slice(0, 2000)
  const page = sanitizeUserText(String(body?.page || "")).slice(0, 200)
  const email = sanitizeUserText(String(body?.email || "")).slice(0, 160)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email or leave it blank." }, { status: 400 })
  }

  const limit = checkRateLimit(`content-request:${clientKey(request)}`, 5, 10 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    )
  }

  try {
    await sanityClient.create({
      _type: "contentRequest",
      title,
      requestType,
      details: details || undefined,
      email: email || undefined,
      page: page || undefined,
      status: "new",
      source: "website",
      createdAt: new Date().toISOString(),
    })
  } catch {
    return NextResponse.json(
      { error: "Could not save the request right now. Please try again later." },
      { status: 503 }
    )
  }

  return NextResponse.json({ success: true })
}
