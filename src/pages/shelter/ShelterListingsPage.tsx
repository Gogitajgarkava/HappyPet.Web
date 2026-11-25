import { Fragment, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/AuthContext'
import { getPetsByOwner } from '../../api/pets'
import {
  createAdoptionListing,
  getMyAdoptionListings,
  pauseAdoptionListing,
  resumeAdoptionListing,
  updateAdoptionListing,
  withdrawAdoptionListing,
} from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Card, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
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
import type { AdoptionListingStatus, CreateAdoptionListingRequest } from '../../types/api'

const emptyCreate: CreateAdoptionListingRequest = {
  petId: 0,
  description: '',
  city: '',
  adoptionFee: null,
  isUrgent: false,
}

interface EditState {
  id: number
  description: string
  city: string
  adoptionFee: string
  isUrgent: boolean
}

export function ShelterListingsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AdoptionListingStatus | ''>('')
  const [page, setPage] = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState<CreateAdoptionListingRequest>(emptyCreate)
  const [feeInput, setFeeInput] = useState('')
  const [edit, setEdit] = useState<EditState | null>(null)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const listings = useQuery({
    queryKey: ['shelter', 'listings', status, page],
    queryFn: () => getMyAdoptionListings({ status, page, pageSize: 15 }),
  })

  const pets = useQuery({
    queryKey: ['pets', user?.id, 'shelter'],
    queryFn: () => getPetsByOwner(user!.id, 1, 100),
    enabled: Boolean(user),
  })

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['shelter', 'listings'] }),
      queryClient.invalidateQueries({ queryKey: ['shelter', 'dashboard'] }),
    ])
  }

  const createMutation = useMutation({
    mutationFn: () =>
      createAdoptionListing({
        ...createForm,
        description: createForm.description?.trim() || null,
        city: createForm.city.trim(),
        adoptionFee: feeInput.trim() ? Number(feeInput) : null,
      }),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'განცხადება შეიქმნა.' })
      setShowCreate(false)
      setCreateForm(emptyCreate)
      setFeeInput('')
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!edit) throw new Error('no edit state')
      return updateAdoptionListing(edit.id, {
        description: edit.description.trim() || null,
        city: edit.city.trim(),
        adoptionFee: edit.adoptionFee.trim() ? Number(edit.adoptionFee) : null,
        isUrgent: edit.isUrgent,
      })
    },
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'განცხადება განახლდა.' })
      setEdit(null)
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'pause' | 'resume' | 'withdraw' }) => {
      if (action === 'pause') return pauseAdoptionListing(id)
      if (action === 'resume') return resumeAdoptionListing(id)
      return withdrawAdoptionListing(id)
    },
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'სტატუსი განახლდა.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  function submitCreate(event: FormEvent) {
    event.preventDefault()
    if (!createForm.petId) {
      setMessage({ tone: 'error', text: 'აირჩიე ცხოველი.' })
      return
    }
    if (!createForm.city.trim()) {
      setMessage({ tone: 'error', text: 'ქალაქი სავალდებულოა.' })
      return
    }
    createMutation.mutate()
  }

  function submitEdit(event: FormEvent) {
    event.preventDefault()
    if (!edit) return
    if (!edit.city.trim()) {
      setMessage({ tone: 'error', text: 'ქალაქი სავალდებულოა.' })
      return
    }
    updateMutation.mutate()
  }

  return (
    <div>
      <PageHeader
        title="ადოპციის განცხადებები"
        description="შექმენი, შეაჩერე ან გააუქმე თავშესაფრის ცხოველების ადოპციის განცხადებები."
        action={
          <Button onClick={() => setShowCreate((value) => !value)}>
            {showCreate ? 'ფორმის დახურვა' : '+ ახალი განცხადება'}
          </Button>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      {showCreate && (
        <Card className="mb-5">
          <h2 className="text-lg font-bold text-stone-900">ახალი ადოპციის განცხადება</h2>
          <p className="mt-1 text-sm text-stone-600">
            განცხადება იქმნება თავშესაფრის ანგარიშზე რეგისტრირებული ცხოველისთვის.
          </p>

          {pets.isLoading && <Spinner label="ცხოველები იტვირთება…" />}
          {pets.isError && (
            <div className="mt-3">
              <Alert tone="error">{getErrorMessage(pets.error)}</Alert>
            </div>
          )}
          {pets.data && pets.data.items.length === 0 && (
            <div className="mt-3">
              <Alert tone="info">
                ამ ანგარიშზე რეგისტრირებული ცხოველი არ მოიძებნა. ჯერ დაარეგისტრირე ცხოველი,
                შემდეგ შექმენი ადოპციის განცხადება.
              </Alert>
            </div>
          )}

          {pets.data && pets.data.items.length > 0 && (
            <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={submitCreate}>
              <Field label="ცხოველი *" htmlFor="create-pet">
                <select
                  id="create-pet"
                  className={inputClass}
                  value={createForm.petId || ''}
                  onChange={(event) =>
                    setCreateForm((current) => ({
                      ...current,
                      petId: Number(event.target.value),
                    }))
                  }
                >
                  <option value="">აირჩიე ცხოველი</option>
                  {pets.data.items.map((pet) => (
                    <option key={pet.id} value={pet.id}>
                      {pet.name} · {pet.species} · {pet.microchipNumber}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="ქალაქი *" htmlFor="create-city">
                <input
                  id="create-city"
                  className={inputClass}
                  value={createForm.city}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, city: event.target.value }))
                  }
                />
              </Field>
              <Field label="ადოპციის საფასური (GEL)" htmlFor="create-fee">
                <input
                  id="create-fee"
                  className={inputClass}
                  inputMode="decimal"
                  value={feeInput}
                  onChange={(event) => setFeeInput(event.target.value)}
                  placeholder="0"
                />
              </Field>
              <label className="flex items-center gap-2 self-end text-sm font-medium text-stone-700">
                <input
                  type="checkbox"
                  className="size-4 rounded border-stone-300 text-brand-600"
                  checked={createForm.isUrgent}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, isUrgent: event.target.checked }))
                  }
                />
                სასწრაფო განცხადება
              </label>
              <div className="sm:col-span-2">
                <Field label="აღწერა" htmlFor="create-description">
                  <textarea
                    id="create-description"
                    className={`${inputClass} min-h-24`}
                    value={createForm.description ?? ''}
                    onChange={(event) =>
                      setCreateForm((current) => ({ ...current, description: event.target.value }))
                    }
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" loading={createMutation.isPending}>
                  განცხადების შექმნა
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}

      <FilterBar>
        <div className="w-52">
          <Field label="სტატუსი" htmlFor="listing-filter">
            <select
              id="listing-filter"
              className={inputClass}
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as AdoptionListingStatus | '')
                setPage(1)
              }}
            >
              <option value="">ყველა</option>
              <option value="Active">აქტიური</option>
              <option value="Paused">შეჩერებული</option>
              <option value="Adopted">გაშვილებული</option>
              <option value="Withdrawn">გაუქმებული</option>
            </select>
          </Field>
        </div>
        <Button variant="secondary" onClick={() => void listings.refetch()}>
          განახლება
        </Button>
      </FilterBar>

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
          შექმენი პირველი ადოპციის განცხადება ზემოთა ღილაკით.
        </EmptyState>
      )}

      {listings.data && listings.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>ცხოველი</Th>
                <Th>ქალაქი / საფასური</Th>
                <Th>სტატუსი</Th>
                <Th>გამოქვეყნდა</Th>
                <Th className="text-right">მოქმედება</Th>
              </tr>
            </thead>
            <tbody>
              {listings.data.items.map((listing) => (
                <Fragment key={listing.id}>
                  <tr className="hover:bg-stone-50/70">
                    <Td>
                      <div className="font-semibold text-stone-900">{listing.petName}</div>
                      <div className="text-xs text-stone-500">
                        {listing.species}
                        {listing.breed ? ` · ${listing.breed}` : ''}
                      </div>
                      <div className="text-xs text-stone-500">
                        ID {listing.id} · ცხოველი #{listing.petId}
                      </div>
                    </Td>
                    <Td>
                      <div>{listing.city}</div>
                      <div className="text-xs text-stone-500">
                        {formatMoney(listing.adoptionFee, listing.currency)}
                      </div>
                      {listing.isUrgent && (
                        <div className="text-xs font-semibold text-amber-700">სასწრაფო</div>
                      )}
                    </Td>
                    <Td>
                      <StatusBadge status={listing.status} />
                    </Td>
                    <Td>
                      <div className="text-xs">{formatDate(listing.publishedAt)}</div>
                      {listing.closedAt && (
                        <div className="text-xs text-stone-500">
                          დახურვა: {formatDate(listing.closedAt)}
                        </div>
                      )}
                    </Td>
                    <Td className="text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Link
                          to={`/shelter/listings/${listing.id}/applications`}
                          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                        >
                          განაცხადები
                        </Link>
                        {(listing.status === 'Active' || listing.status === 'Paused') && (
                          <Button
                            variant="secondary"
                            className="px-3 py-1.5 text-xs"
                            onClick={() =>
                              setEdit({
                                id: listing.id,
                                description: listing.description ?? '',
                                city: listing.city,
                                adoptionFee: listing.adoptionFee?.toString() ?? '',
                                isUrgent: listing.isUrgent,
                              })
                            }
                          >
                            რედაქტირება
                          </Button>
                        )}
                        {listing.status === 'Active' && (
                          <Button
                            variant="secondary"
                            className="px-3 py-1.5 text-xs"
                            loading={actionMutation.isPending}
                            onClick={() => actionMutation.mutate({ id: listing.id, action: 'pause' })}
                          >
                            შეჩერება
                          </Button>
                        )}
                        {listing.status === 'Paused' && (
                          <Button
                            className="px-3 py-1.5 text-xs"
                            loading={actionMutation.isPending}
                            onClick={() => actionMutation.mutate({ id: listing.id, action: 'resume' })}
                          >
                            განახლება
                          </Button>
                        )}
                        {(listing.status === 'Active' || listing.status === 'Paused') && (
                          <Button
                            variant="danger"
                            className="px-3 py-1.5 text-xs"
                            loading={actionMutation.isPending}
                            onClick={() => {
                              if (window.confirm('ნამდვილად გსურს განცხადების გაუქმება?')) {
                                actionMutation.mutate({ id: listing.id, action: 'withdraw' })
                              }
                            }}
                          >
                            გაუქმება
                          </Button>
                        )}
                      </div>
                    </Td>
                  </tr>

                  {edit?.id === listing.id && (
                    <tr>
                      <td colSpan={5} className="border-b border-stone-200 bg-stone-50 px-4 py-4">
                        <form className="flex flex-wrap items-end gap-3" onSubmit={submitEdit}>
                          <div className="w-40">
                            <Field label="ქალაქი *" htmlFor={`edit-city-${listing.id}`}>
                              <input
                                id={`edit-city-${listing.id}`}
                                className={inputClass}
                                value={edit.city}
                                onChange={(event) =>
                                  setEdit((current) =>
                                    current ? { ...current, city: event.target.value } : current,
                                  )
                                }
                              />
                            </Field>
                          </div>
                          <div className="w-40">
                            <Field label="საფასური (GEL)" htmlFor={`edit-fee-${listing.id}`}>
                              <input
                                id={`edit-fee-${listing.id}`}
                                className={inputClass}
                                inputMode="decimal"
                                value={edit.adoptionFee}
                                onChange={(event) =>
                                  setEdit((current) =>
                                    current
                                      ? { ...current, adoptionFee: event.target.value }
                                      : current,
                                  )
                                }
                              />
                            </Field>
                          </div>
                          <div className="min-w-64 flex-1">
                            <Field label="აღწერა" htmlFor={`edit-description-${listing.id}`}>
                              <input
                                id={`edit-description-${listing.id}`}
                                className={inputClass}
                                value={edit.description}
                                onChange={(event) =>
                                  setEdit((current) =>
                                    current
                                      ? { ...current, description: event.target.value }
                                      : current,
                                  )
                                }
                              />
                            </Field>
                          </div>
                          <label className="flex items-center gap-2 pb-2 text-sm font-medium text-stone-700">
                            <input
                              type="checkbox"
                              className="size-4 rounded border-stone-300 text-brand-600"
                              checked={edit.isUrgent}
                              onChange={(event) =>
                                setEdit((current) =>
                                  current
                                    ? { ...current, isUrgent: event.target.checked }
                                    : current,
                                )
                              }
                            />
                            სასწრაფო
                          </label>
                          <Button type="submit" loading={updateMutation.isPending}>
                            შენახვა
                          </Button>
                          <Button type="button" variant="ghost" onClick={() => setEdit(null)}>
                            გაუქმება
                          </Button>
                        </form>
                      </td>
                    </tr>
                  )}
                </Fragment>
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
