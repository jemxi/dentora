"use client"

import { createContext, use, useCallback, type ReactNode } from "react"
import type { Profile } from "@/types"
import { auth } from "@/lib/auth"
import { useQuery } from "@/lib/data/hooks"

type SessionState =
  | { status: "loading"; user: null }
  | { status: "authenticated"; user: Profile }
  | { status: "unauthenticated"; user: null }

const SessionContext = createContext<SessionState>({ status: "loading", user: null })

export function AuthProvider({ children }: { children: ReactNode }) {
  const query = useQuery(useCallback(() => auth.getSession(), []))
  const value: SessionState =
    query.status === "success"
      ? query.data
        ? { status: "authenticated", user: query.data.user }
        : { status: "unauthenticated", user: null }
      : query.status === "error"
        ? { status: "unauthenticated", user: null }
        : { status: "loading", user: null }

  return <SessionContext value={value}>{children}</SessionContext>
}

export function useSession() {
  return use(SessionContext)
}

export function useCurrentUser(): Profile {
  const session = use(SessionContext)
  if (!session.user) throw new Error("useCurrentUser must be used inside a RoleGuard")
  return session.user
}
