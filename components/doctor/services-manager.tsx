"use client"

import { useCallback, useState } from "react"
import { Clock, Pencil, Plus, Stethoscope } from "lucide-react"
import { toast } from "sonner"
import type { Service } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { cn } from "@/lib/utils"
import { formatDuration, formatPriceRange } from "@/lib/utils/format"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { ServiceIcon } from "@/components/shared/service-icon"
import { ListSkeleton } from "@/components/layout/shell-skeleton"
import { ServiceFormDialog } from "@/components/doctor/service-form-dialog"

export function ServicesManager() {
  const query = useQuery(
    useCallback(() => data.services.list({ includeInactive: true }), [])
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services"
        description="Manage what patients can book, how long it takes and what it costs."
        actions={
          <ServiceFormDialog
            trigger={
              <Button>
                <Plus aria-hidden />
                Add service
              </Button>
            }
          />
        }
      />
      {query.status === "loading" ? (
        <ListSkeleton rows={4} />
      ) : query.status === "error" ? (
        <p className="text-sm text-destructive">Could not load services.</p>
      ) : query.data.length ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {query.data.map((service) => (
            <ServiceItem key={service.id} service={service} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={Stethoscope}
          title="No services yet"
          description="Add your first service."
        />
      )}
    </div>
  )
}

function ServiceItem({ service }: { service: Service }) {
  const [pending, setPending] = useState(false)

  async function toggle(active: boolean) {
    setPending(true)
    try {
      await data.services.update(service.id, { active })
      toast.success(active ? `${service.name} enabled` : `${service.name} disabled`, {
        description: active ? "Patients can book it again." : "Hidden from new bookings.",
      })
    } catch (error) {
      toast.error("Could not update service", { description: errorMessage(error) })
    } finally {
      setPending(false)
    }
  }

  return (
    <li
      className={cn(
        "flex gap-4 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-brand-navy/6",
        !service.active && "bg-muted/50"
      )}
    >
      <ServiceIcon name={service.name} className={cn(!service.active && "grayscale")} />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-brand-navy">
            {service.name}
            {!service.active && (
              <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                Disabled
              </span>
            )}
          </h3>
          <Switch
            checked={service.active}
            disabled={pending}
            onCheckedChange={toggle}
            aria-label={`${service.name} available for booking`}
          />
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {service.description}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="flex items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Clock className="size-3.5" aria-hidden />
              {formatDuration(service.duration_min)}
            </span>
            <span className="font-semibold text-brand-navy">
              {formatPriceRange(service.price_min, service.price_max)}
            </span>
          </p>
          <ServiceFormDialog
            service={service}
            trigger={
              <Button variant="ghost" size="sm" aria-label={`Edit ${service.name}`}>
                <Pencil aria-hidden />
                Edit
              </Button>
            }
          />
        </div>
      </div>
    </li>
  )
}
