import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo variant="icon" size="lg" />
      <div className="space-y-2">
        <p className="text-sm font-semibold text-teal-700">404</p>
        <h1 className="text-3xl font-bold tracking-tight text-brand-navy">
          Page not found
        </h1>
        <p className="max-w-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Back to home</Link>
      </Button>
    </main>
  )
}
