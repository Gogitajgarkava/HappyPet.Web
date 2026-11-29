import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, Heart, MapPin } from 'lucide-react'
import { getAdoptionListings, getShelter } from '../../api/shelter'
import {
  BrowseResults,
  ButtonLink,
  CardGridSkeleton,
  DetailError,
  EmptyState,
  InfoList,
  InfoRow,
  PageHeader,
  Pill,
  SoftCard,
  SoftSection,
  Spinner,
  formatMoney,
} from '../../components/ui'
import {
  PetPhotoFrame,
  formatAgeMonths,
  genderLabels,
  speciesLabels,
} from '../../components/public'
import type { AdoptionListingResponse } from '../../types/api'

const PAGE_SIZE = 9

function MiniAdoptionCard({ listing }: { listing: AdoptionListingResponse }) {
  const { t } = useTranslation()
  const photo = listing.photos.find((item) => item.isPrimary) ?? listing.photos[0]

  return (
    <Link
      to={`/adoptions/${listing.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-soft border border-line bg-surface shadow-e1 transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-e2"
    >
      <PetPhotoFrame
        src={photo?.url}
        species={listing.species}
        alt={listing.petName}
        className="h-36 w-full"
      />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-fg transition group-hover:text-brand">
              {listing.petName}
            </h3>
            <p className="mt-0.5 truncate text-xs text-fg-muted">
              {speciesLabels[listing.species]}
              {listing.breed ? ` · ${listing.breed}` : ''} · {genderLabels[listing.gender]}
            </p>
          </div>
          {listing.isUrgent && <Pill tone="accent">{t('adoptions.urgent')}</Pill>}
        </div>
        <p className="mt-auto pt-2.5 text-xs text-fg-subtle">
          {formatAgeMonths(listing.ageMonths)}
          <span aria-hidden className="mx-1.5 opacity-50">
            ·
          </span>
          <span className="font-semibold text-brand">
            {listing.adoptionFee
              ? formatMoney(listing.adoptionFee, listing.currency)
              : t('adoptions.free')}
          </span>
        </p>
      </div>
    </Link>
  )
}

export function ShelterPublicPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const shelterId = Number(id)
  const [page, setPage] = useState(1)

  const shelterQuery = useQuery({
    queryKey: ['shelters', 'detail', shelterId],
    queryFn: () => getShelter(shelterId),
    enabled: Number.isFinite(shelterId),
  })

  const listingsQuery = useQuery({
    queryKey: ['shelters', 'detail', shelterId, 'adoptions', page],
    placeholderData: keepPreviousData,
    queryFn: () => getAdoptionListings({ shelterId, page, pageSize: PAGE_SIZE }),
    enabled: Number.isFinite(shelterId),
  })

  if (shelterQuery.isLoading) return <Spinner />

  if (shelterQuery.isError || !shelterQuery.data) {
    return (
      <DetailError
        title={t('detail.loadErrorShelter')}
        message={shelterQuery.error ? undefined : t('errors.NOT_FOUND')}
        backTo="/shelters"
        backLabel={t('detail.backToShelters')}
      />
    )
  }

  const shelter = shelterQuery.data

  return (
    <div>
      <PageHeader
        title={shelter.organizationName}
        description={shelter.description || t('detail.shelterFallbackDescription')}
        action={
          <ButtonLink to="/shelters" variant="secondary" className="rounded-pill">
            {t('detail.allShelters')}
          </ButtonLink>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <SoftCard className="h-fit">
          <div className="flex flex-wrap gap-1.5">
            {shelter.isVerified ? (
              <Pill tone="brand" icon={<BadgeCheck />}>
                {t('shelters.verified')}
              </Pill>
            ) : (
              <Pill tone="surface">{t('detail.pendingVerification')}</Pill>
            )}
            <Pill tone={shelter.isAcceptingApplications ? 'accent' : 'surface'}>
              {shelter.isAcceptingApplications ? t('shelters.accepting') : t('shelters.closed')}
            </Pill>
          </div>

          <InfoList columns={1} className="mt-5">
            <InfoRow
              label={t('common.city')}
              value={
                <span className="inline-flex items-center gap-1.5">
                  <MapPin aria-hidden className="size-3.5 text-fg-subtle" />
                  {shelter.city}
                </span>
              }
            />
            {shelter.address && (
              <InfoRow label={t('detail.address')} value={shelter.address} />
            )}
            <InfoRow
              label={t('common.phone')}
              value={
                <a
                  href={`tel:${shelter.phoneNumber}`}
                  className="text-brand hover:underline"
                >
                  {shelter.phoneNumber}
                </a>
              }
            />
            {shelter.email && (
              <InfoRow
                label={t('common.email')}
                value={
                  <a
                    href={`mailto:${shelter.email}`}
                    className="break-all text-brand hover:underline"
                  >
                    {shelter.email}
                  </a>
                }
              />
            )}
            {shelter.website && (
              <InfoRow
                label={t('detail.website')}
                value={
                  <a
                    href={shelter.website}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-brand hover:underline"
                  >
                    {shelter.website}
                  </a>
                }
              />
            )}
            <InfoRow
              label={t('detail.registrationNumber')}
              value={
                <span className="font-mono">{shelter.registrationNumber || t('common.none')}</span>
              }
            />
          </InfoList>
        </SoftCard>

        <SoftSection title={t('detail.adoptionListings')}>
          <BrowseResults
            query={listingsQuery}
            errorTitle={t('adoptions.loadError')}
            onPageChange={setPage}
            columns={2}
            itemKey={(listing) => listing.id}
            renderItem={(listing) => <MiniAdoptionCard listing={listing} />}
            skeleton={<CardGridSkeleton count={4} />}
            empty={
              <EmptyState
                icon={<Heart />}
                title={t('detail.noActiveListings')}
                description={t('detail.noActiveListingsHint')}
              />
            }
          />
        </SoftSection>
      </div>
    </div>
  )
}
