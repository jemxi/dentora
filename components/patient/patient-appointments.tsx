"use client"

import Link from "next/link"
import { useCallback } from "react"
import { CalendarCheck, CalendarPlus, History } from "lucide-react"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { ACTIVE_STATUSES } from "@/lib/utils/scheduling"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCurrentUser } from "@/components/auth/auth-provider"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { ListSkeleton } from "@/components/layout/shell-skeleton"
import { PatientAppointmentCard } from "@/components/patient/appointment-card"
import { PatientAppointmentActions } from "@/components/patient/appointment-actions"

export function PatientAppointments() {
  const user = useCurrentUser()
  const query = useQuery(
    useCallback(() => data.appointments.list({ patientId: user.id }), [user.id])
  )

  const upcoming =
    query.status === "success"
      ? query.data.filter((item) => ACTIVE_STATUSES.includes(item.status))
      : []
  const history =
    query.status === "success"
      ? query.data.filter((item) => !ACTIVE_STATUSES.includes(item.status)).reverse()
      : []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        description="Track requests, reschedule visits and review past treatments."
        actions={
          <Button asChild>
            <Link href="/patient/book">
              <CalendarPlus aria-hidden />
              New booking
            </Link>
          </Button>
        }
      />
      <Tabs defaultValue="upcoming" className="gap-4">
        <TabsList className="w-full sm:w-80">
          <TabsTrigger value="upcoming">
            Upcoming{query.status === "success" && ` (${upcoming.length})`}
          </TabsTrigger>
          <TabsTrigger value="history">
            History{query.status === "success" && ` (${history.length})`}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="space-y-3">
          {query.status === "loading" ? (
            <ListSkeleton />
          ) : query.status === "error" ? (
            <p className="text-sm text-destructive">Could not load your appointments.</p>
          ) : upcoming.length ? (
            upcoming.map((appointment) => (
              <PatientAppointmentCard
                key={appointment.id}
                appointment={appointment}
                actions={<PatientAppointmentActions appointment={appointment} />}
              />
            ))
          ) : (
            <EmptyState
              icon={CalendarCheck}
              title="Nothing scheduled"
              description="Book a visit and it will show up here."
              action={
                <Button asChild variant="soft">
                  <Link href="/patient/book">Book an appointment</Link>
                </Button>
              }
            />
          )}
        </TabsContent>
        <TabsContent value="history" className="space-y-3">
          {query.status === "loading" ? (
            <ListSkeleton />
          ) : history.length ? (
            history.map((appointment) => (
              <PatientAppointmentCard key={appointment.id} appointment={appointment} />
            ))
          ) : (
            <EmptyState
              icon={History}
              title="No history yet"
              description="Completed, cancelled and missed visits will appear here."
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
