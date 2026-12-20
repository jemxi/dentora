"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { CalendarDays, CalendarPlus, House, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/brand/logo"
import { RoleGuard } from "@/components/auth/role-guard"
import { UserMenu } from "@/components/layout/user-menu"
import { ContentSkeleton } from "@/components/layout/shell-skeleton"

const NAV = [
  { href: "/patient", label: "Home", icon: House },
  { href: "/patient/book", label: "Book", icon: CalendarPlus },
  { href: "/patient/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/patient/profile", label: "Profile", icon: UserRound },
]

function isActive(pathname: string, href: string) {
  return href === "/patient" ? pathname === href : pathname.startsWith(href)
}

export function PatientShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-card px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo href="/patient" size="sm" />
          <nav aria-label="Patient" className="hidden items-center gap-1 md:flex">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(pathname, href) ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-teal-50 hover:text-brand-navy",
                  isActive(pathname, href) && "bg-teal-50 text-teal-800"
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <RoleGuard role="patient" fallback={<span className="size-10" />}>
            {(user) => <UserMenu user={user} profileHref="/patient/profile" />}
          </RoleGuard>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:pb-12"
      >
        <RoleGuard role="patient" fallback={<ContentSkeleton />}>
          {() => children}
        </RoleGuard>
      </main>

      <nav
        aria-label="Patient"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-safe backdrop-blur md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-4">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold text-muted-foreground transition-colors",
                    active && "text-teal-700"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                      active && "bg-teal-50"
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
