"use client"

import { useTransition } from "react"
import {
  Ban,
  CalendarClock,
  CalendarPlus,
  Check,
  CheckCheck,
  Loader2,
  UserX,
  X,
} from "lucide-react"
import { toast } from "sonner"
import type { AppointmentDetails, AppointmentStatus } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { isPast, formatDateTime } from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { RescheduleDialog } from "@/components/shared/reschedule-dialog"
import { MarkDoneDialog } from "@/components/doctor/mark-done-dialog"
import { SetNextAppointmentDialog } from "@/components/doctor/set-next-dialog"

async function setStatus(
  appointment: AppointmentDetails,
  status: AppointmentStatus,
  message: string
) {
  try {
    await data.appointments.updateStatus(appointment.id, status)
    toast.success(message, {
      description: `${appointment.patient.full_name} · ${formatDateTime(appointment.starts_at)}`,
    })
  } catch (error) {
    toast.error("Could not update appointment", { description: errorMessage(error) })
    return false
  }
}

export function DoctorAppointmentActions({
  appointment,
}: {
  appointment: AppointmentDetails
}) {
  const { status } = appointment
  const started = isPast(appointment.starts_at)

  return (
    <div className="flex flex-wrap gap-2">
      {status === "pending" && (
        <>
          <ApproveButton appointment={appointment} />
          <RescheduleButton appointment={appointment} />
          <ConfirmDialog
            trigger={
              <Button size="sm" variant="destructive-soft">
                <X aria-hidden />
                Decline
              </Button>
            }
            title="Decline this request?"
            description={`${appointment.patient.full_name}'s ${appointment.service.name.toLowerCase()} request for ${formatDateTime(appointment.starts_at)} will be declined and moved to their history.`}
            confirmLabel="Decline request"
            destructive
            onConfirm={() => setStatus(appointment, "cancelled", "Request declined")}
          />
        </>
      )}
      {status === "approved" && (
        <>
          <MarkDoneDialog
            appointment={appointment}
            trigger={
              <Button size="sm">
                <CheckCheck aria-hidden />
                Done
              </Button>
            }
          />
          {started ? (
            <ConfirmDialog
              trigger={
                <Button size="sm" variant="outline">
                  <UserX aria-hidden />
                  No-show
                </Button>
              }
              title="Mark as no-show?"
              description={`${appointment.patient.full_name} did not arrive for their ${formatDateTime(appointment.starts_at)} appointment.`}
              confirmLabel="Mark no-show"
              cancelLabel="Go back"
              onConfirm={() => setStatus(appointment, "no_show", "Marked as no-show")}
            />
          ) : (
            <RescheduleButton appointment={appointment} />
          )}
          <ConfirmDialog
            trigger={
              <Button size="sm" variant="destructive-soft">
                <Ban aria-hidden />
                Cancel
              </Button>
            }
            title="Cancel this appointment?"
            description={`${appointment.patient.full_name}'s ${appointment.service.name.toLowerCase()} on ${formatDateTime(appointment.starts_at)} will be cancelled. It stays in their history.`}
            confirmLabel="Cancel appointment"
            destructive
            onConfirm={() => setStatus(appointment, "cancelled", "Appointment cancelled")}
          />
        </>
      )}
      {status === "done" && (
        <SetNextAppointmentDialog
          patient={appointment.patient}
          defaultServiceId={appointment.service_id}
          suggestion={appointment.visit_note?.next_visit_suggestion}
          trigger={
            <Button size="sm" variant="soft">
              <CalendarPlus aria-hidden />
              Set next appointment
            </Button>
          }
        />
      )}
    </div>
  )
}

function ApproveButton({ appointment }: { appointment: AppointmentDetails }) {
  const [pending, startTransition] = useTransition()
  return (
    <Button
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setStatus(appointment, "approved", "Request approved")
        })
      }
    >
      {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Check aria-hidden />}
      Approve
    </Button>
  )
}

function RescheduleButton({ appointment }: { appointment: AppointmentDetails }) {
  return (
    <RescheduleDialog
      appointment={appointment}
      by="doctor"
      trigger={
        <Button size="sm" variant="outline">
          <CalendarClock aria-hidden />
          Reschedule
        </Button>
      }
    />
  )
}
