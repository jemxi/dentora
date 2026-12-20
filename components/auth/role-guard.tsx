"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import type { Profile, Role } from "@/types"
import { HOME_BY_ROLE } from "@/lib/auth"
import { useSession } from "@/components/auth/auth-provider"

interface RoleGuardProps {
  role: Role
  fallback: ReactNode
  children: (user: Profile) => ReactNode
}

export function RoleGuard({ role, fallback, children }: RoleGuardProps) {
  const session = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const wasAuthenticated = useRef(false)

  useEffect(() => {
    if (session.status === "authenticated") wasAuthenticated.current = true
    if (session.status === "unauthenticated") {
      router.replace(
        wasAuthenticated.current
          ? "/login"
          : `/login?next=${encodeURIComponent(pathname)}`
      )
    } else if (session.status === "authenticated" && session.user.role !== role) {
      router.replace(HOME_BY_ROLE[session.user.role])
    }
  }, [session, role, router, pathname])

  if (session.status !== "authenticated" || session.user.role !== role) return fallback
  return children(session.user)
}
