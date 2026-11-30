import { NextResponse, type NextRequest } from "next/server"

/**
 * The audited reproduction article was published with an invalid slug that
 * contains a space and capital letters. Next's static redirect matcher does not
 * reliably match that encoded path, so handle the exact decoded/encoded forms
 * here before the dynamic post route can 404.
 */
export function middleware(request: NextRequest) {
  const raw = request.nextUrl.pathname
  let decoded = raw
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    // Keep the raw path if it is not valid percent-encoding.
  }
  if (
    decoded === "/posts/Slug neocaridina-shrimp-reproduction-cycle" ||
    raw === "/posts/Slug neocaridina-shrimp-reproduction-cycle"
  ) {
    return NextResponse.redirect(
      new URL("/posts/neocaridina-shrimp-reproduction-cycle", request.url),
      301
    )
  }
  return NextResponse.next()
}

export const config = {
  matcher: ["/posts/:path*"],
}
