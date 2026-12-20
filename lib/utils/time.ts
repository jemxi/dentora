import { addDays, addMinutes, format, isBefore, parseISO } from "date-fns"
import { tz, TZDate } from "@date-fns/tz"

export const CLINIC_TIME_ZONE = "Asia/Manila"

const inClinic = { in: tz(CLINIC_TIME_ZONE) }

export function nowInClinic(): TZDate {
  return TZDate.tz(CLINIC_TIME_ZONE)
}

export function toClinicDate(value: string | Date): TZDate {
  const date = typeof value === "string" ? parseISO(value) : value
  return new TZDate(date.getTime(), CLINIC_TIME_ZONE)
}

export function dateKey(value: string | Date): string {
  return format(toClinicDate(value), "yyyy-MM-dd")
}

export function todayKey(): string {
  return dateKey(new Date())
}

export function dateFromKey(key: string): TZDate {
  const [year, month, day] = key.split("-").map(Number)
  return new TZDate(year, month - 1, day, 0, 0, 0, CLINIC_TIME_ZONE)
}

export function addDaysToKey(key: string, days: number): string {
  return format(addDays(dateFromKey(key), days, inClinic), "yyyy-MM-dd")
}

export function weekdayOfKey(key: string): number {
  return dateFromKey(key).getDay()
}

export function combineDateTime(key: string, time: string): string {
  const [year, month, day] = key.split("-").map(Number)
  const [hours, minutes] = time.split(":").map(Number)
  return new TZDate(
    year,
    month - 1,
    day,
    hours,
    minutes,
    0,
    CLINIC_TIME_ZONE
  ).toISOString()
}

export function addMinutesIso(iso: string, minutes: number): string {
  return addMinutes(parseISO(iso), minutes).toISOString()
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

export function minutesToTime(total: number): string {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

export function minutesOfDay(iso: string): number {
  const date = toClinicDate(iso)
  return date.getHours() * 60 + date.getMinutes()
}

export function isPast(iso: string): boolean {
  return isBefore(parseISO(iso), new Date())
}

export function formatInClinic(value: string | Date, pattern: string): string {
  const date = typeof value === "string" ? parseISO(value) : value
  return format(date, pattern, inClinic)
}

export const formatTime = (iso: string) => formatInClinic(iso, "h:mm a")
export const formatDate = (iso: string) => formatInClinic(iso, "EEE, MMM d")
export const formatLongDate = (iso: string) => formatInClinic(iso, "EEEE, MMMM d, yyyy")
export const formatDateTime = (iso: string) => formatInClinic(iso, "EEE, MMM d · h:mm a")

export function formatKey(key: string, pattern: string): string {
  return format(dateFromKey(key), pattern)
}

export function startOfWeekKey(key: string): string {
  return addDaysToKey(key, -weekdayOfKey(key))
}
