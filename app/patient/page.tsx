import type { Metadata } from "next"
import { PatientDashboard } from "@/components/patient/patient-dashboard"

export const instant = false

export const metadata: Metadata = { title: "Dashboard" }

export default function PatientHomePage() {
  return <PatientDashboard />
}
