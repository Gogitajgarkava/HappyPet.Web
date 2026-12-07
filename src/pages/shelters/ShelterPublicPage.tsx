import { useState } from 'react'
import { useParams } from 'react-router-dom'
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
} from '../../components/ui'
import { AdoptionCard } from '../../components/ListingCards'

const PAGE_SIZE = 9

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
          <ButtonLink to="/shelters" variant="secondary">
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
            renderItem={(listing) => <AdoptionCard listing={listing} />}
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
