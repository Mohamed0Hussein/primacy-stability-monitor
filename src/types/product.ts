import { Specification, SubmittedResult } from '../constants/specifications'

export interface ScheduledTest {
  _id?: string
  condition: string
  date: string
  specificationIds?: string[]
}

export interface EditHistoryEntry {
  editedAt: string
  previousValues: Record<string, unknown>
}

// The full product/batch document as the API returns it.
export interface Product {
  _id: string
  productName: string
  dosageForm?: string
  strength?: string
  packType?: string
  size?: string
  conditions?: string[]
  batchType?: string
  batchNumber: string
  batchSize?: string
  apiBatchNumbers?: string
  manufacturingDate?: string
  stabilityDate?: string
  expiryDate?: string
  tests?: ScheduledTest[]
  testsResults?: SubmittedResult[]
  specifications?: Specification[]
  editHistory?: EditHistoryEntry[]
  createdAt?: string
  updatedAt?: string
}
