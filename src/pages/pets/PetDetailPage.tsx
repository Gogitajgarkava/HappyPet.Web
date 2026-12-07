import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNotify } from '../../hooks/useNotify'
import {
  addPetPhoto,
  deletePet,
  deletePetPhoto,
  getPet,
  getPetQrCode,
  getPublicProfileSettings,
  markPetDeceased,
  reportFoundPet,
  reportLostPet,
  setPrimaryPetPhoto,
  setPublicProfile,
} from '../../api/pets'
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
} from '../../components/ui'
import {
  PetPhotoFrame,
  formatAge,
  genderLabels,
  sizeLabels,
  speciesLabels,
} from '../../components/public'
import { formatDate } from '../../components/portal'
import { CITIES, type CityKey } from '../../data/cities'
import { useGeolocation } from '../../hooks/useGeolocation'
import type { PetPhotoResponse } from '../../types/api'

// Evaluated once at module load: calling Date() during render is impure.
const TODAY = new Date().toISOString().slice(0, 10)

export function PetDetailPage() {
  const [confirmDeletePet, setConfirmDeletePet] = useState(false)
  const [photoToDelete, setPhotoToDelete] = useState<number | null>(null)
  const { id } = useParams()
  const petId = Number(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  const fileInput = useRef<HTMLInputElement>(null)
  const [activePhotoId, setActivePhotoId] = useState<number | null>(null)
  const setMessage = useNotify()
  const [showLostForm, setShowLostForm] = useState(false)
  const [lostForm, setLostForm] = useState({
    lastSeenAt: '',
    place: '' as '' | 'me' | CityKey,
    latitude: 0,
    longitude: 0,
    lastSeenAddress: '',
    contactPhone: '',
  })
  const [showDeceasedForm, setShowDeceasedForm] = useState(false)
  const [confirmDeceased, setConfirmDeceased] = useState(false)
  const [deceasedForm, setDeceasedForm] = useState({ deceasedAt: '', deathCause: '' })

  function toggleDeceasedForm() {
    if (!showDeceasedForm) {
      setDeceasedForm((current) => ({
        ...current,
        deceasedAt: current.deceasedAt || new Date().toISOString().slice(0, 10),
      }))
    }
    setShowDeceasedForm((value) => !value)
  }

  function toggleLostForm() {
    if (!showLostForm) {
      setLostForm((current) => ({
        ...current,
        lastSeenAt: current.lastSeenAt || new Date().toISOString().slice(0, 16),
      }))
    }
    setShowLostForm((value) => !value)
  }

  const { locating, locate } = useGeolocation()

  const petQuery = useQuery({
    queryKey: ['pet', petId],
    queryFn: () => getPet(petId),
    enabled: Number.isFinite(petId),
  })

  const publicProfile = useQuery({
    queryKey: ['pet', petId, 'public-profile'],
    queryFn: () => getPublicProfileSettings(petId),
    enabled: Number.isFinite(petId),
    retry: false,
  })

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['pet', petId] }),
      queryClient.invalidateQueries({ queryKey: ['pets'] }),
      queryClient.invalidateQueries({ queryKey: ['pet', petId, 'public-profile'] }),
    ])
  }

  const uploadMutation = useMutation({
    mutationFn: (file: File) => addPetPhoto(petId, file),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: t('pets.detail.photoAdded') })
      if (fileInput.current) fileInput.current.value = ''
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const primaryMutation = useMutation({
    mutationFn: (photoId: number) => setPrimaryPetPhoto(petId, photoId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: t('pets.detail.primaryUpdated') })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const deletePhotoMutation = useMutation({
    mutationFn: (photoId: number) => deletePetPhoto(petId, photoId),
    onSuccess: async () => {
      setPhotoToDelete(null)
      setMessage({ tone: 'success', text: t('pets.detail.photoDeleted') })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const publicMutation = useMutation({
    mutationFn: (enabled: boolean) => setPublicProfile(petId, enabled),
    onSuccess: async (data) => {
      setMessage({
        tone: 'success',
        text: data.isEnabled
          ? t('pets.detail.publicEnabled')
          : t('pets.detail.publicDisabled'),
      })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const qrMutation = useMutation({
    mutationFn: () => getPetQrCode(petId),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `pet-${petId}-qr.png`
      link.click()
      URL.revokeObjectURL(url)
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const lostMutation = useMutation({
    mutationFn: () =>
      reportLostPet(petId, {
        lastSeenAt: new Date(lostForm.lastSeenAt).toISOString(),
        latitude: lostForm.latitude,
        longitude: lostForm.longitude,
        lastSeenAddress: lostForm.lastSeenAddress.trim() || null,
        contactPhone: lostForm.contactPhone.trim() || null,
      }),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: t('pets.detail.lostMarked') })
      setShowLostForm(false)
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const foundMutation = useMutation({
    mutationFn: () => reportFoundPet(petId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: t('pets.detail.foundMarked') })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const deceasedMutation = useMutation({
    mutationFn: () =>
      markPetDeceased(petId, {
        deceasedAt: deceasedForm.deceasedAt
          ? new Date(deceasedForm.deceasedAt).toISOString()
          : null,
        deathCause: deceasedForm.deathCause.trim() || null,
      }),
    onSuccess: async () => {
      setConfirmDeceased(false)
      setShowDeceasedForm(false)
      setMessage({ tone: 'success', text: t('pets.detail.deceasedMarked') })
      await refresh()
    },
    onError: (error) => {
      setConfirmDeceased(false)
      setMessage({ tone: 'danger', text: getErrorMessage(error) })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => deletePet(petId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['pets'] })
      navigate('/pets')
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  function submitLost(event: FormEvent) {
    event.preventDefault()
    if (!lostForm.place) {
      setMessage({ tone: 'danger', text: t('pets.detail.coordsRequired') })
      return
    }
    lostMutation.mutate()
  }

  if (petQuery.isLoading) return <Spinner label={t('pets.loadingPet')} />

  if (petQuery.isError || !petQuery.data) {
    return (
      <Alert title={t('pets.loadError')}>
        <p>{getErrorMessage(petQuery.error)}</p>
        <Link to="/pets" className="mt-3 inline-flex text-sm font-semibold text-brand">
          {t('pets.myPetsLink')}
        </Link>
      </Alert>
    )
  }

  const pet = petQuery.data
  const activePhoto: PetPhotoResponse | undefined =
    pet.photos.find((photo) => photo.id === activePhotoId) ??
    pet.photos.find((photo) => photo.isPrimary) ??
    pet.photos[0]

  return (
    <div>
      <PageHeader
        title={pet.name}
        description={`${speciesLabels[pet.species]}${pet.breed ? ` · ${pet.breed}` : ''} · ${formatAge(pet.birthDate)}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/pets"
              className="inline-flex h-10.5 items-center rounded-control border border-line-strong bg-surface px-4.5 text-sm font-semibold text-fg hover:bg-surface-2"
            >
              {t('pets.detail.list')}
            </Link>
            <Link
              to={`/pets/${pet.id}/edit`}
              className="inline-flex h-10.5 items-center rounded-control bg-brand px-4.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
            >
              {t('pets.detail.edit')}
            </Link>
            <Button
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={() => setConfirmDeletePet(true)}
            >
              {t('pets.detail.delete')}
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <PetPhotoFrame
              src={activePhoto?.url}
              species={pet.species}
              alt={pet.name}
              className="aspect-[4/3] w-full rounded-xl"
              iconClassName="text-8xl"
            />

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                aria-label={t('pets.detail.uploadPhoto')}
                className="block w-full text-sm text-fg-muted file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-surface-3 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-fg"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) uploadMutation.mutate(file)
                }}
              />
              {uploadMutation.isPending && <span className="text-xs text-fg-muted">{t('common.loading')}</span>}
            </div>

            {pet.photos.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {pet.photos.map((photo) => (
                  <div key={photo.id} className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => setActivePhotoId(photo.id)}
                      className={`block w-full overflow-hidden rounded-lg border-2 ${
                        activePhoto?.id === photo.id ? 'border-brand' : 'border-transparent'
                      }`}
                    >
                      <img src={photo.url} alt="" className="aspect-square w-full object-cover" />
                    </button>
                    <div className="flex flex-wrap gap-1">
                      {!photo.isPrimary && (
                        <button
                          type="button"
                          className="text-xs font-semibold text-brand hover:underline"
                          onClick={() => primaryMutation.mutate(photo.id)}
                        >
                          {t('pets.detail.primary')}
                        </button>
                      )}
                      {photo.isPrimary && (
                        <span className="text-xs font-semibold text-fg-muted">{t('pets.detail.primary')}</span>
                      )}
                      <button
                        type="button"
                        className="text-xs font-semibold text-danger hover:underline"
                        onClick={() => setPhotoToDelete(photo.id)}
                      >
                        {t('pets.detail.delete')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-fg">{t('pets.detail.dataTitle')}</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Info label={t('pets.fields.microchip')} value={<span className="font-mono">{pet.microchipNumber}</span>} />
              <Info label={t('pets.fields.gender')} value={genderLabels[pet.gender]} />
              <Info label={t('pets.fields.birthDate')} value={formatDate(pet.birthDate)} />
              <Info label={t('pets.fields.size')} value={pet.size ? sizeLabels[pet.size] : '—'} />
              <Info label={t('pets.fields.color')} value={pet.color || '—'} />
              <Info label={t('pets.fields.sterilized')} value={pet.isSterilized ? t('common.yes') : t('common.no')} />
              <Info
                label={t('pets.fields.marks')}
                value={pet.distinguishingMarks || '—'}
                className="sm:col-span-2"
              />
            </dl>
          </Card>

          {!pet.isDeceased && (
          <Card>
            <h2 className="text-lg font-bold text-fg">{t('pets.detail.lostStatusTitle')}</h2>
            {pet.isLost ? (
              <div className="mt-3 space-y-3 text-sm text-fg-muted">
                <p>
                  {t('pets.detail.lostNotice')}{' '}
                  {pet.lastSeenAddress
                    ? t('pets.detail.lastSeenAddress', { address: pet.lastSeenAddress })
                    : ''}
                </p>
                <Button
                  variant="secondary"
                  loading={foundMutation.isPending}
                  onClick={() => foundMutation.mutate()}
                >
                  {t('pets.detail.markFound')}
                </Button>
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm text-fg-muted">
                  {t('pets.detail.lostHint')}
                </p>
                <Button
                  variant="secondary"
                  className="mt-3"
                  onClick={toggleLostForm}
                >
                  {showLostForm ? t('pets.detail.closeForm') : t('pets.detail.markLost')}
                </Button>
                {showLostForm && (
                  <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={submitLost}>
                    <Field label={t('pets.detail.lastSeenAt')} htmlFor="lost-at">
                      <Input
                        id="lost-at"
                        type="datetime-local"
                        value={lostForm.lastSeenAt}
                        onChange={(event) =>
                          setLostForm((current) => ({ ...current, lastSeenAt: event.target.value }))
                        }
                      />
                    </Field>
                    <Field label={t('common.phone')} htmlFor="lost-phone">
                      <Input
                        id="lost-phone"
                        value={lostForm.contactPhone}
                        onChange={(event) =>
                          setLostForm((current) => ({ ...current, contactPhone: event.target.value }))
                        }
                      />
                    </Field>
                    <div className="space-y-2 sm:col-span-2">
                      <p className="text-sm font-semibold text-fg">{t('pets.detail.where')}</p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          loading={locating}
                          onClick={() =>
                            locate((here) =>
                              setLostForm((current) => ({ ...current, ...here, place: 'me' })),
                            )
                          }
                        >
                          {t('pets.detail.useHere')}
                        </Button>
                        <Select
                          aria-label={t('pets.detail.chooseCity')}
                          className="w-auto"
                          value={lostForm.place === 'me' ? '' : lostForm.place}
                          onChange={(event) => {
                            const city = CITIES.find((item) => item.key === event.target.value)
                            setLostForm((current) => ({
                              ...current,
                              place: city?.key ?? '',
                              latitude: city?.latitude ?? 0,
                              longitude: city?.longitude ?? 0,
                            }))
                          }}
                        >
                          <option value="">{t('pets.detail.chooseCity')}</option>
                          {CITIES.map((city) => (
                            <option key={city.key} value={city.key}>
                              {t(`cities.${city.key}`)}
                            </option>
                          ))}
                        </Select>
                      </div>
                      {lostForm.place && (
                        <p role="status" className="text-sm text-brand">
                          {t('pets.detail.placeSet', {
                            place:
                              lostForm.place === 'me'
                                ? t('lost.nearYou')
                                : t(`cities.${lostForm.place}`),
                          })}
                        </p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <Field label={t('pets.detail.address')} htmlFor="lost-address">
                        <Input
                          id="lost-address"
                          value={lostForm.lastSeenAddress}
                          onChange={(event) =>
                            setLostForm((current) => ({
                              ...current,
                              lastSeenAddress: event.target.value,
                            }))
                          }
                          placeholder={t('pets.detail.addressPlaceholder')}
                        />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Button type="submit" loading={lostMutation.isPending}>
                        {t('pets.detail.publishReport')}
                      </Button>
                    </div>
                  </form>
                )}
              </>
            )}
          </Card>
          )}

          <Card>
            <h2 className="text-lg font-bold text-fg">{t('pets.detail.deceasedTitle')}</h2>
            {pet.isDeceased ? (
              <div className="mt-2 space-y-1 text-sm text-fg-muted">
                <p>{t('pets.detail.deceasedNotice', { date: formatDate(pet.deceasedAt) })}</p>
                {pet.deathCause && <p>{t('pets.detail.deceasedCause', { cause: pet.deathCause })}</p>}
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm text-fg-muted">{t('pets.detail.deceasedHint')}</p>
                <Button variant="secondary" className="mt-3" onClick={toggleDeceasedForm}>
                  {showDeceasedForm ? t('pets.detail.closeForm') : t('pets.detail.markDeceased')}
                </Button>
                {showDeceasedForm && (
                  <form
                    className="mt-4 grid gap-3 sm:grid-cols-2"
                    onSubmit={(event) => {
                      event.preventDefault()
                      setConfirmDeceased(true)
                    }}
                  >
                    <Field label={t('pets.detail.deceasedAt')} htmlFor="deceased-at">
                      <Input
                        id="deceased-at"
                        type="date"
                        max={TODAY}
                        value={deceasedForm.deceasedAt}
                        onChange={(event) =>
                          setDeceasedForm((current) => ({ ...current, deceasedAt: event.target.value }))
                        }
                      />
                    </Field>
                    <Field label={t('pets.detail.deathCause')} htmlFor="deceased-cause">
                      <Input
                        id="deceased-cause"
                        value={deceasedForm.deathCause}
                        maxLength={500}
                        onChange={(event) =>
                          setDeceasedForm((current) => ({ ...current, deathCause: event.target.value }))
                        }
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Button type="submit" variant="danger">
                        {t('pets.detail.markDeceased')}
                      </Button>
                    </div>
                  </form>
                )}
              </>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-bold text-fg">{t('pets.detail.publicProfileTitle')}</h2>
            <p className="mt-1 text-sm text-fg-muted">
              {t('pets.detail.publicProfileHint')}
            </p>

            {publicProfile.isLoading && <Spinner label={t('pets.detail.statusLoading')} />}
            {publicProfile.isError && (
              <p className="mt-3 text-sm text-danger">{getErrorMessage(publicProfile.error)}</p>
            )}

            {publicProfile.data && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-line px-3 py-2.5">
                  <span className="text-sm font-medium text-fg-muted">
                    {publicProfile.data.isEnabled
                      ? t('pets.detail.enabled')
                      : t('pets.detail.disabled')}
                  </span>
                  <Button
                    variant={publicProfile.data.isEnabled ? 'secondary' : 'primary'}
                    className="px-3 py-1.5 text-xs"
                    loading={publicMutation.isPending}
                    onClick={() => publicMutation.mutate(!publicProfile.data?.isEnabled)}
                  >
                    {publicProfile.data.isEnabled
                      ? t('pets.detail.disable')
                      : t('pets.detail.enable')}
                  </Button>
                </div>

                {publicProfile.data.isEnabled && publicProfile.data.token && (
                  <>
                    <Link
                      to={`/p/${publicProfile.data.token}`}
                      className="block break-all rounded-lg bg-surface-2 px-3 py-2 text-xs font-medium text-brand hover:underline"
                    >
                      /p/{publicProfile.data.token}
                    </Link>
                    <Button
                      variant="secondary"
                      fullWidth
                      loading={qrMutation.isPending}
                      onClick={() => qrMutation.mutate()}
                    >
                      {t('pets.detail.downloadQr')}
                    </Button>
                  </>
                )}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-fg">{t('pets.detail.quickLinks')}</h2>
            <div className="mt-3 space-y-2 text-sm">
              <Link to={`/pets/${pet.id}/edit`} className="block text-brand hover:underline">
                {t('pets.detail.editData')}
              </Link>
              <Link
                to={`/pets/${pet.id}/vaccinations`}
                className="block text-brand hover:underline"
              >
                {t('pets.detail.vaccinationHistory')}
              </Link>
              <Link to="/vaccinations/due" className="block text-brand hover:underline">
                {t('pets.list.dueVaccinations')}
              </Link>
              <Link to="/lost" className="block text-brand hover:underline">
                {t('pets.detail.lostPage')}
              </Link>
              <Link to="/adoptions" className="block text-brand hover:underline">
                {t('pets.detail.adoptionListings')}
              </Link>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeletePet}
        onClose={() => setConfirmDeletePet(false)}
        onConfirm={() => deleteMutation.mutate()}
        title={t('pets.detail.delete')}
        description={t('pets.detail.deleteConfirm')}
        confirmLabel={t('pets.detail.delete')}
        tone="danger"
        loading={deleteMutation.isPending}
      />

      <ConfirmDialog
        open={confirmDeceased}
        onClose={() => setConfirmDeceased(false)}
        onConfirm={() => deceasedMutation.mutate()}
        title={t('pets.detail.markDeceased')}
        description={t('pets.detail.deceasedConfirm')}
        confirmLabel={t('pets.detail.markDeceased')}
        tone="danger"
        loading={deceasedMutation.isPending}
      />

      <ConfirmDialog
        open={photoToDelete !== null}
        onClose={() => setPhotoToDelete(null)}
        onConfirm={() => photoToDelete !== null && deletePhotoMutation.mutate(photoToDelete)}
        title={t('pets.detail.delete')}
        description={t('pets.detail.deletePhotoConfirm')}
        confirmLabel={t('pets.detail.delete')}
        tone="danger"
        loading={deletePhotoMutation.isPending}
      />
    </div>
  )
}

function Info({
  label,
  value,
  className,
}: {
  label: string
  value: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <dt className="text-xs font-medium uppercase tracking-wide text-fg-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-fg">{value}</dd>
    </div>
  )
}
