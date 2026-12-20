"use client"

import Link from "next/link"
import { LayoutDashboard } from "lucide-react"
import { HOME_BY_ROLE } from "@/lib/auth"
import { useSession } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"

export function AuthActions() {
  const session = useSession()

  if (session.status === "authenticated") {
    return (
      <Button asChild>
        <Link href={HOME_BY_ROLE[session.user.role]}>
          <LayoutDashboard aria-hidden />
          Dashboard
        </Link>
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Button asChild variant="ghost" className="hidden sm:inline-flex">
        <Link href="/login">Log in</Link>
      </Button>
      <Button asChild>
        <Link href="/signup">Get started</Link>
      </Button>
    </div>
  )
}
