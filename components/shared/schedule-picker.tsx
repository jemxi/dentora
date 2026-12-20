"use client"

import { useCallback, useState } from "react"
import { ChevronLeft, ChevronRight, Sun, Sunset } from "lucide-react"
import type { AvailabilityRule, BlockedDate } from "@/types"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { cn } from "@/lib/utils"
import {
  BOOKING_WINDOW_DAYS,
  getDayAvailability,
  getSlotsForDay,
  type BusySlot,
  type Slot,
} from "@/lib/utils/scheduling"
import {
  addDaysToKey,
  combineDateTime,
  dateKey,
  formatKey,
  formatTime,
  todayKey,
  weekdayOfKey,
} from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useNow } from "@/hooks/use-now"

export interface ScheduleData {
  rules: AvailabilityRule[]
  blockedDates: BlockedDate[]
  busy: BusySlot[]
}

export function useScheduleData() {
  const rules = useQuery(useCallback(() => data.availability.listRules(), []))
  const blockedDates = useQuery(
    useCallback(() => data.availability.listBlockedDates(), [])
  )
  const busy = useQuery(
    useCallback(() => {
      const today = todayKey()
      return data.appointments.listBusySlots(
        combineDateTime(today, "00:00"),
        combineDateTime(addDaysToKey(today, BOOKING_WINDOW_DAYS + 1), "00:00")
      )
    }, [])
  )

  if (
    rules.status === "error" ||
    blockedDates.status === "error" ||
    busy.status === "error"
  ) {
    return { status: "error" as const }
  }
  if (
    rules.status === "loading" ||
    blockedDates.status === "loading" ||
    busy.status === "loading"
  ) {
    return { status: "loading" as const }
  }
  return {
    status: "success" as const,
    data: { rules: rules.data, blockedDates: blockedDates.data, busy: busy.data },
  }
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function monthKey(key: string) {
  return key.slice(0, 7)
}

function shiftMonth(month: string, delta: number) {
  const [year, value] = month.split("-").map(Number)
  const date = new Date(Date.UTC(year, value - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`
}

interface DatePickerProps {
  schedule: ScheduleData
  durationMin: number
  value: string | null
  onChange: (key: string) => void
  excludeAppointmentId?: string
  className?: string
}

export function DatePicker({
  schedule,
  durationMin,
  value,
  onChange,
  excludeAppointmentId,
  className,
}: DatePickerProps) {
  const now = useNow()
  const today = dateKey(new Date(now))
  const lastDay = addDaysToKey(today, BOOKING_WINDOW_DAYS)
  const [month, setMonth] = useState(monthKey(value ?? todayKey()))

  const first = `${month}-01`
  const days: ({ key: string; label: string; open: boolean; reason: string } | null)[] =
    Array.from({ length: weekdayOfKey(first) }, () => null)
  for (let key = first; monthKey(key) === month; key = addDaysToKey(key, 1)) {
    const availability = getDayAvailability(
      key,
      schedule.rules,
      schedule.blockedDates,
      today
    )
    let open = availability.open
    let reason = availability.open ? "Available" : availability.label
    if (open) {
      const slots = getSlotsForDay({
        dateKey: key,
        durationMin,
        rules: schedule.rules,
        blockedDates: schedule.blockedDates,
        busy: schedule.busy,
        excludeAppointmentId,
        now,
      })
      if (!slots.some((slot) => slot.available)) {
        open = false
        reason = slots.length ? "Fully booked" : "No times left today"
      }
    }
    days.push({ key, label: String(Number(key.slice(8))), open, reason })
  }

  const canGoBack = month > monthKey(today)
  const canGoForward = month < monthKey(lastDay)

  return (
    <div
      className={cn(
        "w-full max-w-md rounded-2xl bg-card p-4 shadow-soft ring-1 ring-brand-navy/6 sm:p-5",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-between">
        <p className="font-semibold text-brand-navy" aria-live="polite">
          {formatKey(`${month}-01`, "MMMM yyyy")}
        </p>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={!canGoBack}
            onClick={() => setMonth(shiftMonth(month, -1))}
            aria-label="Previous month"
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={!canGoForward}
            onClick={() => setMonth(shiftMonth(month, 1))}
            aria-label="Next month"
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center" aria-hidden>
        {WEEKDAYS.map((day) => (
          <span key={day} className="pb-1 text-xs font-medium text-muted-foreground">
            {day}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1" role="group" aria-label="Choose a date">
        {days.map((day, index) => {
          if (!day) return <span key={`blank-${index}`} aria-hidden />
          const selected = value === day.key
          const isToday = day.key === today
          return (
            <button
              key={day.key}
              type="button"
              disabled={!day.open}
              aria-pressed={selected}
              aria-label={`${formatKey(day.key, "EEEE, MMMM d")}, ${day.reason}`}
              title={day.reason}
              onClick={() => onChange(day.key)}
              className={cn(
                "relative flex h-11 items-center justify-center rounded-xl text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                day.open && !selected && "bg-teal-50 text-teal-900 hover:bg-teal-100",
                selected && "bg-primary text-primary-foreground shadow-sm",
                !day.open && "cursor-not-allowed text-muted-foreground/60",
                isToday && !selected && "ring-1 ring-brand-teal ring-inset"
              )}
            >
              {day.label}
              {!day.open && day.key >= today && day.key <= lastDay && (
                <span className="absolute bottom-1.5 size-1 rounded-full bg-muted-foreground/40" />
              )}
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-teal-100" aria-hidden /> Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-muted" aria-hidden /> Closed, blocked or
          full
        </span>
      </div>
    </div>
  )
}

interface TimeSlotPickerProps {
  slots: Slot[]
  value: string | null
  onChange: (startsAt: string) => void
}

export function TimeSlotPicker({ slots, value, onChange }: TimeSlotPickerProps) {
  const groups = [
    { label: "Morning", icon: Sun, items: slots.filter((slot) => slot.time < "12:00") },
    {
      label: "Afternoon",
      icon: Sunset,
      items: slots.filter((slot) => slot.time >= "12:00"),
    },
  ].filter((group) => group.items.length > 0)

  return (
    <div className="space-y-5" role="radiogroup" aria-label="Available times">
      {groups.map(({ label, icon: Icon, items }) => (
        <div key={label} className="space-y-2.5">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-navy">
            <Icon className="size-4 text-teal-700" aria-hidden />
            {label}
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {items.map((slot) => {
              const selected = value === slot.starts_at
              return (
                <button
                  key={slot.starts_at}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!slot.available}
                  aria-label={`${formatTime(slot.starts_at)}${slot.available ? "" : ", already booked"}`}
                  onClick={() => onChange(slot.starts_at)}
                  className={cn(
                    "h-11 rounded-xl text-sm font-semibold ring-1 transition-colors ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    slot.available &&
                      !selected &&
                      "bg-card text-brand-navy ring-border hover:bg-teal-50 hover:ring-teal-200",
                    selected && "bg-primary text-primary-foreground ring-primary",
                    !slot.available &&
                      "cursor-not-allowed bg-muted/60 text-muted-foreground/70 line-through ring-transparent"
                  )}
                >
                  {formatTime(slot.starts_at)}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export function SchedulePickerSkeleton() {
  return (
    <div
      className="w-full max-w-md space-y-3 rounded-2xl bg-card p-5 shadow-soft"
      aria-busy="true"
    >
      <Skeleton className="h-5 w-32" />
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 35 }, (_, index) => (
          <Skeleton key={index} className="h-11 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

export function dayHeading(key: string) {
  return formatKey(key, "EEEE, MMMM d")
}
