"use client"

import { useState, useTransition, type ReactNode } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { AppointmentDetails } from "@/types"
import { data, errorMessage } from "@/lib/data"
import { formatDateTime } from "@/lib/utils/time"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function MarkDoneDialog({
  appointment,
  trigger,
}: {
  appointment: AppointmentDetails
  trigger: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState("")
  const [next, setNext] = useState("")
  const [pending, startTransition] = useTransition()

  function submit() {
    startTransition(async () => {
      try {
        await data.appointments.updateStatus(appointment.id, "done")
        if (notes.trim()) {
          await data.visitNotes.save(appointment.id, {
            notes,
            next_visit_suggestion: next,
          })
        }
        toast.success("Marked as done", {
          description: `${appointment.patient.full_name} · ${appointment.service.name}`,
        })
        setNotes("")
        setNext("")
        setOpen(false)
      } catch (error) {
        toast.error("Could not update appointment", { description: errorMessage(error) })
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={(value) => !pending && setOpen(value)}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Complete visit</DialogTitle>
          <DialogDescription>
            {appointment.service.name} with {appointment.patient.full_name},{" "}
            {formatDateTime(appointment.starts_at)}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor={`visit-notes-${appointment.id}`}>
              Visit notes (optional)
            </Label>
            <Textarea
              id={`visit-notes-${appointment.id}`}
              rows={4}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Treatment done, findings, home-care advice…"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`next-visit-${appointment.id}`}>
              Next visit suggestion (optional)
            </Label>
            <Input
              id={`next-visit-${appointment.id}`}
              value={next}
              onChange={(event) => setNext(event.target.value)}
              placeholder="e.g. Adjustment in 4 weeks"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            Mark as done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
