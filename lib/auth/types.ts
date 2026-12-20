import type { Role, Session } from "@/types"

export interface SignUpInput {
  full_name: string
  email: string
  phone: string
  password: string
}

export interface AuthClient {
  getSession(): Promise<Session | null>
  signIn(email: string, password: string): Promise<Session>
  signUp(input: SignUpInput): Promise<Session>
  signInAsDemo(role: Role): Promise<Session>
  signOut(): Promise<void>
}
