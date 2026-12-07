import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Phone } from 'lucide-react'
import { Pill, formatDateTime, formatMoney } from './ui'
import {
  PetPhotoFrame,
  formatAge,
  formatAgeMonths,
  genderLabels,
  sizeLabels,
  speciesLabels,
} from './public'
import type {
  AdoptionListingResponse,
  LostPetResponse,
  MarketplaceListingResponse,
  PetResponse,
  ShelterSummaryResponse,
} from '../types/api'

/*
 * Photo-first listing cards, shared by the home page and the browse pages.
 * Deliberately plain: the photo and the facts carry the card.
 */

export function AdoptionCard({ listing }: { listing: AdoptionListingResponse }) {
  const { t } = useTranslation()
  const photo = listing.photos.find((item) => item.isPrimary) ?? listing.photos[0]
  const hasNotes = listing.isUrgent || listing.shelter.isVerified

  return (
    <Link
      to={`/adoptions/${listing.id}`}
      className="group flex h-full flex-col rounded-soft border border-line bg-surface p-3.5 transition-colors hover:border-line-strong"
    >
      <PetPhotoFrame
        src={photo?.url}
        species={listing.species}
        alt={listing.petName}
        className="aspect-4/3 w-full rounded-2xl"
      />
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="truncate text-lg font-semibold text-fg group-hover:underline">
          {listing.petName}
        </h3>
        <span className="shrink-0 text-sm font-semibold text-fg">
          {listing.adoptionFee
            ? formatMoney(listing.adoptionFee, listing.currency)
            : t('adoptions.free')}
        </span>
      </div>
      <p className="truncate text-sm text-fg-muted">
        {speciesLabels[listing.species]}
        {listing.breed ? `, ${listing.breed}` : ''}, {genderLabels[listing.gender]},{' '}
        {formatAgeMonths(listing.ageMonths)}
      </p>
      <p className="truncate text-sm text-fg-muted">
        {listing.shelter.organizationName}, {listing.city}
      </p>
      {hasNotes && (
        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {listing.isUrgent && <Pill tone="accent">{t('adoptions.urgent')}</Pill>}
          {listing.shelter.isVerified && <Pill tone="brand">{t('adoptions.verified')}</Pill>}
        </div>
      )}
    </Link>
  )
}

export function LostPetCard({ pet }: { pet: LostPetResponse }) {
  const { t } = useTranslation()
  const photo = pet.photos.find((item) => item.isPrimary) ?? pet.photos[0]

  return (
    <article className="flex h-full flex-col rounded-soft border border-line bg-surface p-3.5">
      <PetPhotoFrame
        src={photo?.url}
        species={pet.species}
        alt={pet.name}
        className="aspect-4/3 w-full rounded-2xl"
      />
      <h3 className="mt-3 truncate text-lg font-semibold text-fg">{pet.name}</h3>
      <p className="truncate text-sm text-fg-muted">
        {[speciesLabels[pet.species], pet.breed, genderLabels[pet.gender], pet.color]
          .filter(Boolean)
          .join(', ')}
      </p>
      <p className="mt-2 text-sm text-fg">{pet.lastSeenAddress || t('lost.noLocation')}</p>
      <p className="text-sm text-fg-muted">
        {t('lost.lastSeen', { date: formatDateTime(pet.lastSeenAt) })}
        {pet.distanceKm !== null &&
          `, ${t('lost.distanceKm', { distance: pet.distanceKm.toFixed(1) })}`}
      </p>
      {pet.distinguishingMarks && (
        <p className="mt-2 border-l-2 border-line-strong pl-3 text-sm text-fg-muted">
          {pet.distinguishingMarks}
        </p>
      )}
      {pet.contactPhone && (
        <a
          href={`tel:${pet.contactPhone}`}
          className="mt-3 inline-flex items-center justify-center gap-2 self-start rounded-control bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110 dark:text-accent-bg"
        >
          <Phone aria-hidden className="size-4" />
          {pet.contactPhone}
        </a>
      )}
    </article>
  )
}

const CARD =
  'group flex h-full flex-col rounded-soft border border-line bg-surface p-3.5 transition-colors hover:border-line-strong'
const PHOTO = 'aspect-4/3 w-full rounded-2xl'

export function MarketCard({ listing }: { listing: MarketplaceListingResponse }) {
  const { t } = useTranslation()
  const photo = listing.photos.find((item) => item.isPrimary) ?? listing.photos[0]
  const isSale = listing.listingType === 'Sale'

  return (
    <Link to={`/marketplace/${listing.id}`} className={CARD}>
      <PetPhotoFrame src={photo?.url} species={listing.species} alt={listing.petName} className={PHOTO} />
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="truncate text-lg font-semibold text-fg group-hover:underline">
          {listing.petName}
        </h3>
        <span className="shrink-0 whitespace-nowrap text-sm font-bold text-fg">
          {isSale ? formatMoney(listing.price, listing.currency) : t('marketplace.free')}
        </span>
      </div>
      <p className="truncate text-sm text-fg-muted">
        {[speciesLabels[listing.species], listing.breed, genderLabels[listing.gender]]
          .filter(Boolean)
          .join(', ')}
      </p>
      <p className="truncate text-sm text-fg-muted">
        {listing.city}, {t('marketplace.ageWeeks', { count: listing.ageWeeks })}
      </p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
        <Pill tone={isSale ? 'brand' : 'accent'}>
          {isSale ? t('marketplace.forSale') : t('marketplace.giveaway')}
        </Pill>
      </div>
    </Link>
  )
}

export function MyPetCard({ pet }: { pet: PetResponse }) {
  const { t } = useTranslation()
  const photo = pet.photos.find((item) => item.isPrimary) ?? pet.photos[0]

  return (
    <Link to={`/pets/${pet.id}`} className={CARD}>
      <PetPhotoFrame src={photo?.url} species={pet.species} alt={pet.name} className={PHOTO} />
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="truncate text-lg font-semibold text-fg group-hover:underline">{pet.name}</h3>
        <span className="shrink-0 text-sm font-semibold text-fg-muted">
          {formatAge(pet.birthDate)}
        </span>
      </div>
      <p className="truncate text-sm text-fg-muted">
        {[
          speciesLabels[pet.species],
          pet.breed,
          genderLabels[pet.gender],
          pet.size && sizeLabels[pet.size],
        ]
          .filter(Boolean)
          .join(', ')}
      </p>
      <p className="truncate text-sm text-fg-muted">
        {t('pets.card.microchipInline')} <span className="font-mono">{pet.microchipNumber}</span>
      </p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
        {pet.isLost && <Pill tone="accent">{t('pets.card.lost')}</Pill>}
        {pet.isDeceased && <Pill>{t('pets.card.deceased')}</Pill>}
        {pet.isPublicProfileEnabled && <Pill tone="brand">{t('pets.card.publicProfile')}</Pill>}
      </div>
    </Link>
  )
}

export function ShelterCard({ shelter }: { shelter: ShelterSummaryResponse }) {
  const { t } = useTranslation()

  return (
    <Link to={`/shelters/${shelter.id}`} className={`${CARD} p-5`}>
      <h3 className="text-lg font-semibold text-fg group-hover:underline">
        {shelter.organizationName}
      </h3>
      <p className="mt-1 text-sm text-fg-muted">{shelter.city}</p>
      <p className="mt-3 text-sm text-fg">{shelter.phoneNumber}</p>
      {shelter.email && <p className="truncate text-sm text-fg-muted">{shelter.email}</p>}
      <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
        {shelter.isVerified && <Pill tone="brand">{t('shelters.verified')}</Pill>}
        <Pill tone={shelter.isAcceptingApplications ? 'accent' : 'surface'}>
          {shelter.isAcceptingApplications ? t('shelters.accepting') : t('shelters.closed')}
        </Pill>
      </div>
    </Link>
  )
}
