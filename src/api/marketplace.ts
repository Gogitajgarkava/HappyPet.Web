import type {
  CompleteMarketplaceListingRequest,
  CompleteMarketplaceListingResponse,
  CreateMarketplaceListingRequest,
  ListingType,
  MarketplaceListingPhotoResponse,
  MarketplaceListingResponse,
  PagedResult,
  PetSpecies,
  UpdateMarketplaceListingRequest,
} from '../types/api'
import { apiRequest } from './client'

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

export interface MarketplaceFilters {
  species?: PetSpecies | ''
  listingType?: ListingType | ''
  city?: string
  minPrice?: number | null
  maxPrice?: number | null
  search?: string
  page?: number
  pageSize?: number
}

export function getMarketplaceListings(filters: MarketplaceFilters = {}) {
  return apiRequest<PagedResult<MarketplaceListingResponse>>(
    `/api/v1/marketplace/listings${toQuery({
      species: filters.species,
      listingType: filters.listingType,
      city: filters.city,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      search: filters.search,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export function getMarketplaceListing(id: number) {
  return apiRequest<MarketplaceListingResponse>(`/api/v1/marketplace/listings/${id}`)
}

export function getMyMarketplaceListings(page = 1, pageSize = 20) {
  return apiRequest<PagedResult<MarketplaceListingResponse>>(
    `/api/v1/marketplace/my?page=${page}&pageSize=${pageSize}`,
  )
}

export function createMarketplaceListing(payload: CreateMarketplaceListingRequest) {
  return apiRequest<MarketplaceListingResponse>('/api/v1/marketplace/listings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateMarketplaceListing(id: number, payload: UpdateMarketplaceListingRequest) {
  return apiRequest<MarketplaceListingResponse>(`/api/v1/marketplace/listings/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function withdrawMarketplaceListing(id: number) {
  return apiRequest<void>(`/api/v1/marketplace/listings/${id}`, { method: 'DELETE' })
}

export function completeMarketplaceListing(
  id: number,
  payload: CompleteMarketplaceListingRequest,
) {
  return apiRequest<CompleteMarketplaceListingResponse>(
    `/api/v1/marketplace/listings/${id}/complete`,
    { method: 'POST', body: JSON.stringify(payload) },
  )
}

export function addMarketplaceListingPhoto(id: number, file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return apiRequest<MarketplaceListingPhotoResponse>(`/api/v1/marketplace/listings/${id}/photos`, {
    method: 'POST',
    body: formData,
  })
}

export function setPrimaryMarketplaceListingPhoto(id: number, photoId: number) {
  return apiRequest<MarketplaceListingPhotoResponse>(
    `/api/v1/marketplace/listings/${id}/photos/${photoId}/primary`,
    { method: 'PUT' },
  )
}

export function deleteMarketplaceListingPhoto(id: number, photoId: number) {
  return apiRequest<void>(`/api/v1/marketplace/listings/${id}/photos/${photoId}`, {
    method: 'DELETE',
  })
}
