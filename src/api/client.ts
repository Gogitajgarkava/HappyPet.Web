import type { ApiErrorResponse, LoginResponse } from '../types/api'

export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'https://localhost:7149').replace(/\/$/, '')

let accessToken: string | null = null
let refreshPromise: Promise<LoginResponse | null> | null = null
let sessionExpiredHandler: (() => void) | null = null

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly traceId: string
  readonly fieldErrors?: Record<string, string[]>

  constructor(
    status: number,
    code: string,
    message: string,
    traceId = '',
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.traceId = traceId
    this.fieldErrors = fieldErrors
  }
}

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function getAccessToken() {
  return accessToken
}

export function setSessionExpiredHandler(handler: (() => void) | null) {
  sessionExpiredHandler = handler
}

async function parseApiError(response: Response): Promise<ApiError> {
  let body: Partial<ApiErrorResponse> | null = null
  try {
    body = (await response.json()) as Partial<ApiErrorResponse>
  } catch {
    body = null
  }

  // The raw `message` is whatever language the API produced. It is kept for
  // diagnostics only — user-facing text is resolved from `code` by the
  // formatter registered in `setErrorFormatter` (see src/i18n/errors.ts).
  return new ApiError(
    response.status,
    body?.code ?? `HTTP_${response.status}`,
    body?.message ?? '',
    body?.traceId ?? '',
    body?.errors,
  )
}

interface RequestOptions extends RequestInit {
  retryOnUnauthorized?: boolean
}

function buildHeaders(init: RequestInit): Headers {
  const headers = new Headers(init.headers)
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }
  // The API does not localise responses yet, but sending this now means
  // backend localisation can be switched on without touching the client.
  // `documentElement.lang` is kept in sync by src/i18n/index.ts.
  if (!headers.has('Accept-Language')) {
    const lang = document.documentElement.lang || 'ka'
    headers.set('Accept-Language', lang === 'en' ? 'en, ka;q=0.8' : 'ka, en;q=0.8')
  }
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return headers
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { retryOnUnauthorized = true, ...init } = options
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: buildHeaders(init),
    credentials: 'include',
  })

  if (response.status === 401 && retryOnUnauthorized && !path.includes('/api/v1/auth/')) {
    const session = await refreshSession()
    if (session) {
      return apiRequest<T>(path, { ...options, retryOnUnauthorized: false })
    }
    setAccessToken(null)
    sessionExpiredHandler?.()
  }

  if (!response.ok) {
    throw await parseApiError(response)
  }

  if (response.status === 204 || response.status === 205) {
    return undefined as T
  }

  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export async function apiRequestBlob(
  path: string,
  options: RequestOptions = {},
): Promise<Blob> {
  const { retryOnUnauthorized = true, ...init } = options
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: buildHeaders(init),
    credentials: 'include',
  })

  if (response.status === 401 && retryOnUnauthorized && !path.includes('/api/v1/auth/')) {
    const session = await refreshSession()
    if (session) {
      return apiRequestBlob(path, { ...options, retryOnUnauthorized: false })
    }
    setAccessToken(null)
    sessionExpiredHandler?.()
  }

  if (!response.ok) {
    throw await parseApiError(response)
  }

  return response.blob()
}

export async function refreshSession(): Promise<LoginResponse | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        })
        if (!response.ok) {
          return null
        }
        const session = (await response.json()) as LoginResponse
        setAccessToken(session.accessToken)
        return session
      } catch {
        return null
      } finally {
        refreshPromise = null
      }
    })()
  }
  return refreshPromise
}

type ErrorFormatter = (error: unknown) => string

function defaultErrorFormatter(error: unknown): string {
  if (error instanceof ApiError) {
    const first = error.fieldErrors
      ? Object.values(error.fieldErrors).flat().find(Boolean)
      : undefined
    return first ?? error.message ?? ''
  }
  return error instanceof Error ? error.message : ''
}

let errorFormatter: ErrorFormatter = defaultErrorFormatter

/**
 * Lets the i18n layer own user-facing error text without this module having
 * to depend on it (which would be a circular import, since the translator
 * needs `ApiError`). Called once from the app entry point.
 */
export function setErrorFormatter(formatter: ErrorFormatter) {
  errorFormatter = formatter
}

export function getErrorMessage(error: unknown): string {
  return errorFormatter(error)
}
