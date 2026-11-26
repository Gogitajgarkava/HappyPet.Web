import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getLostPets, type LostPetFilters } from '../api/pets'
import { getErrorMessage } from '../api/client'
import { Alert, Button, Field, PageHeader, Spinner, inputClass } from '../components/ui'
import { EmptyState, Pagination, formatDateTime } from '../components/portal'
import { PetPhotoFrame, genderLabels, speciesLabels } from '../components/public'
import type { LostPetResponse } from '../types/api'

function LostPetCard({ pet }: { pet: LostPetResponse }) {
  const primaryPhoto = pet.photos.find((photo) => photo.isPrimary) ?? pet.photos[0]

  return (
    <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <PetPhotoFrame src={primaryPhoto?.url} species={pet.species} alt={pet.name} className="h-44 w-full" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-stone-900">{pet.name}</h2>
            <p className="text-sm text-stone-500">
              {speciesLabels[pet.species]}
              {pet.breed ? ` · ${pet.breed}` : ''} · {genderLabels[pet.gender]}
            </p>
          </div>
          {pet.color && (
            <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
              {pet.color}
            </span>
          )}
        </div>

        <p className="mt-3 text-sm text-stone-600">
          📍 {pet.lastSeenAddress || 'მდებარეობა არ არის მითითებული'}
        </p>
        <p className="mt-1 text-xs text-stone-500">
          ბოლო ნახვა: {formatDateTime(pet.lastSeenAt)}
          {pet.distanceKm !== null ? ` · ${pet.distanceKm.toFixed(1)} კმ` : ''}
        </p>
        {pet.distinguishingMarks && (
          <p className="mt-2 text-xs text-stone-600">{pet.distinguishingMarks}</p>
        )}

        {pet.contactPhone && (
          <a
            href={`tel:${pet.contactPhone}`}
            className="mt-4 block rounded-xl bg-amber-500 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-amber-600"
          >
            📞 {pet.contactPhone}
          </a>
        )}
      </div>
    </article>
  )
}

const emptyFilters: LostPetFilters = {
  latitude: null,
  longitude: null,
  radiusKm: null,
}

export function LostPetsPage() {
  const [draft, setDraft] = useState<LostPetFilters>(emptyFilters)
  const [filters, setFilters] = useState<LostPetFilters>(emptyFilters)
  const [page, setPage] = useState(1)

  const lostPets = useQuery({
    queryKey: ['pets', 'lost', filters, page],
    queryFn: () => getLostPets({ ...filters, page, pageSize: 12 }),
  })

  function apply(event: FormEvent) {
    event.preventDefault()
    setFilters(draft)
    setPage(1)
  }

  function reset() {
    setDraft(emptyFilters)
    setFilters(emptyFilters)
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title="დაკარგული ცხოველები"
        description="ნახე დაკარგული ცხოველები და დაეხმარე მათ დაბრუნებაში."
      />

      <form
        className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm"
        onSubmit={apply}
      >
        <p className="text-sm font-semibold text-amber-900">ძებნა მდებარეობის მიხედვით</p>
        <p className="mt-0.5 text-xs text-amber-800">
          მიუთითე კოორდინატები და რადიუსი, რომ იხილო მხოლოდ ახლომდებარე დაკარგული ცხოველები.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-4 sm:items-end">
          <Field label="განედი (latitude)" htmlFor="lost-lat">
            <input
              id="lost-lat"
              className={inputClass}
              inputMode="decimal"
              placeholder="41.7151"
              value={draft.latitude ?? ''}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  latitude: event.target.value ? Number(event.target.value) : null,
                }))
              }
            />
          </Field>
          <Field label="გრძედი (longitude)" htmlFor="lost-lng">
            <input
              id="lost-lng"
              className={inputClass}
              inputMode="decimal"
              placeholder="44.8271"
              value={draft.longitude ?? ''}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  longitude: event.target.value ? Number(event.target.value) : null,
                }))
              }
            />
          </Field>
          <Field label="რადიუსი (კმ)" htmlFor="lost-radius">
            <input
              id="lost-radius"
              className={inputClass}
              inputMode="decimal"
              placeholder="10"
              value={draft.radiusKm ?? ''}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  radiusKm: event.target.value ? Number(event.target.value) : null,
                }))
              }
            />
          </Field>
          <div className="flex gap-2">
            <Button type="submit">ძებნა</Button>
            <Button type="button" variant="ghost" onClick={reset}>
              გასუფთავება
            </Button>
          </div>
        </div>
      </form>

      {lostPets.isLoading && <Spinner label="დაკარგული ცხოველები იტვირთება…" />}

      {lostPets.isError && (
        <Alert title="მონაცემები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(lostPets.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void lostPets.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {lostPets.data && lostPets.data.items.length === 0 && (
        <EmptyState title="დაკარგული ცხოველები არ არის">
          ამჟამად დაკარგული ცხოველის განცხადება არ მოიძებნა.
        </EmptyState>
      )}

      {lostPets.data && lostPets.data.items.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lostPets.data.items.map((pet) => (
              <LostPetCard key={pet.id} pet={pet} />
            ))}
          </div>
          <Pagination
            page={lostPets.data.page}
            totalPages={lostPets.data.totalPages}
            totalCount={lostPets.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
