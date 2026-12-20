import type { Metadata } from "next"
import { ServicesManager } from "@/components/doctor/services-manager"

export const instant = false

export const metadata: Metadata = { title: "Services" }

export default function ServicesPage() {
  return <ServicesManager />
}
