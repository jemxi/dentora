import type { Metadata } from "next"
import { PatientAppointments } from "@/components/patient/patient-appointments"

export const instant = false

export const metadata: Metadata = { title: "My appointments" }

export default function PatientAppointmentsPage() {
  return <PatientAppointments />
}
