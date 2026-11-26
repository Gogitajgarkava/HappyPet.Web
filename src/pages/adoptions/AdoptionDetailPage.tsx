import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { applyToAdoptionListing, getAdoptionListing } from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { Alert, Button, Card, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import { formatMoney } from '../../components/portal'
import {
  PetPhotoFrame,
  formatAgeMonths,
  genderLabels,
  sizeLabels,
  speciesLabels,
} from '../../components/public'
import type { CreateAdoptionApplicationRequest, PetPhotoResponse } from '../../types/api'

export function AdoptionDetailPage() {
  const { id } = useParams()
  const listingId = Number(id)
  const { status, user } = useAuth()
  const [activePhotoId, setActivePhotoId] = useState<number | null>(null)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<CreateAdoptionApplicationRequest>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    message: '',
  })

  const listingQuery = useQuery({
    queryKey: ['adoptions', 'listing', listingId],
    queryFn: () => getAdoptionListing(listingId),
    enabled: Number.isFinite(listingId),
  })

  useEffect(() => {
    if (!user) return
    setForm({
      fullName: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      phone: user.phoneNumber,
      address: user.address ?? '',
      message: '',
    })
  }, [user])

  const applyMutation = useMutation({
    mutationFn: () =>
      applyToAdoptionListing(listingId, {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address?.trim() || null,
        message: form.message?.trim() || null,
      }),
    onSuccess: () => {
      setSubmitted(true)
      setMessage({ tone: 'success', text: 'განაცხადი წარმატებით გაიგზავნა. თავშესაფარი დაგიკავშირდება.' })
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  function update<K extends keyof CreateAdoptionApplicationRequest>(
    key: K,
    value: CreateAdoptionApplicationRequest[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      setMessage({ tone: 'error', text: 'სახელი, ელფოსტა და ტელეფონი სავალდებულოა.' })
      return
    }
    applyMutation.mutate()
  }

  if (listingQuery.isLoading) return <Spinner label="განცხადება იტვირთება…" />

  if (listingQuery.isError || !listingQuery.data) {
    return (
      <Alert title="განცხადება ვერ ჩაიტვირთა">
        <p>{getErrorMessage(listingQuery.error)}</p>
        <Link to="/adoptions" className="mt-3 inline-flex text-sm font-semibold text-brand-700">
          ადოპციის გვერდზე დაბრუნება
        </Link>
      </Alert>
    )
  }

  const listing = listingQuery.data
  const activePhoto: PetPhotoResponse | undefined =
    listing.photos.find((photo) => photo.id === activePhotoId) ??
    listing.photos.find((photo) => photo.isPrimary) ??
    listing.photos[0]

  return (
    <div>
      <PageHeader
        title={listing.petName}
        description={`${speciesLabels[listing.species]}${listing.breed ? ` · ${listing.breed}` : ''} · ${formatAgeMonths(listing.ageMonths)} · ${listing.city}`}
        action={
          <Link
            to="/adoptions"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            ყველა განცხადება
          </Link>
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
            {listing.photos.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {listing.photos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActivePhotoId(photo.id)}
                    className={`overflow-hidden rounded-lg border-2 ${
                      activePhoto?.id === photo.id ? 'border-brand-500' : 'border-transparent'
                    }`}
                  >
                    <img src={photo.url} alt="" className="aspect-square w-full object-cover" />
                  </button>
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
            <h2 className="text-lg font-bold text-stone-900">ცხოველის მონაცემები</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Info label="სახეობა" value={speciesLabels[listing.species]} />
              <Info label="ჯიში" value={listing.breed || '—'} />
              <Info label="სქესი" value={genderLabels[listing.gender]} />
              <Info label="ასაკი" value={formatAgeMonths(listing.ageMonths)} />
              <Info label="ზომა" value={listing.size ? sizeLabels[listing.size] : '—'} />
              <Info label="ფერი" value={listing.color || '—'} />
              <Info label="სტერილიზაცია" value={listing.isSterilized ? 'კი' : 'არა'} />
              <Info
                label="ადოპციის საფასური"
                value={listing.adoptionFee ? formatMoney(listing.adoptionFee, listing.currency) : 'უფასოდ'}
              />
            </dl>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">თავშესაფარი</h2>
            <p className="mt-2 text-lg font-bold text-stone-900">
              {listing.shelter.organizationName}{' '}
              {listing.shelter.isVerified && (
                <span className="align-middle text-xs font-semibold text-brand-700">✓</span>
              )}
            </p>
            <p className="text-sm text-stone-600">📍 {listing.shelter.city}</p>
            <div className="mt-4 space-y-2 text-sm">
              <a
                href={`tel:${listing.shelter.phoneNumber}`}
                className="block rounded-xl bg-brand-600 px-4 py-2.5 text-center font-semibold text-white hover:bg-brand-700"
              >
                📞 {listing.shelter.phoneNumber}
              </a>
              {listing.shelter.email && (
                <a
                  href={`mailto:${listing.shelter.email}`}
                  className="block truncate text-center text-brand-700 hover:underline"
                >
                  {listing.shelter.email}
                </a>
              )}
              {listing.shelter.website && (
                <a
                  href={listing.shelter.website}
                  target="_blank"
                  rel="noreferrer"
                  className="block truncate text-center text-brand-700 hover:underline"
                >
                  {listing.shelter.website}
                </a>
              )}
              <Link
                to={`/shelters/${listing.shelterId}`}
                className="block text-center text-xs font-semibold text-stone-600 hover:underline"
              >
                თავშესაფრის პროფილი
              </Link>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-stone-900">ადოპციის განაცხადი</h2>
            {status !== 'authenticated' ? (
              <>
                <p className="mt-1.5 text-sm text-stone-600">
                  განაცხადის გასაგზავნად გაიარე ავტორიზაცია.
                </p>
                <Link
                  to="/login"
                  className="mt-4 inline-flex rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  შესვლა
                </Link>
              </>
            ) : submitted && listing.status === 'Active' ? (
              <div className="mt-3 space-y-3 text-sm text-stone-700">
                <p>განაცხადი გაგზავნილია. სტატუსის სანახავად გადადი „ჩემი განაცხადებში“.</p>
                <Link
                  to="/adoptions/applications"
                  className="inline-flex rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-50"
                >
                  ჩემი განაცხადები
                </Link>
              </div>
            ) : (
              <>
                <p className="mt-1.5 text-sm text-stone-600">
                  შეავსე ფორმა და თავშესაფარი დაგიკავშირდება.
                </p>
                <form className="mt-4 space-y-3" onSubmit={submit}>
                  <Field label="სახელი და გვარი *" htmlFor="app-name">
                    <input
                      id="app-name"
                      className={inputClass}
                      value={form.fullName}
                      onChange={(event) => update('fullName', event.target.value)}
                    />
                  </Field>
                  <Field label="ელფოსტა *" htmlFor="app-email">
                    <input
                      id="app-email"
                      type="email"
                      className={inputClass}
                      value={form.email}
                      onChange={(event) => update('email', event.target.value)}
                    />
                  </Field>
                  <Field label="ტელეფონი *" htmlFor="app-phone">
                    <input
                      id="app-phone"
                      className={inputClass}
                      value={form.phone}
                      onChange={(event) => update('phone', event.target.value)}
                    />
                  </Field>
                  <Field label="მისამართი" htmlFor="app-address">
                    <input
                      id="app-address"
                      className={inputClass}
                      value={form.address ?? ''}
                      onChange={(event) => update('address', event.target.value)}
                    />
                  </Field>
                  <Field label="შეტყობინება" htmlFor="app-message">
                    <textarea
                      id="app-message"
                      className={`${inputClass} min-h-24`}
                      value={form.message ?? ''}
                      onChange={(event) => update('message', event.target.value)}
                      placeholder="მოგვიყევი შენს გამოცდილებაზე და პირობებზე…"
                    />
                  </Field>
                  <Button type="submit" fullWidth loading={applyMutation.isPending}>
                    განაცხადის გაგზავნა
                  </Button>
                </form>
              </>
            )}
          </Card>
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
