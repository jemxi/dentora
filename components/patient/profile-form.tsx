"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import { data, errorMessage } from "@/lib/data"
import { initials } from "@/lib/utils/format"
import { profileSchema, type ProfileValues } from "@/lib/validation"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useCurrentUser } from "@/components/auth/auth-provider"
import { FormField, fieldA11y } from "@/components/shared/form-field"
import { PageHeader } from "@/components/shared/page-header"

export function ProfileForm() {
  const user = useCurrentUser()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user.full_name,
      phone: user.phone,
      email: user.email,
      notes: user.notes ?? "",
    },
  })

  async function onSubmit(values: ProfileValues) {
    try {
      const updated = await data.profiles.update(user.id, {
        ...values,
        notes: values.notes || null,
      })
      reset({ ...values, email: updated.email })
      toast.success("Profile updated")
    } catch (error) {
      toast.error("Could not save profile", { description: errorMessage(error) })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Keep your contact details up to date." />
      <div className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6">
        <Avatar className="size-14">
          <AvatarFallback className="bg-brand-mint/50 text-lg font-semibold text-brand-navy">
            {initials(user.full_name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-semibold text-brand-navy">{user.full_name}</p>
          <p className="truncate text-sm text-muted-foreground">Patient · {user.email}</p>
        </div>
      </div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6 sm:p-6"
      >
        <FormField id="full_name" label="Full name" error={errors.full_name?.message}>
          <Input
            {...fieldA11y("full_name", errors.full_name?.message)}
            autoComplete="name"
            {...register("full_name")}
          />
        </FormField>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="phone" label="Mobile number" error={errors.phone?.message}>
            <Input
              {...fieldA11y("phone", errors.phone?.message)}
              type="tel"
              autoComplete="tel"
              {...register("phone")}
            />
          </FormField>
          <FormField id="email" label="Email" error={errors.email?.message}>
            <Input
              {...fieldA11y("email", errors.email?.message)}
              type="email"
              autoComplete="email"
              {...register("email")}
            />
          </FormField>
        </div>
        <FormField
          id="notes"
          label="Notes for the clinic"
          error={errors.notes?.message}
          hint="Allergies, medical conditions or preferences the doctor should know."
        >
          <Textarea
            {...fieldA11y("notes", errors.notes?.message)}
            rows={4}
            {...register("notes")}
          />
        </FormField>
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting || !isDirty}>
            {isSubmitting ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Save aria-hidden />
            )}
            Save changes
          </Button>
        </div>
      </form>
    </div>
  )
}
