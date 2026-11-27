import i18n from './index'
import { ApiError } from '../api/client'

/**
 * The API currently returns its `message` in Georgian only, so we never show
 * it. We translate off the stable `code` field instead and fall back to the
 * HTTP status. See `errors.*` in the locale bundles.
 *
 * If backend localisation is added later (Accept-Language + .resx), the only
 * change needed here is to prefer `error.message` when the response carries a
 * `Content-Language` matching the active UI language.
 */
export function translateApiError(error: unknown): string {
  const t = i18n.t

  if (error instanceof ApiError) {
    // 1. Field-level validation errors are the most specific thing we have.
    //    FluentValidation messages have no code of their own, so these stay
    //    in the language the API produced them in — surfacing one is still
    //    better than a generic "data is invalid".
    const fieldError = firstFieldError(error)
    if (fieldError) return fieldError

    // 2. Known error code.
    if (error.code && i18n.exists(`errors.${error.code}`)) {
      return t(`errors.${error.code}` as 'errors.unknown')
    }

    // 3. HTTP status fallback.
    const statusKey = `errors.http.${error.status}`
    if (i18n.exists(statusKey)) {
      return t(statusKey as 'errors.unknown')
    }

    return t('errors.unknown')
  }

  // fetch() rejects with a TypeError when the server is unreachable.
  if (error instanceof TypeError) {
    return t('errors.network')
  }

  return t('errors.unknown')
}

function firstFieldError(error: ApiError): string | undefined {
  if (!error.fieldErrors) return undefined
  for (const messages of Object.values(error.fieldErrors)) {
    const first = messages?.find((message) => Boolean(message?.trim()))
    if (first) return first
  }
  return undefined
}

/**
 * Field errors keyed by form field name, lowercased to match react-hook-form
 * field names (the API returns PascalCase property names).
 */
export function apiFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || !error.fieldErrors) return {}
  const result: Record<string, string> = {}
  for (const [key, messages] of Object.entries(error.fieldErrors)) {
    const first = messages?.find((message) => Boolean(message?.trim()))
    if (!first) continue
    const field = key.charAt(0).toLowerCase() + key.slice(1)
    result[field] = first
  }
  return result
}
