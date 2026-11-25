import type { ReactNode } from 'react'
import { Button, cn } from './ui'

export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('ka-GE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('ka-GE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatMoney(value: number | null | undefined, currency = 'GEL') {
  if (value === null || value === undefined) return '—'
  return `${value.toFixed(2)} ${currency}`
}

const statusLabels: Record<string, string> = {
  Active: 'აქტიური',
  Completed: 'დასრულებული',
  Expired: 'ვადაგასული',
  Blocked: 'დაბლოკილი',
  Withdrawn: 'გაუქმებული',
  Paused: 'შეჩერებული',
  Adopted: 'გაშვილებული',
  Pending: 'მოლოდინში',
  Approved: 'დადასტურებული',
  Rejected: 'უარყოფილი',
  PendingAirsSync: 'AIRS-ის სინქრონიზაცია',
  Synced: 'სინქრონიზებული',
  Sent: 'გაგზავნილი',
  Failed: 'ვერ გაიგზავნა',
  Skipped: 'გამოტოვებული',
}

const statusTones: Record<string, string> = {
  Active: 'bg-brand-100 text-brand-800',
  Completed: 'bg-sky-100 text-sky-800',
  Expired: 'bg-stone-200 text-stone-700',
  Blocked: 'bg-red-100 text-red-800',
  Withdrawn: 'bg-stone-200 text-stone-600',
  Paused: 'bg-amber-100 text-amber-800',
  Adopted: 'bg-brand-100 text-brand-800',
  Pending: 'bg-amber-100 text-amber-800',
  Approved: 'bg-brand-100 text-brand-800',
  Rejected: 'bg-red-100 text-red-800',
  PendingAirsSync: 'bg-amber-100 text-amber-800',
  Synced: 'bg-brand-100 text-brand-800',
  Sent: 'bg-brand-100 text-brand-800',
  Failed: 'bg-red-100 text-red-800',
  Skipped: 'bg-stone-200 text-stone-600',
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold',
        statusTones[status] ?? 'bg-stone-100 text-stone-700',
      )}
    >
      {statusLabels[status] ?? status}
    </span>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'brand',
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  tone?: 'brand' | 'amber' | 'red' | 'sky' | 'stone'
}) {
  const tones = {
    brand: 'border-brand-200 bg-brand-50 text-brand-900',
    amber: 'border-amber-200 bg-amber-50 text-amber-900',
    red: 'border-red-200 bg-red-50 text-red-900',
    sky: 'border-sky-200 bg-sky-50 text-sky-900',
    stone: 'border-stone-200 bg-white text-stone-900',
  }

  return (
    <div className={cn('rounded-2xl border p-5 shadow-sm', tones[tone])}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium opacity-80">{label}</p>
        {icon && <span className="text-xl opacity-70">{icon}</span>}
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs opacity-70">{hint}</p>}
    </div>
  )
}

export function Pagination({
  page,
  totalPages,
  totalCount,
  onPageChange,
}: {
  page: number
  totalPages: number
  totalCount: number
  onPageChange: (page: number) => void
}) {
  const pages = Math.max(totalPages, 1)
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4">
      <p className="text-xs text-stone-500">
        სულ {totalCount} ჩანაწერი · გვერდი {page} / {pages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          className="px-3 py-1.5 text-xs"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          წინა
        </Button>
        <Button
          variant="secondary"
          className="px-3 py-1.5 text-xs"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          შემდეგი
        </Button>
      </div>
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
      <div className="text-4xl">🐾</div>
      <h3 className="mt-3 text-base font-bold text-stone-900">{title}</h3>
      {children && <div className="mx-auto mt-1.5 max-w-md text-sm text-stone-600">{children}</div>}
    </div>
  )
}

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-3">{children}</div>
    </div>
  )
}

export function TableWrapper({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
      <table className="w-full min-w-[760px] text-left text-sm">{children}</table>
    </div>
  )
}

export function Th({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        'border-b border-stone-200 bg-stone-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-stone-500',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <td className={cn('border-b border-stone-100 px-4 py-3 align-top text-stone-700', className)}>
      {children}
    </td>
  )
}
