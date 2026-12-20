"use client"

import { useState, type ReactNode } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { Service } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { serviceSchema, type ServiceValues } from "@/lib/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { FormField, fieldA11y } from "@/components/shared/form-field"

const EMPTY: ServiceValues = {
  name: "",
  description: "",
  duration_min: 30,
  price_min: 500,
  price_max: 1000,
  active: true,
}

export function ServiceFormDialog({
  service,
  trigger,
}: {
  service?: Service
  trigger: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{service ? `Edit ${service.name}` : "Add a service"}</DialogTitle>
          <DialogDescription>
            Duration controls how long the booked slot is. Prices are shown as a range.
          </DialogDescription>
        </DialogHeader>
        {open && <ServiceForm service={service} onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function ServiceForm({ service, onDone }: { service?: Service; onDone: () => void }) {
  const prefix = service?.id ?? "new"
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ServiceValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: service
      ? {
          name: service.name,
          description: service.description,
          duration_min: service.duration_min,
          price_min: service.price_min,
          price_max: service.price_max,
          active: service.active,
        }
      : EMPTY,
  })

  async function onSubmit(values: ServiceValues) {
    try {
      if (service) {
        await data.services.update(service.id, values)
        toast.success("Service updated", { description: values.name })
      } else {
        await data.services.create(values)
        toast.success("Service added", { description: values.name })
      }
      onDone()
    } catch (error) {
      toast.error("Could not save service", { description: errorMessage(error) })
    }
  }

  const id = (field: string) => `${prefix}-${field}`

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField id={id("name")} label="Name" error={errors.name?.message}>
        <Input {...fieldA11y(id("name"), errors.name?.message)} {...register("name")} />
      </FormField>
      <FormField
        id={id("description")}
        label="Short description"
        error={errors.description?.message}
      >
        <Textarea
          {...fieldA11y(id("description"), errors.description?.message)}
          rows={2}
          {...register("description")}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField
          id={id("duration")}
          label="Duration (min)"
          error={errors.duration_min?.message}
        >
          <Input
            {...fieldA11y(id("duration"), errors.duration_min?.message)}
            type="number"
            inputMode="numeric"
            step={5}
            {...register("duration_min", { valueAsNumber: true })}
          />
        </FormField>
        <FormField
          id={id("price-min")}
          label="Min price (₱)"
          error={errors.price_min?.message}
        >
          <Input
            {...fieldA11y(id("price-min"), errors.price_min?.message)}
            type="number"
            inputMode="numeric"
            step={50}
            {...register("price_min", { valueAsNumber: true })}
          />
        </FormField>
        <FormField
          id={id("price-max")}
          label="Max price (₱)"
          error={errors.price_max?.message}
        >
          <Input
            {...fieldA11y(id("price-max"), errors.price_max?.message)}
            type="number"
            inputMode="numeric"
            step={50}
            {...register("price_max", { valueAsNumber: true })}
          />
        </FormField>
      </div>
      <div className="flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3">
        <Label htmlFor={id("active")} className="flex flex-col items-start gap-0.5">
          <span className="font-medium text-brand-navy">Available for booking</span>
          <span className="text-xs font-normal text-muted-foreground">
            Disabled services stay in past records.
          </span>
        </Label>
        <Controller
          control={control}
          name="active"
          render={({ field }) => (
            <Switch
              id={id("active")}
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
      </div>
      <DialogFooter>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
          {service ? "Save changes" : "Add service"}
        </Button>
      </DialogFooter>
    </form>
  )
}
