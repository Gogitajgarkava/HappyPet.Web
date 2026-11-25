import type { UpdateUserRequest, UserResponse } from '../types/api'
import { apiRequest } from './client'

export function getUserById(id: number) {
  return apiRequest<UserResponse>(`/api/v1/user/${id}`)
}

export function getUserByEmail(email: string) {
  return apiRequest<UserResponse>(`/api/v1/user/${encodeURIComponent(email)}`)
}

export function updateUser(id: number, payload: UpdateUserRequest) {
  return apiRequest<UserResponse>(`/api/v1/user/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}
