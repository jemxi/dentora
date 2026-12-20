"use client"

import { useCallback, useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarX2,
  Check,
  Clock,
  Loader2,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"
import type { Service } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { cn } from "@/lib/utils"
import { formatDuration, formatPriceRange } from "@/lib/utils/format"
import { getSlotsForDay } from "@/lib/utils/scheduling"
import { formatDateTime, formatLongDate, formatTime } from "@/lib/utils/time"
import { siteConfig } from "@/lib/site/config"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useCurrentUser } from "@/components/auth/auth-provider"
import {
  ClinicStatusBadge,
  CLINIC_STATUS_META,
  useClinicStatus,
} from "@/components/shared/clinic-status"
import { EmptyState } from "@/components/shared/empty-state"
import {
  DatePicker,
  SchedulePickerSkeleton,
  TimeSlotPicker,
  dayHeading,
  useScheduleData,
} from "@/components/shared/schedule-picker"
import { ServiceIcon } from "@/components/shared/service-icon"

const STEPS = ["Service", "Date", "Time", "Review"] as const

export function BookingWizard() {
  const user = useCurrentUser()
  const router = useRouter()
  const services = useQuery(useCallback(() => data.services.list(), []))
  const schedule = useScheduleData()
  const clinic = useClinicStatus()

  const [step, setStep] = useState(0)
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [startsAt, setStartsAt] = useState<string | null>(null)
  const [notes, setNotes] = useState("")
  const [pending, startTransition] = useTransition()

  const service: Service | undefined =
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

  const canContinue = [Boolean(service), Boolean(date), Boolean(startsAt), true][step]

  function reset() {
    setStep(0)
    setServiceId(null)
    setDate(null)
    setStartsAt(null)
    setNotes("")
  }

  function confirm() {
    if (!service || !startsAt) return
    startTransition(async () => {
      try {
        await data.appointments.create({
          patient_id: user.id,
          service_id: service.id,
          starts_at: startsAt,
          notes,
        })
        toast.success("Booking request sent", {
          description: `${service.name} on ${formatDateTime(startsAt)}. We'll notify you once it's approved.`,
        })
        reset()
        router.push("/patient/appointments")
      } catch (error) {
        toast.error("Could not book that time", { description: errorMessage(error) })
        setStartsAt(null)
        setStep(2)
      }
    })
  }

  const clinicStatus = clinic.status === "success" ? clinic.data : null
  const away = clinicStatus && clinicStatus.status !== "in_clinic"

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
            Book an appointment
          </h1>
          <p className="text-sm text-muted-foreground">with {siteConfig.doctorName}</p>
        </div>
        {clinicStatus ? (
          <ClinicStatusBadge status={clinicStatus.status} />
        ) : (
          <Skeleton className="h-7 w-24 rounded-full" />
        )}
      </div>

      {away && clinicStatus && (
        <div
          role="alert"
          className="flex gap-3 rounded-2xl bg-coral-50 p-4 text-sm ring-1 ring-coral-100"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-coral-700" aria-hidden />
          <div>
            <p className="font-semibold text-coral-700">
              {siteConfig.doctorName} {CLINIC_STATUS_META[clinicStatus.status].sentence}
            </p>
            <p className="text-brand-navy">
              {clinicStatus.note ? `${clinicStatus.note}. ` : ""}You can still send a
              request. Approval may take longer than usual.
            </p>
          </div>
        </div>
      )}

      <ol className="grid grid-cols-4 gap-2" aria-label="Booking progress">
        {STEPS.map((label, index) => {
          const state = index < step ? "done" : index === step ? "current" : "upcoming"
          return (
            <li key={label} aria-current={state === "current" ? "step" : undefined}>
              <div
                className={cn(
                  "h-1.5 rounded-full transition-colors",
                  state === "upcoming" ? "bg-border" : "bg-brand-teal"
                )}
              />
              <p
                className={cn(
                  "mt-2 flex items-center gap-1 text-xs font-semibold",
                  state === "upcoming" ? "text-muted-foreground" : "text-brand-navy"
                )}
              >
                {state === "done" && (
                  <Check className="size-3.5 text-teal-700" aria-hidden />
                )}
                <span className="sr-only">Step {index + 1}: </span>
                {label}
              </p>
            </li>
          )
        })}
      </ol>

      <section aria-live="polite" className="min-h-64">
        {step === 0 &&
          (services.status !== "success" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-24 rounded-2xl" />
              ))}
            </div>
          ) : (
            <fieldset>
              <legend className="mb-3 font-semibold text-brand-navy">
                What do you need?
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {services.data.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer gap-3 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-brand-navy/6 transition-all has-checked:bg-teal-50/60 has-checked:ring-2 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
                  >
                    <input
                      type="radio"
                      name="service"
                      value={item.id}
                      checked={serviceId === item.id}
                      onChange={() => {
                        setServiceId(item.id)
                        setStartsAt(null)
                      }}
                      className="sr-only"
                    />
                    <ServiceIcon name={item.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-brand-navy">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {formatDuration(item.duration_min)} ·{" "}
                        {formatPriceRange(item.price_min, item.price_max)}
                      </span>
                    </span>
                    {serviceId === item.id && (
                      <Check className="size-5 shrink-0 text-teal-700" aria-hidden />
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

        {step === 1 &&
          service &&
          (schedule.status === "success" ? (
            <div className="space-y-3">
              <h2 className="font-semibold text-brand-navy">Pick a date</h2>
              <DatePicker
                schedule={schedule.data}
                durationMin={service.duration_min}
                value={date}
                onChange={(key) => {
                  setDate(key)
                  setStartsAt(null)
                }}
              />
            </div>
          ) : (
            <SchedulePickerSkeleton />
          ))}

        {step === 2 && date && (
          <div className="space-y-4">
            <h2 className="font-semibold text-brand-navy">
              Pick a time{" "}
              <span className="font-normal text-muted-foreground">
                · {dayHeading(date)}
              </span>
            </h2>
            {slots.length ? (
              <TimeSlotPicker slots={slots} value={startsAt} onChange={setStartsAt} />
            ) : (
              <EmptyState
                icon={CalendarX2}
                title="No times left on this day"
                description="Please choose another date."
              />
            )}
          </div>
        )}

        {step === 3 && service && startsAt && (
          <div className="space-y-4">
            <h2 className="font-semibold text-brand-navy">Review & confirm</h2>
            <div className="rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6">
              <div className="flex items-center gap-3">
                <ServiceIcon name={service.name} />
                <div>
                  <p className="font-semibold text-brand-navy">{service.name}</p>
                  <p className="text-sm text-muted-foreground">{siteConfig.doctorName}</p>
                </div>
              </div>
              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
                <div className="flex gap-2.5">
                  <CalendarDays className="size-4 shrink-0 text-teal-700" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted-foreground">Date</dt>
                    <dd className="font-semibold text-brand-navy">
                      {formatLongDate(startsAt)}
                    </dd>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <Clock className="size-4 shrink-0 text-teal-700" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted-foreground">Time</dt>
                    <dd className="font-semibold text-brand-navy">
                      {formatTime(startsAt)} · {formatDuration(service.duration_min)}
                    </dd>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <Wallet className="size-4 shrink-0 text-teal-700" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted-foreground">Estimated cost</dt>
                    <dd className="font-semibold text-brand-navy">
                      {formatPriceRange(service.price_min, service.price_max)}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="booking-notes"
                className="text-sm font-medium text-brand-navy"
              >
                Notes for the doctor{" "}
                <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="booking-notes"
                value={notes}
                maxLength={300}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="e.g. Sensitivity on my upper left tooth"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Your request will be reviewed by the clinic. You&apos;ll see it under
              Appointments as Pending until it&apos;s approved.
            </p>
          </div>
        )}
      </section>

      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-3 rounded-2xl bg-card/95 p-3 shadow-lift ring-1 ring-brand-navy/6 backdrop-blur md:bottom-4">
        <Button
          variant="ghost"
          onClick={() => setStep((current) => current - 1)}
          disabled={step === 0 || pending}
        >
          <ArrowLeft aria-hidden />
          Back
        </Button>
        {step < 3 ? (
          <Button
            onClick={() => setStep((current) => current + 1)}
            disabled={!canContinue}
          >
            Continue
            <ArrowRight aria-hidden />
          </Button>
        ) : (
          <Button onClick={confirm} disabled={pending}>
            {pending ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Check aria-hidden />
            )}
            Confirm booking
          </Button>
        )}
      </div>
    </div>
  )
}
