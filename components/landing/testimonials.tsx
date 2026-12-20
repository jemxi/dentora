import { Quote, Star } from "lucide-react"
import { initials } from "@/lib/utils/format"

const TESTIMONIALS = [
  {
    name: "Bea Manalo",
    detail: "Cleaning patient",
    quote:
      "I booked during my lunch break and got approved before I even got back to my desk. No more waiting on hold.",
  },
  {
    name: "Paolo Garcia",
    detail: "Braces patient",
    quote:
      "Monthly adjustments are so much easier now. I can see my visit history and Dr. Reyes' notes in one place.",
  },
  {
    name: "Liza Fernandez",
    detail: "First-time patient",
    quote:
      "The live status is genius. I knew the doctor was in before I left the house. The whole clinic is so welcoming.",
  },
]

export function Testimonials() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-teal-50/60 py-16 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <p className="text-sm font-semibold tracking-wide text-teal-700 uppercase">
            Testimonials
          </p>
          <h2
            id="testimonials-heading"
            className="text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl"
          >
            Patients love the easy booking
          </h2>
        </div>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <li key={item.name}>
              <figure className="flex h-full flex-col gap-5 rounded-2xl bg-card p-6 shadow-soft ring-1 ring-brand-navy/6">
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5" role="img" aria-label="Rated 5 out of 5">
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        className="size-4 fill-amber-400 text-amber-400"
                        aria-hidden
                      />
                    ))}
                  </div>
                  <Quote className="size-6 text-brand-mint" aria-hidden />
                </div>
                <blockquote className="flex-1 leading-relaxed text-brand-navy">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-brand-mint/50 text-sm font-semibold text-brand-navy">
                    {initials(item.name)}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-brand-navy">
                      {item.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {item.detail}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
