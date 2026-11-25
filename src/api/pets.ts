import type { PagedResult, PetResponse } from '../types/api'
import { apiRequest } from './client'

export function getPetsByOwner(ownerId: number, page = 1, pageSize = 20) {
  return apiRequest<PagedResult<PetResponse>>(
    `/api/v1/pet/owner/${ownerId}?page=${page}&pageSize=${pageSize}`,
  )
}
