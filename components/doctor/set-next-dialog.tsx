"use client"

import { useCallback, useMemo, useState, useTransition, type ReactNode } from "react"
import { CalendarX2, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { Profile } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { getSlotsForDay } from "@/lib/utils/scheduling"
import { formatDateTime } from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { EmptyState } from "@/components/shared/empty-state"
import {
  DatePicker,
  SchedulePickerSkeleton,
  TimeSlotPicker,
  dayHeading,
  useScheduleData,
} from "@/components/shared/schedule-picker"

interface SetNextDialogProps {
  patient: Profile
  defaultServiceId?: string
  suggestion?: string | null
  trigger: ReactNode
}

export function SetNextAppointmentDialog({
  patient,
  defaultServiceId,
  suggestion,
  trigger,
}: SetNextDialogProps) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Set next appointment</DialogTitle>
          <DialogDescription>
            Schedule {patient.full_name}&apos;s next visit. It will be approved right
            away.
            {suggestion && ` Suggested: ${suggestion}.`}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <SetNextForm
            patient={patient}
            defaultServiceId={defaultServiceId}
            onDone={() => setOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function SetNextForm({
  patient,
  defaultServiceId,
  onDone,
}: {
  patient: Profile
  defaultServiceId?: string
  onDone: () => void
}) {
  const services = useQuery(useCallback(() => data.services.list(), []))
  const schedule = useScheduleData()
  const [serviceId, setServiceId] = useState(defaultServiceId ?? "")
  const [date, setDate] = useState<string | null>(null)
  const [startsAt, setStartsAt] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const service =
    services.status === "success"
      ? services.data.find((item) => item.id === serviceId)
      : undefined

  const slots = useMemo(() => {
    if (schedule.status !== "success" || !date || !service) return []
    return getSlotsForDay({
      dateKey: date,
      durationMin: service.duration_min,
      ...schedule.data,
    })
  }, [schedule, date, service])

  function submit() {
    if (!service || !startsAt) return
    startTransition(async () => {
      try {
        await data.appointments.create({
          patient_id: patient.id,
          service_id: service.id,
          starts_at: startsAt,
          status: "approved",
        })
        toast.success("Next appointment set", {
          description: `${patient.full_name} · ${service.name} on ${formatDateTime(startsAt)}`,
        })
        onDone()
      } catch (error) {
        toast.error("Could not schedule", { description: errorMessage(error) })
      }
    })
  }

  if (services.status !== "success" || schedule.status !== "success") {
    return <SchedulePickerSkeleton />
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="next-service">Service</Label>
        <Select
          value={serviceId}
          onValueChange={(value) => {
            setServiceId(value)
            setStartsAt(null)
          }}
        >
          <SelectTrigger id="next-service" className="w-full">
            <SelectValue placeholder="Choose a service" />
          </SelectTrigger>
          <SelectContent>
            {services.data.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name} · {item.duration_min} min
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {service && (
        <DatePicker
          schedule={schedule.data}
          durationMin={service.duration_min}
          value={date}
          className="mx-auto"
          onChange={(key) => {
            setDate(key)
            setStartsAt(null)
          }}
        />
      )}
      {service &&
        date &&
        (slots.length ? (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-brand-navy">{dayHeading(date)}</p>
            <TimeSlotPicker slots={slots} value={startsAt} onChange={setStartsAt} />
          </div>
        ) : (
          <EmptyState icon={CalendarX2} title="No times available on this day" />
        ))}
      <DialogFooter>
        <Button onClick={submit} disabled={!service || !startsAt || pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Schedule visit
        </Button>
      </DialogFooter>
    </div>
  )
}
