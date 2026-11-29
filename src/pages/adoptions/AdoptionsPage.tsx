import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, Heart, Home, MapPin } from 'lucide-react'
import { getAdoptionListings, type PublicAdoptionFilters } from '../../api/shelter'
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
import {
  PetPhotoFrame,
  formatAgeMonths,
  genderLabels,
  speciesLabels,
} from '../../components/public'
import type { AdoptionListingResponse, PetSpecies } from '../../types/api'

const PAGE_SIZE = 12

const emptyFilters: PublicAdoptionFilters = {
  species: '',
  city: '',
  search: '',
  shelterId: null,
}

function AdoptionCard({ listing }: { listing: AdoptionListingResponse }) {
  const { t } = useTranslation()
  const primaryPhoto = listing.photos.find((photo) => photo.isPrimary) ?? listing.photos[0]

  return (
    <Link
      to={`/adoptions/${listing.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-soft border border-line bg-surface shadow-e1 transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-e2"
    >
      <div className="relative">
        <PetPhotoFrame
          src={primaryPhoto?.url}
          species={listing.species}
          alt={listing.petName}
          className="h-44 w-full"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {listing.isUrgent && (
            <Pill tone="accent" className="shadow-e1">
              {t('adoptions.urgent')}
            </Pill>
          )}
          {listing.shelter.isVerified && (
            <Pill tone="brand" icon={<BadgeCheck />} className="shadow-e1">
              {t('adoptions.verified')}
            </Pill>
          )}
        </div>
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
          <span className="shrink-0 whitespace-nowrap rounded-pill bg-surface-2 px-2.5 py-1 text-2xs font-semibold text-fg-muted">
            {formatAgeMonths(listing.ageMonths)}
          </span>
        </div>

        <p className="mt-3 inline-flex min-w-0 items-center gap-1.5 text-sm text-fg-muted">
          <Home aria-hidden className="size-3.5 shrink-0 text-fg-subtle" />
          <span className="truncate">{listing.shelter.organizationName}</span>
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-fg-subtle">
            <MapPin aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{listing.city}</span>
          </span>
          <span className="shrink-0 text-xs font-semibold text-brand">
            {listing.adoptionFee
              ? formatMoney(listing.adoptionFee, listing.currency)
              : t('adoptions.free')}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function AdoptionsPage() {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<PublicAdoptionFilters>(emptyFilters)
  const [filters, setFilters] = useState<PublicAdoptionFilters>(emptyFilters)
  const [page, setPage] = useState(1)

  const listings = useQuery({
    queryKey: ['adoptions', 'listings', filters, page],
    placeholderData: keepPreviousData,
    queryFn: () => getAdoptionListings({ ...filters, page, pageSize: PAGE_SIZE }),
  })

  function patch(change: Partial<PublicAdoptionFilters>) {
    setDraft((current) => ({ ...current, ...change }))
  }

  return (
    <div>
      <PageHeader
        title={t('adoptions.title')}
        description={t('adoptions.description')}
        action={
          <ButtonLink to="/shelters" variant="secondary" className="rounded-pill">
            {t('site.nav.shelters')}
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
        <Field label={t('common.search')} htmlFor="adoption-search" className="sm:col-span-2">
          <Input
            id="adoption-search"
            value={draft.search ?? ''}
            placeholder={t('browse.filters.searchPetPlaceholder')}
            onChange={(event) => patch({ search: event.target.value })}
          />
        </Field>

        <Field label={t('browse.filters.species')} htmlFor="adoption-species">
          <Select
            id="adoption-species"
            value={draft.species ?? ''}
            onChange={(event) => patch({ species: event.target.value as PetSpecies | '' })}
          >
            <option value="">{t('browse.filters.allSpecies')}</option>
            <option value="Dog">{t('pet.species.Dog')}</option>
            <option value="Cat">{t('pet.species.Cat')}</option>
            <option value="Other">{t('pet.species.Other')}</option>
          </Select>
        </Field>

        <Field label={t('common.city')} htmlFor="adoption-city">
          <Input
            id="adoption-city"
            value={draft.city ?? ''}
            onChange={(event) => patch({ city: event.target.value })}
          />
        </Field>
      </BrowseFilters>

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
