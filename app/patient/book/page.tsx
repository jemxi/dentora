import type { Metadata } from "next"
import { BookingWizard } from "@/components/patient/booking-wizard"

export const instant = false

export const metadata: Metadata = { title: "Book an appointment" }

export default function BookPage() {
  return <BookingWizard />
}
