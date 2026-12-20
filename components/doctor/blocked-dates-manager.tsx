"use client"

import { useState, useTransition } from "react"
import { CalendarOff, Loader2, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import type { AppointmentDetails, BlockedDate } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { ACTIVE_STATUSES } from "@/lib/utils/scheduling"
import { dateKey, formatKey, todayKey } from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"

interface BlockedDatesManagerProps {
  blockedDates: BlockedDate[]
  appointments: AppointmentDetails[]
}

export function BlockedDatesManager({
  blockedDates,
  appointments,
}: BlockedDatesManagerProps) {
  const [date, setDate] = useState("")
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const today = todayKey()
  const upcoming = blockedDates.filter((item) => item.date >= today)

  const affected = (key: string) =>
    appointments.filter(
      (item) => ACTIVE_STATUSES.includes(item.status) && dateKey(item.starts_at) === key
    ).length

  function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!date || date < today) return setError("Choose today or a future date.")
    if (!reason.trim()) return setError("Add a short reason patients will see.")
    setError(null)
    startTransition(async () => {
      try {
        await data.availability.addBlockedDate({ date, reason: reason.trim() })
        const count = affected(date)
        toast.success(`${formatKey(date, "MMM d")} blocked`, {
          description: count
            ? `${count} existing ${count === 1 ? "appointment needs" : "appointments need"} rescheduling.`
            : "Patients can no longer book this date.",
        })
        setDate("")
        setReason("")
      } catch (caught) {
        toast.error("Could not block date", { description: errorMessage(caught) })
      }
    })
  }

  async function remove(item: BlockedDate) {
    try {
      await data.availability.removeBlockedDate(item.id)
      toast.success(`${formatKey(item.date, "MMM d")} is open again`)
    } catch (caught) {
      toast.error("Could not remove", { description: errorMessage(caught) })
      return false
    }
  }

  return (
    <section
      aria-labelledby="blocked-heading"
      className="rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6 sm:p-6"
    >
      <h2 id="blocked-heading" className="font-semibold text-brand-navy">
        Blocked dates
      </h2>
      <p className="text-sm text-muted-foreground">
        Holidays, leave or events when you can&apos;t see patients.
      </p>

      <form
        onSubmit={add}
        className="mt-5 grid gap-3 sm:grid-cols-[10rem_1fr_auto] sm:items-end"
        noValidate
      >
        <div className="space-y-1.5">
          <Label htmlFor="block-date">Date</Label>
          <Input
            id="block-date"
            type="date"
            min={today}
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="block-reason">Reason</Label>
          <Input
            id="block-reason"
            value={reason}
            maxLength={60}
            onChange={(event) => setReason(event.target.value)}
            placeholder="e.g. Rizal Day holiday"
          />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <Plus aria-hidden />
          )}
          Block date
        </Button>
        {error && (
          <p role="alert" className="text-xs font-medium text-destructive sm:col-span-3">
            {error}
          </p>
        )}
      </form>

      <div className="mt-5">
        {upcoming.length ? (
          <ul className="divide-y divide-border rounded-xl ring-1 ring-border">
            {upcoming.map((item) => {
              const count = affected(item.date)
              return (
                <li key={item.id} className="flex items-center gap-3 p-3">
                  <span className="flex size-10 shrink-0 flex-col items-center justify-center rounded-xl bg-coral-50 text-coral-700">
                    <span className="text-[0.6rem] font-bold uppercase">
                      {formatKey(item.date, "MMM")}
                    </span>
                    <span className="text-sm leading-none font-bold">
                      {formatKey(item.date, "d")}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-brand-navy">{item.reason}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatKey(item.date, "EEEE")}
                      {count > 0 &&
                        ` · ${count} active ${count === 1 ? "appointment" : "appointments"} to move`}
                    </p>
                  </div>
                  <ConfirmDialog
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Unblock ${formatKey(item.date, "MMMM d")}`}
                      >
                        <Trash2 />
                      </Button>
                    }
                    title="Unblock this date?"
                    description={`Patients will be able to book ${formatKey(item.date, "EEEE, MMMM d")} again.`}
                    confirmLabel="Unblock"
                    cancelLabel="Keep blocked"
                    onConfirm={() => remove(item)}
                  />
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState
            icon={CalendarOff}
            title="No blocked dates"
            description="Every working day is open for booking."
          />
        )}
      </div>
    </section>
  )
}
