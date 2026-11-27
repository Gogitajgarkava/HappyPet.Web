import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn, toneText, type Tone } from './utils'
import { formatNumber } from './format'

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'neutral',
  to,
}: {
  label: ReactNode
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  /** Colors the icon and the value — reserve non-neutral for numbers that need attention. */
  tone?: Tone
  /** Makes the whole card a link to the page that drills into this number. */
  to?: string
}) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{label}</p>
        {icon && (
          <span
            aria-hidden
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-control bg-surface-2 [&>svg]:size-4',
              toneText[tone],
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <p
        className={cn(
          'mt-2.5 text-2xl font-semibold tabular-nums tracking-tight',
          tone === 'neutral' ? 'text-fg' : toneText[tone],
        )}
      >
        {typeof value === 'number' ? formatNumber(value) : value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-fg-subtle">{hint}</p>}
    </>
  )

  const base = 'block rounded-card border border-line bg-surface p-4 shadow-e1'

  if (to) {
    return (
      <Link
        to={to}
        className={cn(
          base,
          'transition hover:border-line-strong hover:shadow-e2 focus-visible:border-brand',
        )}
      >
        {content}
      </Link>
    )
  }

  return <div className={base}>{content}</div>
}

export function StatGrid({
  children,
  columns = 4,
}: {
  children: ReactNode
  columns?: 3 | 4
}) {
  return (
    <div
      className={cn(
        'grid gap-3 sm:grid-cols-2',
        columns === 4 ? 'xl:grid-cols-4' : 'lg:grid-cols-3',
      )}
    >
      {children}
    </div>
  )
}
