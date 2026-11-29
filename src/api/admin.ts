import { apiRequest } from './client'
import type {
  AdminAuditAction,
  AdminAuditLogResponse,
  AdminPlatformStatsResponse,
  AdminShelterDashboardResponse,
  ListingStatus,
  MarketplaceListingResponse,
  MarkOwnershipTransferSyncedRequest,
  OperatorDashboardResponse,
  OperatorTransferResponse,
  OwnershipTransferStatus,
  PagedResult,
  RejectOwnershipTransferRequest,
  ReminderRunResponse,
  ShelterProfileResponse,
  UpdateUserRoleRequest,
  DeactivateUserRequest,
  UserResponse,
  UserRole,
} from '../types/api'

type QueryValue = string | number | boolean | null | undefined

function toQuery(params: Record<string, QueryValue>) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

export interface AdminUserFilters {
  search?: string
  role?: UserRole | ''
  page?: number
  pageSize?: number
}

/** Every admin-overview counter in one request. */
export function getAdminPlatformStats() {
  return apiRequest<AdminPlatformStatsResponse>('/api/v1/admin/stats')
}

export function changeUserRole(userId: number, payload: UpdateUserRoleRequest) {
  return apiRequest<UserResponse>(`/api/v1/admin/users/${userId}/role`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deactivateUser(userId: number, payload: DeactivateUserRequest) {
  return apiRequest<UserResponse>(`/api/v1/admin/users/${userId}/deactivate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function reactivateUser(userId: number) {
  return apiRequest<UserResponse>(`/api/v1/admin/users/${userId}/reactivate`, {
    method: 'POST',
  })
}

export interface AuditLogFilters {
  action?: AdminAuditAction | ''
  actorUserId?: number | null
  targetType?: string
  page?: number
  pageSize?: number
}

export function getAdminAuditLog(filters: AuditLogFilters = {}) {
  return apiRequest<PagedResult<AdminAuditLogResponse>>(
    `/api/v1/admin/audit-log${toQuery({
      action: filters.action,
      actorUserId: filters.actorUserId,
      targetType: filters.targetType,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export function getAdminUsers(filters: AdminUserFilters = {}) {
  return apiRequest<PagedResult<UserResponse>>(
    `/api/v1/admin/users${toQuery({
      search: filters.search,
      role: filters.role,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export interface AdminMarketplaceFilters {
  status?: ListingStatus | ''
  search?: string
  page?: number
  pageSize?: number
}

export function getAdminMarketplaceListings(filters: AdminMarketplaceFilters = {}) {
  return apiRequest<PagedResult<MarketplaceListingResponse>>(
    `/api/v1/admin/marketplace/listings${toQuery({
      status: filters.status,
      search: filters.search,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export interface AdminShelterFilters {
  search?: string
  city?: string
  verified?: boolean | ''
  page?: number
  pageSize?: number
}

export function getAdminShelters(filters: AdminShelterFilters = {}) {
  return apiRequest<PagedResult<ShelterProfileResponse>>(
    `/api/v1/shelters/admin/list${toQuery({
      search: filters.search,
      city: filters.city,
      verified: filters.verified,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export function getAdminShelterDashboard() {
  return apiRequest<AdminShelterDashboardResponse>('/api/v1/shelters/admin/dashboard')
}

export function verifyShelter(id: number) {
  return apiRequest<ShelterProfileResponse>(`/api/v1/shelters/${id}/verify`, {
    method: 'POST',
  })
}

export function unverifyShelter(id: number) {
  return apiRequest<ShelterProfileResponse>(`/api/v1/shelters/${id}/unverify`, {
    method: 'POST',
  })
}

export function grantShelterRole(userId: number) {
  return apiRequest<void>(`/api/v1/shelters/admin/users/${userId}/grant-shelter`, {
    method: 'POST',
  })
}

export function getOperatorDashboard() {
  return apiRequest<OperatorDashboardResponse>('/api/v1/operator/dashboard')
}

export interface TransferFilters {
  status?: OwnershipTransferStatus | ''
  search?: string
  page?: number
  pageSize?: number
}

export function getOperatorTransfers(filters: TransferFilters = {}) {
  return apiRequest<PagedResult<OperatorTransferResponse>>(
    `/api/v1/operator/transfers${toQuery({
      status: filters.status,
      search: filters.search,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 20,
    })}`,
  )
}

export function markTransferSynced(id: number, payload: MarkOwnershipTransferSyncedRequest) {
  return apiRequest<OperatorTransferResponse>(`/api/v1/operator/transfers/${id}/mark-synced`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function rejectTransfer(id: number, payload: RejectOwnershipTransferRequest) {
  return apiRequest<OperatorTransferResponse>(`/api/v1/operator/transfers/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function runReminders() {
  return apiRequest<ReminderRunResponse>('/api/v1/reminders/run', { method: 'POST' })
}

export function blockMarketplaceListing(id: number, reason: string) {
  return apiRequest<MarketplaceListingResponse>(`/api/v1/marketplace/listings/${id}/block`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

export function unblockMarketplaceListing(id: number) {
  return apiRequest<MarketplaceListingResponse>(`/api/v1/marketplace/listings/${id}/unblock`, {
    method: 'POST',
  })
}
