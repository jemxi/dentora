import type { Appointment, AppointmentDetails, AppointmentStatus, Profile } from "@/types"
import type { Database } from "@/lib/data/mock/database"
import type { AppointmentFilters, DataRepository } from "@/lib/data/types"
import { DataError } from "@/lib/data/errors"
import { readDb, resetDb, writeDb } from "@/lib/data/mock/store"
import { ACTIVE_STATUSES, validateSlot, type BusySlot } from "@/lib/utils/scheduling"
import { addMinutesIso } from "@/lib/utils/time"

const LATENCY_MS = 180

function delay<T>(value: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(structuredClone(value()))
      } catch (error) {
        reject(error)
      }
    }, LATENCY_MS)
  })
}

function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`
}

function requireItem<T>(item: T | undefined, label: string): T {
  if (!item) throw new DataError(`${label} not found.`)
  return item
}

function withDetails(db: Database, appointment: Appointment): AppointmentDetails {
  return {
    ...appointment,
    patient: requireItem(
      db.profiles.find((profile) => profile.id === appointment.patient_id),
      "Patient"
    ),
    service: requireItem(
      db.services.find((service) => service.id === appointment.service_id),
      "Service"
    ),
    visit_note:
      db.visit_notes.find((note) => note.appointment_id === appointment.id) ?? null,
  }
}

function busySlots(db: Database): BusySlot[] {
  return db.appointments
    .filter((appointment) => ACTIVE_STATUSES.includes(appointment.status))
    .map(({ id, starts_at, ends_at }) => ({ id, starts_at, ends_at }))
}

function assertBookable(
  db: Database,
  startsAt: string,
  endsAt: string,
  excludeId?: string
) {
  const problem = validateSlot({
    startsAt,
    endsAt,
    rules: db.availability_rules,
    blockedDates: db.blocked_dates,
    busy: busySlots(db),
    excludeAppointmentId: excludeId,
  })
  if (problem) throw new DataError(problem)
}

function matches(appointment: Appointment, filters: AppointmentFilters) {
  if (filters.patientId && appointment.patient_id !== filters.patientId) return false
  if (filters.statuses && !filters.statuses.includes(appointment.status)) return false
  if (filters.from && appointment.ends_at <= filters.from) return false
  if (filters.to && appointment.starts_at >= filters.to) return false
  return true
}

const ALLOWED_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  pending: ["approved", "cancelled"],
  approved: ["done", "no_show", "cancelled"],
  done: [],
  cancelled: [],
  no_show: [],
}

export const mockRepository: DataRepository = {
  profiles: {
    get: (id) =>
      delay(() => readDb().profiles.find((profile) => profile.id === id) ?? null),
    getDoctor: () =>
      delay(() => readDb().profiles.find((profile) => profile.role === "doctor") ?? null),
    listPatients: () =>
      delay(() =>
        readDb()
          .profiles.filter((profile) => profile.role === "patient")
          .sort((a, b) => a.full_name.localeCompare(b.full_name))
      ),
    update: (id, patch) =>
      delay(() =>
        writeDb((db) => {
          const profile = requireItem(
            db.profiles.find((item) => item.id === id),
            "Profile"
          )
          if (patch.email) {
            const email = patch.email.toLowerCase()
            const taken = db.profiles.some(
              (item) => item.id !== id && item.email === email
            )
            if (taken)
              throw new DataError("That email is already used by another account.")
            const credential = db.credentials.find((item) => item.user_id === id)
            if (credential) credential.email = email
            patch = { ...patch, email }
          }
          Object.assign(profile, patch)
          return profile
        })
      ),
  },

  services: {
    list: (options) =>
      delay(() =>
        readDb().services.filter((service) => options?.includeInactive || service.active)
      ),
    get: (id) =>
      delay(() => readDb().services.find((service) => service.id === id) ?? null),
    create: (input) =>
      delay(() =>
        writeDb((db) => {
          const service = { id: newId("svc"), ...input }
          db.services.push(service)
          return service
        })
      ),
    update: (id, patch) =>
      delay(() =>
        writeDb((db) => {
          const service = requireItem(
            db.services.find((item) => item.id === id),
            "Service"
          )
          Object.assign(service, patch)
          return service
        })
      ),
  },

  availability: {
    listRules: () =>
      delay(() =>
        [...readDb().availability_rules].sort(
          (a, b) => a.weekday - b.weekday || a.start_time.localeCompare(b.start_time)
        )
      ),
    replaceRules: (rules) =>
      delay(() =>
        writeDb((db) => {
          db.availability_rules = rules.map((rule) => ({ id: newId("rule"), ...rule }))
          return db.availability_rules
        })
      ),
    listBlockedDates: () =>
      delay(() =>
        [...readDb().blocked_dates].sort((a, b) => a.date.localeCompare(b.date))
      ),
    addBlockedDate: (input) =>
      delay(() =>
        writeDb((db) => {
          if (db.blocked_dates.some((item) => item.date === input.date)) {
            throw new DataError("That date is already blocked.")
          }
          const blocked = { id: newId("block"), ...input }
          db.blocked_dates.push(blocked)
          return blocked
        })
      ),
    removeBlockedDate: (id) =>
      delay(() =>
        writeDb((db) => {
          db.blocked_dates = db.blocked_dates.filter((item) => item.id !== id)
        })
      ),
  },

  clinicStatus: {
    get: () => delay(() => readDb().clinic_status),
    update: (status, note = null) =>
      delay(() =>
        writeDb((db) => {
          db.clinic_status = {
            ...db.clinic_status,
            status,
            note,
            updated_at: new Date().toISOString(),
          }
          return db.clinic_status
        })
      ),
  },

  appointments: {
    list: (filters = {}) =>
      delay(() => {
        const db = readDb()
        return db.appointments
          .filter((appointment) => matches(appointment, filters))
          .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
          .map((appointment) => withDetails(db, appointment))
      }),
    get: (id) =>
      delay(() => {
        const db = readDb()
        const appointment = db.appointments.find((item) => item.id === id)
        return appointment ? withDetails(db, appointment) : null
      }),
    listBusySlots: (from, to) =>
      delay(() =>
        busySlots(readDb()).filter((slot) => slot.ends_at > from && slot.starts_at < to)
      ),
    create: (input) =>
      delay(() =>
        writeDb((db) => {
          const service = requireItem(
            db.services.find((item) => item.id === input.service_id && item.active),
            "Service"
          )
          const patient: Profile = requireItem(
            db.profiles.find(
              (item) => item.id === input.patient_id && item.role === "patient"
            ),
            "Patient"
          )
          const endsAt = addMinutesIso(input.starts_at, service.duration_min)
          assertBookable(db, input.starts_at, endsAt)
          const appointment: Appointment = {
            id: newId("apt"),
            patient_id: patient.id,
            service_id: service.id,
            starts_at: input.starts_at,
            ends_at: endsAt,
            status: input.status ?? "pending",
            notes: input.notes?.trim() || null,
            rescheduled_from: null,
            created_at: new Date().toISOString(),
          }
          db.appointments.push(appointment)
          return appointment
        })
      ),
    reschedule: (id, startsAt, { by }) =>
      delay(() =>
        writeDb((db) => {
          const appointment = requireItem(
            db.appointments.find((item) => item.id === id),
            "Appointment"
          )
          if (!ACTIVE_STATUSES.includes(appointment.status)) {
            throw new DataError(
              "Only pending or approved appointments can be rescheduled."
            )
          }
          const service = requireItem(
            db.services.find((item) => item.id === appointment.service_id),
            "Service"
          )
          const endsAt = addMinutesIso(startsAt, service.duration_min)
          assertBookable(db, startsAt, endsAt, appointment.id)
          appointment.rescheduled_from = appointment.starts_at
          appointment.starts_at = startsAt
          appointment.ends_at = endsAt
          appointment.status = by === "doctor" ? "approved" : "pending"
          return appointment
        })
      ),
    updateStatus: (id, status) =>
      delay(() =>
        writeDb((db) => {
          const appointment = requireItem(
            db.appointments.find((item) => item.id === id),
            "Appointment"
          )
          if (!ALLOWED_TRANSITIONS[appointment.status].includes(status)) {
            throw new DataError(
              `A ${appointment.status.replace("_", "-")} appointment cannot be marked ${status.replace("_", "-")}.`
            )
          }
          appointment.status = status
          return appointment
        })
      ),
  },

  visitNotes: {
    save: (appointmentId, input) =>
      delay(() =>
        writeDb((db) => {
          const existing = db.visit_notes.find(
            (note) => note.appointment_id === appointmentId
          )
          const values = {
            notes: input.notes.trim(),
            next_visit_suggestion: input.next_visit_suggestion?.trim() || null,
          }
          if (existing) {
            Object.assign(existing, values)
            return existing
          }
          const note = { id: newId("note"), appointment_id: appointmentId, ...values }
          db.visit_notes.push(note)
          return note
        })
      ),
  },

  resetDemoData: () => delay(() => resetDb()),
}
