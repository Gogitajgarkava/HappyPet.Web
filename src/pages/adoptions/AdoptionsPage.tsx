import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Heart } from 'lucide-react'
import { getAdoptionListings, type PublicAdoptionFilters } from '../../api/shelter'
import {
  Chip,
  SearchField,
  BrowseResults,
  ButtonLink,
  EmptyState,
  Input,
  PageHeader,
} from '../../components/ui'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { AdoptionCard } from '../../components/ListingCards'
import type { PetSpecies } from '../../types/api'

const PAGE_SIZE = 12

export function AdoptionsPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [species, setSpecies] = useState<PetSpecies | ''>('')
  const [page, setPage] = useState(1)
  const searchText = useDebouncedValue(search, 400)
  const cityText = useDebouncedValue(city, 400)
  const filters: PublicAdoptionFilters = {
    species,
    search: searchText,
    city: cityText,
    shelterId: null,
  }

  const listings = useQuery({
    queryKey: ['adoptions', 'listings', filters, page],
    placeholderData: keepPreviousData,
    queryFn: () => getAdoptionListings({ ...filters, page, pageSize: PAGE_SIZE }),
  })

  /** Any filter change goes back to the first page. */
  function change<T>(set: (value: T) => void, value: T) {
    set(value)
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title={t('adoptions.title')}
        description={t('adoptions.description')}
        action={
          <ButtonLink to="/shelters" variant="secondary">
            {t('site.nav.shelters')}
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
        </div>
        <div className="flex flex-wrap gap-2">
        {(['', 'Dog', 'Cat', 'Other'] as const).map((value) => (
          <Chip key={value} selected={species === value} onClick={() => change(setSpecies, value)}>
            {value ? t(`pet.species.${value}`) : t('browse.filters.allSpecies')}
          </Chip>
        ))}
        </div>
      </div>

      {listings.data && (
        <p className="mb-4 text-sm text-fg-muted">
          {t('browse.found', { count: listings.data.totalCount })}
        </p>
      )}

      <BrowseResults
        query={listings}
        errorTitle={t('adoptions.loadError')}
        onPageChange={setPage}
        itemKey={(listing) => listing.id}
        renderItem={(listing) => <AdoptionCard listing={listing} />}
        empty={
          <EmptyState
            icon={<Heart />}
            title={t('adoptions.empty')}
            description={t('adoptions.emptyHint')}
          />
        }
      />
    </div>
  )
}
