import type { PagedResult } from '../types/api'
import { apiRequest } from './client'

export type NotificationType =
  | 'AdoptionApplicationSubmitted'
  | 'AdoptionApplicationReceived'
  | 'AdoptionApplicationApproved'
  | 'AdoptionApplicationRejected'
  | 'AdoptionApplicationCompleted'

export interface AppNotification {
  id: number
  type: NotificationType
  title: string
  body: string
  referenceId: number | null
  isRead: boolean
  createdAt: string
}

export function getNotifications(page = 1, pageSize = 20) {
  return apiRequest<PagedResult<AppNotification>>(
    `/api/v1/notifications?page=${page}&pageSize=${pageSize}`,
  )
}

export function getUnreadCount() {
  return apiRequest<{ count: number }>('/api/v1/notifications/unread-count')
}

export function markNotificationRead(id: number) {
  return apiRequest<void>(`/api/v1/notifications/${id}/read`, { method: 'POST' })
}

export function markAllNotificationsRead() {
  return apiRequest<void>('/api/v1/notifications/read-all', { method: 'POST' })
}

/** Where a notification leads. Shelters see the new application in their listings. */
export function notificationPath(n: Pick<AppNotification, 'type'>) {
  return n.type === 'AdoptionApplicationReceived' ? '/shelter/listings' : '/adoptions/applications'
}
