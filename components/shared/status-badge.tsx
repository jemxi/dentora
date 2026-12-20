import { AlertTriangle } from "lucide-react"
import type { AppointmentStatus } from "@/types"
import { cn } from "@/lib/utils"

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  done: "Done",
  cancelled: "Cancelled",
  no_show: "No-show",
}

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  approved: "bg-teal-50 text-teal-800 ring-teal-200",
  done: "bg-navy-50 text-navy-900 ring-navy-900/15",
  cancelled: "bg-muted text-muted-foreground ring-border",
  no_show: "bg-coral-50 text-coral-700 ring-coral-100",
}

const pill =
  "inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap"

export function StatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus
  className?: string
}) {
  return (
    <span className={cn(pill, STATUS_STYLES[status], className)}>
      {STATUS_LABELS[status]}
    </span>
  )
}

export function NeedsUpdateBadge({ label = "Needs update" }: { label?: string }) {
  return (
    <span className={cn(pill, "bg-coral-50 text-coral-700 ring-coral-100")}>
      <AlertTriangle className="size-3" aria-hidden />
      {label}
    </span>
  )
}
