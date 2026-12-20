"use client"

import { useCallback } from "react"
import { Clock } from "lucide-react"
import { data } from "@/lib/data"
import { useQuery } from "@/lib/data/hooks"
import { formatDuration, formatPriceRange } from "@/lib/utils/format"
import { Skeleton } from "@/components/ui/skeleton"
import { ServiceIcon } from "@/components/shared/service-icon"

export function ServicesSection() {
  const services = useQuery(useCallback(() => data.services.list(), []))

  return (
    <section id="services" className="scroll-mt-20 bg-card py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold tracking-wide text-teal-700 uppercase">
            Services
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
            Everything your smile needs, under one roof
          </h2>
          <p className="text-muted-foreground">
            Transparent durations and price ranges, so you know what to expect before you
            book.
          </p>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.status === "success"
            ? services.data.map((service) => (
                <li
                  key={service.id}
                  className="flex flex-col gap-4 rounded-2xl bg-background p-5 ring-1 ring-brand-navy/6 transition-shadow hover:shadow-soft"
                >
                  <ServiceIcon name={service.name} />
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-brand-navy">{service.name}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {service.description}
                    </p>
                  </div>
                  <div className="mt-auto flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="size-3.5" aria-hidden />
                      {formatDuration(service.duration_min)}
                    </span>
                    <span className="font-semibold text-brand-navy">
                      {formatPriceRange(service.price_min, service.price_max)}
                    </span>
                  </div>
                </li>
              ))
            : Array.from({ length: 8 }, (_, index) => (
                <li key={index}>
                  <Skeleton className="h-52 rounded-2xl" />
                </li>
              ))}
        </ul>
      </div>
    </section>
  )
}
