import type { ReactNode } from 'react'
import { BlobBackdrop, cn } from './ui'

/** Full-page state for 404 / 403 and anything else that stops navigation. */
export function StatusPage({
  code,
  icon,
  title,
  description,
  action,
  tone = 'brand',
}: {
  code?: string
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  tone?: 'brand' | 'accent'
}) {
  return (
    <div className="relative mx-auto max-w-xl overflow-hidden rounded-xsoft px-6 py-16 text-center sm:py-20">
      <BlobBackdrop />
      <div className="relative">
        {icon && (
          <span
            aria-hidden
            className={cn(
              'mx-auto grid size-14 place-items-center rounded-pill shadow-e1 [&>svg]:size-6',
              tone === 'accent' ? 'bg-accent-bg text-accent' : 'bg-brand-subtle text-brand-subtle-fg',
            )}
          >
            {icon}
          </span>
        )}
        {code && (
          <p className="mt-5 font-mono text-sm font-semibold tracking-[0.3em] text-fg-subtle">
            {code}
          </p>
        )}
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-fg sm:text-3xl">{title}</h1>
        {description && (
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-fg-muted">
            {description}
          </p>
        )}
        {action && <div className="mt-7 flex justify-center">{action}</div>}
      </div>
    </div>
  )
}
