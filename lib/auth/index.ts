import type { AuthClient } from "@/lib/auth/types"
import { mockAuth } from "@/lib/auth/mock"

export const auth: AuthClient = mockAuth

export { HOME_BY_ROLE, ROLE_COOKIE, isRole } from "@/lib/auth/constants"
export type { AuthClient, SignUpInput } from "@/lib/auth/types"
