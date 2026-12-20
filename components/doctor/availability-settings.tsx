"use client"

import { useCallback } from "react"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/shared/page-header"
import { WeeklyScheduleEditor } from "@/components/doctor/weekly-schedule-editor"
import { BlockedDatesManager } from "@/components/doctor/blocked-dates-manager"

export function AvailabilitySettings() {
  const rules = useQuery(useCallback(() => data.availability.listRules(), []))
  const blocked = useQuery(useCallback(() => data.availability.listBlockedDates(), []))
  const appointments = useQuery(
    useCallback(() => data.appointments.list({ statuses: ["pending", "approved"] }), [])
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Availability"
        description="Control when patients can book. Changes apply to new bookings right away."
      />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        {rules.status === "success" ? (
          <WeeklyScheduleEditor
            key={rules.data.map((rule) => rule.id).join()}
            rules={rules.data}
          />
        ) : (
          <Skeleton className="h-[480px] rounded-2xl" />
        )}
        {blocked.status === "success" && appointments.status === "success" ? (
          <BlockedDatesManager
            blockedDates={blocked.data}
            appointments={appointments.data}
          />
        ) : (
          <Skeleton className="h-80 rounded-2xl" />
        )}
      </div>
    </div>
  )
}
