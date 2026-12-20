import { Clock, MapPin } from "lucide-react"
import { siteConfig } from "@/lib/site/config"
import { ClinicStatusCard } from "@/components/shared/clinic-status"

export function LiveStatus() {
  return (
    <section aria-labelledby="live-status-heading" className="py-12">
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 sm:px-6 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-2">
          <p className="text-sm font-semibold tracking-wide text-teal-700 uppercase">
            Live status
          </p>
          <h2
            id="live-status-heading"
            className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl"
          >
            Know before you go
          </h2>
          <p className="text-muted-foreground">
            The doctor updates her status from the clinic, so you always know if
            she&apos;s in.
          </p>
        </div>
        <div className="space-y-3">
          <ClinicStatusCard />
          <div className="grid gap-3 sm:grid-cols-2">
            <p className="flex items-start gap-2.5 rounded-2xl bg-card p-4 text-sm text-brand-navy shadow-soft ring-1 ring-brand-navy/6">
              <Clock className="mt-0.5 size-4 shrink-0 text-teal-700" aria-hidden />
              {siteConfig.hours}
            </p>
            <p className="flex items-start gap-2.5 rounded-2xl bg-card p-4 text-sm text-brand-navy shadow-soft ring-1 ring-brand-navy/6">
              <MapPin className="mt-0.5 size-4 shrink-0 text-teal-700" aria-hidden />
              {siteConfig.address}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
