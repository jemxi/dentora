"use client"

import { useState, useTransition } from "react"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import type { AvailabilityRule } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { cn } from "@/lib/utils"
import { timeToMinutes } from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]
const ORDER = [1, 2, 3, 4, 5, 6, 0]
const SLOT_OPTIONS = [15, 20, 30, 45, 60]

interface DayDraft {
  enabled: boolean
  start_time: string
  end_time: string
  slot_minutes: number
}

function toDrafts(rules: AvailabilityRule[]): DayDraft[] {
  return WEEKDAYS.map((_, weekday) => {
    const rule = rules.find((item) => item.weekday === weekday)
    return rule
      ? {
          enabled: true,
          start_time: rule.start_time,
          end_time: rule.end_time,
          slot_minutes: rule.slot_minutes,
        }
      : { enabled: false, start_time: "09:00", end_time: "17:00", slot_minutes: 30 }
  })
}

export function WeeklyScheduleEditor({ rules }: { rules: AvailabilityRule[] }) {
  const [drafts, setDrafts] = useState(() => toDrafts(rules))
  const [dirty, setDirty] = useState(false)
  const [pending, startTransition] = useTransition()

  const errors = drafts.map((day) =>
    day.enabled &&
    timeToMinutes(day.end_time) - timeToMinutes(day.start_time) < day.slot_minutes
      ? "End time must be after start time by at least one slot."
      : null
  )

  function update(weekday: number, patch: Partial<DayDraft>) {
    setDrafts((current) =>
      current.map((day, index) => (index === weekday ? { ...day, ...patch } : day))
    )
    setDirty(true)
  }

  function save() {
    startTransition(async () => {
      try {
        await data.availability.replaceRules(
          drafts.flatMap((day, weekday) =>
            day.enabled
              ? [
                  {
                    weekday,
                    start_time: day.start_time,
                    end_time: day.end_time,
                    slot_minutes: day.slot_minutes,
                  },
                ]
              : []
          )
        )
        setDirty(false)
        toast.success("Weekly schedule saved", {
          description: "Patients will only see times within these hours.",
        })
      } catch (error) {
        toast.error("Could not save schedule", { description: errorMessage(error) })
      }
    })
  }

  return (
    <section
      aria-labelledby="weekly-heading"
      className="rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="weekly-heading" className="font-semibold text-brand-navy">
            Weekly hours
          </h2>
          <p className="text-sm text-muted-foreground">
            Set your clinic days, hours and slot length.
          </p>
        </div>
        <Button onClick={save} disabled={!dirty || pending || errors.some(Boolean)}>
          {pending ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <Save aria-hidden />
          )}
          Save schedule
        </Button>
      </div>
      <ul className="mt-5 divide-y divide-border">
        {ORDER.map((weekday) => {
          const day = drafts[weekday]
          const label = WEEKDAYS[weekday]
          return (
            <li
              key={weekday}
              className="flex flex-col gap-3 py-4 md:flex-row md:items-center"
            >
              <div className="flex w-44 items-center gap-3">
                <Switch
                  id={`day-${weekday}`}
                  checked={day.enabled}
                  onCheckedChange={(checked) => update(weekday, { enabled: checked })}
                />
                <label htmlFor={`day-${weekday}`} className="font-medium text-brand-navy">
                  {label}
                </label>
              </div>
              {day.enabled ? (
                <div className="flex flex-1 flex-col gap-2">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:flex sm:flex-wrap">
                    <Input
                      type="time"
                      step={900}
                      value={day.start_time}
                      onChange={(event) =>
                        update(weekday, { start_time: event.target.value })
                      }
                      aria-label={`${label} start time`}
                      aria-invalid={errors[weekday] ? true : undefined}
                      className="sm:w-36"
                    />
                    <span className="text-sm text-muted-foreground">to</span>
                    <Input
                      type="time"
                      step={900}
                      value={day.end_time}
                      onChange={(event) =>
                        update(weekday, { end_time: event.target.value })
                      }
                      aria-label={`${label} end time`}
                      aria-invalid={errors[weekday] ? true : undefined}
                      className="sm:w-36"
                    />
                    <Select
                      value={String(day.slot_minutes)}
                      onValueChange={(value) =>
                        update(weekday, { slot_minutes: Number(value) })
                      }
                    >
                      <SelectTrigger
                        className="col-span-3 w-full sm:w-36"
                        aria-label={`${label} slot length`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SLOT_OPTIONS.map((minutes) => (
                          <SelectItem key={minutes} value={String(minutes)}>
                            {minutes}-min slots
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {errors[weekday] && (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors[weekday]}
                    </p>
                  )}
                </div>
              ) : (
                <p className={cn("flex-1 text-sm text-muted-foreground")}>Closed</p>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
