import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
import { Alert, Button, Card, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import { StatusBadge, formatDate, formatMoney } from '../../components/portal'
import {
  PetPhotoFrame,
  formatAge,
  genderLabels,
  sizeLabels,
  speciesLabels,
} from '../../components/public'
import type { MarketplaceListingPhotoResponse } from '../../types/api'

export function MarketplaceListingPage() {
  const { id } = useParams()
  const listingId = Number(id)
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const fileInput = useRef<HTMLInputElement>(null)
  const [activePhotoId, setActivePhotoId] = useState<number | null>(null)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [showComplete, setShowComplete] = useState(false)
  const [completeForm, setCompleteForm] = useState({
    buyerFullName: '',
    buyerPersonalId: '',
    buyerPhone: '',
    buyerAddress: '',
    notes: '',
  })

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

  const photoMutation = useMutation({
    mutationFn: (file: File) => addMarketplaceListingPhoto(listingId, file),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'ფოტო დაემატა.' })
      if (fileInput.current) fileInput.current.value = ''
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const primaryPhotoMutation = useMutation({
    mutationFn: (photoId: number) => setPrimaryMarketplaceListingPhoto(listingId, photoId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'მთავარი ფოტო განახლდა.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const deletePhotoMutation = useMutation({
    mutationFn: (photoId: number) => deleteMarketplaceListingPhoto(listingId, photoId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'ფოტო წაიშალა.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const withdrawMutation = useMutation({
    mutationFn: () => withdrawMarketplaceListing(listingId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'განცხადება გაუქმდა.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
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
      setMessage({ tone: 'success', text: 'განცხადება დასრულებულია, გადაცემა შეიქმნა.' })
      setShowComplete(false)
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  function submitComplete(event: FormEvent) {
    event.preventDefault()
    if (!completeForm.buyerFullName.trim() || !/^\d{11}$/.test(completeForm.buyerPersonalId.trim())) {
      setMessage({ tone: 'error', text: 'მყიდველის სახელი და 11-ნიშნა პირადი ნომერი სავალდებულოა.' })
      return
    }
    completeMutation.mutate()
  }

  if (listingQuery.isLoading) return <Spinner label="განცხადება იტვირთება…" />

  if (listingQuery.isError || !listingQuery.data) {
    return (
      <Alert title="განცხადება ვერ ჩაიტვირთა">
        <p>{getErrorMessage(listingQuery.error)}</p>
        <Link to="/marketplace" className="mt-3 inline-flex text-sm font-semibold text-brand-700">
          ბაზარზე დაბრუნება
        </Link>
      </Alert>
    )
  }

  const listing = listingQuery.data
  const isOwner = user?.id === listing.sellerId
  const activePhoto: MarketplaceListingPhotoResponse | undefined =
    listing.photos.find((photo) => photo.id === activePhotoId) ??
    listing.photos.find((photo) => photo.isPrimary) ??
    listing.photos[0]

  return (
    <div>
      <PageHeader
        title={listing.petName}
        description={`${speciesLabels[listing.species]}${listing.breed ? ` · ${listing.breed}` : ''} · ${formatAge(listing.birthDate)} · ${listing.city}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/marketplace"
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
            >
              ბაზარი
            </Link>
            {isOwner && (
              <>
                <Link
                  to={`/marketplace/${listing.id}/edit`}
                  className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
                >
                  რედაქტირება
                </Link>
                {listing.status === 'Active' && (
                  <Button variant="danger" loading={withdrawMutation.isPending} onClick={() => {
                    if (window.confirm('განცხადება გაუქმდება. გავაგრძელოთ?')) {
                      withdrawMutation.mutate()
                    }
                  }}>
                    გაუქმება
                  </Button>
                )}
              </>
            )}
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
              species={listing.species}
              alt={listing.petName}
              className="aspect-[4/3] w-full rounded-xl"
              iconClassName="text-8xl"
            />

            {isOwner && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/*"
                  aria-label="განცხადების ფოტოს ატვირთვა"
                  className="text-sm text-stone-600"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) photoMutation.mutate(file)
                  }}
                />
                {photoMutation.isPending && <span className="text-xs text-stone-500">იტვირთება…</span>}
              </div>
            )}

            {listing.photos.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {listing.photos.map((photo) => (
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
                    {isOwner && (
                      <div className="flex flex-wrap gap-1">
                        {!photo.isPrimary && (
                          <button
                            type="button"
                            className="text-xs font-semibold text-brand-700 hover:underline"
                            onClick={() => primaryPhotoMutation.mutate(photo.id)}
                          >
                            მთავარი
                          </button>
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
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {listing.description && (
            <Card>
              <h2 className="text-lg font-bold text-stone-900">აღწერა</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                {listing.description}
              </p>
            </Card>
          )}

          <Card>
            <h2 className="text-lg font-bold text-stone-900">მონაცემები</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Info label="სახეობა" value={speciesLabels[listing.species]} />
              <Info label="ჯიში" value={listing.breed || '—'} />
              <Info label="სქესი" value={genderLabels[listing.gender]} />
              <Info label="ასაკი" value={`${listing.ageWeeks} კვირის`} />
              <Info label="ზომა" value={listing.size ? sizeLabels[listing.size] : '—'} />
              <Info label="ფერი" value={listing.color || '—'} />
              <Info label="სტერილიზაცია" value={listing.isSterilized ? 'კი' : 'არა'} />
              <Info label="ვაქცინაცია" value={listing.isVaccinated ? 'კი' : 'არა'} />
              <Info
                label="მიკროჩიპი"
                value={listing.microchipNumber ? <span className="font-mono">{listing.microchipNumber}</span> : '—'}
              />
              <Info label="გამოქვეყნდა" value={formatDate(listing.createdAt)} />
              <Info label="ვადა" value={formatDate(listing.expiresAt)} />
            </dl>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-stone-600">სტატუსი</span>
              <StatusBadge status={listing.status} />
            </div>
            <p className="mt-4 text-3xl font-black text-brand-700">
              {listing.listingType === 'Sale' ? formatMoney(listing.price, listing.currency) : 'უფასოდ'}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              {listing.listingType === 'Sale' ? 'გასაყიდი' : 'უსასყიდლოდ გადასაცემი'}
            </p>

            <div className="mt-5 space-y-2 text-sm">
              <p className="text-stone-600">📍 {listing.city}</p>
              <a
                href={`tel:${listing.contactPhone}`}
                className="block rounded-xl bg-brand-600 px-4 py-2.5 text-center font-semibold text-white hover:bg-brand-700"
              >
                📞 {listing.contactPhone}
              </a>
            </div>

            {isOwner && listing.status === 'Active' && (
              <Button
                variant="secondary"
                fullWidth
                className="mt-4"
                onClick={() => setShowComplete((value) => !value)}
              >
                {showComplete ? 'დასრულების ფორმის დახურვა' : 'გარიგების დასრულება'}
              </Button>
            )}
          </Card>

          {isOwner && showComplete && listing.status === 'Active' && (
            <Card>
              <h2 className="text-lg font-bold text-stone-900">გარიგების დასრულება</h2>
              <p className="mt-1 text-sm text-stone-600">
                მყიდველის მონაცემები გამოიყენება მფლობელობის გადაცემის ჩანაწერის შესაქმნელად.
              </p>
              <form className="mt-4 space-y-3" onSubmit={submitComplete}>
                <Field label="მყიდველის სახელი და გვარი *" htmlFor="buyer-name">
                  <input
                    id="buyer-name"
                    className={inputClass}
                    value={completeForm.buyerFullName}
                    onChange={(event) =>
                      setCompleteForm((current) => ({ ...current, buyerFullName: event.target.value }))
                    }
                  />
                </Field>
                <Field label="პირადი ნომერი (11 ციფრი) *" htmlFor="buyer-personal-id">
                  <input
                    id="buyer-personal-id"
                    className={inputClass}
                    inputMode="numeric"
                    value={completeForm.buyerPersonalId}
                    onChange={(event) =>
                      setCompleteForm((current) => ({ ...current, buyerPersonalId: event.target.value }))
                    }
                  />
                </Field>
                <Field label="ტელეფონი" htmlFor="buyer-phone">
                  <input
                    id="buyer-phone"
                    className={inputClass}
                    value={completeForm.buyerPhone}
                    onChange={(event) =>
                      setCompleteForm((current) => ({ ...current, buyerPhone: event.target.value }))
                    }
                  />
                </Field>
                <Field label="მისამართი" htmlFor="buyer-address">
                  <input
                    id="buyer-address"
                    className={inputClass}
                    value={completeForm.buyerAddress}
                    onChange={(event) =>
                      setCompleteForm((current) => ({ ...current, buyerAddress: event.target.value }))
                    }
                  />
                </Field>
                <Field label="შენიშვნა" htmlFor="buyer-notes">
                  <input
                    id="buyer-notes"
                    className={inputClass}
                    value={completeForm.notes}
                    onChange={(event) =>
                      setCompleteForm((current) => ({ ...current, notes: event.target.value }))
                    }
                  />
                </Field>
                <Button type="submit" fullWidth loading={completeMutation.isPending}>
                  დასრულება და გადაცემის შექმნა
                </Button>
              </form>
            </Card>
          )}

          {!isOwner && (
            <Card>
              <h2 className="text-sm font-bold text-stone-900">უსაფრთხოების რჩევა</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                შეხვდი გამყიდველს საჯარო ადგილას, შეამოწმე ცხოველის მდგომარეობა და მიკროჩიპი.
                გადახდა განახორციელე მხოლოდ ცხოველის მიღების შემდეგ.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-stone-800">{value}</dd>
    </div>
  )
}
