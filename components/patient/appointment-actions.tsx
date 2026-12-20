"use client"

import { CalendarClock, X } from "lucide-react"
import { toast } from "sonner"
import type { AppointmentDetails } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { formatDateTime } from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { RescheduleDialog } from "@/components/shared/reschedule-dialog"

export function PatientAppointmentActions({
  appointment,
}: {
  appointment: AppointmentDetails
}) {
  async function cancel() {
    try {
      await data.appointments.updateStatus(appointment.id, "cancelled")
      toast.success("Appointment cancelled", {
        description: `${appointment.service.name} on ${formatDateTime(appointment.starts_at)}.`,
      })
    } catch (error) {
      toast.error("Could not cancel", { description: errorMessage(error) })
      return false
    }
  }

  return (
    <>
      <ConfirmDialog
        trigger={
          <Button variant="destructive-soft" size="sm">
            <X aria-hidden />
            Cancel
          </Button>
        }
        title="Cancel this appointment?"
        description={`Your ${appointment.service.name.toLowerCase()} on ${formatDateTime(appointment.starts_at)} will be cancelled. It will stay in your history.`}
        confirmLabel="Cancel appointment"
        destructive
        onConfirm={cancel}
      />
      <RescheduleDialog
        appointment={appointment}
        by="patient"
        trigger={
          <Button variant="soft" size="sm">
            <CalendarClock aria-hidden />
            Reschedule
          </Button>
        }
      />
    </>
  )
}
