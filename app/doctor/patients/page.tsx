import type { Metadata } from "next"
import { PatientsList } from "@/components/doctor/patients-list"

export const instant = false

export const metadata: Metadata = { title: "Patients" }

export default function PatientsPage() {
  return <PatientsList />
}
