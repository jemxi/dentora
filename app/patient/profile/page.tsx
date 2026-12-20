import type { Metadata } from "next"
import { ProfileForm } from "@/components/patient/profile-form"

export const instant = false

export const metadata: Metadata = { title: "Profile" }

export default function PatientProfilePage() {
  return <ProfileForm />
}
