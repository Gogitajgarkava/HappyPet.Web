import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNotify } from '../../hooks/useNotify'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import {
  getMyMarketplaceListings,
  withdrawMarketplaceListing,
} from '../../api/marketplace'
import { getErrorMessage } from '../../api/client'
import {
  Alert,
  Button,
  ConfirmDialog,
  PageHeader,
  Spinner,
} from '../../components/ui'
import {
  EmptyState,
  Pagination,
  StatusBadge,
  TableWrapper,
  Td,
  Th,
  formatDate,
  formatMoney,
} from '../../components/portal'
import { speciesLabels } from '../../components/public'

export function MyMarketplacePage() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const [toWithdraw, setToWithdraw] = useState<number | null>(null)
  const queryClient = useQueryClient()
  const setMessage = useNotify()

  const listings = useQuery({
    queryKey: ['marketplace', 'my', page],
    placeholderData: keepPreviousData,
    queryFn: () => getMyMarketplaceListings(page, 15),
  })

  const withdrawMutation = useMutation({
    mutationFn: (id: number) => withdrawMarketplaceListing(id),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: t('listing.withdrawn') })
      setToWithdraw(null)
      await queryClient.invalidateQueries({ queryKey: ['marketplace'] })
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  return (
    <div>
      <PageHeader
        title={t('account.myListings.title')}
        description={t('account.myListings.description')}
        action={
          <div className="flex gap-2">
            <Link
              to="/marketplace"
              className="inline-flex h-10.5 items-center rounded-control border border-line-strong bg-surface px-4.5 text-sm font-semibold text-fg hover:bg-surface-2"
            >
              {t('site.nav.marketplace')}
            </Link>
            <Link
              to="/marketplace/new"
              className="inline-flex h-10.5 items-center rounded-control bg-brand px-4.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
            >
              {t('account.myListings.newListing')}
            </Link>
          </div>
        }
      />

      {listings.isLoading && <Spinner label={t('account.myListings.loading')} />}

      {listings.isError && (
        <Alert title={t('account.myListings.loadError')}>
          <p>{getErrorMessage(listings.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void listings.refetch()}>
            {t('common.retry')}
          </Button>
        </Alert>
      )}

      {listings.data && listings.data.items.length === 0 && (
        <EmptyState title={t('account.myListings.empty')}>
          {t('account.myListings.emptyHint')}
        </EmptyState>
      )}

      {listings.data && listings.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>{t('account.myListings.colPet')}</Th>
                <Th>{t('account.myListings.colTypePrice')}</Th>
                <Th>{t('common.city')}</Th>
                <Th>{t('common.status')}</Th>
                <Th>{t('account.myListings.colCreatedExpires')}</Th>
                <Th className="text-right">{t('account.myListings.colActions')}</Th>
              </tr>
            </thead>
            <tbody>
              {listings.data.items.map((listing) => (
                <tr key={listing.id} className="hover:bg-surface-2">
                  <Td>
                    <div className="font-semibold text-fg">{listing.petName}</div>
                    <div className="text-xs text-fg-muted">
                      {speciesLabels[listing.species]}
                      {listing.breed ? ` · ${listing.breed}` : ''}
                    </div>
                    <div className="text-xs text-fg-muted">ID {listing.id}</div>
                  </Td>
                  <Td>
                    <div>{t(`listingType.${listing.listingType}`)}</div>
                    <div className="text-xs text-fg-muted">
                      {listing.listingType === 'Sale'
                        ? formatMoney(listing.price, listing.currency)
                        : t('common.none')}
                    </div>
                  </Td>
                  <Td>{listing.city}</Td>
                  <Td>
                    <StatusBadge status={listing.status} />
                  </Td>
                  <Td>
                    <div className="text-xs">{formatDate(listing.createdAt)}</div>
                    <div className="text-xs text-fg-muted">{formatDate(listing.expiresAt)}</div>
                  </Td>
                  <Td className="text-right">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Link
                        to={`/marketplace/${listing.id}`}
                        className="rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-fg-muted hover:bg-surface-2"
                      >
                        {t('account.myListings.view')}
                      </Link>
                      {listing.status === 'Active' && (
                        <>
                          <Link
                            to={`/marketplace/${listing.id}/edit`}
                            className="rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-fg-muted hover:bg-surface-2"
                          >
                            {t('listing.edit')}
                          </Link>
                          <Button
                            variant="danger"
                            className="px-3 py-1.5 text-xs"
                            loading={withdrawMutation.isPending}
                            onClick={() => setToWithdraw(listing.id)}
                          >
                            {t('listing.withdraw')}
                          </Button>
                        </>
                      )}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
          <Pagination
            page={listings.data.page}
            totalPages={listings.data.totalPages}
            totalCount={listings.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={toWithdraw !== null}
        onClose={() => setToWithdraw(null)}
        onConfirm={() => toWithdraw !== null && withdrawMutation.mutate(toWithdraw)}
        title={t('listing.withdraw')}
        description={t('account.myListings.withdrawConfirm')}
        confirmLabel={t('listing.withdraw')}
        tone="danger"
        loading={withdrawMutation.isPending}
      />
    </div>
  )
}
