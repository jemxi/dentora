import type { Metadata } from "next"
import { AvailabilitySettings } from "@/components/doctor/availability-settings"

export const instant = false

export const metadata: Metadata = { title: "Availability" }

export default function AvailabilityPage() {
  return <AvailabilitySettings />
}
