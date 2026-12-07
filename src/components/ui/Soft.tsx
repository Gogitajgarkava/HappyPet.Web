import type { ReactNode } from 'react'
import { cn } from './utils'

/**
 * Consumer-facing primitives for the public site: larger radii, airier
 * padding and the warm accent. The dense `Card`/`StatCard` set stays for the
 * admin and shelter portals — both draw from the same tokens, so light and
 * dark mode stay consistent across the two.
 */

export function SoftCard({
  children,
  className,
  interactive,
  padded = true,
}: {
  children: ReactNode
  className?: string
  /** Adds the hover lift used by cards that are links. */
  interactive?: boolean
  padded?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-soft border border-line bg-surface',
        padded && 'p-6',
        interactive &&
          'transition-colors hover:border-line-strong',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Rounded tag, for the eyebrow label above a hero headline. */
export function Pill({
  children,
  icon,
  tone = 'surface',
  className,
}: {
  children: ReactNode
  icon?: ReactNode
  tone?: 'surface' | 'brand' | 'accent'
  className?: string
}) {
  const tones = {
    surface: 'border-line bg-surface-2 text-fg-muted',
    brand: 'border-brand-ring bg-brand-subtle text-brand-subtle-fg',
    accent: 'border-accent-line bg-accent-bg text-accent',
  }
  return (
    <span
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-[0.625rem] border px-2.5 text-xs font-semibold',
        tones[tone],
        className,
      )}
    >
      {icon && (
        <span aria-hidden className="[&>svg]:size-3.5">
          {icon}
        </span>
      )}
      {children}
    </span>
  )
}

/** Section wrapper with a consistent heading and optional "see all" link. */
export function SoftSection({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={className}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h2 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">{title}</h2>
            )}
            {description && (
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fg-muted">
                {description}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

