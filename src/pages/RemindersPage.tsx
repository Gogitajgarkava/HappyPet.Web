import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { getMyReminders } from '../api/vaccinations'
import { getErrorMessage } from '../api/client'
import { Alert, Button, PageHeader, Spinner } from '../components/ui'
import {
  EmptyState,
  Pagination,
  StatusBadge,
  TableWrapper,
  Td,
  Th,
  formatDate,
  formatDateTime,
} from '../components/portal'

export function RemindersPage() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)

  const reminders = useQuery({
    queryKey: ['reminders', 'my', page],
    placeholderData: keepPreviousData,
    queryFn: () => getMyReminders(page, 15),
  })

  return (
    <div>
      <PageHeader
        title={t('health.reminders.title')}
        description={t('health.reminders.description')}
        action={
          <Link
            to="/vaccinations/due"
            className="inline-flex h-10.5 items-center rounded-control border border-line-strong bg-surface px-4.5 text-sm font-semibold text-fg hover:bg-surface-2"
          >
            {t('health.reminders.upcomingLink')}
          </Link>
        }
      />

      {reminders.isLoading && <Spinner label={t('health.reminders.loading')} />}

      {reminders.isError && (
        <Alert title={t('health.reminders.loadError')}>
          <p>{getErrorMessage(reminders.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void reminders.refetch()}>
            {t('common.retry')}
          </Button>
        </Alert>
      )}

      {reminders.data && reminders.data.items.length === 0 && (
        <EmptyState title={t('health.reminders.emptyTitle')}>
          {t('health.reminders.emptyHint')}
        </EmptyState>
      )}

      {reminders.data && reminders.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>{t('health.reminders.table.petVaccine')}</Th>
                <Th>{t('health.reminders.table.due')}</Th>
                <Th>{t('health.reminders.table.scheduled')}</Th>
                <Th>{t('health.reminders.table.status')}</Th>
                <Th>{t('health.reminders.table.sent')}</Th>
              </tr>
            </thead>
            <tbody>
              {reminders.data.items.map((reminder) => (
                <tr key={reminder.id} className="hover:bg-surface-2">
                  <Td>
                    <Link
                      to={`/pets/${reminder.petId}/vaccinations`}
                      className="font-semibold text-fg hover:text-brand"
                    >
                      {reminder.petName}
                    </Link>
                    <div className="text-xs text-fg-muted">{reminder.vaccineName}</div>
                  </Td>
                  <Td>{formatDate(reminder.dueAt)}</Td>
                  <Td>{formatDateTime(reminder.scheduledFor)}</Td>
                  <Td>
                    <StatusBadge status={reminder.status} />
                    {reminder.skipReason && (
                      <div className="mt-1 text-xs text-fg-muted">{reminder.skipReason}</div>
                    )}
                  </Td>
                  <Td>
                    {formatDateTime(reminder.sentAt)}
                    <div className="text-xs text-fg-muted">
                      {t('health.reminders.attempts', { count: reminder.attemptCount })}
                    </div>
                    {reminder.lastError && (
                      <div className="text-xs text-danger">{reminder.lastError}</div>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
          <Pagination
            page={reminders.data.page}
            totalPages={reminders.data.totalPages}
            totalCount={reminders.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
