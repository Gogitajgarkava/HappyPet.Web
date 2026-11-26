import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../auth/AuthContext'
import { getPetsByOwner } from '../api/pets'
import { getErrorMessage } from '../api/client'
import type { PetResponse } from '../types/api'
import { Alert, Button, PageHeader, Spinner } from '../components/ui'
import { Pagination } from '../components/portal'
import {
  PetPhotoFrame,
  formatAge,
  genderLabels,
  sizeLabels,
  speciesLabels,
} from '../components/public'

function PetCard({ pet }: { pet: PetResponse }) {
  const primaryPhoto = pet.photos.find((photo) => photo.isPrimary) ?? pet.photos[0]

  return (
    <Link
      to={`/pets/${pet.id}`}
      className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative">
        <PetPhotoFrame
          src={primaryPhoto?.url}
          species={pet.species}
          alt={pet.name}
          className="h-40 w-full"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {pet.isLost && (
            <span className="rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              დაკარგული
            </span>
          )}
          {pet.isDeceased && (
            <span className="rounded-full bg-stone-700 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              გარდაცვლილი
            </span>
          )}
          {pet.isPublicProfileEnabled && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-brand-800 shadow-sm">
              საჯარო პროფილი
            </span>
          )}
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-stone-900 group-hover:text-brand-700">{pet.name}</h2>
            <p className="text-sm text-stone-500">
              {speciesLabels[pet.species]}
              {pet.breed ? ` · ${pet.breed}` : ''}
            </p>
          </div>
          <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
            {formatAge(pet.birthDate)}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-stone-50 px-3 py-2">
            <dt className="text-stone-500">სქესი</dt>
            <dd className="mt-0.5 font-semibold text-stone-800">{genderLabels[pet.gender]}</dd>
          </div>
          <div className="rounded-lg bg-stone-50 px-3 py-2">
            <dt className="text-stone-500">ზომა</dt>
            <dd className="mt-0.5 font-semibold text-stone-800">
              {pet.size ? sizeLabels[pet.size] : '—'}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-stone-500">
          მიკროჩიპი: <span className="font-mono text-stone-700">{pet.microchipNumber}</span>
        </p>
      </div>
    </Link>
  )
}

export function PetsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['pets', user?.id, page],
    queryFn: () => getPetsByOwner(user!.id, page, 12),
    enabled: Boolean(user),
  })

  if (!user) return null

  return (
    <div>
      <PageHeader
        title="ჩემი ცხოველები"
        description="ყველა შენი დარეგისტრირებული ცხოველი ერთ სივრცეში."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/vaccinations/due"
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
            >
              მოახლოებული ვაქცინაციები
            </Link>
            <Link
              to="/pets/new"
              className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              + ცხოველის დამატება
            </Link>
          </div>
        }
      />

      {isLoading && <Spinner label="ცხოველები იტვირთება…" />}

      {isError && (
        <Alert title="ცხოველები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {data && data.items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="text-5xl">🐾</div>
          <h2 className="mt-4 text-lg font-bold text-stone-900">ჯერ არცერთი ცხოველი არ გაქვს</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-600">
            დაამატე პირველი ცხოველი, რომ შეინახო მისი მონაცემები, ფოტოები და საჯარო პროფილი.
          </p>
          <Link
            to="/pets/new"
            className="mt-5 inline-flex rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            ცხოველის დამატება
          </Link>
        </div>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalCount={data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
