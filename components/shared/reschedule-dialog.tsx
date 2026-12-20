"use client"

import { useMemo, useState, useTransition, type ReactNode } from "react"
import { ArrowRight, CalendarX2, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { AppointmentDetails, Role } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { getSlotsForDay } from "@/lib/utils/scheduling"
import { formatDateTime, formatTime } from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DatePicker,
  SchedulePickerSkeleton,
  TimeSlotPicker,
  dayHeading,
  useScheduleData,
} from "@/components/shared/schedule-picker"
import { EmptyState } from "@/components/shared/empty-state"

interface RescheduleDialogProps {
  appointment: AppointmentDetails
  by: Role
  trigger: ReactNode
}

export function RescheduleDialog({ appointment, by, trigger }: RescheduleDialogProps) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Reschedule appointment</DialogTitle>
          <DialogDescription>
            {appointment.service.name} for {appointment.patient.full_name}, currently{" "}
            {formatDateTime(appointment.starts_at)}.
            {by === "patient" && " The new time will need the doctor's approval."}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <RescheduleForm
            appointment={appointment}
            by={by}
            onDone={() => setOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function RescheduleForm({
  appointment,
  by,
  onDone,
}: {
  appointment: AppointmentDetails
  by: Role
  onDone: () => void
}) {
  const schedule = useScheduleData()
  const [date, setDate] = useState<string | null>(null)
  const [startsAt, setStartsAt] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const slots = useMemo(() => {
    if (schedule.status !== "success" || !date) return []
    return getSlotsForDay({
      dateKey: date,
      durationMin: appointment.service.duration_min,
      ...schedule.data,
      excludeAppointmentId: appointment.id,
    })
  }, [schedule, date, appointment])

  function submit() {
    if (!startsAt) return
    startTransition(async () => {
      try {
        await data.appointments.reschedule(appointment.id, startsAt, { by })
        toast.success("Appointment rescheduled", {
          description: `Moved to ${formatDateTime(startsAt)}.`,
        })
        onDone()
      } catch (error) {
        toast.error("Could not reschedule", { description: errorMessage(error) })
      }
    })
  }

  if (schedule.status === "loading") return <SchedulePickerSkeleton />
  if (schedule.status === "error") {
    return (
      <p className="text-sm text-destructive">
        Could not load the schedule. Please try again.
      </p>
    )
  }

  return (
    <div className="space-y-5">
      <DatePicker
        schedule={schedule.data}
        durationMin={appointment.service.duration_min}
        value={date}
        excludeAppointmentId={appointment.id}
        className="mx-auto"
        onChange={(key) => {
          setDate(key)
          setStartsAt(null)
        }}
      />
      {date &&
        (slots.length ? (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-brand-navy">{dayHeading(date)}</p>
            <TimeSlotPicker slots={slots} value={startsAt} onChange={setStartsAt} />
          </div>
        ) : (
          <EmptyState icon={CalendarX2} title="No times available on this day" />
        ))}
      <DialogFooter className="items-center gap-3 sm:justify-between">
        {startsAt ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            {formatTime(appointment.starts_at)}
            <ArrowRight className="size-4" aria-hidden />
            <span className="font-semibold text-brand-navy">
              {formatDateTime(startsAt)}
            </span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Pick a new date and time.</p>
        )}
        <Button onClick={submit} disabled={!startsAt || pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Confirm new time
        </Button>
      </DialogFooter>
    </div>
  )
}
