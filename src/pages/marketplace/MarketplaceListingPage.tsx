import { useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ImagePlus, MapPin, Pencil, Phone, ShieldAlert, Star, Trash2 } from 'lucide-react'
import {
  addMarketplaceListingPhoto,
  completeMarketplaceListing,
  deleteMarketplaceListingPhoto,
  getMarketplaceListing,
  setPrimaryMarketplaceListingPhoto,
  withdrawMarketplaceListing,
} from '../../api/marketplace'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import {
  Alert,
  Button,
  ButtonLink,
  ConfirmDialog,
  DetailError,
  Field,
  InfoList,
  InfoRow,
  Input,
  PageHeader,
  SoftCard,
  Spinner,
  StatusBadge,
  cn,
  formatDate,
  formatMoney,
  useToast,
} from '../../components/ui'
import { PetPhotoFrame, formatAge, genderLabels, sizeLabels, speciesLabels } from '../../components/public'

const emptyCompleteForm = {
  buyerFullName: '',
  buyerPersonalId: '',
  buyerPhone: '',
  buyerAddress: '',
  notes: '',
}

export function MarketplaceListingPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const { id } = useParams()
  const listingId = Number(id)
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const fileInput = useRef<HTMLInputElement>(null)

  const [activePhotoId, setActivePhotoId] = useState<number | null>(null)
  const [showComplete, setShowComplete] = useState(false)
  const [completeForm, setCompleteForm] = useState(emptyCompleteForm)
  const [completeError, setCompleteError] = useState<string | null>(null)
  const [confirmWithdraw, setConfirmWithdraw] = useState(false)
  const [photoToDelete, setPhotoToDelete] = useState<number | null>(null)

  const listingQuery = useQuery({
    queryKey: ['marketplace', 'listing', listingId],
    queryFn: () => getMarketplaceListing(listingId),
    enabled: Number.isFinite(listingId),
  })

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['marketplace', 'listing', listingId] }),
      queryClient.invalidateQueries({ queryKey: ['marketplace', 'my'] }),
      queryClient.invalidateQueries({ queryKey: ['marketplace', 'listings'] }),
    ])
  }

  function onError(error: unknown) {
    toast.error(getErrorMessage(error))
  }

  const photoMutation = useMutation({
    mutationFn: (file: File) => addMarketplaceListingPhoto(listingId, file),
    onSuccess: async () => {
      toast.success(t('listing.photoAdded'))
      if (fileInput.current) fileInput.current.value = ''
      await refresh()
    },
    onError,
  })

  const primaryPhotoMutation = useMutation({
    mutationFn: (photoId: number) => setPrimaryMarketplaceListingPhoto(listingId, photoId),
    onSuccess: async () => {
      toast.success(t('listing.primaryUpdated'))
      await refresh()
    },
    onError,
  })

  const deletePhotoMutation = useMutation({
    mutationFn: (photoId: number) => deleteMarketplaceListingPhoto(listingId, photoId),
    onSuccess: async () => {
      toast.success(t('listing.photoDeleted'))
      setPhotoToDelete(null)
      await refresh()
    },
    onError,
  })

  const withdrawMutation = useMutation({
    mutationFn: () => withdrawMarketplaceListing(listingId),
    onSuccess: async () => {
      toast.success(t('listing.withdrawn'))
      setConfirmWithdraw(false)
      await refresh()
    },
    onError,
  })

  const completeMutation = useMutation({
    mutationFn: () =>
      completeMarketplaceListing(listingId, {
        buyerFullName: completeForm.buyerFullName.trim(),
        buyerPersonalId: completeForm.buyerPersonalId.trim(),
        buyerPhone: completeForm.buyerPhone.trim() || null,
        buyerAddress: completeForm.buyerAddress.trim() || null,
        notes: completeForm.notes.trim() || null,
      }),
    onSuccess: async () => {
      toast.success(t('complete.success'))
      setShowComplete(false)
      setCompleteForm(emptyCompleteForm)
      await refresh()
    },
    onError,
  })

  function submitComplete() {
    const name = completeForm.buyerFullName.trim()
    const personalId = completeForm.buyerPersonalId.trim()
    if (!name || !/^\d{11}$/.test(personalId)) {
      setCompleteError(t('complete.invalid'))
      return
    }
    completeMutation.mutate()
  }

  function patchComplete(change: Partial<typeof emptyCompleteForm>) {
    setCompleteForm((current) => ({ ...current, ...change }))
    if (completeError) setCompleteError(null)
  }

  if (listingQuery.isLoading) return <Spinner />

  if (listingQuery.isError || !listingQuery.data) {
    return (
      <DetailError
        title={t('detail.loadErrorListing')}
        message={listingQuery.error ? getErrorMessage(listingQuery.error) : undefined}
        backTo="/marketplace"
        backLabel={t('detail.backToMarketplace')}
      />
    )
  }

  const listing = listingQuery.data
  const isOwner = user?.id === listing.sellerId
  const isSale = listing.listingType === 'Sale'
  const activePhoto =
    listing.photos.find((photo) => photo.id === activePhotoId) ??
    listing.photos.find((photo) => photo.isPrimary) ??
    listing.photos[0]

  return (
    <div>
      <PageHeader
        title={listing.petName}
        description={`${speciesLabels[listing.species]}${
          listing.breed ? ` · ${listing.breed}` : ''
        } · ${formatAge(listing.birthDate)} · ${listing.city}`}
        action={
          <>
            <ButtonLink to="/marketplace" variant="secondary" className="rounded-pill">
              {t('site.nav.marketplace')}
            </ButtonLink>
            {isOwner && (
              <>
                <ButtonLink
                  to={`/marketplace/${listing.id}/edit`}
                  className="rounded-pill"
                  icon={<Pencil />}
                >
                  {t('listing.edit')}
                </ButtonLink>
                {listing.status === 'Active' && (
                  <Button
                    variant="danger"
                    className="rounded-pill"
                    disabled={withdrawMutation.isPending}
                    onClick={() => setConfirmWithdraw(true)}
                  >
                    {t('listing.withdraw')}
                  </Button>
                )}
              </>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <SoftCard>
            <PetPhotoFrame
              src={activePhoto?.url}
              species={listing.species}
              alt={listing.petName}
              className="aspect-4/3 w-full rounded-soft"
              iconClassName="[&>svg]:size-24"
            />

            {listing.photos.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {listing.photos.map((photo) => (
                  <div key={photo.id} className="space-y-1">
                    <button
                      type="button"
                      aria-label={listing.petName}
                      aria-pressed={activePhoto?.id === photo.id}
                      onClick={() => setActivePhotoId(photo.id)}
                      className={cn(
                        'block w-full overflow-hidden rounded-control border-2 transition',
                        activePhoto?.id === photo.id
                          ? 'border-brand'
                          : 'border-transparent opacity-70 hover:opacity-100',
                      )}
                    >
                      <img src={photo.url} alt="" className="aspect-square w-full object-cover" />
                    </button>

                    {isOwner && (
                      <div className="flex flex-wrap items-center gap-2">
                        {!photo.isPrimary && (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 text-2xs font-semibold text-brand hover:underline"
                            onClick={() => primaryPhotoMutation.mutate(photo.id)}
                          >
                            <Star aria-hidden className="size-3" />
                            {t('listing.makePrimary')}
                          </button>
                        )}
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-2xs font-semibold text-danger hover:underline"
                          onClick={() => setPhotoToDelete(photo.id)}
                        >
                          <Trash2 aria-hidden className="size-3" />
                          {t('listing.deletePhoto')}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {isOwner && (
              <div className="mt-4 border-t border-line pt-4">
                <label
                  htmlFor="listing-photo"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-pill border border-line-strong bg-surface px-3.5 py-2 text-sm font-medium text-fg shadow-e1 transition hover:bg-surface-2"
                >
                  <ImagePlus aria-hidden className="size-4" />
                  {photoMutation.isPending ? t('listing.uploading') : t('listing.uploadPhoto')}
                </label>
                <input
                  id="listing-photo"
                  ref={fileInput}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={photoMutation.isPending}
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) photoMutation.mutate(file)
                  }}
                />
              </div>
            )}
          </SoftCard>

          {listing.description && (
            <SoftCard>
              <h2 className="text-base font-semibold tracking-tight text-fg">
                {t('detail.description')}
              </h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-fg-muted">
                {listing.description}
              </p>
            </SoftCard>
          )}

          <SoftCard>
            <h2 className="text-base font-semibold tracking-tight text-fg">
              {t('detail.petDetails')}
            </h2>
            <InfoList className="mt-4">
              <InfoRow label={t('detail.species')} value={speciesLabels[listing.species]} />
              <InfoRow label={t('detail.breed')} value={listing.breed || t('common.none')} />
              <InfoRow label={t('detail.gender')} value={genderLabels[listing.gender]} />
              <InfoRow
                label={t('detail.age')}
                value={t('marketplace.ageWeeks', { count: listing.ageWeeks })}
              />
              <InfoRow
                label={t('detail.size')}
                value={listing.size ? sizeLabels[listing.size] : t('common.none')}
              />
              <InfoRow label={t('detail.color')} value={listing.color || t('common.none')} />
              <InfoRow
                label={t('detail.sterilized')}
                value={listing.isSterilized ? t('common.yes') : t('common.no')}
              />
              <InfoRow
                label={t('detail.vaccinated')}
                value={listing.isVaccinated ? t('common.yes') : t('common.no')}
              />
              <InfoRow
                label={t('detail.microchip')}
                value={
                  listing.microchipNumber ? (
                    <span className="font-mono">{listing.microchipNumber}</span>
                  ) : (
                    t('common.none')
                  )
                }
              />
              <InfoRow label={t('listing.published')} value={formatDate(listing.createdAt)} />
              <InfoRow label={t('detail.expiresAt')} value={formatDate(listing.expiresAt)} />
            </InfoList>
          </SoftCard>
        </div>

        <div className="space-y-6">
          <SoftCard>
            <div className="flex items-center justify-between gap-3">
              <span className="text-2xs font-semibold uppercase tracking-wider text-fg-subtle">
                {t('common.status')}
              </span>
              <StatusBadge status={listing.status} />
            </div>

            <p className="mt-4 text-3xl font-bold tracking-tight text-brand">
              {isSale ? formatMoney(listing.price, listing.currency) : t('marketplace.free')}
            </p>
            <p className="mt-0.5 text-xs text-fg-subtle">
              {isSale ? t('listing.forSaleLabel') : t('listing.giveawayLabel')}
            </p>

            <p className="mt-5 inline-flex items-center gap-1.5 text-sm text-fg-muted">
              <MapPin aria-hidden className="size-3.5 text-fg-subtle" />
              {listing.city}
            </p>

            <a
              href={`tel:${listing.contactPhone}`}
              className="mt-2.5 flex items-center justify-center gap-2 rounded-pill bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg shadow-e1 transition hover:bg-brand-hover"
            >
              <Phone aria-hidden className="size-4" />
              {listing.contactPhone}
            </a>

            {isOwner && listing.status === 'Active' && (
              <Button
                variant="secondary"
                fullWidth
                className="mt-4 rounded-pill"
                onClick={() => setShowComplete((value) => !value)}
              >
                {showComplete ? t('complete.close') : t('complete.open')}
              </Button>
            )}
          </SoftCard>

          {isOwner && showComplete && listing.status === 'Active' && (
            <SoftCard>
              <h2 className="text-base font-semibold tracking-tight text-fg">
                {t('complete.title')}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t('complete.hint')}</p>

              <form
                className="mt-4 space-y-3.5"
                onSubmit={(event) => {
                  event.preventDefault()
                  submitComplete()
                }}
              >
                <Field
                  label={t('complete.buyerName')}
                  htmlFor="buyer-name"
                  required
                  error={completeError ?? undefined}
                >
                  <Input
                    id="buyer-name"
                    value={completeForm.buyerFullName}
                    aria-invalid={completeError ? true : undefined}
                    onChange={(event) => patchComplete({ buyerFullName: event.target.value })}
                  />
                </Field>
                <Field label={t('complete.buyerPersonalId')} htmlFor="buyer-personal-id" required>
                  <Input
                    id="buyer-personal-id"
                    inputMode="numeric"
                    maxLength={11}
                    value={completeForm.buyerPersonalId}
                    aria-invalid={completeError ? true : undefined}
                    onChange={(event) => patchComplete({ buyerPersonalId: event.target.value })}
                  />
                </Field>
                <Field
                  label={t('complete.buyerPhone')}
                  htmlFor="buyer-phone"
                  hint={t('common.optional')}
                >
                  <Input
                    id="buyer-phone"
                    value={completeForm.buyerPhone}
                    onChange={(event) => patchComplete({ buyerPhone: event.target.value })}
                  />
                </Field>
                <Field
                  label={t('complete.buyerAddress')}
                  htmlFor="buyer-address"
                  hint={t('common.optional')}
                >
                  <Input
                    id="buyer-address"
                    value={completeForm.buyerAddress}
                    onChange={(event) => patchComplete({ buyerAddress: event.target.value })}
                  />
                </Field>
                <Field label={t('complete.notes')} htmlFor="buyer-notes" hint={t('common.optional')}>
                  <Input
                    id="buyer-notes"
                    value={completeForm.notes}
                    onChange={(event) => patchComplete({ notes: event.target.value })}
                  />
                </Field>
                <Button
                  type="submit"
                  fullWidth
                  className="rounded-pill"
                  loading={completeMutation.isPending}
                >
                  {t('complete.submit')}
                </Button>
              </form>
            </SoftCard>
          )}

          {!isOwner && (
            <Alert tone="warning" title={t('listing.safetyTitle')}>
              <p className="flex gap-2">
                <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span className="text-xs leading-relaxed">{t('listing.safetyText')}</span>
              </p>
            </Alert>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmWithdraw}
        onClose={() => setConfirmWithdraw(false)}
        onConfirm={() => withdrawMutation.mutate()}
        title={t('listing.withdrawTitle')}
        description={t('listing.withdrawConfirm', { name: listing.petName })}
        confirmLabel={t('listing.withdraw')}
        tone="danger"
        loading={withdrawMutation.isPending}
      />

      <ConfirmDialog
        open={photoToDelete !== null}
        onClose={() => setPhotoToDelete(null)}
        onConfirm={() => photoToDelete !== null && deletePhotoMutation.mutate(photoToDelete)}
        title={t('listing.deletePhotoTitle')}
        description={t('listing.deletePhotoConfirm')}
        confirmLabel={t('listing.deletePhoto')}
        tone="danger"
        loading={deletePhotoMutation.isPending}
      />
    </div>
  )
}
