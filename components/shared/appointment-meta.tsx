import { CalendarDays, Clock, History } from "lucide-react"
import type { AppointmentDetails } from "@/types"
import { formatDuration } from "@/lib/utils/format"
import { formatDate, formatDateTime, formatTime } from "@/lib/utils/time"

export function AppointmentWhen({ appointment }: { appointment: AppointmentDetails }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays className="size-4 text-teal-700" aria-hidden />
        {formatDate(appointment.starts_at)}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock className="size-4 text-teal-700" aria-hidden />
        {formatTime(appointment.starts_at)} – {formatTime(appointment.ends_at)}
        <span className="text-xs">
          ({formatDuration(appointment.service.duration_min)})
        </span>
      </span>
    </div>
  )
}

export function RescheduledNote({ from }: { from: string | null }) {
  if (!from) return null
  return (
    <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <History className="size-3.5" aria-hidden />
      Rescheduled from {formatDateTime(from)}
    </p>
  )
}
