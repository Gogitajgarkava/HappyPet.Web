import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationPath,
  type AppNotification,
} from '../api/notifications'
import { getErrorMessage } from '../api/client'
import { Alert, Button, PageHeader, Spinner, cn } from '../components/ui'
import { EmptyState, Pagination, formatDateTime } from '../components/portal'

export function NotificationsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)

  const list = useQuery({
    queryKey: ['notifications', 'page', page],
    placeholderData: keepPreviousData,
    queryFn: () => getNotifications(page, 15),
  })
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  const readOne = useMutation({ mutationFn: markNotificationRead, onSuccess: refresh })
  const readAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: refresh })

  function open(n: AppNotification) {
    if (!n.isRead) readOne.mutate(n.id)
    navigate(notificationPath(n))
  }

  return (
    <div>
      <PageHeader
        title={t('notifications.title')}
        description={t('notifications.description')}
        action={
          <Button variant="secondary" disabled={readAll.isPending} onClick={() => readAll.mutate()}>
            {t('notifications.markAllRead')}
          </Button>
        }
      />

      {list.isLoading && <Spinner label={t('common.loading')} />}
      {list.isError && (
        <Alert title={t('notifications.loadError')}>
          <p>{getErrorMessage(list.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void list.refetch()}>
            {t('common.retry')}
          </Button>
        </Alert>
      )}
      {list.data && list.data.items.length === 0 && (
        <EmptyState title={t('notifications.empty')}>{t('notifications.emptyHint')}</EmptyState>
      )}
      {list.data && list.data.items.length > 0 && (
        <>
          <ul className="divide-y divide-line overflow-hidden rounded-[1rem] border border-line bg-surface">
            {list.data.items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => open(n)}
                  className={cn(
                    'flex w-full gap-3 px-4 py-3 text-left hover:bg-surface-2',
                    !n.isRead && 'bg-brand-subtle/40',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn('mt-2 size-2 shrink-0 rounded-full', n.isRead ? 'bg-transparent' : 'bg-brand')}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-fg">{n.title}</span>
                    <span className="block text-sm text-fg-muted">{n.body}</span>
                    <span className="mt-1 block text-xs text-fg-subtle">{formatDateTime(n.createdAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={list.data.page} totalPages={list.data.totalPages} totalCount={list.data.totalCount} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
