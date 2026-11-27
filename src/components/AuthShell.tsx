import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BlobBackdrop, SoftCard, cn } from './ui'

/**
 * Centred card used by sign-in, sign-up, verify and reset. Keeps the four
 * pages visually identical and carries the warm hero treatment, so arriving
 * from the home page doesn't feel like a different product.
 */
export function AuthShell({
  icon,
  title,
  subtitle,
  children,
  footer,
  width = 'sm',
  tone = 'brand',
}: {
  icon?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
  width?: 'sm' | 'lg'
  tone?: 'brand' | 'accent'
}) {
  return (
    <div className={cn('mx-auto py-2 sm:py-6', width === 'lg' ? 'max-w-2xl' : 'max-w-md')}>
      <div className="relative mb-7 overflow-hidden rounded-xsoft px-6 py-8 text-center">
        <BlobBackdrop />
        <div className="relative">
          {icon && (
            <span
              aria-hidden
              className={cn(
                'mx-auto grid size-12 place-items-center rounded-[1.1rem] shadow-e1 [&>svg]:size-6',
                tone === 'accent'
                  ? 'bg-accent-bg text-accent'
                  : 'bg-brand text-brand-fg',
              )}
            >
              {icon}
            </span>
          )}
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-fg">{title}</h1>
          {subtitle && (
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-fg-muted">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <SoftCard>{children}</SoftCard>

      {footer && <div className="mt-5 text-center text-sm text-fg-muted">{footer}</div>}
    </div>
  )
}

/** Inline link styled for the footer line under an auth card. */
export function AuthLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-semibold text-brand hover:underline">
      {children}
    </Link>
  )
}

/** One-time-code input: wide tracking, centred, digits only. */
export const otpInputClass = 'text-center text-xl font-semibold tracking-[0.4em]'
