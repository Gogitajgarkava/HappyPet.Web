import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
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
        'rounded-soft border border-line bg-surface shadow-e1',
        padded && 'p-6',
        interactive &&
          'transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-e2',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Soft card that navigates, with an icon in a tinted circle. */
export function SoftLinkCard({
  to,
  icon,
  title,
  description,
  tone = 'brand',
}: {
  to: string
  icon: ReactNode
  title: ReactNode
  description?: ReactNode
  tone?: 'brand' | 'accent'
}) {
  return (
    <Link
      to={to}
      className="group flex flex-col rounded-soft border border-line bg-surface p-6 shadow-e1 transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-e2"
    >
      <span
        aria-hidden
        className={cn(
          'grid size-12 shrink-0 place-items-center rounded-pill transition duration-200 group-hover:scale-105 [&>svg]:size-5.5',
          tone === 'accent'
            ? 'bg-accent-bg text-accent'
            : 'bg-brand-subtle text-brand-subtle-fg',
        )}
      >
        {icon}
      </span>
      <h3 className="mt-4 text-base font-semibold tracking-tight text-fg">{title}</h3>
      {description && (
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-fg-muted">{description}</p>
      )}
      <span
        aria-hidden
        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand"
      >
        <ArrowRight className="size-4 transition duration-200 group-hover:translate-x-1" />
      </span>
    </Link>
  )
}

/** Non-navigating feature tile. */
export function FeatureCard({
  icon,
  title,
  description,
  tone = 'brand',
}: {
  icon: ReactNode
  title: ReactNode
  description: ReactNode
  tone?: 'brand' | 'accent'
}) {
  return (
    <SoftCard>
      <span
        aria-hidden
        className={cn(
          'grid size-12 place-items-center rounded-pill [&>svg]:size-5.5',
          tone === 'accent'
            ? 'bg-accent-bg text-accent'
            : 'bg-brand-subtle text-brand-subtle-fg',
        )}
      >
        {icon}
      </span>
      <h3 className="mt-4 text-base font-semibold tracking-tight text-fg">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{description}</p>
    </SoftCard>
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
    surface: 'border-line bg-surface text-fg-muted',
    brand: 'border-brand-ring bg-brand-subtle text-brand-subtle-fg',
    accent: 'border-accent-line bg-accent-bg text-accent',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill border px-3 py-1 text-xs font-semibold',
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

/**
 * Soft out-of-focus colour blobs. Purely decorative warmth behind a hero —
 * cheap (no images) and it degrades to a flat tint where blur is unsupported.
 */
export function BlobBackdrop({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <span className="absolute -left-24 -top-28 size-80 rounded-pill bg-brand-200/55 blur-3xl dark:bg-brand-900/45" />
      <span className="absolute -right-20 top-8 size-72 rounded-pill bg-accent-soft/80 blur-3xl dark:bg-accent-soft/60" />
      <span className="absolute -bottom-32 left-1/3 size-72 rounded-pill bg-brand-100/70 blur-3xl dark:bg-brand-950/60" />
    </div>
  )
}
