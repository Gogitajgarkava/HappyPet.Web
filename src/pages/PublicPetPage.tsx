import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getPublicPetProfile } from '../api/pets'
import { getErrorMessage } from '../api/client'
import { Alert, Spinner } from '../components/ui'
import { formatDate } from '../components/portal'
import {
  PetPhotoFrame,
  formatAge,
  genderLabels,
  sizeLabels,
  speciesLabels,
} from '../components/public'

export function PublicPetPage() {
  const { t } = useTranslation()
  const { token } = useParams()
  const profileQuery = useQuery({
    queryKey: ['public-pet', token],
    queryFn: () => getPublicPetProfile(token!),
    enabled: Boolean(token),
    retry: false,
  })

  if (profileQuery.isLoading) {
    return (
      <div className="mx-auto max-w-3xl">
        <Spinner label={t('health.publicPet.loading')} />
      </div>
    )
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <div className="mx-auto max-w-xl">
        <Alert title={t('health.publicPet.loadError')}>
          <p>{getErrorMessage(profileQuery.error)}</p>
          <Link to="/" className="mt-3 inline-flex text-sm font-semibold text-brand">
            {t('health.publicPet.backHome')}
          </Link>
        </Alert>
      </div>
    )
  }

  const pet = profileQuery.data
  const primaryPhoto = pet.photos.find((photo) => photo.isPrimary) ?? pet.photos[0]

  return (
    <div className="mx-auto max-w-3xl">
      <div className="overflow-hidden rounded-soft border border-line bg-surface">
        <div className="relative">
          <PetPhotoFrame
            src={primaryPhoto?.url}
            species={pet.species}
            alt={pet.name}
            className="aspect-[16/10] w-full"
            iconClassName="text-9xl"
          />
          {pet.isLost && (
            <div className="absolute inset-x-0 top-0 bg-warning px-4 py-2 text-center text-sm font-bold text-white dark:text-warning-bg">
              {t('health.publicPet.lostBanner')}
            </div>
          )}
          {pet.isDeceased && (
            <div className="absolute inset-x-0 top-0 bg-fg px-4 py-2 text-center text-sm font-bold text-bg">
              {t('health.publicPet.deceased')}
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                {t('health.publicPet.eyebrow')}
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-fg">{pet.name}</h1>
              <p className="mt-1 text-sm text-fg-muted">
                {speciesLabels[pet.species]}
                {pet.breed ? ` · ${pet.breed}` : ''} · {genderLabels[pet.gender]} ·{' '}
                {formatAge(pet.birthDate)}
              </p>
            </div>
            {pet.contactPhone && (
              <a
                href={`tel:${pet.contactPhone}`}
                className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
              >
                {t('health.publicPet.contact')}
              </a>
            )}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Info
              label={t('health.publicPet.labels.size')}
              value={pet.size ? sizeLabels[pet.size] : '—'}
            />
            <Info label={t('health.publicPet.labels.color')} value={pet.color || '—'} />
            <Info
              label={t('health.publicPet.labels.sterilized')}
              value={pet.isSterilized ? t('common.yes') : t('common.no')}
            />
            <Info
              label={t('health.publicPet.labels.vaccinated')}
              value={pet.vaccinations.isVaccinated ? t('common.yes') : t('common.no')}
            />
            {pet.distinguishingMarks && (
              <Info
                label={t('health.publicPet.labels.marks')}
                value={pet.distinguishingMarks}
                className="sm:col-span-2"
              />
            )}
            {pet.isLost && (
              <>
                <Info
                  label={t('health.publicPet.labels.lastSeen')}
                  value={formatDate(pet.lastSeenAt)}
                />
                <Info
                  label={t('health.publicPet.labels.lastPlace')}
                  value={pet.lastSeenAddress || '—'}
                />
              </>
            )}
          </div>

          {pet.vaccinations.isVaccinated && (
            <div className="mt-5 rounded-2xl border border-brand-ring bg-brand-subtle p-4 text-sm text-brand-subtle-fg">
              <p className="font-semibold">{t('health.publicPet.vaccinationStatus')}</p>
              <p className="mt-1">
                {t('health.publicPet.records', { count: pet.vaccinations.count })}
                {pet.vaccinations.lastVaccinatedAt
                  ? ` · ${t('health.publicPet.last', {
                      date: formatDate(pet.vaccinations.lastVaccinatedAt),
                    })}`
                  : ''}
                {pet.vaccinations.nextDueAt
                  ? ` · ${t('health.publicPet.next', {
                      date: formatDate(pet.vaccinations.nextDueAt),
                    })}`
                  : ''}
              </p>
              {pet.vaccinations.isOverdue && (
                <p className="mt-1 font-semibold text-warning">{t('health.publicPet.overdue')}</p>
              )}
            </div>
          )}

          {pet.photos.length > 1 && (
            <div className="mt-6 grid grid-cols-3 gap-3">
              {pet.photos.map((photo, index) => (
                <img
                  key={`${photo.url}-${index}`}
                  src={photo.url}
                  alt=""
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-sm text-fg-muted">
            <span>{t('health.publicPet.sharedBy')}</span>
            <Link
              to="/"
              className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
            >
              HappyPet
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-5 text-center">
        <Link
          to="/lost"
          className="inline-flex h-10.5 items-center rounded-control border border-line-strong bg-surface px-4.5 text-sm font-semibold text-fg hover:bg-surface-2"
        >
          {t('health.publicPet.lostPetsPage')}
        </Link>
      </div>
    </div>
  )
}

function Info({
  label,
  value,
  className,
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <div className={className}>
      <p className="text-xs font-medium uppercase tracking-wide text-fg-muted">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-fg">{value}</p>
    </div>
  )
}
