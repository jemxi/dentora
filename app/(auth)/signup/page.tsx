import type { Metadata } from "next"
import { SignupForm } from "@/components/auth/signup-form"

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Sign up for Dentora and book your first visit at Dentora Dental Clinic in minutes.",
  alternates: { canonical: "/signup" },
  openGraph: {
    title: "Create an account · Dentora",
    description:
      "Sign up for Dentora and book your first visit at Dentora Dental Clinic in minutes.",
    url: "/signup",
  },
}

export default function SignupPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-brand-navy">
          Create your account
        </h1>
        <p className="text-muted-foreground">It takes less than a minute.</p>
      </div>
      <SignupForm />
    </div>
  )
}
