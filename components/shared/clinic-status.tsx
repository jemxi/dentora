"use client"

import { useCallback } from "react"
import { CalendarOff, DoorClosed, Stethoscope, type LucideIcon } from "lucide-react"
import type { ClinicStatus, ClinicStatusValue } from "@/types"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { cn } from "@/lib/utils"
import { formatInClinic } from "@/lib/utils/time"
import { siteConfig } from "@/lib/site/config"
import { Skeleton } from "@/components/ui/skeleton"

export const CLINIC_STATUS_META: Record<
  ClinicStatusValue,
  { label: string; sentence: string; icon: LucideIcon; dot: string; badge: string }
> = {
  in_clinic: {
    label: "In clinic",
    sentence: "is in the clinic",
    icon: Stethoscope,
    dot: "bg-brand-teal",
    badge: "bg-teal-50 text-teal-800 ring-teal-200",
  },
  out: {
    label: "Out",
    sentence: "is out of the clinic",
    icon: DoorClosed,
    dot: "bg-navy-600",
    badge: "bg-navy-50 text-navy-900 ring-navy-900/15",
  },
  on_leave: {
    label: "On leave",
    sentence: "is on leave",
    icon: CalendarOff,
    dot: "bg-brand-coral",
    badge: "bg-coral-50 text-coral-700 ring-coral-100",
  },
}

export function useClinicStatus() {
  return useQuery(useCallback(() => data.clinicStatus.get(), []))
}

export function ClinicStatusBadge({
  status,
  className,
}: {
  status: ClinicStatusValue
  className?: string
}) {
  const meta = CLINIC_STATUS_META[status]
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-2 rounded-full px-3 text-xs font-semibold ring-1 ring-inset",
        meta.badge,
        className
      )}
    >
      <span className="relative flex size-2">
        {status === "in_clinic" && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-teal opacity-60 motion-reduce:animate-none" />
        )}
        <span className={cn("relative inline-flex size-2 rounded-full", meta.dot)} />
      </span>
      {meta.label}
    </span>
  )
}

export function ClinicStatusCard({ className }: { className?: string }) {
  const query = useClinicStatus()

  if (query.status !== "success") {
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-2xl bg-card p-4 shadow-soft",
          className
        )}
        aria-busy="true"
      >
        <Skeleton className="size-11 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
    )
  }

  return <ClinicStatusSummary status={query.data} className={className} />
}

export function ClinicStatusSummary({
  status,
  className,
}: {
  status: ClinicStatus
  className?: string
}) {
  const meta = CLINIC_STATUS_META[status.status]
  const Icon = meta.icon
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-brand-navy/6",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-brand-navy">
          {siteConfig.doctorName} {meta.sentence}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {status.note || `Updated ${formatInClinic(status.updated_at, "MMM d, h:mm a")}`}
        </p>
      </div>
      <ClinicStatusBadge status={status.status} />
    </div>
  )
}
