type Listener = () => void

const listeners = new Set<Listener>()
let version = 1

export function subscribeToData(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getDataVersion() {
  return version
}

export function notifyDataChanged() {
  version += 1
  listeners.forEach((listener) => listener())
}
