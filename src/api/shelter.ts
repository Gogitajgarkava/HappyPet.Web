import { apiRequest } from './client'
import type {
  AdoptionApplicationResponse,
  AdoptionApplicationStatus,
  AdoptionListingResponse,
  AdoptionListingStatus,
  CreateAdoptionListingRequest,
  PagedResult,
  ReviewAdoptionApplicationRequest,
  ShelterDashboardResponse,
  ShelterProfileResponse,
  UpdateAdoptionListingRequest,
  UpdateShelterProfileRequest,
} from '../types/api'

type QueryValue = string | number | boolean | null | undefined

function toQuery(params: Record<string, QueryValue>) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

export function getMyShelterProfile() {
  return apiRequest<ShelterProfileResponse>('/api/v1/shelters/me')
}

export function upsertMyShelterProfile(payload: UpdateShelterProfileRequest) {
  return apiRequest<ShelterProfileResponse>('/api/v1/shelters/me', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function getMyShelterDashboard() {
  return apiRequest<ShelterDashboardResponse>('/api/v1/shelters/me/dashboard')
}

export function getAdoptionListing(id: number) {
  return apiRequest<AdoptionListingResponse>(`/api/v1/adoptions/listings/${id}`)
}

export interface MyListingFilters {
  status?: AdoptionListingStatus | ''
  page?: number
  pageSize?: number
}

export function getMyAdoptionListings(filters: MyListingFilters = {}) {
  return apiRequest<PagedResult<AdoptionListingResponse>>(
    `/api/v1/adoptions/listings/my${toQuery({
      status: filters.status,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export function createAdoptionListing(payload: CreateAdoptionListingRequest) {
  return apiRequest<AdoptionListingResponse>('/api/v1/adoptions/listings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateAdoptionListing(id: number, payload: UpdateAdoptionListingRequest) {
  return apiRequest<AdoptionListingResponse>(`/api/v1/adoptions/listings/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function pauseAdoptionListing(id: number) {
  return apiRequest<AdoptionListingResponse>(`/api/v1/adoptions/listings/${id}/pause`, {
    method: 'POST',
  })
}

export function resumeAdoptionListing(id: number) {
  return apiRequest<AdoptionListingResponse>(`/api/v1/adoptions/listings/${id}/resume`, {
    method: 'POST',
  })
}

export function withdrawAdoptionListing(id: number) {
  return apiRequest<AdoptionListingResponse>(`/api/v1/adoptions/listings/${id}/withdraw`, {
    method: 'POST',
  })
}

export interface ApplicationFilters {
  status?: AdoptionApplicationStatus | ''
  page?: number
  pageSize?: number
}

export function getListingApplications(listingId: number, filters: ApplicationFilters = {}) {
  return apiRequest<PagedResult<AdoptionApplicationResponse>>(
    `/api/v1/adoptions/listings/${listingId}/applications${toQuery({
      status: filters.status,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export function approveApplication(id: number, payload: ReviewAdoptionApplicationRequest = {}) {
  return apiRequest<AdoptionApplicationResponse>(
    `/api/v1/adoptions/applications/${id}/approve`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
}

export function rejectApplication(id: number, payload: ReviewAdoptionApplicationRequest = {}) {
  return apiRequest<AdoptionApplicationResponse>(
    `/api/v1/adoptions/applications/${id}/reject`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
}

export function completeApplication(id: number, payload: ReviewAdoptionApplicationRequest = {}) {
  return apiRequest<AdoptionApplicationResponse>(
    `/api/v1/adoptions/applications/${id}/complete`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
}
