import type {
  Appointment,
  AppointmentDetails,
  AppointmentStatus,
  AvailabilityRule,
  BlockedDate,
  ClinicStatus,
  ClinicStatusValue,
  Profile,
  Role,
  Service,
  VisitNote,
} from "@/types"
import type { BusySlot } from "@/lib/utils/scheduling"

export interface AppointmentFilters {
  patientId?: string
  statuses?: AppointmentStatus[]
  from?: string
  to?: string
}

export interface CreateAppointmentInput {
  patient_id: string
  service_id: string
  starts_at: string
  notes?: string | null
  status?: Extract<AppointmentStatus, "pending" | "approved">
}

export type ProfileUpdate = Partial<
  Pick<Profile, "full_name" | "phone" | "email" | "notes">
>

export type ServiceInput = Omit<Service, "id">

export type AvailabilityRuleInput = Omit<AvailabilityRule, "id">

export interface VisitNoteInput {
  notes: string
  next_visit_suggestion?: string | null
}

export interface ProfilesRepository {
  get(id: string): Promise<Profile | null>
  getDoctor(): Promise<Profile | null>
  listPatients(): Promise<Profile[]>
  update(id: string, patch: ProfileUpdate): Promise<Profile>
}

export interface ServicesRepository {
  list(options?: { includeInactive?: boolean }): Promise<Service[]>
  get(id: string): Promise<Service | null>
  create(input: ServiceInput): Promise<Service>
  update(id: string, patch: Partial<ServiceInput>): Promise<Service>
}

export interface AvailabilityRepository {
  listRules(): Promise<AvailabilityRule[]>
  replaceRules(rules: AvailabilityRuleInput[]): Promise<AvailabilityRule[]>
  listBlockedDates(): Promise<BlockedDate[]>
  addBlockedDate(input: Omit<BlockedDate, "id">): Promise<BlockedDate>
  removeBlockedDate(id: string): Promise<void>
}

export interface ClinicStatusRepository {
  get(): Promise<ClinicStatus>
  update(status: ClinicStatusValue, note?: string | null): Promise<ClinicStatus>
}

export interface AppointmentsRepository {
  list(filters?: AppointmentFilters): Promise<AppointmentDetails[]>
  get(id: string): Promise<AppointmentDetails | null>
  listBusySlots(from: string, to: string): Promise<BusySlot[]>
  create(input: CreateAppointmentInput): Promise<Appointment>
  reschedule(id: string, startsAt: string, options: { by: Role }): Promise<Appointment>
  updateStatus(id: string, status: AppointmentStatus): Promise<Appointment>
}

export interface VisitNotesRepository {
  save(appointmentId: string, input: VisitNoteInput): Promise<VisitNote>
}

export interface DataRepository {
  profiles: ProfilesRepository
  services: ServicesRepository
  availability: AvailabilityRepository
  clinicStatus: ClinicStatusRepository
  appointments: AppointmentsRepository
  visitNotes: VisitNotesRepository
  resetDemoData(): Promise<void>
}
