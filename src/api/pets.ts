import type {
  CreatePetRequest,
  LostPetResponse,
  MarkPetDeceasedRequest,
  PagedResult,
  PetPhotoResponse,
  PetResponse,
  PublicPetProfileResponse,
  PublicProfileResponse,
  ReportLostPetRequest,
  UpdatePetRequest,
} from '../types/api'
import { apiRequest, apiRequestBlob } from './client'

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

export function getPetsByOwner(ownerId: number, page = 1, pageSize = 20) {
  return apiRequest<PagedResult<PetResponse>>(
    `/api/v1/pet/owner/${ownerId}?page=${page}&pageSize=${pageSize}`,
  )
}

export function getPet(id: number) {
  return apiRequest<PetResponse>(`/api/v1/pet/${id}`)
}

export function createPet(payload: CreatePetRequest) {
  return apiRequest<PetResponse>('/api/v1/pet/add-pet', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updatePet(id: number, payload: UpdatePetRequest) {
  return apiRequest<PetResponse>(`/api/v1/pet/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deletePet(id: number) {
  return apiRequest<void>(`/api/v1/pet/${id}`, { method: 'DELETE' })
}

export function getPetPhotos(id: number) {
  return apiRequest<PetPhotoResponse[]>(`/api/v1/pet/${id}/photos`)
}

export function addPetPhoto(id: number, file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return apiRequest<PetPhotoResponse>(`/api/v1/pet/${id}/photos`, {
    method: 'POST',
    body: formData,
  })
}

export function setPrimaryPetPhoto(id: number, photoId: number) {
  return apiRequest<PetPhotoResponse>(`/api/v1/pet/${id}/photos/${photoId}/primary`, {
    method: 'PUT',
  })
}

export function deletePetPhoto(id: number, photoId: number) {
  return apiRequest<void>(`/api/v1/pet/${id}/photos/${photoId}`, { method: 'DELETE' })
}

export function getPublicProfileSettings(id: number) {
  return apiRequest<PublicProfileResponse>(`/api/v1/pet/${id}/public-profile`)
}

export function setPublicProfile(id: number, enabled: boolean) {
  return apiRequest<PublicProfileResponse>(`/api/v1/pet/${id}/public-profile`, {
    method: 'PUT',
    body: JSON.stringify({ enabled }),
  })
}

export function getPetQrCode(id: number) {
  return apiRequestBlob(`/api/v1/pet/${id}/qr`)
}

export function reportLostPet(id: number, payload: ReportLostPetRequest) {
  return apiRequest<PetResponse>(`/api/v1/pet/${id}/lost`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function reportFoundPet(id: number) {
  return apiRequest<PetResponse>(`/api/v1/pet/${id}/found`, { method: 'POST' })
}

export interface LostPetFilters {
  latitude?: number | null
  longitude?: number | null
  radiusKm?: number | null
  page?: number
  pageSize?: number
}

export function getLostPets(filters: LostPetFilters = {}) {
  return apiRequest<PagedResult<LostPetResponse>>(
    `/api/v1/pet/lost${toQuery({
      latitude: filters.latitude,
      longitude: filters.longitude,
      radiusKm: filters.radiusKm,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export function getPublicPetProfile(token: string) {
  return apiRequest<PublicPetProfileResponse>(`/api/v1/public/pets/${encodeURIComponent(token)}`)
}

export function markPetDeceased(id: number, payload: MarkPetDeceasedRequest) {
  return apiRequest<PetResponse>(`/api/v1/pet/${id}/deceased`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
