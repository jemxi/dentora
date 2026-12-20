import type {
  Appointment,
  AvailabilityRule,
  BlockedDate,
  ClinicStatus,
  Profile,
  Service,
  VisitNote,
} from "@/types"

export interface Credential {
  user_id: string
  email: string
  password: string
}

export interface Database {
  profiles: Profile[]
  credentials: Credential[]
  services: Service[]
  availability_rules: AvailabilityRule[]
  blocked_dates: BlockedDate[]
  clinic_status: ClinicStatus
  appointments: Appointment[]
  visit_notes: VisitNote[]
}
