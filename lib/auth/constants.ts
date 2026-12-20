import type { Role } from "@/types"

export const ROLE_COOKIE = "dentora_role"

export const HOME_BY_ROLE: Record<Role, string> = {
  patient: "/patient",
  doctor: "/doctor",
}

export function isRole(value: string | undefined): value is Role {
  return value === "patient" || value === "doctor"
}
