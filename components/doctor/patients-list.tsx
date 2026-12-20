"use client"

import Link from "next/link"
import { useCallback, useDeferredValue, useState } from "react"
import { ChevronRight, Search, UsersRound } from "lucide-react"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { initials } from "@/lib/utils/format"
import { ACTIVE_STATUSES } from "@/lib/utils/scheduling"
import { formatDate } from "@/lib/utils/time"
import { Input } from "@/components/ui/input"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { ListSkeleton } from "@/components/layout/shell-skeleton"

export function PatientsList() {
  const [search, setSearch] = useState("")
  const term = useDeferredValue(search.trim().toLowerCase())
  const query = useQuery(
    useCallback(
      () =>
        Promise.all([data.profiles.listPatients(), data.appointments.list()]).then(
          ([patients, appointments]) =>
            patients.map((patient) => {
              const own = appointments.filter((item) => item.patient_id === patient.id)
              const now = Date.now()
              return {
                patient,
                visits: own.filter((item) => item.status === "done").length,
                lastVisit: own.filter((item) => item.status === "done").at(-1)?.starts_at,
                nextVisit: own.find(
                  (item) =>
                    ACTIVE_STATUSES.includes(item.status) &&
                    Date.parse(item.starts_at) > now
                )?.starts_at,
              }
            })
        ),
      []
    )
  )

  const rows =
    query.status === "success"
      ? query.data.filter(({ patient }) =>
          [patient.full_name, patient.email, patient.phone].some((value) =>
            value.toLowerCase().includes(term)
          )
        )
      : []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patients"
        description="Search patients and open their visit history."
      />
      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, email or phone"
          aria-label="Search patients"
          className="pl-9"
        />
      </div>
      {query.status === "loading" ? (
        <ListSkeleton />
      ) : rows.length ? (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card shadow-soft ring-1 ring-brand-navy/6">
          {rows.map(({ patient, visits, lastVisit, nextVisit }) => (
            <li key={patient.id}>
              <Link
                href={`/doctor/patients/${patient.id}`}
                className="flex items-center gap-4 p-4 transition-colors hover:bg-teal-50/50 focus-visible:-outline-offset-2"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-mint/50 text-sm font-semibold text-brand-navy">
                  {initials(patient.full_name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-brand-navy">
                    {patient.full_name}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {patient.phone} · {patient.email}
                  </span>
                </span>
                <span className="hidden text-right text-sm md:block">
                  <span className="block text-brand-navy">
                    {visits} {visits === 1 ? "visit" : "visits"}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {nextVisit
                      ? `Next: ${formatDate(nextVisit)}`
                      : lastVisit
                        ? `Last: ${formatDate(lastVisit)}`
                        : "No visits yet"}
                  </span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={UsersRound}
          title={search ? "No patients match your search" : "No patients yet"}
          description={
            search ? "Try a different name, email or phone number." : undefined
          }
        />
      )}
    </div>
  )
}
