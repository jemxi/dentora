"use client"

import Link from "next/link"
import { useCallback } from "react"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  CalendarPlus,
  History,
  Mail,
  Phone,
  StickyNote,
  UserX,
} from "lucide-react"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { initials } from "@/lib/utils/format"
import { ACTIVE_STATUSES } from "@/lib/utils/scheduling"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { ContentSkeleton } from "@/components/layout/shell-skeleton"
import { AppointmentRow } from "@/components/doctor/appointment-row"
import { SetNextAppointmentDialog } from "@/components/doctor/set-next-dialog"

export function PatientDetail() {
  const { id } = useParams<{ id: string }>()
  const patient = useQuery(useCallback(() => data.profiles.get(id), [id]))
  const appointments = useQuery(
    useCallback(() => data.appointments.list({ patientId: id }), [id])
  )

  if (patient.status === "loading") return <ContentSkeleton />
  if (patient.status === "error" || !patient.data || patient.data.role !== "patient") {
    return (
      <EmptyState
        icon={UserX}
        title="Patient not found"
        description="This patient may have been removed."
        action={
          <Button asChild variant="soft">
            <Link href="/doctor/patients">Back to patients</Link>
          </Button>
        }
      />
    )
  }

  const profile = patient.data
  const list = appointments.status === "success" ? appointments.data : null
  const upcoming = list?.filter((item) => ACTIVE_STATUSES.includes(item.status)) ?? []
  const history =
    list?.filter((item) => !ACTIVE_STATUSES.includes(item.status)).reverse() ?? []
  const lastDone = history.find((item) => item.status === "done")

  return (
    <div className="space-y-6">
      <Link
        href="/doctor/patients"
        className="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All patients
      </Link>

      <section className="flex flex-col gap-5 rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6 sm:p-6 md:flex-row md:items-start md:justify-between">
        <div className="flex gap-4">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-brand-mint/50 text-xl font-bold text-brand-navy">
            {initials(profile.full_name)}
          </span>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-brand-navy">
              {profile.full_name}
            </h1>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <a
                href={`tel:${profile.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-1.5 hover:text-primary"
              >
                <Phone className="size-4" aria-hidden />
                {profile.phone}
              </a>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 hover:text-primary"
              >
                <Mail className="size-4" aria-hidden />
                {profile.email}
              </a>
            </p>
            {profile.notes && (
              <p className="flex gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
                <StickyNote className="mt-0.5 size-4 shrink-0" aria-hidden />
                {profile.notes}
              </p>
            )}
          </div>
        </div>
        <SetNextAppointmentDialog
          patient={profile}
          defaultServiceId={lastDone?.service_id}
          suggestion={lastDone?.visit_note?.next_visit_suggestion}
          trigger={
            <Button>
              <CalendarPlus aria-hidden />
              Set next appointment
            </Button>
          }
        />
      </section>

      <section aria-labelledby="upcoming-heading" className="space-y-3">
        <h2 id="upcoming-heading" className="text-lg font-semibold text-brand-navy">
          Upcoming
        </h2>
        {!list ? (
          <Skeleton className="h-28 rounded-2xl" />
        ) : upcoming.length ? (
          upcoming.map((item) => (
            <AppointmentRow key={item.id} appointment={item} showDate />
          ))
        ) : (
          <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-brand-navy/6">
            No upcoming appointments.
          </p>
        )}
      </section>

      <section aria-labelledby="history-heading" className="space-y-3">
        <h2 id="history-heading" className="text-lg font-semibold text-brand-navy">
          Visit history
        </h2>
        {!list ? (
          <Skeleton className="h-40 rounded-2xl" />
        ) : history.length ? (
          <ol className="space-y-3">
            {history.map((item) => (
              <li key={item.id}>
                <AppointmentRow appointment={item} showDate />
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState icon={History} title="No past visits yet" />
        )}
      </section>
    </div>
  )
}
