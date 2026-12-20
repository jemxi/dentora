import Link from "next/link"
import { CalendarCheck2, ShieldCheck, Smile } from "lucide-react"
import { Logo } from "@/components/brand/logo"

const POINTS = [
  { icon: CalendarCheck2, text: "Real-time availability, no phone tag" },
  { icon: ShieldCheck, text: "Your visit history in one secure place" },
  { icon: Smile, text: "Friendly reminders for your next check-up" },
]

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-brand-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-brand-teal/30 blur-3xl"
          aria-hidden
        />
        <Logo href="/" tone="light" />
        <div className="relative space-y-8">
          <h2 className="max-w-md text-4xl leading-tight font-bold tracking-tight">
            Dental care that fits your schedule.
          </h2>
          <ul className="space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/85">
                <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-brand-mint">
                  <Icon className="size-5" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-white/60">
          Portfolio concept · fictional clinic and sample data
        </p>
      </aside>
      <main className="flex flex-col px-4 py-8 sm:px-8">
        <div className="lg:hidden">
          <Logo href="/" size="sm" />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {children}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          <Link href="/" className="underline-offset-4 hover:underline">
            Back to home
          </Link>
        </p>
      </main>
    </div>
  )
}
