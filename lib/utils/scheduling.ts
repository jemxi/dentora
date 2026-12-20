import type {
  Appointment,
  AppointmentStatus,
  AvailabilityRule,
  BlockedDate,
} from "@/types"
import {
  addDaysToKey,
  addMinutesIso,
  combineDateTime,
  dateKey,
  minutesOfDay,
  minutesToTime,
  timeToMinutes,
  todayKey,
  weekdayOfKey,
} from "@/lib/utils/time"

export const ACTIVE_STATUSES: AppointmentStatus[] = ["pending", "approved"]
export const BOOKING_WINDOW_DAYS = 60

export type BusySlot = Pick<Appointment, "id" | "starts_at" | "ends_at">

export type DayAvailability =
  | { open: true; rules: AvailabilityRule[] }
  | {
      open: false
      reason: "past" | "closed" | "blocked" | "beyond_window"
      label: string
    }

export interface Slot {
  time: string
  starts_at: string
  ends_at: string
  available: boolean
}

export function isActive(status: AppointmentStatus): boolean {
  return ACTIVE_STATUSES.includes(status)
}

export function needsUpdate(
  appointment: Pick<Appointment, "status" | "ends_at">,
  now = Date.now()
) {
  return isActive(appointment.status) && Date.parse(appointment.ends_at) < now
}

export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
) {
  return Date.parse(aStart) < Date.parse(bEnd) && Date.parse(bStart) < Date.parse(aEnd)
}

export function findConflict(
  busy: BusySlot[],
  startsAt: string,
  endsAt: string,
  excludeId?: string
): BusySlot | undefined {
  return busy.find(
    (slot) =>
      slot.id !== excludeId &&
      rangesOverlap(slot.starts_at, slot.ends_at, startsAt, endsAt)
  )
}

export function getDayAvailability(
  key: string,
  rules: AvailabilityRule[],
  blockedDates: BlockedDate[],
  today = todayKey()
): DayAvailability {
  if (key < today) return { open: false, reason: "past", label: "Past date" }
  if (key > addDaysToKey(today, BOOKING_WINDOW_DAYS)) {
    return { open: false, reason: "beyond_window", label: "Not yet open for booking" }
  }
  const blocked = blockedDates.find((item) => item.date === key)
  if (blocked) return { open: false, reason: "blocked", label: blocked.reason }
  const dayRules = rules
    .filter((rule) => rule.weekday === weekdayOfKey(key))
    .sort((a, b) => a.start_time.localeCompare(b.start_time))
  if (dayRules.length === 0)
    return { open: false, reason: "closed", label: "Clinic closed" }
  return { open: true, rules: dayRules }
}

export function getSlotsForDay(params: {
  dateKey: string
  durationMin: number
  rules: AvailabilityRule[]
  blockedDates: BlockedDate[]
  busy: BusySlot[]
  excludeAppointmentId?: string
  now?: number
}): Slot[] {
  const { durationMin, busy, excludeAppointmentId, now = Date.now() } = params
  const day = getDayAvailability(params.dateKey, params.rules, params.blockedDates)
  if (!day.open) return []

  const slots: Slot[] = []
  for (const rule of day.rules) {
    const end = timeToMinutes(rule.end_time)
    for (
      let start = timeToMinutes(rule.start_time);
      start + durationMin <= end;
      start += rule.slot_minutes
    ) {
      const time = minutesToTime(start)
      const startsAt = combineDateTime(params.dateKey, time)
      if (Date.parse(startsAt) <= now) continue
      const endsAt = addMinutesIso(startsAt, durationMin)
      slots.push({
        time,
        starts_at: startsAt,
        ends_at: endsAt,
        available: !findConflict(busy, startsAt, endsAt, excludeAppointmentId),
      })
    }
  }
  return slots
}

export function validateSlot(params: {
  startsAt: string
  endsAt: string
  rules: AvailabilityRule[]
  blockedDates: BlockedDate[]
  busy: BusySlot[]
  excludeAppointmentId?: string
  now?: number
}): string | null {
  const { startsAt, endsAt, now = Date.now() } = params
  if (Date.parse(startsAt) <= now)
    return "That time has already passed. Please choose a future slot."

  const key = dateKey(startsAt)
  if (dateKey(endsAt) !== key) return "Appointments must start and end on the same day."

  const day = getDayAvailability(key, params.rules, params.blockedDates)
  if (!day.open) {
    return day.reason === "blocked"
      ? `The clinic is closed on that date (${day.label}).`
      : day.reason === "beyond_window"
        ? "That date is not open for booking yet."
        : "The clinic is closed on that day."
  }

  const startMinutes = minutesOfDay(startsAt)
  const endMinutes = minutesOfDay(endsAt)
  const withinHours = day.rules.some(
    (rule) =>
      startMinutes >= timeToMinutes(rule.start_time) &&
      endMinutes <= timeToMinutes(rule.end_time)
  )
  if (!withinHours) return "That time is outside the doctor's available hours."

  if (findConflict(params.busy, startsAt, endsAt, params.excludeAppointmentId)) {
    return "That time slot was just taken. Please pick another time."
  }
  return null
}
