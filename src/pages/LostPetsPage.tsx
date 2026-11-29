import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Crosshair, MapPin, Phone, Search } from 'lucide-react'
import { getLostPets, type LostPetFilters } from '../api/pets'
import {
  BrowseFilters,
  BrowseResults,
  Button,
  EmptyState,
  Field,
  Input,
  PageHeader,
  formatDateTime,
  useToast,
} from '../components/ui'
import { PetPhotoFrame, genderLabels, speciesLabels } from '../components/public'
import type { LostPetResponse } from '../types/api'

const PAGE_SIZE = 12

const emptyFilters: LostPetFilters = {
  latitude: null,
  longitude: null,
  radiusKm: null,
}

function LostPetCard({ pet }: { pet: LostPetResponse }) {
  const { t } = useTranslation()
  const primaryPhoto = pet.photos.find((photo) => photo.isPrimary) ?? pet.photos[0]

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-soft border border-line bg-surface shadow-e1">
      <PetPhotoFrame
        src={primaryPhoto?.url}
        species={pet.species}
        alt={pet.name}
        className="h-44 w-full"
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold tracking-tight text-fg">{pet.name}</h2>
            <p className="mt-0.5 truncate text-sm text-fg-muted">
              {speciesLabels[pet.species]}
              {pet.breed ? ` · ${pet.breed}` : ''} · {genderLabels[pet.gender]}
            </p>
          </div>
          {pet.color && (
            <span className="shrink-0 rounded-pill bg-surface-2 px-2.5 py-1 text-2xs font-semibold text-fg-muted">
              {pet.color}
            </span>
          )}
        </div>

        <p className="mt-3 inline-flex min-w-0 items-start gap-1.5 text-sm text-fg-muted">
          <MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0 text-fg-subtle" />
          <span className="min-w-0">{pet.lastSeenAddress || t('lost.noLocation')}</span>
        </p>

        <p className="mt-1.5 text-xs text-fg-subtle">
          {t('lost.lastSeen', { date: formatDateTime(pet.lastSeenAt) })}
          {pet.distanceKm !== null && (
            <>
              <span aria-hidden className="mx-1.5 opacity-50">
                ·
              </span>
              {t('lost.distanceKm', { distance: pet.distanceKm.toFixed(1) })}
            </>
          )}
        </p>

        {pet.distinguishingMarks && (
          <p className="mt-2.5 rounded-control bg-surface-2 px-3 py-2 text-xs leading-relaxed text-fg-muted">
            {pet.distinguishingMarks}
          </p>
        )}

        {pet.contactPhone && (
          <a
            href={`tel:${pet.contactPhone}`}
            className="mt-auto inline-flex items-center justify-center gap-2 rounded-pill bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-e1 transition hover:brightness-110 dark:text-accent-bg"
          >
            <Phone aria-hidden className="size-4" />
            {pet.contactPhone}
          </a>
        )}
      </div>
    </article>
  )
}

export function LostPetsPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const [draft, setDraft] = useState<LostPetFilters>(emptyFilters)
  const [filters, setFilters] = useState<LostPetFilters>(emptyFilters)
  const [page, setPage] = useState(1)
  const [locating, setLocating] = useState(false)

  const lostPets = useQuery({
    queryKey: ['pets', 'lost', filters, page],
    placeholderData: keepPreviousData,
    queryFn: () => getLostPets({ ...filters, page, pageSize: PAGE_SIZE }),
  })

  function patch(change: Partial<LostPetFilters>) {
    setDraft((current) => ({ ...current, ...change }))
  }

  function numeric(value: string) {
    return value ? Number(value) : null
  }

  /** Typing coordinates by hand is miserable — let the browser supply them. */
  function useMyLocation() {
    if (!navigator.geolocation) {
      toast.error(t('lost.locationDenied'))
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false)
        patch({
          latitude: Number(position.coords.latitude.toFixed(5)),
          longitude: Number(position.coords.longitude.toFixed(5)),
          radiusKm: draft.radiusKm ?? 10,
        })
      },
      () => {
        setLocating(false)
        toast.error(t('lost.locationDenied'))
      },
      { timeout: 10_000 },
    )
  }

  return (
    <div>
      <PageHeader title={t('lost.title')} description={t('lost.description')} />

      <BrowseFilters
        tone="warning"
        title={t('lost.searchByLocation')}
        description={t('lost.searchByLocationHint')}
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
        <Field label={t('lost.latitude')} htmlFor="lost-lat">
          <Input
            id="lost-lat"
            inputMode="decimal"
            placeholder="41.7151"
            value={draft.latitude ?? ''}
            onChange={(event) => patch({ latitude: numeric(event.target.value) })}
          />
        </Field>

        <Field label={t('lost.longitude')} htmlFor="lost-lng">
          <Input
            id="lost-lng"
            inputMode="decimal"
            placeholder="44.8271"
            value={draft.longitude ?? ''}
            onChange={(event) => patch({ longitude: numeric(event.target.value) })}
          />
        </Field>

        <Field label={t('lost.radiusKm')} htmlFor="lost-radius">
          <Input
            id="lost-radius"
            inputMode="decimal"
            placeholder="10"
            value={draft.radiusKm ?? ''}
            onChange={(event) => patch({ radiusKm: numeric(event.target.value) })}
          />
        </Field>

        <div className="flex items-end">
          <Button
            type="button"
            variant="secondary"
            fullWidth
            icon={<Crosshair />}
            loading={locating}
            onClick={useMyLocation}
          >
            {t('lost.useMyLocation')}
          </Button>
        </div>
      </BrowseFilters>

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
