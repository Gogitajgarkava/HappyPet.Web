import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMarketplaceListings, type MarketplaceFilters } from '../../api/marketplace'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import { EmptyState, Pagination, formatMoney } from '../../components/portal'
import {
  PetPhotoFrame,
  genderLabels,
  speciesLabels,
} from '../../components/public'
import type { ListingType, MarketplaceListingResponse, PetSpecies } from '../../types/api'

function ListingCard({ listing }: { listing: MarketplaceListingResponse }) {
  const primaryPhoto = listing.photos.find((photo) => photo.isPrimary) ?? listing.photos[0]

  return (
    <Link
      to={`/marketplace/${listing.id}`}
      className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative">
        <PetPhotoFrame
          src={primaryPhoto?.url}
          species={listing.species}
          alt={listing.petName}
          className="h-44 w-full"
        />
        <span
          className={
            listing.listingType === 'Sale'
              ? 'absolute left-3 top-3 rounded-full bg-brand-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm'
              : 'absolute left-3 top-3 rounded-full bg-sky-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm'
          }
        >
          {listing.listingType === 'Sale' ? 'იყიდება' : 'უსასყიდლოდ'}
        </span>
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
          <p className="whitespace-nowrap text-base font-bold text-brand-700">
            {listing.listingType === 'Sale'
              ? formatMoney(listing.price, listing.currency)
              : 'უფასოდ'}
          </p>
        </div>
        <p className="mt-3 text-sm text-stone-600">📍 {listing.city}</p>
        <p className="mt-1 text-xs text-stone-500">{listing.ageWeeks} კვირის</p>
      </div>
    </Link>
  )
}

const emptyFilters: MarketplaceFilters = {
  species: '',
  listingType: '',
  city: '',
  search: '',
  minPrice: null,
  maxPrice: null,
}

export function MarketplacePage() {
  const [draft, setDraft] = useState<MarketplaceFilters>(emptyFilters)
  const [filters, setFilters] = useState<MarketplaceFilters>(emptyFilters)
  const [page, setPage] = useState(1)

  const listings = useQuery({
    queryKey: ['marketplace', 'listings', filters, page],
    queryFn: () => getMarketplaceListings({ ...filters, page, pageSize: 12 }),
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
        title="ცხოველების ბაზარი"
        description="აქტიური განცხადებები: იყიდე ან უსასყიდლოდ აიყვანე ცხოველი."
        action={
          <Link
            to="/marketplace/my"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            ჩემი განცხადებები
          </Link>
        }
      />

      <form
        className="mb-5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
        onSubmit={apply}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Field label="ძებნა" htmlFor="market-search">
              <input
                id="market-search"
                className={inputClass}
                value={draft.search ?? ''}
                onChange={(event) => setDraft((current) => ({ ...current, search: event.target.value }))}
                placeholder="სახელი, ჯიში…"
              />
            </Field>
          </div>
          <Field label="სახეობა" htmlFor="market-species">
            <select
              id="market-species"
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
          <Field label="ტიპი" htmlFor="market-type">
            <select
              id="market-type"
              className={inputClass}
              value={draft.listingType ?? ''}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  listingType: event.target.value as ListingType | '',
                }))
              }
            >
              <option value="">ყველა</option>
              <option value="Sale">იყიდება</option>
              <option value="Giveaway">უსასყიდლოდ</option>
            </select>
          </Field>
          <Field label="ქალაქი" htmlFor="market-city">
            <input
              id="market-city"
              className={inputClass}
              value={draft.city ?? ''}
              onChange={(event) => setDraft((current) => ({ ...current, city: event.target.value }))}
            />
          </Field>
          <div className="flex gap-2">
            <div className="flex-1">
              <Field label="ფასი min" htmlFor="market-min">
                <input
                  id="market-min"
                  className={inputClass}
                  inputMode="decimal"
                  value={draft.minPrice ?? ''}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      minPrice: event.target.value ? Number(event.target.value) : null,
                    }))
                  }
                />
              </Field>
            </div>
            <div className="flex-1">
              <Field label="max" htmlFor="market-max">
                <input
                  id="market-max"
                  className={inputClass}
                  inputMode="decimal"
                  value={draft.maxPrice ?? ''}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      maxPrice: event.target.value ? Number(event.target.value) : null,
                    }))
                  }
                />
              </Field>
            </div>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Button type="submit">ძებნა</Button>
          <Button type="button" variant="ghost" onClick={reset}>
            გასუფთავება
          </Button>
        </div>
      </form>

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
        <EmptyState title="განცხადებები ვერ მოიძებნა">
          შეცვალე ფილტრები ან სცადე მოგვიანებით.
        </EmptyState>
      )}

      {listings.data && listings.data.items.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.data.items.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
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
