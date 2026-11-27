import { useMemo, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown, PawPrint } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from './utils'
import { TableSkeleton } from './Skeleton'

export interface Column<Row> {
  /** Stable key; also the sort key when `sortable` is set. */
  key: string
  header: ReactNode
  /** Cell content. */
  cell: (row: Row) => ReactNode
  /** Enables client-side sorting on the value this returns. */
  sortValue?: (row: Row) => string | number | null | undefined
  align?: 'start' | 'end' | 'center'
  /** Hide below the given breakpoint to keep narrow screens readable. */
  hideBelow?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  width?: string
}

type SortDirection = 'asc' | 'desc'

const hideClasses: Record<NonNullable<Column<unknown>['hideBelow']>, string> = {
  sm: 'hidden sm:table-cell',
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
  xl: 'hidden xl:table-cell',
}

const alignClasses = {
  start: 'text-left',
  end: 'text-right',
  center: 'text-center',
}

export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  loading,
  empty,
  rowActions,
  onRowClick,
  /** Rows per skeleton while loading; match your page size for a stable layout. */
  skeletonRows = 8,
  caption,
}: {
  columns: Array<Column<Row>>
  rows: Row[] | undefined
  rowKey: (row: Row) => string | number
  loading?: boolean
  empty?: ReactNode
  rowActions?: (row: Row) => ReactNode
  onRowClick?: (row: Row) => void
  skeletonRows?: number
  caption?: string
}) {
  const { t } = useTranslation()
  const [sort, setSort] = useState<{ key: string; direction: SortDirection } | null>(null)

  const sortedRows = useMemo(() => {
    if (!rows || !sort) return rows
    const column = columns.find((candidate) => candidate.key === sort.key)
    if (!column?.sortValue) return rows

    const factor = sort.direction === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      const left = column.sortValue!(a)
      const right = column.sortValue!(b)

      // Nulls always sort last, whichever direction is active.
      if (left === null || left === undefined) return 1
      if (right === null || right === undefined) return -1

      if (typeof left === 'number' && typeof right === 'number') {
        return (left - right) * factor
      }
      return String(left).localeCompare(String(right)) * factor
    })
  }, [rows, sort, columns])

  function toggleSort(key: string) {
    setSort((current) => {
      if (current?.key !== key) return { key, direction: 'asc' }
      if (current.direction === 'asc') return { key, direction: 'desc' }
      return null
    })
  }

  if (loading) {
    return <TableSkeleton rows={skeletonRows} columns={columns.length + (rowActions ? 1 : 0)} />
  }

  if (sortedRows && sortedRows.length === 0) {
    return <>{empty}</>
  }

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface shadow-e1">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-line bg-surface-2">
              {columns.map((column) => {
                const sortable = Boolean(column.sortValue)
                const active = sort?.key === column.key
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      active ? (sort!.direction === 'asc' ? 'ascending' : 'descending') : undefined
                    }
                    style={column.width ? { width: column.width } : undefined}
                    className={cn(
                      'px-4 py-2.5 text-2xs font-semibold uppercase tracking-wider text-fg-subtle',
                      alignClasses[column.align ?? 'start'],
                      column.hideBelow && hideClasses[column.hideBelow],
                      column.className,
                    )}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        title={
                          active && sort!.direction === 'asc'
                            ? t('table.sortDesc')
                            : t('table.sortAsc')
                        }
                        className={cn(
                          'inline-flex items-center gap-1 rounded transition hover:text-fg',
                          active && 'text-fg',
                        )}
                      >
                        {column.header}
                        {active ? (
                          sort!.direction === 'asc' ? (
                            <ArrowUp aria-hidden className="size-3" />
                          ) : (
                            <ArrowDown aria-hidden className="size-3" />
                          )
                        ) : (
                          <ChevronsUpDown aria-hidden className="size-3 opacity-45" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                )
              })}
              {rowActions && (
                <th scope="col" className="w-0 px-4 py-2.5">
                  <span className="sr-only">{t('common.actions')}</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {sortedRows?.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'border-b border-line transition-colors last:border-0',
                  onRowClick ? 'cursor-pointer hover:bg-surface-2' : 'hover:bg-surface-2/60',
                )}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      'px-4 py-3 align-middle text-fg-muted',
                      alignClasses[column.align ?? 'start'],
                      column.hideBelow && hideClasses[column.hideBelow],
                      column.className,
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
                {rowActions && (
                  <td
                    className="px-4 py-3 text-right align-middle"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="flex justify-end">{rowActions(row)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** Primary cell content: a strong line with an optional muted second line. */
export function CellStack({
  primary,
  secondary,
}: {
  primary: ReactNode
  secondary?: ReactNode
}) {
  return (
    <div className="min-w-0">
      <div className="truncate font-medium text-fg">{primary}</div>
      {secondary && <div className="truncate text-xs text-fg-subtle">{secondary}</div>}
    </div>
  )
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  children,
}: {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  /** Alias for `description`, so `<EmptyState title="…">text</EmptyState>` works. */
  children?: ReactNode
}) {
  description ??= children
  return (
    <div className="rounded-card border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
      <div className="mx-auto grid size-11 place-items-center rounded-full bg-surface-2 text-fg-subtle [&>svg]:size-5">
        {icon ?? <PawPrint aria-hidden />}
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-fg">{title}</h3>
      {description && (
        <div className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-fg-muted">
          {description}
        </div>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}
