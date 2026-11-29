import { useState } from 'react'
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Ban, CircleCheck, RefreshCw, ShoppingBag } from 'lucide-react'
import {
  blockMarketplaceListing,
  getAdminMarketplaceListings,
  unblockMarketplaceListing,
} from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import {
  Button,
  CellStack,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  Field,
  FilterBar,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  StatusBadge,
  Textarea,
  formatDate,
  formatMoney,
  useToast,
  type Column,
} from '../../components/ui'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import type { ListingStatus, MarketplaceListingResponse } from '../../types/api'

const STATUSES: ListingStatus[] = ['Active', 'Blocked', 'Completed', 'Expired', 'Withdrawn']
const PAGE_SIZE = 15

export function AdminMarketplacePage() {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<ListingStatus | ''>('')
  const [page, setPage] = useState(1)
  const [blockTarget, setBlockTarget] = useState<MarketplaceListingResponse | null>(null)
  const [unblockTarget, setUnblockTarget] = useState<MarketplaceListingResponse | null>(null)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const query = useQuery({
    queryKey: ['admin', 'marketplace', { search: debouncedSearch, status, page }],
    placeholderData: keepPreviousData,
    queryFn: () =>
      getAdminMarketplaceListings({
        search: debouncedSearch,
        status,
        page,
        pageSize: PAGE_SIZE,
      }),
  })

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'marketplace'] })
  }

  const blockMutation = useMutation({
    mutationFn: ({ id, reason: blockReason }: { id: number; reason: string }) =>
      blockMarketplaceListing(id, blockReason),
    onSuccess: async () => {
      toast.success(t('admin.marketplace.blockSuccess'))
      closeBlockDialog()
      await invalidate()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const unblockMutation = useMutation({
    mutationFn: unblockMarketplaceListing,
    onSuccess: async () => {
      toast.success(t('admin.marketplace.unblockSuccess'))
      setUnblockTarget(null)
      await invalidate()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function closeBlockDialog() {
    setBlockTarget(null)
    setReason('')
    setReasonError(null)
  }

  function submitBlock() {
    if (!blockTarget) return
    const trimmed = reason.trim()
    if (!trimmed) {
      setReasonError(t('admin.marketplace.blockReasonRequired'))
      return
    }
    blockMutation.mutate({ id: blockTarget.id, reason: trimmed })
  }

  function onFilterChange<T>(setter: (value: T) => void) {
    return (value: T) => {
      setPage(1)
      setter(value)
    }
  }

  const columns: Array<Column<MarketplaceListingResponse>> = [
    {
      key: 'petName',
      header: t('admin.marketplace.pet'),
      sortValue: (listing) => listing.petName,
      cell: (listing) => (
        <CellStack
          primary={listing.petName}
          secondary={
            <>
              {t('common.id')} {listing.id}
              {listing.breed && (
                <>
                  <span aria-hidden className="mx-1.5 opacity-50">
                    ·
                  </span>
                  {listing.breed}
                </>
              )}
            </>
          }
        />
      ),
    },
    {
      key: 'type',
      header: t('admin.marketplace.type'),
      sortValue: (listing) => listing.listingType,
      hideBelow: 'sm',
      cell: (listing) => (
        <span className="text-fg">{t(`listingType.${listing.listingType}`)}</span>
      ),
    },
    {
      key: 'price',
      header: t('admin.marketplace.price'),
      sortValue: (listing) => listing.price ?? null,
      align: 'end',
      hideBelow: 'md',
      cell: (listing) => (
        <span className="tabular-nums text-fg">
          {listing.listingType === 'Giveaway'
            ? '—'
            : formatMoney(listing.price, listing.currency)}
        </span>
      ),
    },
    {
      key: 'city',
      header: t('common.city'),
      sortValue: (listing) => listing.city,
      hideBelow: 'lg',
      cell: (listing) => (
        <CellStack primary={listing.city} secondary={listing.contactPhone} />
      ),
    },
    {
      key: 'status',
      header: t('common.status'),
      sortValue: (listing) => listing.status,
      cell: (listing) => (
        <div className="space-y-1">
          <StatusBadge status={listing.status} />
          {listing.blockReason && (
            <p className="max-w-48 truncate text-2xs text-danger" title={listing.blockReason}>
              {listing.blockReason}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: t('common.createdAt'),
      sortValue: (listing) => listing.createdAt,
      hideBelow: 'xl',
      align: 'end',
      cell: (listing) => <span className="tabular-nums">{formatDate(listing.createdAt)}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title={t('admin.marketplace.title')}
        description={t('admin.marketplace.description')}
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
        <Field label={t('common.search')} htmlFor="listing-search" className="min-w-56 flex-1">
          <SearchInput
            id="listing-search"
            value={search}
            onValueChange={onFilterChange(setSearch)}
            placeholder={t('admin.marketplace.searchPlaceholder')}
            clearLabel={t('common.clear')}
          />
        </Field>
        <Field
          label={t('admin.marketplace.statusFilter')}
          htmlFor="listing-status"
          className="w-full sm:w-48"
        >
          <Select
            id="listing-status"
            value={status}
            onChange={(event) =>
              onFilterChange(setStatus)(event.target.value as ListingStatus | '')
            }
          >
            <option value="">{t('admin.marketplace.allStatuses')}</option>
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
          title={t('admin.marketplace.loadError')}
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
            caption={t('admin.marketplace.title')}
            columns={columns}
            rows={query.data?.items}
            rowKey={(listing) => listing.id}
            loading={query.isLoading}
            skeletonRows={PAGE_SIZE}
            empty={
              <EmptyState
                icon={<ShoppingBag />}
                title={t('admin.marketplace.empty')}
                description={t('admin.marketplace.emptyHint')}
              />
            }
            rowActions={(listing) =>
              listing.status === 'Blocked' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<CircleCheck />}
                  disabled={unblockMutation.isPending}
                  onClick={() => setUnblockTarget(listing)}
                >
                  {t('admin.marketplace.unblock')}
                </Button>
              ) : listing.status === 'Active' ? (
                <Button
                  variant="danger"
                  size="sm"
                  icon={<Ban />}
                  disabled={blockMutation.isPending}
                  onClick={() => setBlockTarget(listing)}
                >
                  {t('admin.marketplace.block')}
                </Button>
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
        open={blockTarget !== null}
        onClose={closeBlockDialog}
        title={t('admin.marketplace.blockTitle')}
        description={blockTarget?.petName}
        footer={
          <>
            <Button variant="secondary" onClick={closeBlockDialog} disabled={blockMutation.isPending}>
              {t('common.cancel')}
            </Button>
            <Button variant="danger" loading={blockMutation.isPending} onClick={submitBlock}>
              {t('admin.marketplace.block')}
            </Button>
          </>
        }
      >
        <Field
          label={t('admin.marketplace.blockReason')}
          htmlFor="block-reason"
          error={reasonError ?? undefined}
          required
        >
          <Textarea
            id="block-reason"
            value={reason}
            aria-invalid={reasonError ? true : undefined}
            placeholder={t('admin.marketplace.blockReasonPlaceholder')}
            onChange={(event) => {
              setReason(event.target.value)
              if (reasonError) setReasonError(null)
            }}
          />
        </Field>
      </Modal>

      <ConfirmDialog
        open={unblockTarget !== null}
        onClose={() => setUnblockTarget(null)}
        onConfirm={() => unblockTarget && unblockMutation.mutate(unblockTarget.id)}
        title={t('admin.marketplace.unblock')}
        description={
          unblockTarget
            ? t('admin.marketplace.unblockConfirm', { name: unblockTarget.petName })
            : undefined
        }
        confirmLabel={t('admin.marketplace.unblock')}
        loading={unblockMutation.isPending}
      />
    </div>
  )
}
