import Link from "next/link"
import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { siteConfig } from "@/lib/site/config"
import { Logo } from "@/components/brand/logo"

export function SiteFooter() {
  return (
    <footer className="bg-brand-navy text-white/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo tone="light" />
          <p className="max-w-sm text-sm leading-relaxed text-white/70">
            {siteConfig.clinicName} makes booking a dental visit as easy as sending a
            message.
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white">Visit us</h2>
          <ul className="space-y-2.5 text-sm">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-mint" aria-hidden />
              {siteConfig.address}
            </li>
            <li className="flex gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-brand-mint" aria-hidden />
              {siteConfig.hours}
            </li>
          </ul>
        </div>
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white">Contact</h2>
          <ul className="space-y-2.5 text-sm">
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-brand-mint" aria-hidden />
              {siteConfig.phone}
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-brand-mint" aria-hidden />
              {siteConfig.email}
            </li>
            <li>
              <Link
                href="/login"
                className="underline-offset-4 hover:text-white hover:underline"
              >
                Patient & doctor login
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-white/60 sm:px-6">
          Dentora is a portfolio concept. The clinic, doctor, patients and testimonials
          are fictional.
        </p>
      </div>
    </footer>
  )
}
