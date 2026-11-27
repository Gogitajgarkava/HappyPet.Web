import type { ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { ErrorState } from './Alert'
import { Pagination } from './Pagination'
import { Skeleton } from './Skeleton'
import { getErrorMessage } from '../../api/client'
import { cn } from './utils'

/** Card-shaped placeholder grid, matching the browse card proportions. */
export function CardGridSkeleton({
  count = 9,
  withMedia = true,
}: {
  count?: number
  withMedia?: boolean
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-soft border border-line bg-surface shadow-e1"
        >
          {withMedia && <Skeleton className="h-44 w-full rounded-none" />}
          <div className="space-y-2.5 p-5">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

interface Paged<T> {
  items: T[]
  page: number
  totalPages: number
  totalCount: number
}

/**
 * The loading / error / empty / results-with-pagination ladder that every
 * browse page needs. Keeping it in one place means all of them behave the
 * same way — skeletons instead of a spinner, a retry button on failure, and
 * pagination that only renders when there is something to page through.
 */
export function BrowseResults<T>({
  query,
  errorTitle,
  empty,
  renderItem,
  itemKey,
  onPageChange,
  skeleton,
  columns = 3,
}: {
  query: UseQueryResult<Paged<T>>
  errorTitle: ReactNode
  empty: ReactNode
  renderItem: (item: T) => ReactNode
  itemKey: (item: T) => string | number
  onPageChange: (page: number) => void
  skeleton?: ReactNode
  columns?: 2 | 3
}) {
  const { t } = useTranslation()

  if (query.isLoading) {
    return <>{skeleton ?? <CardGridSkeleton count={columns === 2 ? 6 : 9} />}</>
  }

  if (query.isError) {
    return (
      <ErrorState
        title={errorTitle}
        message={getErrorMessage(query.error)}
        action={
          <Button variant="secondary" size="sm" onClick={() => void query.refetch()}>
            {t('common.retry')}
          </Button>
        }
      />
    )
  }

  if (!query.data || query.data.items.length === 0) {
    return <>{empty}</>
  }

  return (
    <>
      <div
        className={cn(
          'grid gap-5 sm:grid-cols-2',
          columns === 3 && 'lg:grid-cols-3',
        )}
      >
        {query.data.items.map((item) => (
          <div key={itemKey(item)} className="min-w-0">
            {renderItem(item)}
          </div>
        ))}
      </div>
      <Pagination
        page={query.data.page}
        totalPages={query.data.totalPages}
        totalCount={query.data.totalCount}
        onPageChange={onPageChange}
      />
    </>
  )
}

/**
 * Filter panel for the public browse pages. Softer than the admin
 * `FilterBar`, and it owns the submit/reset row so pages don't repeat it.
 */
export function BrowseFilters({
  children,
  onSubmit,
  onReset,
  tone = 'surface',
  title,
  description,
}: {
  children: ReactNode
  onSubmit: () => void
  onReset: () => void
  tone?: 'surface' | 'warning'
  title?: ReactNode
  description?: ReactNode
}) {
  const { t } = useTranslation()

  return (
    <form
      className={cn(
        'mb-6 rounded-soft border p-4 shadow-e1 sm:p-5',
        tone === 'warning'
          ? 'border-warning-line bg-warning-bg'
          : 'border-line bg-surface',
      )}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      {title && (
        <div className="mb-3.5">
          <p className="text-sm font-semibold text-fg">{title}</p>
          {description && (
            <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{description}</p>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="submit" className="rounded-pill">
          {t('common.search')}
        </Button>
        <Button type="button" variant="ghost" className="rounded-pill" onClick={onReset}>
          {t('common.clear')}
        </Button>
      </div>
    </form>
  )
}
