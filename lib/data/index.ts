import type { DataRepository } from "@/lib/data/types"
import { mockRepository } from "@/lib/data/mock/repository"

export const data: DataRepository = mockRepository

export { DataError, errorMessage } from "@/lib/data/errors"
export type * from "@/lib/data/types"
