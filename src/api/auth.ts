import type { CreateUserRequest, LoginResponse, UserResponse } from '../types/api'
import { apiRequest } from './client'

export function login(email: string, password: string) {
  return apiRequest<LoginResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
    retryOnUnauthorized: false,
  })
}

export function register(payload: CreateUserRequest) {
  return apiRequest<UserResponse>('/api/v1/user/add-user', {
    method: 'POST',
    body: JSON.stringify(payload),
    retryOnUnauthorized: false,
  })
}

export function verifyEmail(email: string, code: string) {
  return apiRequest<void>('/api/v1/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
    retryOnUnauthorized: false,
  })
}

export function resendVerification(email: string) {
  return apiRequest<void>('/api/v1/auth/resend-verification', {
    method: 'POST',
    body: JSON.stringify({ email }),
    retryOnUnauthorized: false,
  })
}

export function forgotPassword(email: string) {
  return apiRequest<void>('/api/v1/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
    retryOnUnauthorized: false,
  })
}

export function resetPassword(email: string, code: string, newPassword: string) {
  return apiRequest<void>('/api/v1/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, code, newPassword }),
    retryOnUnauthorized: false,
  })
}

export function logout() {
  return apiRequest<void>('/api/v1/auth/logout', {
    method: 'POST',
    retryOnUnauthorized: false,
  })
}

export function logoutAll() {
  return apiRequest<void>('/api/v1/auth/logout-all', {
    method: 'POST',
    retryOnUnauthorized: false,
  })
}
