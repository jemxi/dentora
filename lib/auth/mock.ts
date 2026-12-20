import type { Profile, Role, Session } from "@/types"
import type { AuthClient } from "@/lib/auth/types"
import { ROLE_COOKIE } from "@/lib/auth/constants"
import { DataError } from "@/lib/data/errors"
import { notifyDataChanged } from "@/lib/data/events"
import { DEMO_DOCTOR_EMAIL, DEMO_PATIENT_EMAIL } from "@/lib/data/mock/seed"
import { readDb, writeDb } from "@/lib/data/mock/store"

const SESSION_KEY = "dentora:session"
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30

function setRoleCookie(role: Role | null) {
  document.cookie = role
    ? `${ROLE_COOKIE}=${role}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`
    : `${ROLE_COOKIE}=; path=/; max-age=0; samesite=lax`
}

function startSession(profile: Profile): Session {
  window.localStorage.setItem(SESSION_KEY, profile.id)
  setRoleCookie(profile.role)
  notifyDataChanged()
  return { user: structuredClone(profile) }
}

function findByEmail(email: string) {
  const db = readDb()
  const normalized = email.trim().toLowerCase()
  const credential = db.credentials.find((item) => item.email === normalized)
  const profile = db.profiles.find((item) => item.id === credential?.user_id)
  return { credential, profile }
}

export const mockAuth: AuthClient = {
  async getSession() {
    const userId = window.localStorage.getItem(SESSION_KEY)
    const profile = userId
      ? readDb().profiles.find((item) => item.id === userId)
      : undefined
    if (!profile) {
      if (userId) window.localStorage.removeItem(SESSION_KEY)
      setRoleCookie(null)
      return null
    }
    setRoleCookie(profile.role)
    return { user: structuredClone(profile) }
  },

  async signIn(email, password) {
    const { credential, profile } = findByEmail(email)
    if (!credential || !profile || credential.password !== password) {
      throw new DataError("Incorrect email or password.")
    }
    return startSession(profile)
  },

  async signUp(input) {
    const email = input.email.trim().toLowerCase()
    if (findByEmail(email).profile) {
      throw new DataError("An account with that email already exists.")
    }
    const profile = writeDb((db) => {
      const created: Profile = {
        id: `pat-${crypto.randomUUID()}`,
        role: "patient",
        full_name: input.full_name.trim(),
        phone: input.phone.trim(),
        email,
        notes: null,
      }
      db.profiles.push(created)
      db.credentials.push({ user_id: created.id, email, password: input.password })
      return created
    })
    return startSession(profile)
  },

  async signInAsDemo(role) {
    const { profile } = findByEmail(
      role === "doctor" ? DEMO_DOCTOR_EMAIL : DEMO_PATIENT_EMAIL
    )
    if (!profile)
      throw new DataError("Demo account is missing. Reset the demo data and try again.")
    return startSession(profile)
  },

  async signOut() {
    window.localStorage.removeItem(SESSION_KEY)
    setRoleCookie(null)
    notifyDataChanged()
  },
}
