import { NextResponse } from "next/server"

const portfolioUrl = "https://louisecatala.github.io"

export function middleware(request) {
  const { pathname, search } = request.nextUrl
  if (pathname.startsWith("/api/")) return NextResponse.next()

  const pagePath = pathname !== "/" && !pathname.endsWith("/") && !/\.[^/]+$/.test(pathname)
    ? `${pathname}/`
    : pathname

  return NextResponse.redirect(new URL(`${pagePath}${search}`, portfolioUrl), 308)
}

export const config = {
  matcher: "/:path*",
}
