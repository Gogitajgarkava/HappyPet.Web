import { Fragment, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getOperatorDashboard,
  getOperatorTransfers,
  markTransferSynced,
  rejectTransfer,
} from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import {
  EmptyState,
  FilterBar,
  Pagination,
  StatCard,
  StatusBadge,
  TableWrapper,
  Td,
  Th,
  formatDateTime,
  formatMoney,
} from '../../components/portal'
import type { OwnershipTransferStatus } from '../../types/api'

type ActionType = 'sync' | 'reject'

export function AdminTransfersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<OwnershipTransferStatus | ''>('')
  const [applied, setApplied] = useState({
    search: '',
    status: '' as OwnershipTransferStatus | '',
  })
  const [page, setPage] = useState(1)
  const [action, setAction] = useState<{ id: number; type: ActionType } | null>(null)
  const [airsReference, setAirsReference] = useState('')
  const [buyerUserId, setBuyerUserId] = useState('')
  const [buyerAddress, setBuyerAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const stats = useQuery({
    queryKey: ['admin', 'transfers', 'dashboard'],
    queryFn: getOperatorDashboard,
  })

  const query = useQuery({
    queryKey: ['admin', 'transfers', applied, page],
    queryFn: () =>
      getOperatorTransfers({
        search: applied.search,
        status: applied.status,
        page,
        pageSize: 15,
      }),
  })

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'transfers'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard', 'transfers'] }),
    ])
  }

  const syncMutation = useMutation({
    mutationFn: ({ id }: { id: number }) =>
      markTransferSynced(id, {
        airsReference: airsReference.trim(),
        buyerUserId: buyerUserId ? Number(buyerUserId) : undefined,
        buyerAddress: buyerAddress.trim() || undefined,
        notes: notes.trim() || undefined,
      }),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'გადაცემა AIRS-თან სინქრონიზებულად მოინიშნა.' })
      closeAction()
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id }: { id: number }) =>
      rejectTransfer(id, { reason: reason.trim(), notes: notes.trim() || undefined }),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'გადაცემა უარყოფილია.' })
      closeAction()
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  function closeAction() {
    setAction(null)
    setAirsReference('')
    setBuyerUserId('')
    setBuyerAddress('')
    setNotes('')
    setReason('')
  }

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

  function submitSync(event: FormEvent) {
    event.preventDefault()
    if (!action) return
    if (!airsReference.trim()) {
      setMessage({ tone: 'error', text: 'AIRS-ის ნომერი სავალდებულოა.' })
      return
    }
    syncMutation.mutate({ id: action.id })
  }

  function submitReject(event: FormEvent) {
    event.preventDefault()
    if (!action) return
    if (!reason.trim()) {
      setMessage({ tone: 'error', text: 'უარყოფის მიზეზი სავალდებულოა.' })
      return
    }
    rejectMutation.mutate({ id: action.id })
  }

  return (
    <div>
      <PageHeader
        title="მფლობელობის გადაცემები"
        description="მარკეტპლეისზე დასრულებული გაყიდვებისა და ჩუქების AIRS-თან სინქრონიზაცია."
        action={
          <Button variant="secondary" onClick={() => void query.refetch()}>
            განახლება
          </Button>
        }
      />

      {stats.data && (
        <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="მოლოდინში" value={stats.data.pendingTransfers} tone="amber" icon="⏳" />
          <StatCard label="სინქრონიზებული" value={stats.data.syncedTransfers} icon="✅" />
          <StatCard label="უარყოფილი" value={stats.data.rejectedTransfers} tone="red" icon="⛔" />
          <StatCard label="სულ" value={stats.data.totalTransfers} tone="stone" icon="🔄" />
        </div>
      )}

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <FilterBar>
        <form className="flex flex-1 flex-wrap items-end gap-3" onSubmit={applyFilters}>
          <div className="min-w-56 flex-1">
            <Field label="ძებნა" htmlFor="transfer-search">
              <input
                id="transfer-search"
                className={inputClass}
                placeholder="ცხოველი, მყიდველი, პირადი ნომერი, AIRS"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </Field>
          </div>
          <div className="w-52">
            <Field label="სტატუსი" htmlFor="transfer-status">
              <select
                id="transfer-status"
                className={inputClass}
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as OwnershipTransferStatus | '')
                }
              >
                <option value="">ყველა</option>
                <option value="PendingAirsSync">AIRS-ის სინქრონიზაცია</option>
                <option value="Synced">სინქრონიზებული</option>
                <option value="Rejected">უარყოფილი</option>
              </select>
            </Field>
          </div>
          <Button type="submit">ძებნა</Button>
          <Button type="button" variant="ghost" onClick={resetFilters}>
            გასუფთავება
          </Button>
        </form>
      </FilterBar>

      {query.isLoading && <Spinner label="გადაცემები იტვირთება…" />}

      {query.isError && (
        <Alert title="გადაცემები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(query.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void query.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {query.data && query.data.items.length === 0 && (
        <EmptyState title="გადაცემები ვერ მოიძებნა">
          შეცვალე ძებნის ან სტატუსის ფილტრი.
        </EmptyState>
      )}

      {query.data && query.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>ცხოველი / განცხადება</Th>
                <Th>მყიდველი</Th>
                <Th>ტიპი / ფასი</Th>
                <Th>სტატუსი</Th>
                <Th>თარიღები</Th>
                <Th className="text-right">მოქმედება</Th>
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((transfer) => (
                <Fragment key={transfer.id}>
                  <tr className="hover:bg-stone-50/70">
                    <Td>
                      <div className="font-semibold text-stone-900">{transfer.petName}</div>
                      <div className="text-xs text-stone-500">
                        ID {transfer.id} · განცხადება #{transfer.listingId}
                      </div>
                      {transfer.microchipNumber && (
                        <div className="font-mono text-xs text-stone-500">
                          {transfer.microchipNumber}
                        </div>
                      )}
                    </Td>
                    <Td>
                      <div>{transfer.buyerFullName || '—'}</div>
                      <div className="text-xs text-stone-500">{transfer.buyerPersonalId || '—'}</div>
                      <div className="text-xs text-stone-500">{transfer.buyerPhone || '—'}</div>
                    </Td>
                    <Td>
                      <div>{transfer.transferType === 'Sale' ? 'გაყიდვა' : 'ჩუქება'}</div>
                      <div className="text-xs text-stone-500">
                        {formatMoney(transfer.price, transfer.currency)}
                      </div>
                    </Td>
                    <Td>
                      <StatusBadge status={transfer.status} />
                      {transfer.airsReference && (
                        <div className="mt-1 font-mono text-xs text-stone-500">
                          {transfer.airsReference}
                        </div>
                      )}
                      {transfer.rejectionReason && (
                        <div className="mt-1 max-w-48 text-xs text-red-700">
                          {transfer.rejectionReason}
                        </div>
                      )}
                    </Td>
                    <Td>
                      <div className="text-xs">გადაცემა: {formatDateTime(transfer.transferredAt)}</div>
                      <div className="text-xs text-stone-500">
                        AIRS: {formatDateTime(transfer.airsSyncedAt)}
                      </div>
                      <div className="text-xs text-stone-500">
                        შექმნა: {formatDateTime(transfer.createdAt)}
                      </div>
                    </Td>
                    <Td className="text-right">
                      {transfer.status === 'PendingAirsSync' ? (
                        <div className="flex flex-col items-end gap-1.5">
                          <Button
                            className="px-3 py-1.5 text-xs"
                            onClick={() => {
                              closeAction()
                              setAction({ id: transfer.id, type: 'sync' })
                            }}
                          >
                            სინქრონიზაცია
                          </Button>
                          <Button
                            variant="danger"
                            className="px-3 py-1.5 text-xs"
                            onClick={() => {
                              closeAction()
                              setAction({ id: transfer.id, type: 'reject' })
                            }}
                          >
                            უარყოფა
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-stone-400">—</span>
                      )}
                    </Td>
                  </tr>

                  {action?.id === transfer.id && (
                    <tr>
                      <td
                        colSpan={6}
                        className={
                          action.type === 'sync'
                            ? 'border-b border-stone-200 bg-brand-50/50 px-4 py-4'
                            : 'border-b border-stone-200 bg-red-50/50 px-4 py-4'
                        }
                      >
                        {action.type === 'sync' ? (
                          <form className="flex flex-wrap items-end gap-3" onSubmit={submitSync}>
                            <div className="w-52">
                              <Field label="AIRS-ის ნომერი" htmlFor={`airs-${transfer.id}`}>
                                <input
                                  id={`airs-${transfer.id}`}
                                  className={inputClass}
                                  value={airsReference}
                                  onChange={(event) => setAirsReference(event.target.value)}
                                  placeholder="მაგ. AIRS-2026-001"
                                />
                              </Field>
                            </div>
                            <div className="w-40">
                              <Field label="მყიდველის ID" htmlFor={`buyer-${transfer.id}`} hint="არასავალდებულო">
                                <input
                                  id={`buyer-${transfer.id}`}
                                  className={inputClass}
                                  value={buyerUserId}
                                  onChange={(event) => setBuyerUserId(event.target.value)}
                                  inputMode="numeric"
                                />
                              </Field>
                            </div>
                            <div className="w-56">
                              <Field label="მყიდველის მისამართი" htmlFor={`address-${transfer.id}`}>
                                <input
                                  id={`address-${transfer.id}`}
                                  className={inputClass}
                                  value={buyerAddress}
                                  onChange={(event) => setBuyerAddress(event.target.value)}
                                />
                              </Field>
                            </div>
                            <div className="min-w-48 flex-1">
                              <Field label="შენიშვნა" htmlFor={`notes-${transfer.id}`}>
                                <input
                                  id={`notes-${transfer.id}`}
                                  className={inputClass}
                                  value={notes}
                                  onChange={(event) => setNotes(event.target.value)}
                                />
                              </Field>
                            </div>
                            <Button type="submit" loading={syncMutation.isPending}>
                              სინქრონიზაცია
                            </Button>
                            <Button type="button" variant="ghost" onClick={closeAction}>
                              გაუქმება
                            </Button>
                          </form>
                        ) : (
                          <form className="flex flex-wrap items-end gap-3" onSubmit={submitReject}>
                            <div className="min-w-64 flex-1">
                              <Field label="უარყოფის მიზეზი" htmlFor={`reason-${transfer.id}`}>
                                <input
                                  id={`reason-${transfer.id}`}
                                  className={inputClass}
                                  value={reason}
                                  onChange={(event) => setReason(event.target.value)}
                                  placeholder="მიუთითე მიზეზი"
                                />
                              </Field>
                            </div>
                            <div className="min-w-48 flex-1">
                              <Field label="შენიშვნა" htmlFor={`reject-notes-${transfer.id}`}>
                                <input
                                  id={`reject-notes-${transfer.id}`}
                                  className={inputClass}
                                  value={notes}
                                  onChange={(event) => setNotes(event.target.value)}
                                />
                              </Field>
                            </div>
                            <Button
                              type="submit"
                              variant="danger"
                              loading={rejectMutation.isPending}
                            >
                              უარყოფა
                            </Button>
                            <Button type="button" variant="ghost" onClick={closeAction}>
                              გაუქმება
                            </Button>
                          </form>
                        )}
                      </td>
                    </tr>
                  )}

                  <tr>
                    <td colSpan={6} className="border-b border-stone-100 bg-white px-4 py-2">
                      <details>
                        <summary className="cursor-pointer text-xs font-medium text-stone-500 hover:text-stone-800">
                          დეტალები
                        </summary>
                        <div className="mt-2 grid gap-2 text-xs text-stone-600 sm:grid-cols-2">
                          <p>
                            <span className="font-semibold text-stone-800">გამყიდველი:</span>{' '}
                            {transfer.sellerFullName || `ID ${transfer.sellerId}`}
                          </p>
                          <p>
                            <span className="font-semibold text-stone-800">მყიდველის მისამართი:</span>{' '}
                            {transfer.buyerAddress || '—'}
                          </p>
                          <p>
                            <span className="font-semibold text-stone-800">ოპერატორის შენიშვნა:</span>{' '}
                            {transfer.operatorNotes || '—'}
                          </p>
                          <p>
                            <span className="font-semibold text-stone-800">დამატებითი შენიშვნა:</span>{' '}
                            {transfer.notes || '—'}
                          </p>
                        </div>
                      </details>
                    </td>
                  </tr>
                </Fragment>
              ))}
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
