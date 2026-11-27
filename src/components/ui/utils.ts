export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

/** Tones shared by badges, alerts, stat cards and toasts. */
export type Tone = 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export const toneSurface: Record<Tone, string> = {
  brand: 'border-brand-ring bg-brand-subtle text-brand-subtle-fg',
  success: 'border-success-line bg-success-bg text-success',
  warning: 'border-warning-line bg-warning-bg text-warning',
  danger: 'border-danger-line bg-danger-bg text-danger',
  info: 'border-info-line bg-info-bg text-info',
  neutral: 'border-neutral-line bg-neutral-bg text-fg-muted',
}

export const toneText: Record<Tone, string> = {
  brand: 'text-brand',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
  neutral: 'text-fg-muted',
}
