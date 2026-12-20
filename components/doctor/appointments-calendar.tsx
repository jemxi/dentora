"use client"

import { useCallback, useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { CalendarSearch, ChevronLeft, ChevronRight } from "lucide-react"
import type {
  AppointmentDetails,
  AppointmentStatus,
  AvailabilityRule,
  BlockedDate,
} from "@/types"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { cn } from "@/lib/utils"
import { ACTIVE_STATUSES, needsUpdate } from "@/lib/utils/scheduling"
import {
  addDaysToKey,
  dateKey,
  formatKey,
  formatTime,
  minutesOfDay,
  startOfWeekKey,
  timeToMinutes,
  todayKey,
  weekdayOfKey,
} from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { STATUS_LABELS } from "@/components/shared/status-badge"
import { ListSkeleton } from "@/components/layout/shell-skeleton"
import { AppointmentRow } from "@/components/doctor/appointment-row"

type View = "day" | "week" | "list"
type ListFilter = "active" | "all" | AppointmentStatus

const START_HOUR = 8
const END_HOUR = 18
const HOUR_HEIGHT = 64
const PX_PER_MIN = HOUR_HEIGHT / 60

const BLOCK_STYLES: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-900 ring-amber-300 border-l-amber-400",
  approved: "bg-teal-50 text-teal-900 ring-teal-200 border-l-brand-teal",
  done: "bg-navy-50 text-navy-900 ring-navy-900/10 border-l-navy-600",
  cancelled: "bg-muted text-muted-foreground ring-border border-l-border line-through",
  no_show: "bg-coral-50 text-coral-700 ring-coral-100 border-l-brand-coral",
}

export function AppointmentsCalendar() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const initialView = searchParams.get("view")
  const [view, setView] = useState<View>(() => {
    if (initialView === "day" || initialView === "week" || initialView === "list") {
      return initialView
    }
    return typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px)").matches
      ? "day"
      : "week"
  })
  const [anchor, setAnchor] = useState(todayKey())
  const [filter, setFilter] = useState<ListFilter>("active")
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const appointments = useQuery(useCallback(() => data.appointments.list(), []))
  const rules = useQuery(useCallback(() => data.availability.listRules(), []))
  const blocked = useQuery(useCallback(() => data.availability.listBlockedDates(), []))

  const days = useMemo(() => {
    if (view === "day") return [anchor]
    const start = startOfWeekKey(anchor)
    return Array.from({ length: 7 }, (_, index) => addDaysToKey(start, index))
  }, [view, anchor])

  const all = appointments.status === "success" ? appointments.data : []
  const selected = all.find((item) => item.id === selectedId) ?? null

  function changeView(next: string) {
    setView(next as View)
    router.replace(`${pathname}?view=${next}`, { scroll: false })
  }

  function shift(direction: 1 | -1) {
    setAnchor((current) => addDaysToKey(current, direction * (view === "day" ? 1 : 7)))
  }

  const rangeLabel =
    view === "day"
      ? formatKey(anchor, "EEEE, MMMM d, yyyy")
      : `${formatKey(days[0], "MMM d")} – ${formatKey(days[6], "MMM d, yyyy")}`

  const listItems = all
    .filter((item) =>
      filter === "all"
        ? true
        : filter === "active"
          ? ACTIVE_STATUSES.includes(item.status)
          : item.status === filter
    )
    .sort((a, b) =>
      filter === "active"
        ? a.starts_at.localeCompare(b.starts_at)
        : b.starts_at.localeCompare(a.starts_at)
    )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        description="Your clinic calendar and full appointment list."
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs value={view} onValueChange={changeView}>
          <TabsList aria-label="Calendar view">
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="list">List</TabsTrigger>
          </TabsList>
        </Tabs>
        {view === "list" ? (
          <Select
            value={filter}
            onValueChange={(value) => setFilter(value as ListFilter)}
          >
            <SelectTrigger className="w-full md:w-56" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Upcoming & needs update</SelectItem>
              <SelectItem value="all">All appointments</SelectItem>
              {(Object.keys(STATUS_LABELS) as AppointmentStatus[]).map((status) => (
                <SelectItem key={status} value={status}>
                  {STATUS_LABELS[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => shift(-1)}
              aria-label="Previous"
            >
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setAnchor(todayKey())}>
              Today
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => shift(1)}
              aria-label="Next"
            >
              <ChevronRight />
            </Button>
            <p className="ml-1 text-sm font-semibold text-brand-navy" aria-live="polite">
              {rangeLabel}
            </p>
          </div>
        )}
      </div>

      {view === "list" ? (
        appointments.status === "loading" ? (
          <ListSkeleton rows={4} />
        ) : listItems.length ? (
          <div className="space-y-3">
            {listItems.map((item) => (
              <AppointmentRow key={item.id} appointment={item} showDate />
            ))}
          </div>
        ) : (
          <EmptyState icon={CalendarSearch} title="No appointments match this filter" />
        )
      ) : appointments.status === "success" &&
        rules.status === "success" &&
        blocked.status === "success" ? (
        <CalendarGrid
          days={days}
          appointments={all}
          rules={rules.data}
          blockedDates={blocked.data}
          onSelect={setSelectedId}
        />
      ) : (
        <Skeleton className="h-[640px] rounded-2xl" />
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Appointment details</DialogTitle>
            <DialogDescription>
              Update the status or schedule a follow-up.
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <AppointmentRow
              appointment={selected}
              showDate
              stacked
              className="p-0 shadow-none ring-0"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function CalendarGrid({
  days,
  appointments,
  rules,
  blockedDates,
  onSelect,
}: {
  days: string[]
  appointments: AppointmentDetails[]
  rules: AvailabilityRule[]
  blockedDates: BlockedDate[]
  onSelect: (id: string) => void
}) {
  const today = todayKey()
  const hours = Array.from(
    { length: END_HOUR - START_HOUR },
    (_, index) => START_HOUR + index
  )
  const height = (END_HOUR - START_HOUR) * HOUR_HEIGHT

  return (
    <div className="overflow-x-auto rounded-2xl bg-card shadow-soft ring-1 ring-brand-navy/6">
      <div className={cn(days.length > 1 && "min-w-[640px]")}>
        <div
          className="sticky top-0 z-10 grid border-b border-border bg-card"
          style={{ gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))` }}
        >
          <span aria-hidden />
          {days.map((key) => (
            <div
              key={key}
              className={cn(
                "border-l border-border px-2 py-3 text-center",
                key === today && "bg-teal-50/60"
              )}
            >
              <p className="text-xs font-medium text-muted-foreground uppercase">
                {formatKey(key, "EEE")}
              </p>
              <p
                className={cn(
                  "text-lg font-bold text-brand-navy",
                  key === today && "text-teal-700"
                )}
              >
                {formatKey(key, "d")}
              </p>
            </div>
          ))}
        </div>
        <div
          className="relative grid"
          style={{ gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))` }}
        >
          <div className="relative" style={{ height }} aria-hidden>
            {hours.map((hour) => (
              <span
                key={hour}
                className="absolute right-2 -translate-y-1/2 text-[0.7rem] text-muted-foreground"
                style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
              >
                {hour === START_HOUR
                  ? ""
                  : `${hour % 12 || 12} ${hour >= 12 ? "PM" : "AM"}`}
              </span>
            ))}
          </div>
          {days.map((key) => {
            const blockedDay = blockedDates.find((item) => item.date === key)
            const dayRules = rules.filter((rule) => rule.weekday === weekdayOfKey(key))
            const dayAppointments = appointments.filter(
              (item) => dateKey(item.starts_at) === key
            )
            return (
              <div
                key={key}
                className="relative border-l border-border"
                style={{ height }}
                role="group"
                aria-label={formatKey(key, "EEEE, MMMM d")}
              >
                {hours.map((hour) => (
                  <span
                    key={hour}
                    className="absolute inset-x-0 border-t border-border/60"
                    style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
                    aria-hidden
                  />
                ))}
                {!blockedDay &&
                  dayRules.map((rule) => (
                    <span
                      key={rule.id}
                      className="absolute inset-x-0 bg-mint-50/70"
                      style={{
                        top:
                          (timeToMinutes(rule.start_time) - START_HOUR * 60) * PX_PER_MIN,
                        height:
                          (timeToMinutes(rule.end_time) -
                            timeToMinutes(rule.start_time)) *
                          PX_PER_MIN,
                      }}
                      aria-hidden
                    />
                  ))}
                {(blockedDay || dayRules.length === 0) && (
                  <div className="absolute inset-0 flex items-start justify-center bg-[repeating-linear-gradient(135deg,transparent,transparent_8px,rgb(18_38_58/0.04)_8px,rgb(18_38_58/0.04)_16px)] pt-4">
                    <span className="rounded-full bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                      {blockedDay ? blockedDay.reason : "Closed"}
                    </span>
                  </div>
                )}
                {dayAppointments.map((item) => {
                  const top =
                    (minutesOfDay(item.starts_at) - START_HOUR * 60) * PX_PER_MIN
                  const blockHeight = Math.max(
                    item.service.duration_min * PX_PER_MIN - 2,
                    26
                  )
                  const stale = needsUpdate(item)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelect(item.id)}
                      aria-label={`${formatTime(item.starts_at)}, ${item.patient.full_name}, ${item.service.name}, ${STATUS_LABELS[item.status]}${stale ? ", needs update" : ""}`}
                      className={cn(
                        "absolute inset-x-1 overflow-hidden rounded-lg border-l-4 px-2 py-0.5 text-left text-[0.7rem] ring-1 transition-shadow ring-inset hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                        BLOCK_STYLES[item.status],
                        stale && "ring-2 ring-brand-coral"
                      )}
                      style={{ top, height: blockHeight }}
                    >
                      <p className="truncate leading-tight font-semibold">
                        {item.patient.full_name}
                      </p>
                      {blockHeight >= 30 && (
                        <p className="truncate leading-tight opacity-80">
                          {formatTime(item.starts_at)} · {item.service.name}
                        </p>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
