"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCallback, useState, type ReactNode } from "react"
import {
  CalendarClock,
  CalendarDays,
  Inbox,
  LayoutDashboard,
  Menu,
  Stethoscope,
  UsersRound,
} from "lucide-react"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/brand/logo"
import { RoleGuard } from "@/components/auth/role-guard"
import { UserMenu } from "@/components/layout/user-menu"
import { ContentSkeleton } from "@/components/layout/shell-skeleton"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const NAV = [
  { href: "/doctor", label: "Dashboard", icon: LayoutDashboard },
  { href: "/doctor/requests", label: "Requests", icon: Inbox },
  { href: "/doctor/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/doctor/patients", label: "Patients", icon: UsersRound },
  { href: "/doctor/availability", label: "Availability", icon: CalendarClock },
  { href: "/doctor/services", label: "Services", icon: Stethoscope },
]

function isActive(pathname: string, href: string) {
  return href === "/doctor" ? pathname === href : pathname.startsWith(href)
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const pending = useQuery(
    useCallback(() => data.appointments.list({ statuses: ["pending"] }), [])
  )
  const pendingCount = pending.status === "success" ? pending.data.length : 0

  return (
    <ul className="space-y-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href)
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-teal-50 hover:text-brand-navy",
                active && "bg-teal-50 font-semibold text-teal-800"
              )}
            >
              <Icon className="size-[1.1rem]" aria-hidden />
              <span className="flex-1">{label}</span>
              {href === "/doctor/requests" && pendingCount > 0 && (
                <span
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-coral px-1.5 text-[0.7rem] font-bold text-brand-navy"
                  aria-label={`${pendingCount} pending`}
                >
                  {pendingCount}
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function DoctorShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-card px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center px-5">
          <Logo href="/doctor" size="sm" />
        </div>
        <nav aria-label="Doctor" className="flex-1 px-3 py-4">
          <NavLinks />
        </nav>
        <p className="px-5 pb-5 text-xs text-muted-foreground">Dentora Dental Clinic</p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open navigation">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetHeader className="h-16 justify-center px-5">
                  <SheetTitle>
                    <Logo size="sm" />
                  </SheetTitle>
                </SheetHeader>
                <nav aria-label="Doctor" className="px-3 py-2">
                  <NavLinks onNavigate={() => setMenuOpen(false)} />
                </nav>
              </SheetContent>
            </Sheet>
            <Logo href="/doctor" size="sm" />
          </div>
          <p className="hidden text-sm text-muted-foreground lg:block">
            Doctor workspace
          </p>
          <RoleGuard role="doctor" fallback={<span className="size-10" />}>
            {(user) => <UserMenu user={user} />}
          </RoleGuard>
        </header>
        <main
          id="main"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          <RoleGuard role="doctor" fallback={<ContentSkeleton />}>
            {() => children}
          </RoleGuard>
        </main>
      </div>
    </div>
  )
}
