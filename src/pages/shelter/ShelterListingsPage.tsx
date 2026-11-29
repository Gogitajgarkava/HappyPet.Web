import { Fragment, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useNotify } from '../../hooks/useNotify'
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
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
import {
  Alert,
  Button,
  Card,
  ConfirmDialog,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
  Textarea,
} from '../../components/ui'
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
  const { t } = useTranslation()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AdoptionListingStatus | ''>('')
  const [page, setPage] = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState<CreateAdoptionListingRequest>(emptyCreate)
  const [feeInput, setFeeInput] = useState('')
  const [edit, setEdit] = useState<EditState | null>(null)
  const [toWithdraw, setToWithdraw] = useState<number | null>(null)
  const setMessage = useNotify()

  const listings = useQuery({
    queryKey: ['shelter', 'listings', status, page],
    placeholderData: keepPreviousData,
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
      setMessage({ tone: 'success', text: t('portal.listings.created') })
      setShowCreate(false)
      setCreateForm(emptyCreate)
      setFeeInput('')
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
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
      setMessage({ tone: 'success', text: t('portal.listings.updated') })
      setEdit(null)
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'pause' | 'resume' | 'withdraw' }) => {
      if (action === 'pause') return pauseAdoptionListing(id)
      if (action === 'resume') return resumeAdoptionListing(id)
      return withdrawAdoptionListing(id)
    },
    onSuccess: async () => {
      setMessage({ tone: 'success', text: t('portal.listings.statusUpdated') })
      setToWithdraw(null)
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  function submitCreate(event: FormEvent) {
    event.preventDefault()
    if (!createForm.petId) {
      setMessage({ tone: 'danger', text: t('portal.listings.selectPetRequired') })
      return
    }
    if (!createForm.city.trim()) {
      setMessage({ tone: 'danger', text: t('portal.listings.cityRequired') })
      return
    }
    createMutation.mutate()
  }

  function submitEdit(event: FormEvent) {
    event.preventDefault()
    if (!edit) return
    if (!edit.city.trim()) {
      setMessage({ tone: 'danger', text: t('portal.listings.cityRequired') })
      return
    }
    updateMutation.mutate()
  }

  return (
    <div>
      <PageHeader
        title={t('portal.listings.title')}
        description={t('portal.listings.description')}
        action={
          <Button onClick={() => setShowCreate((value) => !value)}>
            {showCreate ? t('portal.listings.closeForm') : t('portal.listings.newListing')}
          </Button>
        }
      />

      {showCreate && (
        <Card className="mb-5">
          <h2 className="text-lg font-bold text-fg">{t('portal.listings.createTitle')}</h2>
          <p className="mt-1 text-sm text-fg-muted">
            {t('portal.listings.createDescription')}
          </p>

          {pets.isLoading && <Spinner label={t('portal.listings.petsLoading')} />}
          {pets.isError && (
            <div className="mt-3">
              <Alert tone="danger">{getErrorMessage(pets.error)}</Alert>
            </div>
          )}
          {pets.data && pets.data.items.length === 0 && (
            <div className="mt-3">
              <Alert tone="info">
                {t('portal.listings.noPets')}
              </Alert>
            </div>
          )}

          {pets.data && pets.data.items.length > 0 && (
            <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={submitCreate}>
              <Field label={t('portal.listings.petLabel')} htmlFor="create-pet">
                <Select
                  id="create-pet"
                  value={createForm.petId || ''}
                  onChange={(event) =>
                    setCreateForm((current) => ({
                      ...current,
                      petId: Number(event.target.value),
                    }))
                  }
                >
                  <option value="">{t('portal.listings.selectPet')}</option>
                  {pets.data.items.map((pet) => (
                    <option key={pet.id} value={pet.id}>
                      {pet.name} · {pet.species} · {pet.microchipNumber}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t('portal.common.cityRequiredLabel')} htmlFor="create-city">
                <Input
                  id="create-city"
                  value={createForm.city}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, city: event.target.value }))
                  }
                />
              </Field>
              <Field label={t('portal.listings.adoptionFeeLabel')} htmlFor="create-fee">
                <Input
                  id="create-fee"
                  inputMode="decimal"
                  value={feeInput}
                  onChange={(event) => setFeeInput(event.target.value)}
                  placeholder="0"
                />
              </Field>
              <label className="flex items-center gap-2 self-end text-sm font-medium text-fg-muted">
                <input
                  type="checkbox"
                  className="size-4 rounded border-line-strong text-brand"
                  checked={createForm.isUrgent}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, isUrgent: event.target.checked }))
                  }
                />
                {t('portal.listings.urgentListing')}
              </label>
              <div className="sm:col-span-2">
                <Field label={t('portal.common.description')} htmlFor="create-description">
                  <Textarea
                    id="create-description"
                    rows={3}
                    value={createForm.description ?? ''}
                    onChange={(event) =>
                      setCreateForm((current) => ({ ...current, description: event.target.value }))
                    }
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" loading={createMutation.isPending}>
                  {t('portal.listings.createSubmit')}
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}

      <FilterBar>
        <div className="w-52">
          <Field label={t('common.status')} htmlFor="listing-filter">
            <Select
              id="listing-filter"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as AdoptionListingStatus | '')
                setPage(1)
              }}
            >
              <option value="">{t('common.all')}</option>
              <option value="Active">{t('status.Active')}</option>
              <option value="Paused">{t('status.Paused')}</option>
              <option value="Adopted">{t('status.Adopted')}</option>
              <option value="Withdrawn">{t('status.Withdrawn')}</option>
            </Select>
          </Field>
        </div>
        <Button variant="secondary" onClick={() => void listings.refetch()}>
          {t('common.refresh')}
        </Button>
      </FilterBar>

      {listings.isLoading && <Spinner label={t('portal.common.listingsLoading')} />}

      {listings.isError && (
        <Alert title={t('portal.common.listingsLoadError')}>
          <p>{getErrorMessage(listings.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void listings.refetch()}>
            {t('common.retry')}
          </Button>
        </Alert>
      )}

      {listings.data && listings.data.items.length === 0 && (
        <EmptyState title={t('portal.listings.emptyTitle')}>
          {t('portal.listings.emptyText')}
        </EmptyState>
      )}

      {listings.data && listings.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>{t('portal.listings.columnPet')}</Th>
                <Th>{t('portal.listings.columnCityFee')}</Th>
                <Th>{t('common.status')}</Th>
                <Th>{t('portal.listings.columnPublished')}</Th>
                <Th className="text-right">{t('portal.common.columnActions')}</Th>
              </tr>
            </thead>
            <tbody>
              {listings.data.items.map((listing) => (
                <Fragment key={listing.id}>
                  <tr className="hover:bg-surface-2">
                    <Td>
                      <div className="font-semibold text-fg">{listing.petName}</div>
                      <div className="text-xs text-fg-muted">
                        {listing.species}
                        {listing.breed ? ` · ${listing.breed}` : ''}
                      </div>
                      <div className="text-xs text-fg-muted">
                        {t('portal.listings.idAndPet', { id: listing.id, petId: listing.petId })}
                      </div>
                    </Td>
                    <Td>
                      <div>{listing.city}</div>
                      <div className="text-xs text-fg-muted">
                        {formatMoney(listing.adoptionFee, listing.currency)}
                      </div>
                      {listing.isUrgent && (
                        <div className="text-xs font-semibold text-warning">
                          {t('portal.listings.urgent')}
                        </div>
                      )}
                    </Td>
                    <Td>
                      <StatusBadge status={listing.status} />
                    </Td>
                    <Td>
                      <div className="text-xs">{formatDate(listing.publishedAt)}</div>
                      {listing.closedAt && (
                        <div className="text-xs text-fg-muted">
                          {t('portal.listings.closedAt', { date: formatDate(listing.closedAt) })}
                        </div>
                      )}
                    </Td>
                    <Td className="text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Link
                          to={`/shelter/listings/${listing.id}/applications`}
                          className="rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-fg-muted hover:bg-surface-2"
                        >
                          {t('portal.common.applications')}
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
                            {t('portal.common.edit')}
                          </Button>
                        )}
                        {listing.status === 'Active' && (
                          <Button
                            variant="secondary"
                            className="px-3 py-1.5 text-xs"
                            loading={actionMutation.isPending}
                            onClick={() => actionMutation.mutate({ id: listing.id, action: 'pause' })}
                          >
                            {t('portal.listings.pause')}
                          </Button>
                        )}
                        {listing.status === 'Paused' && (
                          <Button
                            className="px-3 py-1.5 text-xs"
                            loading={actionMutation.isPending}
                            onClick={() => actionMutation.mutate({ id: listing.id, action: 'resume' })}
                          >
                            {t('portal.listings.resume')}
                          </Button>
                        )}
                        {(listing.status === 'Active' || listing.status === 'Paused') && (
                          <Button
                            variant="danger"
                            className="px-3 py-1.5 text-xs"
                            loading={actionMutation.isPending}
                            onClick={() => setToWithdraw(listing.id)}
                          >
                            {t('portal.listings.withdraw')}
                          </Button>
                        )}
                      </div>
                    </Td>
                  </tr>

                  {edit?.id === listing.id && (
                    <tr>
                      <td colSpan={5} className="border-b border-line bg-surface-2 px-4 py-4">
                        <form className="flex flex-wrap items-end gap-3" onSubmit={submitEdit}>
                          <div className="w-40">
                            <Field label={t('portal.common.cityRequiredLabel')} htmlFor={`edit-city-${listing.id}`}>
                              <Input
                                id={`edit-city-${listing.id}`}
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
                            <Field label={t('portal.listings.feeLabel')} htmlFor={`edit-fee-${listing.id}`}>
                              <Input
                                id={`edit-fee-${listing.id}`}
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
                            <Field label={t('portal.common.description')} htmlFor={`edit-description-${listing.id}`}>
                              <Input
                                id={`edit-description-${listing.id}`}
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
                          <label className="flex items-center gap-2 pb-2 text-sm font-medium text-fg-muted">
                            <input
                              type="checkbox"
                              className="size-4 rounded border-line-strong text-brand"
                              checked={edit.isUrgent}
                              onChange={(event) =>
                                setEdit((current) =>
                                  current
                                    ? { ...current, isUrgent: event.target.checked }
                                    : current,
                                )
                              }
                            />
                            {t('portal.listings.urgent')}
                          </label>
                          <Button type="submit" loading={updateMutation.isPending}>
                            {t('common.save')}
                          </Button>
                          <Button type="button" variant="ghost" onClick={() => setEdit(null)}>
                            {t('portal.listings.withdraw')}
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

      <ConfirmDialog
        open={toWithdraw !== null}
        onClose={() => setToWithdraw(null)}
        onConfirm={() =>
          toWithdraw !== null && actionMutation.mutate({ id: toWithdraw, action: 'withdraw' })
        }
        title={t('portal.listings.withdraw')}
        description={t('portal.listings.withdrawConfirm')}
        confirmLabel={t('portal.listings.withdraw')}
        tone="danger"
        loading={actionMutation.isPending}
      />
    </div>
  )
}
