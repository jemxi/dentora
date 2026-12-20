import type { Metadata } from "next"
import { PatientShell } from "@/components/patient/patient-shell"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function PatientLayout({ children }: LayoutProps<"/patient">) {
  return <PatientShell>{children}</PatientShell>
}
