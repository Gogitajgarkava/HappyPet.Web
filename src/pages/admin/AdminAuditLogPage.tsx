import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { RefreshCw, ScrollText } from 'lucide-react'
import { getAdminAuditLog } from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import {
  Badge,
  Button,
  CellStack,
  DataTable,
  EmptyState,
  ErrorState,
  Field,
  FilterBar,
  PageHeader,
  Pagination,
  Select,
  formatDateTime,
  type Column,
  type Tone,
} from '../../components/ui'
import type { AdminAuditAction, AdminAuditLogResponse } from '../../types/api'

const PAGE_SIZE = 20

const ACTIONS: AdminAuditAction[] = [
  'UserRoleChanged',
  'UserDeactivated',
  'UserReactivated',
  'ShelterVerified',
  'ShelterUnverified',
  'ShelterRoleGranted',
  'MarketplaceListingBlocked',
  'MarketplaceListingUnblocked',
  'OwnershipTransferSynced',
  'OwnershipTransferRejected',
  'RemindersRunManually',
]

/** Destructive actions read red so they stand out when scanning the log. */
const ACTION_TONES: Partial<Record<AdminAuditAction, Tone>> = {
  UserDeactivated: 'danger',
  ShelterUnverified: 'danger',
  MarketplaceListingBlocked: 'danger',
  OwnershipTransferRejected: 'danger',
  UserRoleChanged: 'warning',
  UserReactivated: 'success',
  ShelterVerified: 'success',
  ShelterRoleGranted: 'success',
  MarketplaceListingUnblocked: 'success',
  OwnershipTransferSynced: 'success',
}

export function AdminAuditLogPage() {
  const { t } = useTranslation()
  const [action, setAction] = useState<AdminAuditAction | ''>('')
  const [page, setPage] = useState(1)

  const query = useQuery({
    queryKey: ['admin', 'audit-log', { action, page }],
    placeholderData: keepPreviousData,
    queryFn: () => getAdminAuditLog({ action, page, pageSize: PAGE_SIZE }),
  })

  const columns: Array<Column<AdminAuditLogResponse>> = [
    {
      key: 'createdAt',
      header: t('common.date'),
      sortValue: (entry) => entry.createdAt,
      cell: (entry) => (
        <span className="whitespace-nowrap text-xs tabular-nums text-fg">
          {formatDateTime(entry.createdAt)}
        </span>
      ),
    },
    {
      key: 'actor',
      header: t('auditLog.columnActor'),
      sortValue: (entry) => entry.actorName,
      cell: (entry) => (
        <CellStack
          primary={entry.actorName || `#${entry.actorUserId}`}
          secondary={entry.actorEmail || undefined}
        />
      ),
    },
    {
      key: 'action',
      header: t('auditLog.columnAction'),
      sortValue: (entry) => entry.action,
      cell: (entry) => (
        <Badge tone={ACTION_TONES[entry.action] ?? 'neutral'}>
          {t(`auditLog.actions.${entry.action}`)}
        </Badge>
      ),
    },
    {
      key: 'target',
      header: t('auditLog.columnTarget'),
      hideBelow: 'md',
      cell: (entry) => (
        <span className="font-mono text-xs text-fg-muted">
          {entry.targetType} #{entry.targetId}
        </span>
      ),
    },
    {
      key: 'details',
      header: t('auditLog.columnDetails'),
      hideBelow: 'lg',
      cell: (entry) => (
        <div className="max-w-72 min-w-0">
          {entry.details && <p className="truncate text-xs text-fg">{entry.details}</p>}
          {entry.reason && (
            <p className="truncate text-xs text-fg-subtle" title={entry.reason}>
              {entry.reason}
            </p>
          )}
          {!entry.details && !entry.reason && <span className="text-xs text-fg-subtle">—</span>}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title={t('auditLog.title')}
        description={t('auditLog.description')}
        action={
          <Button
            variant="secondary"
            icon={<RefreshCw />}
            loading={query.isRefetching}
            onClick={() => void query.refetch()}
          >
            {t('common.refresh')}
          </Button>
        }
      />

      <FilterBar>
        <Field label={t('auditLog.actionFilter')} htmlFor="audit-action" className="w-full sm:w-64">
          <Select
            id="audit-action"
            value={action}
            onChange={(event) => {
              setAction(event.target.value as AdminAuditAction | '')
              setPage(1)
            }}
          >
            <option value="">{t('auditLog.allActions')}</option>
            {ACTIONS.map((value) => (
              <option key={value} value={value}>
                {t(`auditLog.actions.${value}`)}
              </option>
            ))}
          </Select>
        </Field>
      </FilterBar>

      {query.isError ? (
        <ErrorState
          title={t('auditLog.loadError')}
          message={getErrorMessage(query.error)}
          action={
            <Button variant="secondary" size="sm" onClick={() => void query.refetch()}>
              {t('common.retry')}
            </Button>
          }
        />
      ) : (
        <>
          <DataTable
            caption={t('auditLog.title')}
            columns={columns}
            rows={query.data?.items}
            rowKey={(entry) => entry.id}
            loading={query.isLoading}
            skeletonRows={PAGE_SIZE}
            empty={
              <EmptyState
                icon={<ScrollText />}
                title={t('auditLog.empty')}
                description={t('auditLog.emptyHint')}
              />
            }
          />

          {query.data && (
            <Pagination
              page={query.data.page}
              totalPages={query.data.totalPages}
              totalCount={query.data.totalCount}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  )
}
