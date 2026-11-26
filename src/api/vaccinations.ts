import type {
  CreateVaccinationRequest,
  PagedResult,
  UpdateVaccinationRequest,
  VaccinationImportResult,
  VaccinationReminderResponse,
  VaccinationResponse,
} from '../types/api'
import { apiRequest } from './client'

export function getVaccinations(petId: number) {
  return apiRequest<VaccinationResponse[]>(`/api/v1/pet/${petId}/vaccinations`)
}

export function createVaccination(petId: number, payload: CreateVaccinationRequest) {
  return apiRequest<VaccinationResponse>(`/api/v1/pet/${petId}/vaccinations`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateVaccination(
  petId: number,
  vaccinationId: number,
  payload: UpdateVaccinationRequest,
) {
  return apiRequest<VaccinationResponse>(
    `/api/v1/pet/${petId}/vaccinations/${vaccinationId}`,
    { method: 'PUT', body: JSON.stringify(payload) },
  )
}

export function deleteVaccination(petId: number, vaccinationId: number) {
  return apiRequest<void>(`/api/v1/pet/${petId}/vaccinations/${vaccinationId}`, {
    method: 'DELETE',
  })
}

export function importVaccinationsFromAirs(petId: number) {
  return apiRequest<VaccinationImportResult>(`/api/v1/pet/${petId}/vaccinations/import-airs`, {
    method: 'POST',
  })
}

export function getDueVaccinations(daysAhead = 30) {
  return apiRequest<VaccinationResponse[]>(
    `/api/v1/pet/vaccinations/due?daysAhead=${daysAhead}`,
  )
}

export function getPetReminders(petId: number, page = 1, pageSize = 20) {
  return apiRequest<PagedResult<VaccinationReminderResponse>>(
    `/api/v1/pet/${petId}/reminders?page=${page}&pageSize=${pageSize}`,
  )
}

export function getMyReminders(page = 1, pageSize = 20) {
  return apiRequest<PagedResult<VaccinationReminderResponse>>(
    `/api/v1/reminders?page=${page}&pageSize=${pageSize}`,
  )
}
