import type { Metadata } from "next"
import { DoctorDashboard } from "@/components/doctor/doctor-dashboard"

export const instant = false

export const metadata: Metadata = { title: "Doctor dashboard" }

export default function DoctorHomePage() {
  return <DoctorDashboard />
}
