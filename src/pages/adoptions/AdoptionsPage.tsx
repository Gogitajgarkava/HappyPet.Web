import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getAdoptionListings, type PublicAdoptionFilters } from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import { EmptyState, Pagination, formatMoney } from '../../components/portal'
import {
  PetPhotoFrame,
  formatAgeMonths,
  genderLabels,
  speciesLabels,
} from '../../components/public'
import type { AdoptionListingResponse, PetSpecies } from '../../types/api'

function AdoptionCard({ listing }: { listing: AdoptionListingResponse }) {
  const primaryPhoto = listing.photos.find((photo) => photo.isPrimary) ?? listing.photos[0]

  return (
    <Link
      to={`/adoptions/${listing.id}`}
      className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative">
        <PetPhotoFrame
          src={primaryPhoto?.url}
          species={listing.species}
          alt={listing.petName}
          className="h-44 w-full"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {listing.isUrgent && (
            <span className="rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              სასწრაფო
            </span>
          )}
          {listing.shelter.isVerified && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-brand-800 shadow-sm">
              ✓ ვერიფიცირებული
            </span>
          )}
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-stone-900 group-hover:text-brand-700">
              {listing.petName}
            </h2>
            <p className="text-sm text-stone-500">
              {speciesLabels[listing.species]}
              {listing.breed ? ` · ${listing.breed}` : ''} · {genderLabels[listing.gender]}
            </p>
          </div>
          <span className="whitespace-nowrap rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
            {formatAgeMonths(listing.ageMonths)}
          </span>
        </div>
        <p className="mt-3 text-sm text-stone-600">🏠 {listing.shelter.organizationName}</p>
        <div className="mt-1 flex items-center justify-between text-xs text-stone-500">
          <span>📍 {listing.city}</span>
          <span>{listing.adoptionFee ? formatMoney(listing.adoptionFee, listing.currency) : 'უფასოდ'}</span>
        </div>
      </div>
    </Link>
  )
}

const emptyFilters: PublicAdoptionFilters = {
  species: '',
  city: '',
  search: '',
  shelterId: null,
}

export function AdoptionsPage() {
  const [draft, setDraft] = useState<PublicAdoptionFilters>(emptyFilters)
  const [filters, setFilters] = useState<PublicAdoptionFilters>(emptyFilters)
  const [page, setPage] = useState(1)

  const listings = useQuery({
    queryKey: ['adoptions', 'listings', filters, page],
    queryFn: () => getAdoptionListings({ ...filters, page, pageSize: 12 }),
  })

  function apply(event: FormEvent) {
    event.preventDefault()
    setFilters(draft)
    setPage(1)
  }

  function reset() {
    setDraft(emptyFilters)
    setFilters(emptyFilters)
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title="ადოპცია"
        description="იპოვე ახალი მეგობარი ვერიფიცირებული თავშესაფრებიდან."
        action={
          <Link
            to="/shelters"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            თავშესაფრები
          </Link>
        }
      />

      <form
        className="mb-5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
        onSubmit={apply}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Field label="ძებნა" htmlFor="adoption-search">
              <input
                id="adoption-search"
                className={inputClass}
                value={draft.search ?? ''}
                onChange={(event) => setDraft((current) => ({ ...current, search: event.target.value }))}
                placeholder="სახელი, ჯიში…"
              />
            </Field>
          </div>
          <Field label="სახეობა" htmlFor="adoption-species">
            <select
              id="adoption-species"
              className={inputClass}
              value={draft.species ?? ''}
              onChange={(event) =>
                setDraft((current) => ({ ...current, species: event.target.value as PetSpecies | '' }))
              }
            >
              <option value="">ყველა</option>
              <option value="Dog">ძაღლი</option>
              <option value="Cat">კატა</option>
              <option value="Other">სხვა</option>
            </select>
          </Field>
          <Field label="ქალაქი" htmlFor="adoption-city">
            <input
              id="adoption-city"
              className={inputClass}
              value={draft.city ?? ''}
              onChange={(event) => setDraft((current) => ({ ...current, city: event.target.value }))}
            />
          </Field>
        </div>
        <div className="mt-3 flex gap-2">
          <Button type="submit">ძებნა</Button>
          <Button type="button" variant="ghost" onClick={reset}>
            გასუფთავება
          </Button>
        </div>
      </form>

      {listings.isLoading && <Spinner label="ადოპციის განცხადებები იტვირთება…" />}

      {listings.isError && (
        <Alert title="განცხადებები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(listings.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void listings.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {listings.data && listings.data.items.length === 0 && (
        <EmptyState title="ადოპციის განცხადებები ვერ მოიძებნა">
          შეცვალე ფილტრები ან სცადე მოგვიანებით.
        </EmptyState>
      )}

      {listings.data && listings.data.items.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.data.items.map((listing) => (
              <AdoptionCard key={listing.id} listing={listing} />
            ))}
          </div>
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
