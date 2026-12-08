import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

const mocks = vi.hoisted(() => ({ create: vi.fn() }))

vi.mock("@/lib/sanity-server", () => ({
  sanityClient: { create: mocks.create },
}))

import { POST } from "@/app/api/content-requests/route"
import { resetRateLimit } from "@/lib/rate-limit"

function request(body: unknown): NextRequest {
  return new NextRequest("http://localhost/api/content-requests", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 200)}` },
    body: JSON.stringify(body),
  })
}

describe("POST /api/content-requests", () => {
  beforeEach(() => {
    mocks.create.mockReset()
    mocks.create.mockResolvedValue({ _id: "request-1" })
    resetRateLimit()
  })

  it("rejects a too-short topic", async () => {
    const res = await POST(request({ title: "a" }))
    expect(res.status).toBe(400)
    expect(mocks.create).not.toHaveBeenCalled()
  })

  it("creates a content request with a bounded type", async () => {
    const res = await POST(request({ title: "Scarlet badis care", requestType: "fish", details: "Low light nano" }))
    expect(res.status).toBe(200)
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        _type: "contentRequest",
        title: "Scarlet badis care",
        requestType: "fish",
        status: "new",
      })
    )
  })

  it("silently accepts the honeypot", async () => {
    const res = await POST(request({ title: "Spam", hp: "bot" }))
    expect(res.status).toBe(200)
    expect(mocks.create).not.toHaveBeenCalled()
  })

  it("rejects an invalid email", async () => {
    const res = await POST(request({ title: "Valid topic", email: "not-an-email" }))
    expect(res.status).toBe(400)
  })
})
