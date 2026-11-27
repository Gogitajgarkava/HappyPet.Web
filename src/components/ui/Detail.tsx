import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Alert } from './Alert'
import { cn } from './utils'

/** One label/value pair inside an `InfoList`. */
export function InfoRow({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-2xs font-semibold uppercase tracking-wider text-fg-subtle">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-fg">{value}</dd>
    </div>
  )
}

export function InfoList({
  children,
  columns = 2,
  className,
}: {
  children: ReactNode
  columns?: 1 | 2
  className?: string
}) {
  return (
    <dl
      className={cn(
        'grid gap-x-4 gap-y-3.5',
        columns === 2 && 'sm:grid-cols-2',
        className,
      )}
    >
      {children}
    </dl>
  )
}

/**
 * Failure state for a detail page, with a way back to the listing it came
 * from — a dead end with only an error message is a trap.
 */
export function DetailError({
  title,
  message,
  backTo,
  backLabel,
}: {
  title: ReactNode
  message?: ReactNode
  backTo: string
  backLabel: ReactNode
}) {
  return (
    <Alert tone="danger" title={title}>
      {message && <p>{message}</p>}
      <Link
        to={backTo}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
      >
        <ArrowLeft aria-hidden className="size-3.5" />
        {backLabel}
      </Link>
    </Alert>
  )
}
