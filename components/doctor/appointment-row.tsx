import Link from "next/link"
import { NotebookPen, Phone } from "lucide-react"
import type { AppointmentDetails } from "@/types"
import { needsUpdate } from "@/lib/utils/scheduling"
import { formatDate, formatTime } from "@/lib/utils/time"
import { formatDuration } from "@/lib/utils/format"
import { cn } from "@/lib/utils"
import { NeedsUpdateBadge, StatusBadge } from "@/components/shared/status-badge"
import { RescheduledNote } from "@/components/shared/appointment-meta"
import { DoctorAppointmentActions } from "@/components/doctor/appointment-actions"

interface AppointmentRowProps {
  appointment: AppointmentDetails
  showDate?: boolean
  stacked?: boolean
  className?: string
}

export function AppointmentRow({
  appointment,
  showDate,
  stacked,
  className,
}: AppointmentRowProps) {
  const stale = needsUpdate(appointment)
  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-brand-navy/6",
        !stacked && "lg:flex-row lg:items-center",
        stale && "ring-coral-100",
        className
      )}
    >
      <div
        className={cn(
          "flex w-full shrink-0 items-baseline gap-2",
          !stacked && "lg:w-28 lg:flex-col lg:gap-0.5"
        )}
      >
        {showDate && (
          <p className="text-xs font-semibold text-teal-700 uppercase">
            {formatDate(appointment.starts_at)}
          </p>
        )}
        <p className="text-lg font-bold text-brand-navy">
          {formatTime(appointment.starts_at)}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDuration(appointment.service.duration_min)}
        </p>
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/doctor/patients/${appointment.patient_id}`}
            className="rounded font-semibold text-brand-navy hover:text-primary hover:underline"
          >
            {appointment.patient.full_name}
          </Link>
          <StatusBadge status={appointment.status} />
          {stale && <NeedsUpdateBadge />}
        </div>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className="font-medium text-brand-navy">{appointment.service.name}</span>
          <span className="inline-flex items-center gap-1">
            <Phone className="size-3.5" aria-hidden />
            {appointment.patient.phone}
          </span>
        </p>
        <RescheduledNote from={appointment.rescheduled_from} />
        {appointment.notes && (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-brand-navy">Patient note:</span>{" "}
            {appointment.notes}
          </p>
        )}
        {appointment.visit_note && (
          <p className="flex gap-1.5 text-sm text-muted-foreground">
            <NotebookPen className="mt-0.5 size-3.5 shrink-0 text-teal-700" aria-hidden />
            {appointment.visit_note.notes}
          </p>
        )}
      </div>
      <div className={cn(!stacked && "lg:max-w-60 lg:shrink-0 lg:[&>div]:justify-end")}>
        <DoctorAppointmentActions appointment={appointment} />
      </div>
    </article>
  )
}
