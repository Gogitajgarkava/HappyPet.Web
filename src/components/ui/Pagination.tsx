import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'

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
  const { t } = useTranslation()
  const pages = Math.max(totalPages, 1)

  // Nothing to page through, and no count worth announcing.
  if (pages <= 1 && totalCount === 0) return null

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-fg-subtle">
        {t('table.totalRecords', { count: totalCount })}
        <span aria-hidden className="mx-1.5 opacity-50">
          ·
        </span>
        {t('table.pageOf', { page, total: pages })}
      </p>
      <div className="flex gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          icon={<ChevronLeft />}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          {t('common.previous')}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className="[&>svg]:order-last"
        >
          {t('common.next')}
          <ChevronRight aria-hidden className="size-4" />
        </Button>
      </div>
    </div>
  )
}
