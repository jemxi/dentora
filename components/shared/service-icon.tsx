import {
  Brush,
  ClipboardList,
  Hammer,
  MessagesSquare,
  ScanSearch,
  Smile,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

const ICONS: Record<string, LucideIcon> = {
  "Check-up": ScanSearch,
  Cleaning: Brush,
  Filling: Hammer,
  Extraction: Stethoscope,
  "Braces Adjustment": ClipboardList,
  Whitening: Sparkles,
  Consultation: MessagesSquare,
  Denture: Smile,
}

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Stethoscope
  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700",
        className
      )}
    >
      <Icon className="size-5" aria-hidden />
    </span>
  )
}
