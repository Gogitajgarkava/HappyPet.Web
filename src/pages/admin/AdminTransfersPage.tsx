import { useState } from 'react'
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  CheckCircle2,
  Hourglass,
  Link2,
  RefreshCcw,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import {
  getOperatorDashboard,
  getOperatorTransfers,
  markTransferSynced,
  rejectTransfer,
} from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import {
  Button,
  CellStack,
  DataTable,
  EmptyState,
  ErrorState,
  Field,
  FilterBar,
  Input,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  StatCard,
  StatGrid,
  StatGridSkeleton,
  StatusBadge,
  Textarea,
  formatDateTime,
  formatMoney,
  useToast,
  type Column,
} from '../../components/ui'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import type { OperatorTransferResponse, OwnershipTransferStatus } from '../../types/api'

const STATUSES: OwnershipTransferStatus[] = ['PendingAirsSync', 'Synced', 'Rejected']
const PAGE_SIZE = 15

type PendingAction = { transfer: OperatorTransferResponse; type: 'sync' | 'reject' }

export function AdminTransfersPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<OwnershipTransferStatus | ''>('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<PendingAction | null>(null)

  // Form state for the sync / reject dialogs.
  const [airsReference, setAirsReference] = useState('')
  const [buyerUserId, setBuyerUserId] = useState('')
  const [buyerAddress, setBuyerAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [reason, setReason] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const stats = useQuery({
    queryKey: ['admin', 'dashboard', 'transfers'],
    queryFn: getOperatorDashboard,
  })

  const query = useQuery({
    queryKey: ['admin', 'transfers', { search: debouncedSearch, status, page }],
    placeholderData: keepPreviousData,
    queryFn: () =>
      getOperatorTransfers({ search: debouncedSearch, status, page, pageSize: PAGE_SIZE }),
  })

  async function invalidate() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'transfers'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard', 'transfers'] }),
    ])
  }

  function closeDialog() {
    setPending(null)
    setAirsReference('')
    setBuyerUserId('')
    setBuyerAddress('')
    setNotes('')
    setReason('')
    setFieldError(null)
  }

  const syncMutation = useMutation({
    mutationFn: (id: number) =>
      markTransferSynced(id, {
        airsReference: airsReference.trim(),
        buyerUserId: buyerUserId ? Number(buyerUserId) : undefined,
        buyerAddress: buyerAddress.trim() || undefined,
        notes: notes.trim() || undefined,
      }),
    onSuccess: async () => {
      toast.success(t('admin.transfers.markSyncedSuccess'))
      closeDialog()
      await invalidate()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const rejectMutation = useMutation({
    mutationFn: (id: number) =>
      rejectTransfer(id, { reason: reason.trim(), notes: notes.trim() || undefined }),
    onSuccess: async () => {
      toast.success(t('admin.transfers.rejectSuccess'))
      closeDialog()
      await invalidate()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function submit() {
    if (!pending) return

    if (pending.type === 'sync') {
      if (!airsReference.trim()) {
        setFieldError(t('admin.transfers.airsReferenceRequired'))
        return
      }
      syncMutation.mutate(pending.transfer.id)
      return
    }

    if (!reason.trim()) {
      setFieldError(t('admin.transfers.reasonRequired'))
      return
    }
    rejectMutation.mutate(pending.transfer.id)
  }

  function onFilterChange<T>(setter: (value: T) => void) {
    return (value: T) => {
      setPage(1)
      setter(value)
    }
  }

  const columns: Array<Column<OperatorTransferResponse>> = [
    {
      key: 'pet',
      header: t('admin.reminders.pet'),
      sortValue: (transfer) => transfer.petName,
      cell: (transfer) => (
        <CellStack
          primary={transfer.petName}
          secondary={
            transfer.microchipNumber ? (
              <span className="font-mono">{transfer.microchipNumber}</span>
            ) : (
              `${t('common.id')} ${transfer.id}`
            )
          }
        />
      ),
    },
    {
      key: 'parties',
      header: (
        <span className="inline-flex items-center gap-1">
          {t('admin.transfers.fromOwner')}
          <ArrowRight aria-hidden className="size-3" />
          {t('admin.transfers.toOwner')}
        </span>
      ),
      hideBelow: 'md',
      cell: (transfer) => (
        <div className="min-w-0 text-xs">
          <div className="truncate text-fg">{transfer.sellerFullName}</div>
          <div className="truncate text-fg-subtle">
            <ArrowRight aria-hidden className="mr-1 inline size-3" />
            {transfer.buyerFullName}
          </div>
        </div>
      ),
    },
    {
      key: 'transferType',
      header: t('admin.transfers.transferType'),
      sortValue: (transfer) => transfer.transferType,
      hideBelow: 'lg',
      cell: (transfer) => (
        <CellStack
          primary={t(`transferType.${transfer.transferType}`)}
          secondary={
            transfer.price !== null ? formatMoney(transfer.price, transfer.currency) : undefined
          }
        />
      ),
    },
    {
      key: 'status',
      header: t('common.status'),
      sortValue: (transfer) => transfer.status,
      cell: (transfer) => (
        <div className="space-y-1">
          <StatusBadge status={transfer.status} />
          {transfer.airsReference && (
            <p className="font-mono text-2xs text-fg-subtle">{transfer.airsReference}</p>
          )}
          {transfer.rejectionReason && (
            <p
              className="max-w-48 truncate text-2xs text-danger"
              title={transfer.rejectionReason}
            >
              {transfer.rejectionReason}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'transferredAt',
      header: t('common.date'),
      sortValue: (transfer) => transfer.transferredAt,
      hideBelow: 'xl',
      align: 'end',
      cell: (transfer) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatDateTime(transfer.transferredAt)}
        </span>
      ),
    },
  ]

  const busy = syncMutation.isPending || rejectMutation.isPending

  return (
    <div>
      <PageHeader
        title={t('admin.transfers.title')}
        description={t('admin.transfers.description')}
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

      <div className="mb-4">
        {stats.isLoading ? (
          <StatGridSkeleton />
        ) : (
          stats.data && (
            <StatGrid>
              <StatCard
                label={t('admin.transfers.stats.pending')}
                value={stats.data.pendingTransfers}
                icon={<Hourglass />}
                tone={stats.data.pendingTransfers > 0 ? 'warning' : 'neutral'}
              />
              <StatCard
                label={t('admin.transfers.stats.synced')}
                value={stats.data.syncedTransfers}
                icon={<Link2 />}
                tone="success"
              />
              <StatCard
                label={t('admin.transfers.stats.rejected')}
                value={stats.data.rejectedTransfers}
                icon={<XCircle />}
                tone={stats.data.rejectedTransfers > 0 ? 'danger' : 'neutral'}
              />
              <StatCard
                label={t('admin.transfers.stats.total')}
                value={stats.data.totalTransfers}
                icon={<RefreshCcw />}
              />
            </StatGrid>
          )
        )}
      </div>

      <FilterBar>
        <Field label={t('common.search')} htmlFor="transfer-search" className="min-w-56 flex-1">
          <SearchInput
            id="transfer-search"
            value={search}
            onValueChange={onFilterChange(setSearch)}
            placeholder={t('admin.transfers.searchPlaceholder')}
            clearLabel={t('common.clear')}
          />
        </Field>
        <Field
          label={t('admin.transfers.statusFilter')}
          htmlFor="transfer-status"
          className="w-full sm:w-52"
        >
          <Select
            id="transfer-status"
            value={status}
            onChange={(event) =>
              onFilterChange(setStatus)(event.target.value as OwnershipTransferStatus | '')
            }
          >
            <option value="">{t('admin.transfers.allStatuses')}</option>
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {t(`status.${value}`)}
              </option>
            ))}
          </Select>
        </Field>
      </FilterBar>

      {query.isError ? (
        <ErrorState
          title={t('admin.transfers.loadError')}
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
            caption={t('admin.transfers.title')}
            columns={columns}
            rows={query.data?.items}
            rowKey={(transfer) => transfer.id}
            loading={query.isLoading}
            skeletonRows={PAGE_SIZE}
            empty={
              <EmptyState
                icon={<RefreshCcw />}
                title={t('admin.transfers.empty')}
                description={t('admin.transfers.emptyHint')}
              />
            }
            rowActions={(transfer) =>
              transfer.status === 'PendingAirsSync' ? (
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    icon={<CheckCircle2 />}
                    disabled={busy}
                    onClick={() => setPending({ transfer, type: 'sync' })}
                  >
                    {t('admin.transfers.markSynced')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<XCircle />}
                    disabled={busy}
                    onClick={() => setPending({ transfer, type: 'reject' })}
                  >
                    {t('admin.transfers.reject')}
                  </Button>
                </div>
              ) : (
                <span className="text-xs text-fg-subtle">—</span>
              )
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

      <Modal
        open={pending !== null}
        onClose={closeDialog}
        title={
          pending?.type === 'reject'
            ? t('admin.transfers.rejectTitle')
            : t('admin.transfers.markSyncedTitle')
        }
        description={
          pending
            ? `${pending.transfer.petName} · ${pending.transfer.sellerFullName} → ${pending.transfer.buyerFullName}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button
              variant={pending?.type === 'reject' ? 'danger' : 'primary'}
              loading={busy}
              onClick={submit}
            >
              {pending?.type === 'reject'
                ? t('admin.transfers.reject')
                : t('admin.transfers.markSynced')}
            </Button>
          </>
        }
      >
        {pending?.type === 'sync' ? (
          <div className="space-y-3.5">
            <Field
              label={t('admin.transfers.airsReference')}
              htmlFor="airs-reference"
              error={fieldError ?? undefined}
              required
            >
              <Input
                id="airs-reference"
                value={airsReference}
                aria-invalid={fieldError ? true : undefined}
                placeholder={t('admin.transfers.airsReferencePlaceholder')}
                onChange={(event) => {
                  setAirsReference(event.target.value)
                  if (fieldError) setFieldError(null)
                }}
              />
            </Field>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field
                label={t('admin.transfers.buyerUserId')}
                htmlFor="buyer-user-id"
                hint={t('common.optional')}
              >
                <Input
                  id="buyer-user-id"
                  type="number"
                  inputMode="numeric"
                  value={buyerUserId}
                  onChange={(event) => setBuyerUserId(event.target.value)}
                />
              </Field>
              <Field
                label={t('admin.transfers.buyerAddress')}
                htmlFor="buyer-address"
                hint={t('common.optional')}
              >
                <Input
                  id="buyer-address"
                  value={buyerAddress}
                  onChange={(event) => setBuyerAddress(event.target.value)}
                />
              </Field>
            </div>
            <Field
              label={t('admin.transfers.airsNote')}
              htmlFor="transfer-notes"
              hint={t('common.optional')}
            >
              <Textarea
                id="transfer-notes"
                rows={3}
                value={notes}
                placeholder={t('admin.transfers.airsNotePlaceholder')}
                onChange={(event) => setNotes(event.target.value)}
              />
            </Field>
          </div>
        ) : (
          <div className="space-y-3.5">
            <Field
              label={t('admin.transfers.rejectReason')}
              htmlFor="reject-reason"
              error={fieldError ?? undefined}
              required
            >
              <Textarea
                id="reject-reason"
                value={reason}
                aria-invalid={fieldError ? true : undefined}
                placeholder={t('admin.transfers.rejectReasonPlaceholder')}
                onChange={(event) => {
                  setReason(event.target.value)
                  if (fieldError) setFieldError(null)
                }}
              />
            </Field>
            <Field
              label={t('admin.transfers.notes')}
              htmlFor="reject-notes"
              hint={t('common.optional')}
            >
              <Textarea
                id="reject-notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  )
}
