import type { Metadata } from "next"
import { RequestsList } from "@/components/doctor/requests-list"

export const instant = false

export const metadata: Metadata = { title: "Requests" }

export default function RequestsPage() {
  return <RequestsList />
}
