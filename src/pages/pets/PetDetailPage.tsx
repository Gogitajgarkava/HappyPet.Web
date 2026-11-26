import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addPetPhoto,
  deletePet,
  deletePetPhoto,
  getPet,
  getPetQrCode,
  getPublicProfileSettings,
  reportFoundPet,
  reportLostPet,
  setPrimaryPetPhoto,
  setPublicProfile,
} from '../../api/pets'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Card, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import {
  PetPhotoFrame,
  formatAge,
  genderLabels,
  sizeLabels,
  speciesLabels,
} from '../../components/public'
import { formatDate } from '../../components/portal'
import type { PetPhotoResponse } from '../../types/api'

export function PetDetailPage() {
  const { id } = useParams()
  const petId = Number(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fileInput = useRef<HTMLInputElement>(null)
  const [activePhotoId, setActivePhotoId] = useState<number | null>(null)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [showLostForm, setShowLostForm] = useState(false)
  const [lostForm, setLostForm] = useState({
    lastSeenAt: '',
    latitude: '',
    longitude: '',
    lastSeenAddress: '',
    contactPhone: '',
  })

  function toggleLostForm() {
    if (!showLostForm) {
      setLostForm((current) => ({
        ...current,
        lastSeenAt: current.lastSeenAt || new Date().toISOString().slice(0, 16),
      }))
    }
    setShowLostForm((value) => !value)
  }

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
      setMessage({ tone: 'success', text: 'ფოტო დაემატა.' })
      if (fileInput.current) fileInput.current.value = ''
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const primaryMutation = useMutation({
    mutationFn: (photoId: number) => setPrimaryPetPhoto(petId, photoId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'მთავარი ფოტო განახლდა.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const deletePhotoMutation = useMutation({
    mutationFn: (photoId: number) => deletePetPhoto(petId, photoId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'ფოტო წაიშალა.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const publicMutation = useMutation({
    mutationFn: (enabled: boolean) => setPublicProfile(petId, enabled),
    onSuccess: async (data) => {
      setMessage({
        tone: 'success',
        text: data.isEnabled ? 'საჯარო პროფილი ჩართულია.' : 'საჯარო პროფილი გამორთულია.',
      })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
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
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const lostMutation = useMutation({
    mutationFn: () =>
      reportLostPet(petId, {
        lastSeenAt: new Date(lostForm.lastSeenAt).toISOString(),
        latitude: Number(lostForm.latitude),
        longitude: Number(lostForm.longitude),
        lastSeenAddress: lostForm.lastSeenAddress.trim() || null,
        contactPhone: lostForm.contactPhone.trim() || null,
      }),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'ცხოველი დაკარგულად მონიშნულია.' })
      setShowLostForm(false)
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const foundMutation = useMutation({
    mutationFn: () => reportFoundPet(petId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'ცხოველი ნაპოვნად მონიშნულია.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const deleteMutation = useMutation({
    mutationFn: () => deletePet(petId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['pets'] })
      navigate('/pets')
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  function submitLost(event: FormEvent) {
    event.preventDefault()
    if (lostForm.latitude.trim() === '' || lostForm.longitude.trim() === '') {
      setMessage({ tone: 'error', text: 'გრძედი და განედი სავალდებულოა.' })
      return
    }
    lostMutation.mutate()
  }

  if (petQuery.isLoading) return <Spinner label="ცხოველი იტვირთება…" />

  if (petQuery.isError || !petQuery.data) {
    return (
      <Alert title="ცხოველი ვერ ჩაიტვირთა">
        <p>{getErrorMessage(petQuery.error)}</p>
        <Link to="/pets" className="mt-3 inline-flex text-sm font-semibold text-brand-700">
          ჩემი ცხოველების სია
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
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
            >
              სია
            </Link>
            <Link
              to={`/pets/${pet.id}/edit`}
              className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              რედაქტირება
            </Link>
            <Button
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={() => {
                if (window.confirm('ნამდვილად გსურს ცხოველის წაშლა? მოქმედება შეუქცევადია.')) {
                  deleteMutation.mutate()
                }
              }}
            >
              წაშლა
            </Button>
          </div>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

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
                aria-label="ფოტოს ატვირთვა"
                className="text-sm text-stone-600"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) uploadMutation.mutate(file)
                }}
              />
              {uploadMutation.isPending && <span className="text-xs text-stone-500">იტვირთება…</span>}
            </div>

            {pet.photos.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {pet.photos.map((photo) => (
                  <div key={photo.id} className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => setActivePhotoId(photo.id)}
                      className={`block w-full overflow-hidden rounded-lg border-2 ${
                        activePhoto?.id === photo.id ? 'border-brand-500' : 'border-transparent'
                      }`}
                    >
                      <img src={photo.url} alt="" className="aspect-square w-full object-cover" />
                    </button>
                    <div className="flex flex-wrap gap-1">
                      {!photo.isPrimary && (
                        <button
                          type="button"
                          className="text-xs font-semibold text-brand-700 hover:underline"
                          onClick={() => primaryMutation.mutate(photo.id)}
                        >
                          მთავარი
                        </button>
                      )}
                      {photo.isPrimary && (
                        <span className="text-xs font-semibold text-stone-500">მთავარი</span>
                      )}
                      <button
                        type="button"
                        className="text-xs font-semibold text-red-600 hover:underline"
                        onClick={() => {
                          if (window.confirm('ფოტო წაიშლება. გავაგრძელოთ?')) {
                            deletePhotoMutation.mutate(photo.id)
                          }
                        }}
                      >
                        წაშლა
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-stone-900">მონაცემები</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Info label="მიკროჩიპი" value={<span className="font-mono">{pet.microchipNumber}</span>} />
              <Info label="სქესი" value={genderLabels[pet.gender]} />
              <Info label="დაბადების თარიღი" value={formatDate(pet.birthDate)} />
              <Info label="ზომა" value={pet.size ? sizeLabels[pet.size] : '—'} />
              <Info label="ფერი" value={pet.color || '—'} />
              <Info label="სტერილიზაცია" value={pet.isSterilized ? 'კი' : 'არა'} />
              <Info
                label="განმასხვავებელი ნიშნები"
                value={pet.distinguishingMarks || '—'}
                className="sm:col-span-2"
              />
            </dl>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-stone-900">დაკარგვის სტატუსი</h2>
            {pet.isLost ? (
              <div className="mt-3 space-y-3 text-sm text-stone-700">
                <p>
                  ცხოველი მონიშნულია დაკარგულად.{' '}
                  {pet.lastSeenAddress ? `ბოლო ადგილი: ${pet.lastSeenAddress}.` : ''}
                </p>
                <Button
                  variant="secondary"
                  loading={foundMutation.isPending}
                  onClick={() => foundMutation.mutate()}
                >
                  ნაპოვნად მონიშვნა
                </Button>
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm text-stone-600">
                  თუ ცხოველი დაიკარგა, მონიშნე და მიუთითე ბოლო ადგილი — განცხადება გამოჩნდება
                  საჯარო „დაკარგული ცხოველების“ გვერდზე.
                </p>
                <Button
                  variant="secondary"
                  className="mt-3"
                  onClick={toggleLostForm}
                >
                  {showLostForm ? 'ფორმის დახურვა' : 'დაკარგულად მონიშვნა'}
                </Button>
                {showLostForm && (
                  <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={submitLost}>
                    <Field label="ბოლო ნახვის დრო *" htmlFor="lost-at">
                      <input
                        id="lost-at"
                        type="datetime-local"
                        className={inputClass}
                        value={lostForm.lastSeenAt}
                        onChange={(event) =>
                          setLostForm((current) => ({ ...current, lastSeenAt: event.target.value }))
                        }
                      />
                    </Field>
                    <Field label="ტელეფონი" htmlFor="lost-phone">
                      <input
                        id="lost-phone"
                        className={inputClass}
                        value={lostForm.contactPhone}
                        onChange={(event) =>
                          setLostForm((current) => ({ ...current, contactPhone: event.target.value }))
                        }
                      />
                    </Field>
                    <Field label="განედი (latitude) *" htmlFor="lost-lat">
                      <input
                        id="lost-lat"
                        className={inputClass}
                        inputMode="decimal"
                        value={lostForm.latitude}
                        onChange={(event) =>
                          setLostForm((current) => ({ ...current, latitude: event.target.value }))
                        }
                        placeholder="41.7151"
                      />
                    </Field>
                    <Field label="გრძედი (longitude) *" htmlFor="lost-lng">
                      <input
                        id="lost-lng"
                        className={inputClass}
                        inputMode="decimal"
                        value={lostForm.longitude}
                        onChange={(event) =>
                          setLostForm((current) => ({ ...current, longitude: event.target.value }))
                        }
                        placeholder="44.8271"
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="მისამართი" htmlFor="lost-address">
                        <input
                          id="lost-address"
                          className={inputClass}
                          value={lostForm.lastSeenAddress}
                          onChange={(event) =>
                            setLostForm((current) => ({
                              ...current,
                              lastSeenAddress: event.target.value,
                            }))
                          }
                          placeholder="ქუჩა, უბანი, ქალაქი"
                        />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Button type="submit" loading={lostMutation.isPending}>
                        განცხადების გამოქვეყნება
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
            <h2 className="text-lg font-bold text-stone-900">საჯარო პროფილი</h2>
            <p className="mt-1 text-sm text-stone-600">
              საჯარო პროფილის ბმული და QR კოდი საშუალებას აძლევს სხვებს ნახონ ცხოველის ძირითადი
              მონაცემები და დაგიკავშირდნენ, თუ ის დაიკარგა.
            </p>

            {publicProfile.isLoading && <Spinner label="სტატუსი იტვირთება…" />}
            {publicProfile.isError && (
              <p className="mt-3 text-sm text-red-600">{getErrorMessage(publicProfile.error)}</p>
            )}

            {publicProfile.data && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-stone-200 px-3 py-2.5">
                  <span className="text-sm font-medium text-stone-700">
                    {publicProfile.data.isEnabled ? 'ჩართულია' : 'გამორთულია'}
                  </span>
                  <Button
                    variant={publicProfile.data.isEnabled ? 'secondary' : 'primary'}
                    className="px-3 py-1.5 text-xs"
                    loading={publicMutation.isPending}
                    onClick={() => publicMutation.mutate(!publicProfile.data?.isEnabled)}
                  >
                    {publicProfile.data.isEnabled ? 'გამორთვა' : 'ჩართვა'}
                  </Button>
                </div>

                {publicProfile.data.isEnabled && publicProfile.data.token && (
                  <>
                    <Link
                      to={`/p/${publicProfile.data.token}`}
                      className="block break-all rounded-lg bg-stone-50 px-3 py-2 text-xs font-medium text-brand-700 hover:underline"
                    >
                      /p/{publicProfile.data.token}
                    </Link>
                    <Button
                      variant="secondary"
                      fullWidth
                      loading={qrMutation.isPending}
                      onClick={() => qrMutation.mutate()}
                    >
                      QR კოდის ჩამოტვირთვა
                    </Button>
                  </>
                )}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-stone-900">სწრაფი ბმულები</h2>
            <div className="mt-3 space-y-2 text-sm">
              <Link to={`/pets/${pet.id}/edit`} className="block text-brand-700 hover:underline">
                მონაცემების რედაქტირება
              </Link>
              <Link
                to={`/pets/${pet.id}/vaccinations`}
                className="block text-brand-700 hover:underline"
              >
                ვაქცინაციის ისტორია და შეხსენებები
              </Link>
              <Link to="/vaccinations/due" className="block text-brand-700 hover:underline">
                მოახლოებული ვაქცინაციები
              </Link>
              <Link to="/lost" className="block text-brand-700 hover:underline">
                დაკარგული ცხოველების გვერდი
              </Link>
              <Link to="/adoptions" className="block text-brand-700 hover:underline">
                ადოპციის განცხადებები
              </Link>
            </div>
          </Card>
        </div>
      </div>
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
      <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-stone-800">{value}</dd>
    </div>
  )
}
