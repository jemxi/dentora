import Link from "next/link"
import { ArrowRight, CalendarCheck2, Clock3, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ClinicStatusCard } from "@/components/shared/clinic-status"

const HIGHLIGHTS = [
  { icon: Clock3, label: "Book in under 2 minutes" },
  { icon: CalendarCheck2, label: "Real-time open slots" },
  { icon: ShieldCheck, label: "No double bookings" },
]

const PREVIEW_SLOTS = ["9:00 AM", "9:30 AM", "10:00 AM", "1:30 PM", "2:00 PM", "3:30 PM"]

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-32 -right-32 size-[28rem] rounded-full bg-brand-mint/30 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-40 -left-24 size-96 rounded-full bg-teal-100/60 blur-3xl"
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-7">
          <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-teal-800 shadow-soft ring-1 ring-teal-100">
            <span className="size-1.5 rounded-full bg-brand-teal" aria-hidden />
            Dentora Dental Clinic · Quezon City
          </p>
          <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight text-balance text-brand-navy sm:text-5xl lg:text-6xl">
            Your next dental visit, booked in minutes.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            See when Dr. Alyssa Reyes is in, pick a service and an open time, and get
            confirmed without a single phone call.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/patient/book">
                Book an appointment
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/#services">Explore services</Link>
            </Button>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 pt-2">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm font-medium text-brand-navy"
              >
                <Icon className="size-4 text-teal-700" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="space-y-4 rounded-[2rem] bg-white/70 p-4 shadow-lift ring-1 ring-brand-navy/5 backdrop-blur sm:p-5">
            <ClinicStatusCard />
            <div
              className="rounded-2xl bg-card p-5 shadow-soft ring-1 ring-brand-navy/6"
              aria-hidden
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-brand-navy">Pick a time</p>
                <p className="text-xs text-muted-foreground">Cleaning · 45 min</p>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {PREVIEW_SLOTS.map((slot, index) => (
                  <span
                    key={slot}
                    className={
                      index === 2
                        ? "flex h-10 items-center justify-center rounded-xl bg-primary text-xs font-semibold text-white"
                        : index === 4
                          ? "flex h-10 items-center justify-center rounded-xl bg-muted text-xs font-semibold text-muted-foreground line-through"
                          : "flex h-10 items-center justify-center rounded-xl text-xs font-semibold text-brand-navy ring-1 ring-border"
                    }
                  >
                    {slot}
                  </span>
                ))}
              </div>
            </div>
            <div
              className="flex items-center gap-3 rounded-2xl bg-brand-navy p-4 text-white"
              aria-hidden
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-mint text-brand-navy">
                <CalendarCheck2 className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Request approved</p>
                <p className="text-xs text-white/70">See you Wednesday at 10:00 AM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
