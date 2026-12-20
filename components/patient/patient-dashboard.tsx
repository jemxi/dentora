"use client"

import Link from "next/link"
import { useCallback } from "react"
import { CalendarHeart, CalendarPlus, ChevronRight, NotebookPen } from "lucide-react"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { firstName } from "@/lib/utils/format"
import { ACTIVE_STATUSES } from "@/lib/utils/scheduling"
import { formatDate, nowInClinic } from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ClinicStatusCard } from "@/components/shared/clinic-status"
import { EmptyState } from "@/components/shared/empty-state"
import { PatientAppointmentCard } from "@/components/patient/appointment-card"
import { PatientAppointmentActions } from "@/components/patient/appointment-actions"
import { useCurrentUser } from "@/components/auth/auth-provider"
import { useNow } from "@/hooks/use-now"

function greeting(hour: number) {
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

export function PatientDashboard() {
  const user = useCurrentUser()
  const appointments = useQuery(
    useCallback(() => data.appointments.list({ patientId: user.id }), [user.id])
  )

  const now = useNow()
  const upcoming =
    appointments.status === "success"
      ? appointments.data.filter(
          (item) =>
            ACTIVE_STATUSES.includes(item.status) && Date.parse(item.ends_at) >= now
        )
      : []
  const next = upcoming[0]
  const lastVisit =
    appointments.status === "success"
      ? appointments.data.filter((item) => item.status === "done").at(-1)
      : undefined

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p
            className="text-sm font-medium text-muted-foreground"
            suppressHydrationWarning
          >
            {greeting(nowInClinic().getHours())},
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
            {firstName(user.full_name)} 👋
          </h1>
        </div>
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link href="/patient/book">
            <CalendarPlus aria-hidden />
            Book an appointment
          </Link>
        </Button>
      </div>

      <ClinicStatusCard />

      <section aria-labelledby="next-appointment" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="next-appointment" className="text-lg font-semibold text-brand-navy">
            Next appointment
          </h2>
          <Link
            href="/patient/appointments"
            className="inline-flex items-center gap-0.5 rounded-md text-sm font-semibold text-primary hover:underline"
          >
            View all
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>
        {appointments.status === "loading" ? (
          <Skeleton className="h-36 rounded-2xl" />
        ) : appointments.status === "error" ? (
          <p className="text-sm text-destructive">Could not load your appointments.</p>
        ) : next ? (
          <PatientAppointmentCard
            appointment={next}
            actions={<PatientAppointmentActions appointment={next} />}
          />
        ) : (
          <EmptyState
            icon={CalendarHeart}
            title="No upcoming appointments"
            description="It's a great time to schedule your next check-up."
            action={
              <Button asChild variant="soft">
                <Link href="/patient/book">Book now</Link>
              </Button>
            }
          />
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6">
          <p className="text-sm text-muted-foreground">Upcoming visits</p>
          {appointments.status === "success" ? (
            <p className="mt-1 text-3xl font-bold text-brand-navy">{upcoming.length}</p>
          ) : (
            <Skeleton className="mt-2 h-8 w-12" />
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            {upcoming.filter((item) => item.status === "pending").length} awaiting
            approval
          </p>
        </div>
        <div className="rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <NotebookPen className="size-4" aria-hidden />
            Last visit
          </p>
          {appointments.status !== "success" ? (
            <Skeleton className="mt-2 h-10 w-full" />
          ) : lastVisit ? (
            <>
              <p className="mt-1 font-semibold text-brand-navy">
                {lastVisit.service.name} · {formatDate(lastVisit.starts_at)}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                {lastVisit.visit_note?.next_visit_suggestion
                  ? `Suggested next visit: ${lastVisit.visit_note.next_visit_suggestion}`
                  : (lastVisit.visit_note?.notes ?? "No notes recorded.")}
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">No completed visits yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
