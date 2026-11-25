import { Fragment, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  blockMarketplaceListing,
  getAdminMarketplaceListings,
  unblockMarketplaceListing,
} from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import {
  EmptyState,
  FilterBar,
  Pagination,
  StatusBadge,
  TableWrapper,
  Td,
  Th,
  formatDate,
  formatMoney,
} from '../../components/portal'
import type { ListingStatus } from '../../types/api'

const statusOptions: Array<{ value: ListingStatus; label: string }> = [
  { value: 'Active', label: 'აქტიური' },
  { value: 'Blocked', label: 'დაბლოკილი' },
  { value: 'Completed', label: 'დასრულებული' },
  { value: 'Expired', label: 'ვადაგასული' },
  { value: 'Withdrawn', label: 'გაუქმებული' },
]

export function AdminMarketplacePage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<ListingStatus | ''>('')
  const [applied, setApplied] = useState({ search: '', status: '' as ListingStatus | '' })
  const [page, setPage] = useState(1)
  const [actionId, setActionId] = useState<number | null>(null)
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const query = useQuery({
    queryKey: ['admin', 'marketplace', applied, page],
    queryFn: () =>
      getAdminMarketplaceListings({
        search: applied.search,
        status: applied.status,
        page,
        pageSize: 15,
      }),
  })

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'marketplace'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard', 'shelters'] }),
    ])
  }

  const blockMutation = useMutation({
    mutationFn: ({ id, reason: blockReason }: { id: number; reason: string }) =>
      blockMarketplaceListing(id, blockReason),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'განცხადება დაიბლოკა.' })
      setActionId(null)
      setReason('')
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const unblockMutation = useMutation({
    mutationFn: unblockMarketplaceListing,
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'განცხადება განიბლოკა.' })
      setActionId(null)
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  function applyFilters(event: FormEvent) {
    event.preventDefault()
    setPage(1)
    setApplied({ search: search.trim(), status })
  }

  function resetFilters() {
    setSearch('')
    setStatus('')
    setPage(1)
    setApplied({ search: '', status: '' })
  }

  function submitBlock(event: FormEvent) {
    event.preventDefault()
    if (!actionId) return
    if (!reason.trim()) {
      setMessage({ tone: 'error', text: 'დაბლოკვის მიზეზი სავალდებულოა.' })
      return
    }
    blockMutation.mutate({ id: actionId, reason: reason.trim() })
  }

  return (
    <div>
      <PageHeader
        title="მარკეტპლეისი"
        description="ყველა სტატუსის განცხადება, მოდერაცია და დაბლოკვის ისტორია."
        action={
          <Button variant="secondary" onClick={() => void query.refetch()}>
            განახლება
          </Button>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <FilterBar>
        <form className="flex flex-1 flex-wrap items-end gap-3" onSubmit={applyFilters}>
          <div className="min-w-56 flex-1">
            <Field label="ძებნა" htmlFor="listing-search">
              <input
                id="listing-search"
                className={inputClass}
                placeholder="ცხოველის სახელი, ჯიში, ქალაქი, ტელეფონი"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </Field>
          </div>
          <div className="w-44">
            <Field label="სტატუსი" htmlFor="listing-status">
              <select
                id="listing-status"
                className={inputClass}
                value={status}
                onChange={(event) => setStatus(event.target.value as ListingStatus | '')}
              >
                <option value="">ყველა</option>
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Button type="submit">ძებნა</Button>
          <Button type="button" variant="ghost" onClick={resetFilters}>
            გასუფთავება
          </Button>
        </form>
      </FilterBar>

      {query.isLoading && <Spinner label="განცხადებები იტვირთება…" />}

      {query.isError && (
        <Alert title="განცხადებები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(query.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void query.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {query.data && query.data.items.length === 0 && (
        <EmptyState title="განცხადებები ვერ მოიძებნა">
          შეცვალე ძებნის ან სტატუსის ფილტრი.
        </EmptyState>
      )}

      {query.data && query.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>ცხოველი</Th>
                <Th>ტიპი / ფასი</Th>
                <Th>გამყიდველი</Th>
                <Th>სტატუსი</Th>
                <Th>თარიღები</Th>
                <Th className="text-right">მოქმედება</Th>
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((listing) => {
                const primary = listing.photos.find((photo) => photo.isPrimary) ?? listing.photos[0]
                return (
                  <Fragment key={listing.id}>
                    <tr className="hover:bg-stone-50/70">
                      <Td>
                        <div className="flex items-center gap-3">
                          <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-stone-100 text-xl">
                            {primary ? (
                              <img
                                src={primary.url}
                                alt={listing.petName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span aria-hidden>🐾</span>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-stone-900">{listing.petName}</div>
                            <div className="text-xs text-stone-500">
                              {listing.species}
                              {listing.breed ? ` · ${listing.breed}` : ''}
                            </div>
                            <div className="text-xs text-stone-500">{listing.city}</div>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <div className="font-medium">
                          {listing.listingType === 'Sale' ? 'გაყიდვა' : 'ჩუქება'}
                        </div>
                        <div className="text-xs text-stone-500">
                          {formatMoney(listing.price, listing.currency)}
                        </div>
                      </Td>
                      <Td>
                        <div>ID {listing.sellerId}</div>
                        <div className="text-xs text-stone-500">{listing.contactPhone}</div>
                      </Td>
                      <Td>
                        <StatusBadge status={listing.status} />
                        {listing.blockReason && (
                          <div className="mt-1 max-w-48 text-xs text-red-700">{listing.blockReason}</div>
                        )}
                      </Td>
                      <Td>
                        <div className="text-xs">შექმნა: {formatDate(listing.createdAt)}</div>
                        <div className="text-xs text-stone-500">
                          ვადა: {formatDate(listing.expiresAt)}
                        </div>
                        {listing.blockedAt && (
                          <div className="text-xs text-red-600">
                            დაბლოკვა: {formatDate(listing.blockedAt)}
                          </div>
                        )}
                      </Td>
                      <Td className="text-right">
                        {listing.status === 'Active' && (
                          <Button
                            variant="danger"
                            className="px-3 py-1.5 text-xs"
                            onClick={() => {
                              setActionId(listing.id)
                              setReason('')
                            }}
                          >
                            დაბლოკვა
                          </Button>
                        )}
                        {listing.status === 'Blocked' && (
                          <Button
                            variant="secondary"
                            className="px-3 py-1.5 text-xs"
                            loading={unblockMutation.isPending}
                            onClick={() => unblockMutation.mutate(listing.id)}
                          >
                            განბლოკვა
                          </Button>
                        )}
                      </Td>
                    </tr>
                    {actionId === listing.id && (
                      <tr>
                        <td colSpan={6} className="border-b border-stone-200 bg-red-50/50 px-4 py-4">
                          <form className="flex flex-wrap items-end gap-3" onSubmit={submitBlock}>
                            <div className="min-w-64 flex-1">
                              <Field label="დაბლოკვის მიზეზი" htmlFor={`block-reason-${listing.id}`}>
                                <input
                                  id={`block-reason-${listing.id}`}
                                  className={inputClass}
                                  placeholder="მიუთითე მიზეზი, რომელიც გამოჩნდება განცხადებაზე"
                                  value={reason}
                                  onChange={(event) => setReason(event.target.value)}
                                />
                              </Field>
                            </div>
                            <Button type="submit" variant="danger" loading={blockMutation.isPending}>
                              დაბლოკვა
                            </Button>
                            <Button type="button" variant="ghost" onClick={() => setActionId(null)}>
                              გაუქმება
                            </Button>
                          </form>
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td colSpan={6} className="border-b border-stone-100 bg-white px-4 py-2">
                        <details>
                          <summary className="cursor-pointer text-xs font-medium text-stone-500 hover:text-stone-800">
                            დეტალები და აღწერა
                          </summary>
                          <div className="mt-2 grid gap-3 text-xs text-stone-600 sm:grid-cols-2">
                            <div>
                              <p>
                                <span className="font-semibold text-stone-800">აღწერა:</span>{' '}
                                {listing.description || '—'}
                              </p>
                              <p className="mt-1">
                                <span className="font-semibold text-stone-800">მიკროჩიპი:</span>{' '}
                                {listing.microchipNumber || '—'}
                              </p>
                            </div>
                            <div>
                              <p>
                                <span className="font-semibold text-stone-800">ასაკი:</span>{' '}
                                {listing.ageWeeks} კვირა
                              </p>
                              <p className="mt-1">
                                <span className="font-semibold text-stone-800">ვაქცინაცია:</span>{' '}
                                {listing.isVaccinated ? 'კი' : 'არა'}
                              </p>
                              <p className="mt-1">
                                <span className="font-semibold text-stone-800">სტერილიზაცია:</span>{' '}
                                {listing.isSterilized ? 'კი' : 'არა'}
                              </p>
                            </div>
                          </div>
                        </details>
                      </td>
                    </tr>
                  </Fragment>
                )
              })}
            </tbody>
          </TableWrapper>
          <Pagination
            page={query.data.page}
            totalPages={query.data.totalPages}
            totalCount={query.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
