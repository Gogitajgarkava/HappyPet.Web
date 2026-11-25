import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getPetsByOwner } from '../api/pets'
import { getErrorMessage } from '../api/client'
import type { PetGender, PetResponse, PetSize, PetSpecies } from '../types/api'
import { Alert, Button, PageHeader, Spinner } from '../components/ui'

const speciesMeta: Record<PetSpecies, { label: string; icon: string }> = {
  Dog: { label: 'ძაღლი', icon: '🐶' },
  Cat: { label: 'კატა', icon: '🐱' },
  Other: { label: 'სხვა', icon: '🐾' },
}

const genderLabels: Record<PetGender, string> = {
  Male: 'მამრი',
  Female: 'მდედრი',
  Neutered: 'კასტრირებული',
  Spayed: 'სტერილიზებული',
}

const sizeLabels: Record<PetSize, string> = {
  Small: 'პატარა',
  Medium: 'საშუალო',
  Large: 'დიდი',
}

function getAge(birthDate: string | null) {
  if (!birthDate) return 'ასაკი უცნობია'
  const birth = new Date(birthDate)
  if (Number.isNaN(birth.getTime())) return 'ასაკი უცნობია'
  const now = new Date()
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth()
  if (now.getDate() < birth.getDate()) months -= 1
  if (months < 0) return 'ასაკი უცნობია'
  if (months < 12) return `${Math.max(months, 1)} თვის`
  const years = Math.floor(months / 12)
  return `${years} წლის`
}

function PetCard({ pet }: { pet: PetResponse }) {
  const species = speciesMeta[pet.species]
  const primaryPhoto = pet.photos.find((photo) => photo.isPrimary) ?? pet.photos[0]

  return (
    <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-brand-50 to-amber-50 text-6xl">
        {primaryPhoto ? (
          <img src={primaryPhoto.url} alt={pet.name} className="h-full w-full object-cover" />
        ) : (
          <span aria-hidden>{species.icon}</span>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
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
            <h2 className="text-lg font-bold text-stone-900">{pet.name}</h2>
            <p className="text-sm text-stone-500">
              {species.label}
              {pet.breed ? ` · ${pet.breed}` : ''}
            </p>
          </div>
          <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
            {getAge(pet.birthDate)}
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
    </article>
  )
}

export function PetsPage() {
  const { user } = useAuth()

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['pets', user?.id],
    queryFn: () => getPetsByOwner(user!.id),
    enabled: Boolean(user),
  })

  if (!user) return null

  return (
    <div>
      <PageHeader
        title="ჩემი ცხოველები"
        description="ყველა შენი დარეგისტრირებული ცხოველი ერთ სივრცეში."
        action={
          <Button variant="secondary" disabled title="ცხოველის დამატება შემდეგ ეტაპზე დაემატება">
            + ცხოველის დამატება
          </Button>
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
            ცხოველის დამატების ფუნქციონალი შემდეგ ეტაპზე დაემატება. მანამდე შეგიძლია გაეცნო
            ადოპციის განცხადებებს.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            მთავარზე დაბრუნება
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
          <p className="mt-5 text-xs text-stone-500">
            სულ {data.totalCount} ცხოველი · გვერდი {data.page} / {Math.max(data.totalPages, 1)}
          </p>
        </>
      )}
    </div>
  )
}
