import { currentLocale } from '../../i18n'

const EMPTY = '—'

function toDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: string | number | Date | null | undefined) {
  const date = toDate(value)
  if (!date) return EMPTY
  return new Intl.DateTimeFormat(currentLocale(), {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function formatDateTime(value: string | number | Date | null | undefined) {
  const date = toDate(value)
  if (!date) return EMPTY
  return new Intl.DateTimeFormat(currentLocale(), {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined) return EMPTY
  return new Intl.NumberFormat(currentLocale()).format(value)
}

export function formatMoney(value: number | null | undefined, currency = 'GEL') {
  if (value === null || value === undefined) return EMPTY
  try {
    return new Intl.NumberFormat(currentLocale(), {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(value)
  } catch {
    // Unknown currency code — fall back to a plain amount.
    return `${value.toFixed(2)} ${currency}`
  }
}

/** "3 days ago" / "in 2 months", for due dates and activity timestamps. */
export function formatRelative(value: string | number | Date | null | undefined) {
  const date = toDate(value)
  if (!date) return EMPTY

  const diffMs = date.getTime() - Date.now()
  const formatter = new Intl.RelativeTimeFormat(currentLocale(), { numeric: 'auto' })

  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['year', 365 * 24 * 60 * 60 * 1000],
    ['month', 30 * 24 * 60 * 60 * 1000],
    ['day', 24 * 60 * 60 * 1000],
    ['hour', 60 * 60 * 1000],
    ['minute', 60 * 1000],
  ]

  for (const [unit, ms] of units) {
    if (Math.abs(diffMs) >= ms) {
      return formatter.format(Math.round(diffMs / ms), unit)
    }
  }
  return formatter.format(0, 'minute')
}
