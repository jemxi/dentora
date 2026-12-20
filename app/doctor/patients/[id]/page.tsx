import type { Metadata } from "next"
import { Suspense } from "react"
import { PatientDetail } from "@/components/doctor/patient-detail"
import { ContentSkeleton } from "@/components/layout/shell-skeleton"

export const instant = false

export const metadata: Metadata = { title: "Patient" }

export default function PatientDetailPage() {
  return (
    <Suspense fallback={<ContentSkeleton />}>
      <PatientDetail />
    </Suspense>
  )
}
