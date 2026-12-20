import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"

const SIZES = {
  sm: { icon: 28, text: "text-lg" },
  md: { icon: 36, text: "text-xl" },
  lg: { icon: 48, text: "text-3xl" },
} as const

interface LogoProps {
  variant?: "full" | "icon"
  tone?: "default" | "light"
  size?: keyof typeof SIZES
  href?: string
  priority?: boolean
  className?: string
}

export function Logo({
  variant = "full",
  tone = "default",
  size = "md",
  href,
  priority,
  className,
}: LogoProps) {
  const { icon, text } = SIZES[size]
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/brand/dentora-icon.png"
        alt={variant === "icon" ? "Dentora" : ""}
        width={icon}
        height={icon}
        priority={priority}
        className="shrink-0"
      />
      {variant === "full" && (
        <span
          className={cn(
            "font-bold tracking-tight",
            text,
            tone === "light" ? "text-white" : "text-brand-navy"
          )}
        >
          Dentora
        </span>
      )}
    </span>
  )

  if (!href) return content
  return (
    <Link
      href={href}
      aria-label="Dentora home"
      className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {content}
    </Link>
  )
}
