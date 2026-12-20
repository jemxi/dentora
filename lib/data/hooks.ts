"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { getDataVersion, subscribeToData } from "@/lib/data/events"

export type QueryState<T> =
  | { status: "loading"; data?: undefined; error?: undefined }
  | { status: "success"; data: T; error?: undefined }
  | { status: "error"; data?: undefined; error: Error }

export function useDataVersion() {
  return useSyncExternalStore(subscribeToData, getDataVersion, () => 0)
}

export function useQuery<T>(fetcher: () => Promise<T>): QueryState<T> {
  const version = useDataVersion()
  const [state, setState] = useState<QueryState<T>>({ status: "loading" })

  useEffect(() => {
    if (version === 0) return
    let active = true
    fetcher().then(
      (data) => {
        if (active) setState({ status: "success", data })
      },
      (error: unknown) => {
        if (active) {
          setState({
            status: "error",
            error: error instanceof Error ? error : new Error("Failed to load data"),
          })
        }
      }
    )
    return () => {
      active = false
    }
  }, [fetcher, version])

  return state
}
