import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Bell } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  notificationPath,
  type AppNotification,
} from '../api/notifications'
import { IconButton, cn } from './ui'

/** Bell with an unread badge and a dropdown of the latest notifications. */
export function NotificationBell() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const unread = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: getUnreadCount,
    refetchInterval: 30_000,
  })
  const latest = useQuery({
    queryKey: ['notifications', 'latest'],
    queryFn: () => getNotifications(1, 6),
    enabled: open,
  })

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  const readOne = useMutation({ mutationFn: markNotificationRead, onSuccess: refresh })
  const readAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: refresh })

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const count = unread.data?.count ?? 0

  function select(n: AppNotification) {
    if (!n.isRead) readOne.mutate(n.id)
    setOpen(false)
    navigate(notificationPath(n))
  }

  return (
    <div ref={ref} className="relative">
      <IconButton
        label={count > 0 ? t('notifications.bellUnread', { count }) : t('notifications.bell')}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell aria-hidden />
      </IconButton>
      {count > 0 && (
        <span
          aria-hidden
          className="pointer-events-none absolute -right-0.5 -top-0.5 grid min-w-4.5 place-items-center rounded-full bg-danger px-1 text-2xs font-bold leading-4.5 text-white"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}

      {open && (
        <div className="absolute right-0 z-90 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-[1rem] border border-line bg-surface shadow-e3">
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <p className="text-sm font-semibold text-fg">{t('notifications.title')}</p>
            <button
              type="button"
              disabled={count === 0 || readAll.isPending}
              onClick={() => readAll.mutate()}
              className="text-xs font-medium text-brand disabled:text-fg-subtle"
            >
              {t('notifications.markAllRead')}
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {latest.isLoading && <p className="p-4 text-sm text-fg-muted">{t('common.loading')}</p>}
            {latest.isError && <p className="p-4 text-sm text-danger">{t('notifications.loadError')}</p>}
            {latest.data?.items.length === 0 && (
              <p className="p-4 text-sm text-fg-muted">{t('notifications.empty')}</p>
            )}
            {latest.data?.items.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => select(n)}
                className={cn(
                  'flex w-full gap-2 border-b border-line px-3 py-2.5 text-left last:border-0 hover:bg-surface-2',
                  !n.isRead && 'bg-brand-subtle/40',
                )}
              >
                <span
                  aria-hidden
                  className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.isRead ? 'bg-transparent' : 'bg-brand')}
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-fg">{n.title}</span>
                  <span className="block text-xs text-fg-muted">{n.body}</span>
                  <span className="mt-0.5 block text-2xs text-fg-subtle">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-line px-3 py-2 text-center text-xs font-semibold text-brand hover:bg-surface-2"
          >
            {t('notifications.viewAll')}
          </Link>
        </div>
      )}
    </div>
  )
}
