import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Crosshair, Search, X } from 'lucide-react'
import { getLostPets } from '../api/pets'
import { BrowseResults, Button, Chip, EmptyState, PageHeader } from '../components/ui'
import { LostPetCard } from '../components/ListingCards'
import { CITIES, CITY_RADIUS_KM, type CityKey } from '../data/cities'
import { useGeolocation, type Coordinates } from '../hooks/useGeolocation'

const PAGE_SIZE = 12
const RADII = [5, 10, 25, 50]
const DEFAULT_RADIUS_KM = 10

/** Null means every lost pet, newest first. */
type Area =
  | ({ kind: 'me'; radiusKm: number } & Coordinates)
  | ({ kind: 'city'; city: CityKey; radiusKm: number } & Coordinates)
  | null

export function LostPetsPage() {
  const { t } = useTranslation()
  const { locating, locate } = useGeolocation()
  const [area, setArea] = useState<Area>(null)
  const [page, setPage] = useState(1)

  const filters = area
    ? { latitude: area.latitude, longitude: area.longitude, radiusKm: area.radiusKm }
    : {}

  const lostPets = useQuery({
    queryKey: ['pets', 'lost', filters, page],
    placeholderData: keepPreviousData,
    queryFn: () => getLostPets({ ...filters, page, pageSize: PAGE_SIZE }),
  })

  function choose(next: Area) {
    setArea(next)
    setPage(1)
  }

  const areaName =
    area &&
    `${area.kind === 'me' ? t('lost.nearYou') : t(`cities.${area.city}`)}, ${t('lost.distanceKm', { distance: area.radiusKm })}`

  return (
    <div>
      <PageHeader title={t('lost.title')} description={t('lost.description')} />

      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button
            icon={<Crosshair />}
            loading={locating}
            onClick={() =>
              locate((here) => choose({ kind: 'me', radiusKm: DEFAULT_RADIUS_KM, ...here }))
            }
          >
            {t('lost.nearMe')}
          </Button>
          <Chip selected={area === null} onClick={() => choose(null)}>
            {t('lost.everywhere')}
          </Chip>
          {CITIES.map(({ key, latitude, longitude }) => (
            <Chip
              key={key}
              selected={area?.kind === 'city' && area.city === key}
              onClick={() =>
                choose({ kind: 'city', city: key, radiusKm: CITY_RADIUS_KM, latitude, longitude })
              }
            >
              {t(`cities.${key}`)}
            </Chip>
          ))}
        </div>

        {area?.kind === 'me' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-fg-muted">{t('lost.distance')}</span>
            {RADII.map((radiusKm) => (
              <Chip
                key={radiusKm}
                selected={area.radiusKm === radiusKm}
                onClick={() => choose({ ...area, radiusKm })}
              >
                {t('lost.distanceKm', { distance: radiusKm })}
              </Chip>
            ))}
          </div>
        )}

        {area && (
          <p className="flex items-center gap-2 text-sm font-semibold text-fg">
            {areaName}
            <button
              type="button"
              aria-label={t('lost.clearArea')}
              onClick={() => choose(null)}
              className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-3 hover:text-fg"
            >
              <X aria-hidden className="size-4" />
            </button>
          </p>
        )}
      </div>

      <BrowseResults
        query={lostPets}
        errorTitle={t('lost.loadError')}
        onPageChange={setPage}
        itemKey={(pet) => pet.id}
        renderItem={(pet) => <LostPetCard pet={pet} />}
        empty={
          <EmptyState
            icon={<Search />}
            title={t('lost.empty')}
            description={t('lost.emptyHint')}
          />
        }
      />
    </div>
  )
}
