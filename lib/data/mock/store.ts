import type { Database } from "@/lib/data/mock/database"
import { createSeed } from "@/lib/data/mock/seed"
import { notifyDataChanged } from "@/lib/data/events"

const STORAGE_KEY = "dentora:db:v1"

let cache: Database | null = null

function storage(): Storage | null {
  return typeof window === "undefined" ? null : window.localStorage
}

function load(): Database {
  const raw = storage()?.getItem(STORAGE_KEY)
  if (raw) {
    try {
      return JSON.parse(raw) as Database
    } catch {
      storage()?.removeItem(STORAGE_KEY)
    }
  }
  const seeded = createSeed()
  storage()?.setItem(STORAGE_KEY, JSON.stringify(seeded))
  return seeded
}

export function readDb(): Database {
  if (!cache) cache = load()
  return cache
}

export function writeDb<T>(mutate: (db: Database) => T): T {
  const db = readDb()
  const result = mutate(db)
  storage()?.setItem(STORAGE_KEY, JSON.stringify(db))
  notifyDataChanged()
  return result
}

export function resetDb() {
  cache = createSeed()
  storage()?.setItem(STORAGE_KEY, JSON.stringify(cache))
  notifyDataChanged()
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      cache = null
      notifyDataChanged()
    }
  })
}
