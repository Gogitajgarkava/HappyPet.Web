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

const fallbackMessages: Record<number, string> = {
  400: 'მოთხოვნა არასწორია.',
  401: 'სესია ამოიწურა. გაიარე ავტორიზაცია.',
  403: 'წვდომა აკრძალულია.',
  404: 'მონაცემი ვერ მოიძებნა.',
  409: 'მონაცემი უკვე არსებობს.',
  429: 'ძალიან ბევრი მოთხოვნა. სცადე ცოტა ხანში.',
  500: 'სერვერზე შეცდომა მოხდა. სცადე მოგვიანებით.',
  503: 'სერვისი დროებით მიუწვდომელია.',
}

async function parseApiError(response: Response): Promise<ApiError> {
  let body: Partial<ApiErrorResponse> | null = null
  try {
    body = (await response.json()) as Partial<ApiErrorResponse>
  } catch {
    body = null
  }

  return new ApiError(
    response.status,
    body?.code ?? `HTTP_${response.status}`,
    body?.message ?? fallbackMessages[response.status] ?? 'მოთხოვნა ვერ შესრულდა.',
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

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.fieldErrors) {
      const first = Object.values(error.fieldErrors).flat().find(Boolean)
      if (first) return first
    }
    return error.message
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return 'დაფიქსირდა გაურკვეველი შეცდომა.'
}
