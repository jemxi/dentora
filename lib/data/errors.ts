export class DataError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "DataError"
  }
}

export function errorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
) {
  return error instanceof Error && error.message ? error.message : fallback
}
