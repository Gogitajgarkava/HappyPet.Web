import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, Home, Mail, MapPin, Phone } from 'lucide-react'
import { getShelters, type ShelterFilters } from '../../api/shelter'
import {
  BrowseFilters,
  BrowseResults,
  ButtonLink,
  CardGridSkeleton,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Pill,
} from '../../components/ui'
import type { ShelterSummaryResponse } from '../../types/api'

const PAGE_SIZE = 12

const emptyFilters: ShelterFilters = { search: '', city: '' }

function ShelterCard({ shelter }: { shelter: ShelterSummaryResponse }) {
  const { t } = useTranslation()

  return (
    <Link
      to={`/shelters/${shelter.id}`}
      className="group flex h-full flex-col rounded-soft border border-line bg-surface p-5 shadow-e1 transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-e2"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-pill bg-brand-subtle text-brand-subtle-fg transition duration-200 group-hover:scale-105"
        >
          <Home className="size-5.5" />
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          {shelter.isVerified && (
            <Pill tone="brand" icon={<BadgeCheck />}>
              {t('shelters.verified')}
            </Pill>
          )}
          <Pill tone={shelter.isAcceptingApplications ? 'accent' : 'surface'}>
            {shelter.isAcceptingApplications ? t('shelters.accepting') : t('shelters.closed')}
          </Pill>
        </div>
      </div>

      <h2 className="mt-4 text-base font-semibold tracking-tight text-fg transition group-hover:text-brand">
        {shelter.organizationName}
      </h2>

      <p className="mt-1 inline-flex min-w-0 items-center gap-1.5 text-sm text-fg-muted">
        <MapPin aria-hidden className="size-3.5 shrink-0 text-fg-subtle" />
        <span className="truncate">{shelter.city}</span>
      </p>

      <div className="mt-auto space-y-1 pt-4">
        <p className="inline-flex min-w-0 items-center gap-1.5 text-sm text-fg-muted">
          <Phone aria-hidden className="size-3.5 shrink-0 text-fg-subtle" />
          <span className="truncate">{shelter.phoneNumber}</span>
        </p>
        {shelter.email && (
          <p className="inline-flex min-w-0 items-center gap-1.5 text-xs text-fg-subtle">
            <Mail aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{shelter.email}</span>
          </p>
        )}
      </div>
    </Link>
  )
}

export function SheltersPage() {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<ShelterFilters>(emptyFilters)
  const [filters, setFilters] = useState<ShelterFilters>(emptyFilters)
  const [page, setPage] = useState(1)

  const shelters = useQuery({
    queryKey: ['shelters', filters, page],
    placeholderData: keepPreviousData,
    queryFn: () => getShelters({ ...filters, page, pageSize: PAGE_SIZE }),
  })

  function patch(change: Partial<ShelterFilters>) {
    setDraft((current) => ({ ...current, ...change }))
  }

  return (
    <div>
      <PageHeader
        title={t('shelters.title')}
        description={t('shelters.description')}
        action={
          <ButtonLink to="/adoptions" variant="secondary" className="rounded-pill">
            {t('site.nav.adoptions')}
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
        <Field label={t('common.search')} htmlFor="shelter-search" className="sm:col-span-2">
          <Input
            id="shelter-search"
            value={draft.search ?? ''}
            placeholder={t('shelters.searchPlaceholder')}
            onChange={(event) => patch({ search: event.target.value })}
          />
        </Field>
        <Field label={t('common.city')} htmlFor="shelter-city">
          <Input
            id="shelter-city"
            value={draft.city ?? ''}
            onChange={(event) => patch({ city: event.target.value })}
          />
        </Field>
      </BrowseFilters>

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
