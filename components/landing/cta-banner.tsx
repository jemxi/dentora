import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"

export function CtaBanner() {
  return (
    <section className="px-4 pb-16 sm:px-6 md:pb-24">
      <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-6 overflow-hidden rounded-3xl bg-brand-navy p-8 sm:p-12 md:flex-row md:items-center md:justify-between">
        <div
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand-teal/30 blur-3xl"
          aria-hidden
        />
        <div className="relative space-y-3">
          <Logo variant="icon" size="lg" />
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Ready for a brighter smile?
          </h2>
          <p className="max-w-md text-white/75">
            Create a free account and request your first visit today.
          </p>
        </div>
        <Button asChild size="lg" variant="cta" className="relative">
          <Link href="/signup">
            Book your visit
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </section>
  )
}
