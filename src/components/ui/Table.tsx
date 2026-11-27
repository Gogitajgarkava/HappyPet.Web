import type { ReactNode } from 'react'
import { cn } from './utils'

/**
 * Low-level table shell. New admin pages use `DataTable`; these primitives
 * exist for pages that build their own table markup.
 */
export function TableWrapper({
  children,
  minWidth = '760px',
  className,
}: {
  children: ReactNode
  minWidth?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-card border border-line bg-surface shadow-e1',
        className,
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm" style={{ minWidth }}>
          {children}
        </table>
      </div>
    </div>
  )
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cn(
        'border-b border-line bg-surface-2 px-4 py-2.5 text-2xs font-semibold uppercase tracking-wider text-fg-subtle',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <td className={cn('border-b border-line px-4 py-3 align-middle text-fg-muted', className)}>
      {children}
    </td>
  )
}
