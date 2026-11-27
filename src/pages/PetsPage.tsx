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
      className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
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
            <span className="rounded-full bg-warning-bg0 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              დაკარგული
            </span>
          )}
          {pet.isDeceased && (
            <span className="rounded-full bg-fg px-2.5 py-1 text-xs font-bold text-bg shadow-sm">
              გარდაცვლილი
            </span>
          )}
          {pet.isPublicProfileEnabled && (
            <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-bold text-brand-subtle-fg shadow-sm">
              საჯარო პროფილი
            </span>
          )}
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-fg group-hover:text-brand">{pet.name}</h2>
            <p className="text-sm text-fg-muted">
              {speciesLabels[pet.species]}
              {pet.breed ? ` · ${pet.breed}` : ''}
            </p>
          </div>
          <span className="rounded-lg bg-surface-3 px-2.5 py-1 text-xs font-semibold text-fg-muted">
            {formatAge(pet.birthDate)}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-surface-2 px-3 py-2">
            <dt className="text-fg-muted">სქესი</dt>
            <dd className="mt-0.5 font-semibold text-fg">{genderLabels[pet.gender]}</dd>
          </div>
          <div className="rounded-lg bg-surface-2 px-3 py-2">
            <dt className="text-fg-muted">ზომა</dt>
            <dd className="mt-0.5 font-semibold text-fg">
              {pet.size ? sizeLabels[pet.size] : '—'}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-fg-muted">
          მიკროჩიპი: <span className="font-mono text-fg-muted">{pet.microchipNumber}</span>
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
              className="rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-fg shadow-sm hover:bg-surface-2"
            >
              მოახლოებული ვაქცინაციები
            </Link>
            <Link
              to="/pets/new"
              className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg shadow-sm hover:bg-brand-hover"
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
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
          <div className="text-5xl">🐾</div>
          <h2 className="mt-4 text-lg font-bold text-fg">ჯერ არცერთი ცხოველი არ გაქვს</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-fg-muted">
            დაამატე პირველი ცხოველი, რომ შეინახო მისი მონაცემები, ფოტოები და საჯარო პროფილი.
          </p>
          <Link
            to="/pets/new"
            className="mt-5 inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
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
