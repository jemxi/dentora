import type { Appointment, AppointmentStatus, Profile, Service, VisitNote } from "@/types"
import type { Database } from "@/lib/data/mock/database"
import {
  addDaysToKey,
  addMinutesIso,
  combineDateTime,
  todayKey,
  weekdayOfKey,
} from "@/lib/utils/time"

export const DEMO_PASSWORD = "demo1234"
export const DEMO_DOCTOR_EMAIL = "alyssa.reyes@dentora.example"
export const DEMO_PATIENT_EMAIL = "maria.santos@example.com"

const profiles: Profile[] = [
  {
    id: "doc-alyssa",
    role: "doctor",
    full_name: "Dr. Alyssa Reyes",
    phone: "+63 917 555 0100",
    email: DEMO_DOCTOR_EMAIL,
    notes: null,
  },
  {
    id: "pat-maria",
    role: "patient",
    full_name: "Maria Clara Santos",
    phone: "+63 917 555 0142",
    email: DEMO_PATIENT_EMAIL,
    notes: "Sensitive lower molars. Prefers morning appointments.",
  },
  {
    id: "pat-joshua",
    role: "patient",
    full_name: "Joshua Dela Cruz",
    phone: "+63 918 555 0187",
    email: "joshua.delacruz@example.com",
    notes: "Metal braces since March. Monthly adjustments.",
  },
  {
    id: "pat-andrea",
    role: "patient",
    full_name: "Andrea Villanueva",
    phone: "+63 927 555 0123",
    email: "andrea.villanueva@example.com",
    notes: "Allergic to latex.",
  },
]

const services: Service[] = [
  {
    id: "svc-checkup",
    name: "Check-up",
    description: "Full oral exam with a personalized care plan.",
    duration_min: 30,
    price_min: 500,
    price_max: 800,
    active: true,
  },
  {
    id: "svc-cleaning",
    name: "Cleaning",
    description: "Scaling and polishing to remove plaque and stains.",
    duration_min: 45,
    price_min: 1000,
    price_max: 2000,
    active: true,
  },
  {
    id: "svc-filling",
    name: "Filling",
    description: "Tooth-colored composite restoration for cavities.",
    duration_min: 60,
    price_min: 1500,
    price_max: 3500,
    active: true,
  },
  {
    id: "svc-extraction",
    name: "Extraction",
    description: "Gentle removal of damaged or impacted teeth.",
    duration_min: 45,
    price_min: 1500,
    price_max: 5000,
    active: true,
  },
  {
    id: "svc-braces",
    name: "Braces Adjustment",
    description: "Routine wire and bracket adjustment for orthodontic patients.",
    duration_min: 30,
    price_min: 1500,
    price_max: 2500,
    active: true,
  },
  {
    id: "svc-whitening",
    name: "Whitening",
    description: "In-clinic whitening for a brighter, even smile.",
    duration_min: 90,
    price_min: 8000,
    price_max: 15000,
    active: true,
  },
  {
    id: "svc-consultation",
    name: "Consultation",
    description: "Talk through concerns, treatment options and costs.",
    duration_min: 30,
    price_min: 500,
    price_max: 500,
    active: true,
  },
  {
    id: "svc-denture",
    name: "Denture",
    description: "Fitting and adjustment of partial or full dentures.",
    duration_min: 60,
    price_min: 5000,
    price_max: 25000,
    active: true,
  },
]

const CLINIC_WEEKDAYS = [1, 2, 3, 4, 5, 6]

function clinicDay(offset: number, today: string): string {
  let key = today
  if (offset >= 0) {
    while (!CLINIC_WEEKDAYS.includes(weekdayOfKey(key))) key = addDaysToKey(key, 1)
  }
  const step = offset > 0 ? 1 : -1
  let remaining = Math.abs(offset)
  while (remaining > 0) {
    key = addDaysToKey(key, step)
    if (CLINIC_WEEKDAYS.includes(weekdayOfKey(key))) remaining -= 1
  }
  return key
}

export function createSeed(): Database {
  const today = todayKey()
  const day = (offset: number) => clinicDay(offset, today)
  const duration = (serviceId: string) =>
    services.find((service) => service.id === serviceId)?.duration_min ?? 30

  const appointments: Appointment[] = []
  const visitNotes: VisitNote[] = []

  const add = (
    id: string,
    patientId: string,
    serviceId: string,
    dayKey: string,
    time: string,
    status: AppointmentStatus,
    extras: {
      notes?: string
      rescheduledFrom?: string
      visitNote?: [string, string | null]
    } = {}
  ) => {
    const startsAt = combineDateTime(dayKey, time)
    appointments.push({
      id,
      patient_id: patientId,
      service_id: serviceId,
      starts_at: startsAt,
      ends_at: addMinutesIso(startsAt, duration(serviceId)),
      status,
      notes: extras.notes ?? null,
      rescheduled_from: extras.rescheduledFrom ?? null,
      created_at: combineDateTime(addDaysToKey(dayKey, -7), "10:00"),
    })
    if (extras.visitNote) {
      visitNotes.push({
        id: `note-${id}`,
        appointment_id: id,
        notes: extras.visitNote[0],
        next_visit_suggestion: extras.visitNote[1],
      })
    }
  }

  add("apt-01", "pat-maria", "svc-checkup", day(-96), "09:30", "done", {
    visitNote: [
      "No cavities found. Mild gum inflammation on lower left.",
      "Cleaning in 6–8 weeks",
    ],
  })
  add("apt-02", "pat-maria", "svc-cleaning", day(-48), "10:00", "done", {
    visitNote: [
      "Scaling and polishing done. Advised soft-bristle brush.",
      "Cleaning in 6 months",
    ],
  })
  add("apt-03", "pat-maria", "svc-whitening", day(-18), "11:00", "cancelled", {
    notes: "Will rebook after the holidays.",
  })
  add("apt-04", "pat-maria", "svc-cleaning", day(2), "10:00", "approved", {
    rescheduledFrom: combineDateTime(day(1), "09:00"),
  })
  add("apt-05", "pat-maria", "svc-consultation", day(4), "11:00", "pending", {
    notes: "Asking about clear aligners.",
  })

  add("apt-06", "pat-joshua", "svc-braces", day(-75), "10:30", "done", {
    visitNote: [
      "Upper archwire changed to 0.016 NiTi. Patient tolerating well.",
      "Adjustment in 4 weeks",
    ],
  })
  add("apt-07", "pat-joshua", "svc-braces", day(-50), "10:30", "done", {
    visitNote: [
      "Power chain placed on upper arch to close spacing.",
      "Adjustment in 4 weeks",
    ],
  })
  add("apt-08", "pat-joshua", "svc-braces", day(-25), "11:00", "done", {
    visitNote: [
      "Lower archwire upgraded. Reminded to avoid hard candy.",
      "Adjustment in 4 weeks",
    ],
  })
  add("apt-09", "pat-joshua", "svc-braces", day(0), "11:30", "approved")

  add("apt-10", "pat-andrea", "svc-filling", day(-40), "11:00", "done", {
    visitNote: ["Composite filling on #36. Bite adjusted.", "Check-up in 6 months"],
  })
  add("apt-11", "pat-andrea", "svc-checkup", day(-9), "09:00", "no_show")
  add("apt-12", "pat-andrea", "svc-checkup", day(-1), "11:00", "approved")
  add("apt-13", "pat-andrea", "svc-extraction", day(1), "09:00", "pending", {
    notes: "Wisdom tooth pain on the lower right.",
  })
  add("apt-14", "pat-joshua", "svc-whitening", day(3), "10:30", "pending")

  return {
    profiles: structuredClone(profiles),
    credentials: profiles.map((profile) => ({
      user_id: profile.id,
      email: profile.email,
      password: DEMO_PASSWORD,
    })),
    services: structuredClone(services),
    availability_rules: [1, 2, 3, 4, 5, 6].map((weekday) => ({
      id: `rule-${weekday}`,
      weekday,
      start_time: "09:00",
      end_time: weekday === 6 ? "13:00" : "17:00",
      slot_minutes: 30,
    })),
    blocked_dates: [
      { id: "block-1", date: day(5), reason: "Dental convention" },
      { id: "block-2", date: day(11), reason: "Clinic maintenance" },
    ],
    clinic_status: {
      id: "clinic",
      status: "in_clinic",
      note: null,
      updated_at: new Date().toISOString(),
    },
    appointments,
    visit_notes: visitNotes,
  }
}
