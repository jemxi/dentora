"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Sparkles, Stethoscope, UserRound } from "lucide-react"
import { toast } from "sonner"
import type { Role } from "@/types"
import { auth, HOME_BY_ROLE } from "@/lib/auth"
import { errorMessage } from "@/lib/data"
import { Button } from "@/components/ui/button"

const OPTIONS: { role: Role; label: string; detail: string; icon: typeof UserRound }[] = [
  { role: "patient", label: "Patient", detail: "Maria Clara Santos", icon: UserRound },
  { role: "doctor", label: "Doctor", detail: "Dr. Alyssa Reyes", icon: Stethoscope },
]

export function DemoLoginPanel() {
  const router = useRouter()
  const [pendingRole, setPendingRole] = useState<Role | null>(null)

  async function signIn(role: Role) {
    setPendingRole(role)
    try {
      const session = await auth.signInAsDemo(role)
      toast.success(`Signed in as ${session.user.full_name}`)
      router.replace(HOME_BY_ROLE[role])
    } catch (error) {
      toast.error("Demo login failed", { description: errorMessage(error) })
      setPendingRole(null)
    }
  }

  return (
    <section
      aria-labelledby="demo-login-heading"
      className="rounded-2xl border border-dashed border-teal-200 bg-teal-50/70 p-4"
    >
      <h2
        id="demo-login-heading"
        className="flex items-center gap-2 text-sm font-semibold text-teal-900"
      >
        <Sparkles className="size-4" aria-hidden />
        Demo login
      </h2>
      <p className="mt-1 text-xs text-teal-900/80">
        Explore with a seeded account. No sign-up needed.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {OPTIONS.map(({ role, label, detail, icon: Icon }) => (
          <Button
            key={role}
            type="button"
            variant="outline"
            className="h-auto justify-start gap-3 bg-card py-3 text-left"
            disabled={pendingRole !== null}
            onClick={() => signIn(role)}
          >
            {pendingRole === role ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Icon className="text-teal-700" aria-hidden />
            )}
            <span>
              <span className="block text-sm font-semibold">Continue as {label}</span>
              <span className="block text-xs font-normal text-muted-foreground">
                {detail}
              </span>
            </span>
          </Button>
        ))}
      </div>
    </section>
  )
}
