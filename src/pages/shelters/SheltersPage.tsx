import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Home } from 'lucide-react'
import { getShelters, type ShelterFilters } from '../../api/shelter'
import {
  SearchField,
  BrowseResults,
  ButtonLink,
  CardGridSkeleton,
  EmptyState,
  Input,
  PageHeader,
} from '../../components/ui'
import { ShelterCard } from '../../components/ListingCards'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

const PAGE_SIZE = 12

export function SheltersPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [page, setPage] = useState(1)
  const searchText = useDebouncedValue(search, 400)
  const cityText = useDebouncedValue(city, 400)
  const filters: ShelterFilters = { search: searchText, city: cityText }

  const shelters = useQuery({
    queryKey: ['shelters', filters, page],
    placeholderData: keepPreviousData,
    queryFn: () => getShelters({ ...filters, page, pageSize: PAGE_SIZE }),
  })

  /** Any filter change goes back to the first page. */
  function change<T>(set: (value: T) => void, value: T) {
    set(value)
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title={t('shelters.title')}
        description={t('shelters.description')}
        action={
          <ButtonLink to="/adoptions" variant="secondary">
            {t('site.nav.adoptions')}
          </ButtonLink>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <SearchField
          label={t('common.search')}
          placeholder={t('shelters.searchPlaceholder')}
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

      {shelters.data && (
        <p className="mb-4 text-sm text-fg-muted">
          {t('browse.found', { count: shelters.data.totalCount })}
        </p>
      )}

      <BrowseResults
        query={shelters}
        errorTitle={t('shelters.loadError')}
        onPageChange={setPage}
        itemKey={(shelter) => shelter.id}
        renderItem={(shelter) => <ShelterCard shelter={shelter} />}
        skeleton={<CardGridSkeleton count={6} withMedia={false} />}
        empty={
          <EmptyState
            icon={<Home />}
            title={t('shelters.empty')}
            description={t('shelters.emptyHint')}
          />
        }
      />
    </div>
  )
}
