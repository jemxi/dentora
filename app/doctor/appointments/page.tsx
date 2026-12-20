import type { Metadata } from "next"
import { Suspense } from "react"
import { AppointmentsCalendar } from "@/components/doctor/appointments-calendar"
import { ContentSkeleton } from "@/components/layout/shell-skeleton"

export const instant = false

export const metadata: Metadata = { title: "Appointments" }

export default function DoctorAppointmentsPage() {
  return (
    <Suspense fallback={<ContentSkeleton />}>
      <AppointmentsCalendar />
    </Suspense>
  )
}
