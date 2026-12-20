"use client"

import { useState, useTransition } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { ClinicStatus, ClinicStatusValue } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { cn } from "@/lib/utils"
import { formatInClinic } from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { CLINIC_STATUS_META, useClinicStatus } from "@/components/shared/clinic-status"

const OPTIONS: ClinicStatusValue[] = ["in_clinic", "out", "on_leave"]

export function ClinicStatusControl() {
  const query = useClinicStatus()

  return (
    <section
      aria-labelledby="clinic-status-heading"
      className="@container rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6"
    >
      <h2 id="clinic-status-heading" className="font-semibold text-brand-navy">
        Clinic status
      </h2>
      <p className="text-sm text-muted-foreground">
        Shown on the landing page, patient dashboard and booking page.
      </p>
      {query.status === "success" ? (
        <StatusForm key={query.data.updated_at} current={query.data} />
      ) : (
        <Skeleton className="mt-4 h-24 rounded-xl" />
      )}
    </section>
  )
}

function StatusForm({ current }: { current: ClinicStatus }) {
  const [note, setNote] = useState(current.note ?? "")
  const [pending, startTransition] = useTransition()
  const [target, setTarget] = useState<ClinicStatusValue | null>(null)

  function update(status: ClinicStatusValue, nextNote = note) {
    setTarget(status)
    startTransition(async () => {
      try {
        await data.clinicStatus.update(status, nextNote.trim() || null)
        toast.success(`Status set to ${CLINIC_STATUS_META[status].label}`)
      } catch (error) {
        toast.error("Could not update status", { description: errorMessage(error) })
      }
    })
  }

  return (
    <div className="mt-4 space-y-4">
      <div
        role="radiogroup"
        aria-label="Clinic status"
        className="grid gap-1 rounded-xl bg-muted p-1 @[18rem]:grid-cols-3"
      >
        {OPTIONS.map((value) => {
          const meta = CLINIC_STATUS_META[value]
          const active = current.status === value
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={pending}
              onClick={() => update(value, value === "in_clinic" ? "" : note)}
              className={cn(
                "flex h-10 items-center justify-center gap-2 rounded-lg px-1 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active && "bg-card text-brand-navy shadow-sm",
                !active && "hover:text-brand-navy"
              )}
            >
              {pending && target === value ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <span className={cn("size-2 rounded-full", meta.dot)} aria-hidden />
              )}
              {meta.label}
            </button>
          )
        })}
      </div>
      <form
        className="flex flex-col gap-2 @sm:flex-row @sm:items-end"
        onSubmit={(event) => {
          event.preventDefault()
          update(current.status)
        }}
      >
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="status-note" className="text-xs text-muted-foreground">
            Note for patients (optional)
          </Label>
          <Input
            id="status-note"
            value={note}
            maxLength={80}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. Back on Monday, Dec 28"
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          disabled={pending || note === (current.note ?? "")}
        >
          Save note
        </Button>
      </form>
      <p className="text-xs text-muted-foreground">
        Last updated {formatInClinic(current.updated_at, "MMM d, h:mm a")}
      </p>
    </div>
  )
}
