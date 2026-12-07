import type { ReactNode } from 'react'
import { cn } from './utils'

/** One choice in a filter row. */
export function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'h-10.5 rounded-control border px-4 text-sm font-semibold transition-colors',
        selected
          ? 'border-brand bg-brand-subtle text-brand-subtle-fg'
          : 'border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg',
      )}
    >
      {children}
    </button>
  )
}
