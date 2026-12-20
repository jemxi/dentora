"use client"

import { useRouter } from "next/navigation"
import { LogOut, RotateCcw, UserRound } from "lucide-react"
import { toast } from "sonner"
import type { Profile } from "@/types"
import { auth } from "@/lib/auth"
import { data } from "@/lib/data"
import { initials } from "@/lib/utils/format"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function UserMenu({ user, profileHref }: { user: Profile; profileHref?: string }) {
  const router = useRouter()

  async function signOut() {
    await auth.signOut()
    toast.success("Signed out")
    router.replace("/login")
  }

  async function resetDemo() {
    await data.resetDemoData()
    toast.success("Demo data reset", {
      description: "Sample appointments were restored.",
    })
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label="Open account menu"
        >
          <Avatar className="size-9">
            <AvatarFallback className="bg-brand-mint/50 text-sm font-semibold text-brand-navy">
              {initials(user.full_name)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="space-y-0.5">
          <p className="truncate text-sm font-semibold text-brand-navy">
            {user.full_name}
          </p>
          <p className="truncate text-xs font-normal text-muted-foreground">
            {user.email}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {profileHref && (
          <DropdownMenuItem onSelect={() => router.push(profileHref)}>
            <UserRound aria-hidden /> Profile
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={resetDemo}>
          <RotateCcw aria-hidden /> Reset demo data
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>
          <LogOut aria-hidden /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
