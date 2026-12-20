import type { Metadata } from "next"
import { DoctorShell } from "@/components/doctor/doctor-shell"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function DoctorLayout({ children }: LayoutProps<"/doctor">) {
  return <DoctorShell>{children}</DoctorShell>
}
