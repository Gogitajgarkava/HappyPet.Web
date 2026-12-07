import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ShoppingBag } from 'lucide-react'
import { getMarketplaceListings, type MarketplaceFilters } from '../../api/marketplace'
import {
  Chip,
  SearchField,
  BrowseResults,
  ButtonLink,
  EmptyState,
  Input,
  PageHeader,
} from '../../components/ui'
import { MarketCard } from '../../components/ListingCards'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import type { ListingType, PetSpecies } from '../../types/api'

const PAGE_SIZE = 12

export function MarketplacePage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [species, setSpecies] = useState<PetSpecies | ''>('')
  const [listingType, setListingType] = useState<ListingType | ''>('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [showPrice, setShowPrice] = useState(false)
  const [page, setPage] = useState(1)
  const debounced = useDebouncedValue(JSON.stringify([search, city, minPrice, maxPrice]), 400)
  const [searchText, cityText, min, max] = JSON.parse(debounced) as string[]
  const filters: MarketplaceFilters = {
    species,
    listingType,
    search: searchText,
    city: cityText,
    minPrice: min ? Number(min) || null : null,
    maxPrice: max ? Number(max) || null : null,
  }

  const listings = useQuery({
    queryKey: ['marketplace', 'listings', filters, page],
    placeholderData: keepPreviousData,
    queryFn: () => getMarketplaceListings({ ...filters, page, pageSize: PAGE_SIZE }),
  })

  /** Any filter change goes back to the first page. */
  function change<T>(set: (value: T) => void, value: T) {
    set(value)
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title={t('marketplace.title')}
        description={t('marketplace.description')}
        action={
          <ButtonLink to="/marketplace/my" variant="secondary">
            {t('marketplace.myListings')}
          </ButtonLink>
        }
      />

      <div className="mb-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          <SearchField
            label={t('common.search')}
            placeholder={t('browse.filters.searchPetPlaceholder')}
            value={search}
            onChange={(value) => change(setSearch, value)}
          />
          <Input
          aria-label={t('common.city')}
          placeholder={t('common.city')}
          value={city}
          onChange={(event) => change(setCity, event.target.value)}
          className="h-10.5 w-40"
        />
          <Chip selected={showPrice} onClick={() => setShowPrice((value) => !value)}>
            {t('browse.filters.price')}
          </Chip>
        </div>
        <div className="flex flex-wrap gap-2">
        {(['', 'Dog', 'Cat', 'Other'] as const).map((value) => (
          <Chip key={value} selected={species === value} onClick={() => change(setSpecies, value)}>
            {value ? t(`pet.species.${value}`) : t('browse.filters.allSpecies')}
          </Chip>
        ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {(['', 'Sale', 'Giveaway'] as const).map((value) => (
            <Chip
              key={value}
              selected={listingType === value}
              onClick={() => change(setListingType, value)}
            >
              {value === 'Sale'
                ? t('marketplace.forSale')
                : value === 'Giveaway'
                  ? t('marketplace.giveaway')
                  : t('browse.filters.allTypes')}
            </Chip>
          ))}
        </div>
        {showPrice && (
          <div className="flex flex-wrap gap-2">
            <Input
              aria-label={t('browse.filters.priceMin')}
              placeholder={t('browse.filters.priceMin')}
              inputMode="decimal"
              value={minPrice}
              onChange={(event) => change(setMinPrice, event.target.value)}
              className="h-10.5 w-36"
            />
            <Input
              aria-label={t('browse.filters.priceMax')}
              placeholder={t('browse.filters.priceMax')}
              inputMode="decimal"
              value={maxPrice}
              onChange={(event) => change(setMaxPrice, event.target.value)}
              className="h-10.5 w-36"
            />
          </div>
        )}
      </div>

      {listings.data && (
        <p className="mb-4 text-sm text-fg-muted">
          {t('browse.found', { count: listings.data.totalCount })}
        </p>
      )}

      <BrowseResults
        query={listings}
        errorTitle={t('marketplace.loadError')}
        onPageChange={setPage}
        itemKey={(listing) => listing.id}
        renderItem={(listing) => <MarketCard listing={listing} />}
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

