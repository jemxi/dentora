import type { ReactNode } from "react"
import { NotebookPen } from "lucide-react"
import type { AppointmentDetails } from "@/types"
import { needsUpdate } from "@/lib/utils/scheduling"
import { ServiceIcon } from "@/components/shared/service-icon"
import { StatusBadge, NeedsUpdateBadge } from "@/components/shared/status-badge"
import { AppointmentWhen, RescheduledNote } from "@/components/shared/appointment-meta"

interface PatientAppointmentCardProps {
  appointment: AppointmentDetails
  actions?: ReactNode
}

export function PatientAppointmentCard({
  appointment,
  actions,
}: PatientAppointmentCardProps) {
  const awaiting = needsUpdate(appointment)
  return (
    <article className="rounded-2xl bg-card p-4 shadow-soft ring-1 ring-brand-navy/6 sm:p-5">
      <div className="flex gap-4">
        <ServiceIcon name={appointment.service.name} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-semibold text-brand-navy">{appointment.service.name}</h3>
            <div className="flex flex-wrap gap-1.5">
              {awaiting && <NeedsUpdateBadge label="Awaiting clinic update" />}
              <StatusBadge status={appointment.status} />
            </div>
          </div>
          <AppointmentWhen appointment={appointment} />
          <RescheduledNote from={appointment.rescheduled_from} />
          {appointment.notes && (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-brand-navy">Your note:</span>{" "}
              {appointment.notes}
            </p>
          )}
          {appointment.visit_note && (
            <div className="mt-2 rounded-xl bg-teal-50/70 p-3 text-sm">
              <p className="flex items-center gap-1.5 font-semibold text-teal-900">
                <NotebookPen className="size-4" aria-hidden />
                Doctor&apos;s notes
              </p>
              <p className="mt-1 text-brand-navy">{appointment.visit_note.notes}</p>
              {appointment.visit_note.next_visit_suggestion && (
                <p className="mt-1 text-xs text-teal-900">
                  Next visit: {appointment.visit_note.next_visit_suggestion}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      {actions && !awaiting && (
        <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-border/70 pt-4">
          {actions}
        </div>
      )}
    </article>
  )
}
