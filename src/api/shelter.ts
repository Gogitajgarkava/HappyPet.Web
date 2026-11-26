import { apiRequest } from './client'
import type {
  AdoptionApplicationResponse,
  AdoptionApplicationStatus,
  AdoptionListingResponse,
  AdoptionListingStatus,
  CreateAdoptionApplicationRequest,
  CreateAdoptionListingRequest,
  PagedResult,
  PetSpecies,
  ReviewAdoptionApplicationRequest,
  ShelterDashboardResponse,
  ShelterProfileResponse,
  ShelterSummaryResponse,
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

export interface ShelterFilters {
  search?: string
  city?: string
  page?: number
  pageSize?: number
}

export function getShelters(filters: ShelterFilters = {}) {
  return apiRequest<PagedResult<ShelterSummaryResponse>>(
    `/api/v1/shelters${toQuery({
      search: filters.search,
      city: filters.city,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export function getShelter(id: number) {
  return apiRequest<ShelterProfileResponse>(`/api/v1/shelters/${id}`)
}

export interface PublicAdoptionFilters {
  species?: PetSpecies | ''
  city?: string
  search?: string
  shelterId?: number | null
  page?: number
  pageSize?: number
}

export function getAdoptionListings(filters: PublicAdoptionFilters = {}) {
  return apiRequest<PagedResult<AdoptionListingResponse>>(
    `/api/v1/adoptions/listings${toQuery({
      species: filters.species,
      city: filters.city,
      search: filters.search,
      shelterId: filters.shelterId,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export function applyToAdoptionListing(id: number, payload: CreateAdoptionApplicationRequest) {
  return apiRequest<AdoptionApplicationResponse>(`/api/v1/adoptions/listings/${id}/applications`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getMyApplications(page = 1, pageSize = 20) {
  return apiRequest<PagedResult<AdoptionApplicationResponse>>(
    `/api/v1/adoptions/applications/my?page=${page}&pageSize=${pageSize}`,
  )
}

export function withdrawApplication(id: number) {
  return apiRequest<AdoptionApplicationResponse>(`/api/v1/adoptions/applications/${id}/withdraw`, {
    method: 'POST',
  })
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
