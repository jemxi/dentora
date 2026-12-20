export type Role = "patient" | "doctor"

export type AppointmentStatus = "pending" | "approved" | "done" | "cancelled" | "no_show"

export type ClinicStatusValue = "in_clinic" | "out" | "on_leave"

export interface Profile {
  id: string
  role: Role
  full_name: string
  phone: string
  email: string
  notes: string | null
}

export interface Service {
  id: string
  name: string
  description: string
  duration_min: number
  price_min: number
  price_max: number
  active: boolean
}

export interface AvailabilityRule {
  id: string
  weekday: number
  start_time: string
  end_time: string
  slot_minutes: number
}

export interface BlockedDate {
  id: string
  date: string
  reason: string
}

export interface ClinicStatus {
  id: string
  status: ClinicStatusValue
  note: string | null
  updated_at: string
}

export interface Appointment {
  id: string
  patient_id: string
  service_id: string
  starts_at: string
  ends_at: string
  status: AppointmentStatus
  notes: string | null
  rescheduled_from: string | null
  created_at: string
}

export interface VisitNote {
  id: string
  appointment_id: string
  notes: string
  next_visit_suggestion: string | null
}

export interface AppointmentDetails extends Appointment {
  patient: Profile
  service: Service
  visit_note: VisitNote | null
}

export interface Session {
  user: Profile
}
