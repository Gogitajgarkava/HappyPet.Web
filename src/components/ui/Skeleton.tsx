import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from './utils'

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('skeleton rounded-md', className)} />
}

export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number
  className?: string
}) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className={cn('h-3.5', index === lines - 1 ? 'w-2/3' : 'w-full')}
        />
      ))}
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-e1">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-3 h-7 w-16" />
      <Skeleton className="mt-2 h-3 w-20" />
    </div>
  )
}

export function StatGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
  )
}

/** Mirrors the DataTable shell so the layout does not jump when data lands. */
export function TableSkeleton({ rows = 8, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface shadow-e1">
      <div className="flex gap-4 border-b border-line bg-surface-2 px-4 py-3">
        {Array.from({ length: columns }, (_, index) => (
          <Skeleton key={index} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <div key={rowIndex} className="flex gap-4 border-b border-line px-4 py-3.5 last:border-0">
          {Array.from({ length: columns }, (_, columnIndex) => (
            <Skeleton
              key={columnIndex}
              className={cn('h-3.5 flex-1', columnIndex === 0 && 'max-w-40')}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-card border border-line bg-surface p-5 shadow-e1', className)}>
      <Skeleton className="h-4 w-32" />
      <SkeletonText className="mt-4" lines={4} />
    </div>
  )
}

/** Only for inline, short waits — prefer a skeleton for page and table loads. */
export function Spinner({ label, className }: { label?: string; className?: string }) {
  const { t } = useTranslation()
  return (
    <div
      role="status"
      className={cn('flex items-center gap-2.5 py-8 text-sm text-fg-muted', className)}
    >
      <Loader2 aria-hidden className="size-4 animate-spin text-brand" />
      {label ?? t('common.loading')}
    </div>
  )
}
