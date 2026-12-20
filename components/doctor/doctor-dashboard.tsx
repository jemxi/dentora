"use client"

import Link from "next/link"
import { useCallback } from "react"
import {
  AlertTriangle,
  CalendarCheck2,
  CalendarDays,
  ChevronRight,
  Inbox,
  UsersRound,
  type LucideIcon,
} from "lucide-react"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { needsUpdate } from "@/lib/utils/scheduling"
import { dateKey, formatInClinic, todayKey } from "@/lib/utils/time"
import { Skeleton } from "@/components/ui/skeleton"
import { useCurrentUser } from "@/components/auth/auth-provider"
import { EmptyState } from "@/components/shared/empty-state"
import { ListSkeleton } from "@/components/layout/shell-skeleton"
import { AppointmentRow } from "@/components/doctor/appointment-row"
import { ClinicStatusControl } from "@/components/doctor/clinic-status-control"
import { useNow } from "@/hooks/use-now"

function StatCard({
  label,
  value,
  icon: Icon,
  href,
  tone = "teal",
}: {
  label: string
  value: number | null
  icon: LucideIcon
  href?: string
  tone?: "teal" | "coral" | "navy"
}) {
  const tones = {
    teal: "bg-teal-50 text-teal-700",
    coral: "bg-coral-50 text-coral-700",
    navy: "bg-navy-50 text-navy-900",
  }
  const body = (
    <>
      <span
        className={`flex size-10 items-center justify-center rounded-xl ${tones[tone]}`}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        {value === null ? (
          <Skeleton className="h-8 w-10" />
        ) : (
          <p className="text-3xl font-bold text-brand-navy">{value}</p>
        )}
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </>
  )
  const className =
    "flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6 transition-shadow"
  return href ? (
    <Link href={href} className={`${className} hover:shadow-lift`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  )
}

export function DoctorDashboard() {
  const user = useCurrentUser()
  const appointments = useQuery(useCallback(() => data.appointments.list(), []))
  const patients = useQuery(useCallback(() => data.profiles.listPatients(), []))

  const now = useNow()
  const today = todayKey()
  const list = appointments.status === "success" ? appointments.data : null
  const todays = list?.filter(
    (item) => dateKey(item.starts_at) === today && item.status !== "cancelled"
  )
  const pendingCount = list?.filter((item) => item.status === "pending").length ?? null
  const stale = list?.filter(
    (item) => needsUpdate(item, now) && dateKey(item.starts_at) !== today
  )
  const weekEnd = now + 7 * 24 * 60 * 60 * 1000
  const thisWeek =
    list?.filter(
      (item) =>
        item.status === "approved" &&
        Date.parse(item.starts_at) >= now &&
        Date.parse(item.starts_at) <= weekEnd
    ).length ?? null

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground" suppressHydrationWarning>
          {formatInClinic(new Date(), "EEEE, MMMM d")}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
          Welcome back, Dr. {user.full_name.split(" ").at(-1)}
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Today's visits"
          value={todays?.length ?? null}
          icon={CalendarDays}
        />
        <StatCard
          label="Pending requests"
          value={pendingCount}
          icon={Inbox}
          href="/doctor/requests"
          tone={pendingCount ? "coral" : "teal"}
        />
        <StatCard
          label="Approved this week"
          value={thisWeek}
          icon={CalendarCheck2}
          href="/doctor/appointments"
        />
        <StatCard
          label="Patients"
          value={patients.status === "success" ? patients.data.length : null}
          icon={UsersRound}
          href="/doctor/patients"
          tone="navy"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="today-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="today-heading" className="text-lg font-semibold text-brand-navy">
              Today&apos;s schedule
            </h2>
            <Link
              href="/doctor/appointments"
              className="inline-flex items-center gap-0.5 rounded text-sm font-semibold text-primary hover:underline"
            >
              Calendar
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          </div>
          {!todays ? (
            <ListSkeleton />
          ) : todays.length ? (
            todays.map((item) => <AppointmentRow key={item.id} appointment={item} />)
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="No visits today"
              description="Enjoy the breather, or check upcoming requests."
            />
          )}
        </section>
        <div className="space-y-6">
          <ClinicStatusControl />
          {stale && stale.length > 0 && (
            <section
              aria-labelledby="stale-heading"
              className="space-y-3 rounded-2xl bg-coral-50 p-5 ring-1 ring-coral-100"
            >
              <h2
                id="stale-heading"
                className="flex items-center gap-2 font-semibold text-coral-700"
              >
                <AlertTriangle className="size-4" aria-hidden />
                {stale.length} past {stale.length === 1 ? "visit needs" : "visits need"}{" "}
                an update
              </h2>
              <ul className="space-y-2 text-sm">
                {stale.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span className="font-medium text-brand-navy">
                      {item.patient.full_name}
                    </span>
                    <span className="text-muted-foreground">
                      {formatInClinic(item.starts_at, "MMM d, h:mm a")}
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                href="/doctor/appointments?view=list"
                className="inline-flex items-center gap-0.5 rounded text-sm font-semibold text-coral-700 hover:underline"
              >
                Review in list
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
