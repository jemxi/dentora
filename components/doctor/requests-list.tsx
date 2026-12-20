"use client"

import { useCallback } from "react"
import { Inbox } from "lucide-react"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { ListSkeleton } from "@/components/layout/shell-skeleton"
import { AppointmentRow } from "@/components/doctor/appointment-row"

export function RequestsList() {
  const query = useQuery(
    useCallback(() => data.appointments.list({ statuses: ["pending"] }), [])
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking requests"
        description={
          query.status === "success"
            ? `${query.data.length} pending ${query.data.length === 1 ? "request" : "requests"}, oldest first.`
            : "Review and respond to new bookings."
        }
      />
      {query.status === "loading" ? (
        <ListSkeleton rows={4} />
      ) : query.status === "error" ? (
        <p className="text-sm text-destructive">Could not load requests.</p>
      ) : query.data.length ? (
        <div className="space-y-3">
          {query.data.map((appointment) => (
            <AppointmentRow key={appointment.id} appointment={appointment} showDate />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Inbox}
          title="You're all caught up"
          description="New booking requests from patients will appear here."
        />
      )}
    </div>
  )
}
