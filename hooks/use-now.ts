"use client"

import { useSyncExternalStore } from "react"

const TICK_MS = 30_000

let now = Date.now()

function subscribe(onChange: () => void) {
  now = Date.now()
  const id = window.setInterval(() => {
    now = Date.now()
    onChange()
  }, TICK_MS)
  return () => window.clearInterval(id)
}

export function useNow() {
  return useSyncExternalStore(
    subscribe,
    () => now,
    () => 0
  )
}
