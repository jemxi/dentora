"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { auth, HOME_BY_ROLE } from "@/lib/auth"
import { errorMessage } from "@/lib/data"
import { loginSchema, type LoginValues } from "@/lib/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField, fieldA11y } from "@/components/shared/form-field"

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit(values: LoginValues) {
    try {
      const { user } = await auth.signIn(values.email, values.password)
      const home = HOME_BY_ROLE[user.role]
      const next = searchParams.get("next")
      toast.success(`Welcome back, ${user.full_name.split(" ")[0]}!`)
      router.replace(next && next.startsWith(home) ? next : home)
    } catch (error) {
      setError("root", { message: errorMessage(error) })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField id="email" label="Email" error={errors.email?.message}>
        <Input
          {...fieldA11y("email", errors.email?.message)}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...register("email")}
        />
      </FormField>
      <FormField id="password" label="Password" error={errors.password?.message}>
        <Input
          {...fieldA11y("password", errors.password?.message)}
          type="password"
          autoComplete="current-password"
          {...register("password")}
        />
      </FormField>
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
        Log in
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        New to Dentora?{" "}
        <Link
          href="/signup"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  )
}
