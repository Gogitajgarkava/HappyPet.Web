import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { MapPin, ShoppingBag } from 'lucide-react'
import { getMarketplaceListings, type MarketplaceFilters } from '../../api/marketplace'
import {
  BrowseFilters,
  BrowseResults,
  ButtonLink,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Pill,
  Select,
  formatMoney,
} from '../../components/ui'
import { PetPhotoFrame, genderLabels, speciesLabels } from '../../components/public'
import type { ListingType, MarketplaceListingResponse, PetSpecies } from '../../types/api'

const PAGE_SIZE = 12

const emptyFilters: MarketplaceFilters = {
  species: '',
  listingType: '',
  city: '',
  search: '',
  minPrice: null,
  maxPrice: null,
}

function ListingCard({ listing }: { listing: MarketplaceListingResponse }) {
  const { t } = useTranslation()
  const primaryPhoto = listing.photos.find((photo) => photo.isPrimary) ?? listing.photos[0]
  const isSale = listing.listingType === 'Sale'

  return (
    <Link
      to={`/marketplace/${listing.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-soft border border-line bg-surface shadow-e1 transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-e2"
    >
      <div className="relative">
        <PetPhotoFrame
          src={primaryPhoto?.url}
          species={listing.species}
          alt={listing.petName}
          className="h-44 w-full"
        />
        <Pill
          tone={isSale ? 'brand' : 'accent'}
          className="absolute left-3 top-3 shadow-e1 backdrop-blur-sm"
        >
          {isSale ? t('marketplace.forSale') : t('marketplace.giveaway')}
        </Pill>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold tracking-tight text-fg transition group-hover:text-brand">
              {listing.petName}
            </h2>
            <p className="mt-0.5 truncate text-sm text-fg-muted">
              {speciesLabels[listing.species]}
              {listing.breed ? ` · ${listing.breed}` : ''} · {genderLabels[listing.gender]}
            </p>
          </div>
          <p className="shrink-0 whitespace-nowrap text-sm font-semibold text-brand">
            {isSale ? formatMoney(listing.price, listing.currency) : t('marketplace.free')}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-sm text-fg-muted">
            <MapPin aria-hidden className="size-3.5 shrink-0 text-fg-subtle" />
            <span className="truncate">{listing.city}</span>
          </span>
          <span className="shrink-0 text-xs text-fg-subtle">
            {t('marketplace.ageWeeks', { count: listing.ageWeeks })}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function MarketplacePage() {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<MarketplaceFilters>(emptyFilters)
  const [filters, setFilters] = useState<MarketplaceFilters>(emptyFilters)
  const [page, setPage] = useState(1)

  const listings = useQuery({
    queryKey: ['marketplace', 'listings', filters, page],
    placeholderData: keepPreviousData,
    queryFn: () => getMarketplaceListings({ ...filters, page, pageSize: PAGE_SIZE }),
  })

  function patch(change: Partial<MarketplaceFilters>) {
    setDraft((current) => ({ ...current, ...change }))
  }

  function numeric(value: string) {
    return value ? Number(value) : null
  }

  return (
    <div>
      <PageHeader
        title={t('marketplace.title')}
        description={t('marketplace.description')}
        action={
          <ButtonLink to="/marketplace/my" variant="secondary" className="rounded-pill">
            {t('marketplace.myListings')}
          </ButtonLink>
        }
      />

      <BrowseFilters
        onSubmit={() => {
          setFilters(draft)
          setPage(1)
        }}
        onReset={() => {
          setDraft(emptyFilters)
          setFilters(emptyFilters)
          setPage(1)
        }}
      >
        <Field
          label={t('common.search')}
          htmlFor="market-search"
          className="sm:col-span-2"
        >
          <Input
            id="market-search"
            value={draft.search ?? ''}
            placeholder={t('browse.filters.searchPetPlaceholder')}
            onChange={(event) => patch({ search: event.target.value })}
          />
        </Field>

        <Field label={t('browse.filters.species')} htmlFor="market-species">
          <Select
            id="market-species"
            value={draft.species ?? ''}
            onChange={(event) => patch({ species: event.target.value as PetSpecies | '' })}
          >
            <option value="">{t('browse.filters.allSpecies')}</option>
            <option value="Dog">{t('pet.species.Dog')}</option>
            <option value="Cat">{t('pet.species.Cat')}</option>
            <option value="Other">{t('pet.species.Other')}</option>
          </Select>
        </Field>

        <Field label={t('browse.filters.type')} htmlFor="market-type">
          <Select
            id="market-type"
            value={draft.listingType ?? ''}
            onChange={(event) => patch({ listingType: event.target.value as ListingType | '' })}
          >
            <option value="">{t('browse.filters.allTypes')}</option>
            <option value="Sale">{t('marketplace.forSale')}</option>
            <option value="Giveaway">{t('marketplace.giveaway')}</option>
          </Select>
        </Field>

        <Field label={t('common.city')} htmlFor="market-city">
          <Input
            id="market-city"
            value={draft.city ?? ''}
            onChange={(event) => patch({ city: event.target.value })}
          />
        </Field>

        <Field label={t('browse.filters.priceMin')} htmlFor="market-min">
          <Input
            id="market-min"
            inputMode="decimal"
            value={draft.minPrice ?? ''}
            onChange={(event) => patch({ minPrice: numeric(event.target.value) })}
          />
        </Field>

        <Field label={t('browse.filters.priceMax')} htmlFor="market-max">
          <Input
            id="market-max"
            inputMode="decimal"
            value={draft.maxPrice ?? ''}
            onChange={(event) => patch({ maxPrice: numeric(event.target.value) })}
          />
        </Field>
      </BrowseFilters>

      <BrowseResults
        query={listings}
        errorTitle={t('marketplace.loadError')}
        onPageChange={setPage}
        itemKey={(listing) => listing.id}
        renderItem={(listing) => <ListingCard listing={listing} />}
        empty={
          <EmptyState
            icon={<ShoppingBag />}
            title={t('marketplace.empty')}
            description={t('marketplace.emptyHint')}
          />
        }
      />
    </div>
  )
}

