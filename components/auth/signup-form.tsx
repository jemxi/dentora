"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Stethoscope, UserRound } from "lucide-react"
import { toast } from "sonner"
import { auth } from "@/lib/auth"
import { errorMessage } from "@/lib/data"
import { cn } from "@/lib/utils"
import { signupSchema, type SignupValues } from "@/lib/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField, fieldA11y } from "@/components/shared/form-field"

const ROLES = [
  {
    value: "patient",
    label: "Patient",
    detail: "Book and manage your visits",
    icon: UserRound,
    disabled: false,
  },
  {
    value: "doctor",
    label: "Doctor",
    detail: "Doctor accounts are set up by the clinic",
    icon: Stethoscope,
    disabled: true,
  },
]

export function SignupForm() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { full_name: "", phone: "", email: "", password: "", confirm: "" },
  })

  async function onSubmit(values: SignupValues) {
    try {
      const { user } = await auth.signUp(values)
      toast.success(`Welcome to Dentora, ${user.full_name.split(" ")[0]}!`)
      router.replace("/patient")
    } catch (error) {
      setError("root", { message: errorMessage(error) })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium text-brand-navy">I am a</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {ROLES.map(({ value, label, detail, icon: Icon, disabled }) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 transition-colors ring-inset has-checked:bg-teal-50 has-checked:ring-2 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                disabled
                  ? "cursor-not-allowed bg-muted/60 opacity-70 ring-border"
                  : "bg-card ring-border"
              )}
            >
              <input
                type="radio"
                name="role"
                value={value}
                defaultChecked={!disabled}
                disabled={disabled}
                className="sr-only"
              />
              <Icon className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden />
              <span>
                <span className="block text-sm font-semibold text-brand-navy">
                  {label}
                </span>
                <span className="block text-xs text-muted-foreground">{detail}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <FormField id="full_name" label="Full name" error={errors.full_name?.message}>
        <Input
          {...fieldA11y("full_name", errors.full_name?.message)}
          autoComplete="name"
          placeholder="Juan Dela Cruz"
          {...register("full_name")}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="phone" label="Mobile number" error={errors.phone?.message}>
          <Input
            {...fieldA11y("phone", errors.phone?.message)}
            type="tel"
            autoComplete="tel"
            placeholder="+63 917 555 0142"
            {...register("phone")}
          />
        </FormField>
        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input
            {...fieldA11y("email", errors.email?.message)}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email")}
          />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="password" label="Password" error={errors.password?.message}>
          <Input
            {...fieldA11y("password", errors.password?.message)}
            type="password"
            autoComplete="new-password"
            {...register("password")}
          />
        </FormField>
        <FormField id="confirm" label="Confirm password" error={errors.confirm?.message}>
          <Input
            {...fieldA11y("confirm", errors.confirm?.message)}
            type="password"
            autoComplete="new-password"
            {...register("confirm")}
          />
        </FormField>
      </div>
      {errors.root && (
        <p
          role="alert"
          className="rounded-xl bg-coral-50 px-3 py-2 text-sm font-medium text-coral-700"
        >
          {errors.root.message}
        </p>
      )}
      <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
        Create account
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  )
}
