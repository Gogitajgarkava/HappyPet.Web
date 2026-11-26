import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getMyMarketplaceListings,
  withdrawMarketplaceListing,
} from '../../api/marketplace'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, PageHeader, Spinner } from '../../components/ui'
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
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const listings = useQuery({
    queryKey: ['marketplace', 'my', page],
    queryFn: () => getMyMarketplaceListings(page, 15),
  })

  const withdrawMutation = useMutation({
    mutationFn: (id: number) => withdrawMarketplaceListing(id),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'განცხადება გაუქმდა.' })
      await queryClient.invalidateQueries({ queryKey: ['marketplace'] })
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  return (
    <div>
      <PageHeader
        title="ჩემი განცხადებები"
        description="ბაზარზე გამოქვეყნებული განცხადებების მართვა."
        action={
          <div className="flex gap-2">
            <Link
              to="/marketplace"
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
            >
              ბაზარი
            </Link>
            <Link
              to="/marketplace/new"
              className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              + ახალი განცხადება
            </Link>
          </div>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      {listings.isLoading && <Spinner label="განცხადებები იტვირთება…" />}

      {listings.isError && (
        <Alert title="განცხადებები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(listings.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void listings.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {listings.data && listings.data.items.length === 0 && (
        <EmptyState title="განცხადებები არ არის">
          გამოაქვეყნე პირველი განცხადება ბაზარზე.
        </EmptyState>
      )}

      {listings.data && listings.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>ცხოველი</Th>
                <Th>ტიპი / ფასი</Th>
                <Th>ქალაქი</Th>
                <Th>სტატუსი</Th>
                <Th>შექმნა / ვადა</Th>
                <Th className="text-right">მოქმედება</Th>
              </tr>
            </thead>
            <tbody>
              {listings.data.items.map((listing) => (
                <tr key={listing.id} className="hover:bg-stone-50/70">
                  <Td>
                    <div className="font-semibold text-stone-900">{listing.petName}</div>
                    <div className="text-xs text-stone-500">
                      {speciesLabels[listing.species]}
                      {listing.breed ? ` · ${listing.breed}` : ''}
                    </div>
                    <div className="text-xs text-stone-500">ID {listing.id}</div>
                  </Td>
                  <Td>
                    <div>{listing.listingType === 'Sale' ? 'იყიდება' : 'უსასყიდლოდ'}</div>
                    <div className="text-xs text-stone-500">
                      {listing.listingType === 'Sale'
                        ? formatMoney(listing.price, listing.currency)
                        : '—'}
                    </div>
                  </Td>
                  <Td>{listing.city}</Td>
                  <Td>
                    <StatusBadge status={listing.status} />
                  </Td>
                  <Td>
                    <div className="text-xs">{formatDate(listing.createdAt)}</div>
                    <div className="text-xs text-stone-500">{formatDate(listing.expiresAt)}</div>
                  </Td>
                  <Td className="text-right">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Link
                        to={`/marketplace/${listing.id}`}
                        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                      >
                        ნახვა
                      </Link>
                      {listing.status === 'Active' && (
                        <>
                          <Link
                            to={`/marketplace/${listing.id}/edit`}
                            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                          >
                            რედაქტირება
                          </Link>
                          <Button
                            variant="danger"
                            className="px-3 py-1.5 text-xs"
                            loading={withdrawMutation.isPending}
                            onClick={() => {
                              if (window.confirm('განცხადება გაუქმდება. გავაგრძელოთ?')) {
                                withdrawMutation.mutate(listing.id)
                              }
                            }}
                          >
                            გაუქმება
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
    </div>
  )
}
