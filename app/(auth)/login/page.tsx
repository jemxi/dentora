import type { Metadata } from "next"
import { Suspense } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { DemoLoginPanel } from "@/components/auth/demo-login-panel"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to Dentora to book, reschedule and track your dental appointments.",
  alternates: { canonical: "/login" },
  openGraph: {
    title: "Log in · Dentora",
    description:
      "Log in to Dentora to book, reschedule and track your dental appointments.",
    url: "/login",
  },
}

export default function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-brand-navy">
          Welcome back
        </h1>
        <p className="text-muted-foreground">
          Log in to manage your dental appointments.
        </p>
      </div>
      <DemoLoginPanel />
      <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
        <span className="h-px flex-1 bg-border" />
        or log in with email
        <span className="h-px flex-1 bg-border" />
      </div>
      <Suspense fallback={<Skeleton className="h-64 rounded-2xl" />}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
