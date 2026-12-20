import { NextResponse, type NextRequest } from "next/server"
import { HOME_BY_ROLE, ROLE_COOKIE, isRole } from "@/lib/auth/constants"

const AUTH_PAGES = ["/login", "/signup"]

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const cookie = request.cookies.get(ROLE_COOKIE)?.value
  const role = isRole(cookie) ? cookie : null

  if (AUTH_PAGES.includes(pathname)) {
    return role
      ? NextResponse.redirect(new URL(HOME_BY_ROLE[role], request.url))
      : NextResponse.next()
  }

  const area = pathname.startsWith("/doctor") ? "doctor" : "patient"
  if (!role) {
    const login = new URL("/login", request.url)
    login.searchParams.set("next", `${pathname}${search}`)
    return NextResponse.redirect(login)
  }
  if (role !== area) {
    return NextResponse.redirect(new URL(HOME_BY_ROLE[role], request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ["/patient/:path*", "/doctor/:path*", "/login", "/signup"],
}
