import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  approveApplication,
  completeApplication,
  getAdoptionListing,
  getListingApplications,
  rejectApplication,
} from '../../api/shelter'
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
  formatDateTime,
} from '../../components/portal'
import type { AdoptionApplicationStatus } from '../../types/api'

type ApplicationAction = 'approve' | 'reject' | 'complete'

export function ShelterListingApplicationsPage() {
  const { id } = useParams()
  const listingId = Number(id)
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AdoptionApplicationStatus | ''>('')
  const [page, setPage] = useState(1)
  const [action, setAction] = useState<{ id: number; type: ApplicationAction } | null>(null)
  const [note, setNote] = useState('')
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const listing = useQuery({
    queryKey: ['shelter', 'listing', listingId],
    queryFn: () => getAdoptionListing(listingId),
    enabled: Number.isFinite(listingId),
  })

  const applications = useQuery({
    queryKey: ['shelter', 'listing-applications', listingId, status, page],
    queryFn: () => getListingApplications(listingId, { status, page, pageSize: 15 }),
    enabled: Number.isFinite(listingId),
  })

  const mutation = useMutation({
    mutationFn: ({ type }: { type: ApplicationAction }) => {
      if (!action) throw new Error('no application selected')
      if (type === 'approve') return approveApplication(action.id, { note: note.trim() || null })
      if (type === 'reject') return rejectApplication(action.id, { note: note.trim() || null })
      return completeApplication(action.id, { note: note.trim() || null })
    },
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'განაცხადის სტატუსი განახლდა.' })
      setAction(null)
      setNote('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['shelter', 'listing-applications', listingId] }),
        queryClient.invalidateQueries({ queryKey: ['shelter', 'dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['shelter', 'listings'] }),
      ])
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  function submitAction(event: FormEvent) {
    event.preventDefault()
    if (!action) return
    if (action.type === 'reject' && !note.trim()) {
      setMessage({ tone: 'error', text: 'უარყოფის მიზეზი სავალდებულოა.' })
      return
    }
    mutation.mutate({ type: action.type })
  }

  if (!Number.isFinite(listingId)) {
    return <Alert tone="error">განცხადების ID არასწორია.</Alert>
  }

  return (
    <div>
      <PageHeader
        title={listing.data ? `განაცხადები · ${listing.data.petName}` : 'აპლიკაციები'}
        description="ადოპციის მსურველების განაცხადების განხილვა, დადასტურება და დასრულება."
        action={
          <Link
            to="/shelter/listings"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            ← განცხადებებზე დაბრუნება
          </Link>
        }
      />

      {listing.data && (
        <div className="mb-4 rounded-2xl border border-stone-200 bg-white p-4 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={listing.data.status} />
            <span className="text-stone-600">{listing.data.city}</span>
            <span className="text-stone-500">გამოქვეყნდა: {formatDate(listing.data.publishedAt)}</span>
            <span className="text-stone-500">ID {listing.data.id}</span>
          </div>
          {listing.data.description && (
            <p className="mt-2 text-stone-600">{listing.data.description}</p>
          )}
        </div>
      )}

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <FilterBar>
        <div className="w-52">
          <Field label="სტატუსი" htmlFor="application-status">
            <select
              id="application-status"
              className={inputClass}
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as AdoptionApplicationStatus | '')
                setPage(1)
              }}
            >
              <option value="">ყველა</option>
              <option value="Pending">მოლოდინში</option>
              <option value="Approved">დადასტურებული</option>
              <option value="Rejected">უარყოფილი</option>
              <option value="Withdrawn">გაუქმებული</option>
              <option value="Completed">დასრულებული</option>
            </select>
          </Field>
        </div>
        <Button variant="secondary" onClick={() => void applications.refetch()}>
          განახლება
        </Button>
      </FilterBar>

      {applications.isLoading && <Spinner label="განაცხადები იტვირთება…" />}

      {applications.isError && (
        <Alert title="განაცხადები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(applications.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void applications.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {applications.data && applications.data.items.length === 0 && (
        <EmptyState title="განაცხადები არ არის">
          ამ განცხადებაზე ჯერ არცერთი ადოპციის მსურველი არ დარეგისტრირებულა.
        </EmptyState>
      )}

      {applications.data && applications.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>განმცხადებელი</Th>
                <Th>კონტაქტი</Th>
                <Th>შეტყობინება</Th>
                <Th>სტატუსი</Th>
                <Th>თარიღი</Th>
                <Th className="text-right">მოქმედება</Th>
              </tr>
            </thead>
            <tbody>
              {applications.data.items.map((application) => (
                <tr key={application.id} className="hover:bg-stone-50/70">
                  <Td>
                    <div className="font-semibold text-stone-900">{application.fullName}</div>
                    <div className="text-xs text-stone-500">
                      მომხმარებელი #{application.applicantUserId}
                    </div>
                  </Td>
                  <Td>
                    <div>{application.email}</div>
                    <div className="text-xs text-stone-500">{application.phone}</div>
                    {application.address && (
                      <div className="text-xs text-stone-500">{application.address}</div>
                    )}
                  </Td>
                  <Td>
                    <p className="max-w-64 whitespace-pre-line text-xs text-stone-600">
                      {application.message || '—'}
                    </p>
                    {application.decisionNote && (
                      <p className="mt-1 max-w-64 text-xs text-stone-500">
                        გადაწყვეტილება: {application.decisionNote}
                      </p>
                    )}
                  </Td>
                  <Td>
                    <StatusBadge status={application.status} />
                    {application.reviewedAt && (
                      <div className="mt-1 text-xs text-stone-500">
                        {formatDate(application.reviewedAt)}
                      </div>
                    )}
                  </Td>
                  <Td>
                    <div className="text-xs">{formatDateTime(application.createdAt)}</div>
                  </Td>
                  <Td className="text-right">
                    <div className="flex flex-col items-end gap-1.5">
                      {application.status === 'Pending' && (
                        <>
                          <Button
                            className="px-3 py-1.5 text-xs"
                            onClick={() => {
                              setAction({ id: application.id, type: 'approve' })
                              setNote('')
                            }}
                          >
                            დადასტურება
                          </Button>
                          <Button
                            variant="danger"
                            className="px-3 py-1.5 text-xs"
                            onClick={() => {
                              setAction({ id: application.id, type: 'reject' })
                              setNote('')
                            }}
                          >
                            უარყოფა
                          </Button>
                        </>
                      )}
                      {application.status === 'Approved' && (
                        <Button
                          className="px-3 py-1.5 text-xs"
                          onClick={() => {
                            setAction({ id: application.id, type: 'complete' })
                            setNote('')
                          }}
                        >
                          ადოპციის დასრულება
                        </Button>
                      )}
                      {application.status !== 'Pending' && application.status !== 'Approved' && (
                        <span className="text-xs text-stone-400">—</span>
                      )}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
          <Pagination
            page={applications.data.page}
            totalPages={applications.data.totalPages}
            totalCount={applications.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}

      {action && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-stone-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-5 shadow-xl">
            <h2 className="text-lg font-bold text-stone-900">
              {action.type === 'approve'
                ? 'განაცხადის დადასტურება'
                : action.type === 'reject'
                  ? 'განაცხადის უარყოფა'
                  : 'ადოპციის დასრულება'}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {action.type === 'reject'
                ? 'მიუთითე უარყოფის მიზეზი — ის გამოჩნდება განმცხადებლისთვის.'
                : 'დამატებითი შენიშვნა არასავალდებულოა.'}
            </p>
            <form className="mt-4 space-y-4" onSubmit={submitAction}>
              <Field label={action.type === 'reject' ? 'მიზეზი *' : 'შენიშვნა'} htmlFor="decision-note">
                <textarea
                  id="decision-note"
                  className={`${inputClass} min-h-24`}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </Field>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setAction(null)}>
                  გაუქმება
                </Button>
                <Button
                  type="submit"
                  variant={action.type === 'reject' ? 'danger' : 'primary'}
                  loading={mutation.isPending}
                >
                  დადასტურება
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
