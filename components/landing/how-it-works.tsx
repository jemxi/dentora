import { CalendarSearch, CircleCheckBig, ListChecks } from "lucide-react"

const STEPS = [
  {
    icon: ListChecks,
    title: "Choose a service",
    body: "From a quick check-up to a braces adjustment, each service shows its duration and price range.",
  },
  {
    icon: CalendarSearch,
    title: "Pick an open time",
    body: "Only real, available slots appear. Closed days, blocked dates and taken times are filtered out.",
  },
  {
    icon: CircleCheckBig,
    title: "Get confirmed",
    body: "Dr. Reyes reviews your request and approves it. Track every visit from your dashboard.",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <p className="text-sm font-semibold tracking-wide text-teal-700 uppercase">
            How it works
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
            Three steps to a healthier smile
          </h2>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }, index) => (
            <li
              key={title}
              className="relative rounded-2xl bg-card p-6 shadow-soft ring-1 ring-brand-navy/6"
            >
              <span
                className="absolute top-6 right-6 text-5xl font-extrabold text-teal-50"
                aria-hidden
              >
                {index + 1}
              </span>
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-mint/40 text-teal-800">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-brand-navy">
                <span className="sr-only">Step {index + 1}: </span>
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
