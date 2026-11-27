import { Link, useParams } from 'react-router-dom'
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
        <Spinner label="საჯარო პროფილი იტვირთება…" />
      </div>
    )
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <div className="mx-auto max-w-xl">
        <Alert title="საჯარო პროფილი ვერ მოიძებნა">
          <p>{getErrorMessage(profileQuery.error)}</p>
          <Link to="/" className="mt-3 inline-flex text-sm font-semibold text-brand">
            მთავარ გვერდზე დაბრუნება
          </Link>
        </Alert>
      </div>
    )
  }

  const pet = profileQuery.data
  const primaryPhoto = pet.photos.find((photo) => photo.isPrimary) ?? pet.photos[0]

  return (
    <div className="mx-auto max-w-3xl">
      <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
        <div className="relative">
          <PetPhotoFrame
            src={primaryPhoto?.url}
            species={pet.species}
            alt={pet.name}
            className="aspect-[16/10] w-full"
            iconClassName="text-9xl"
          />
          {pet.isLost && (
            <div className="absolute inset-x-0 top-0 bg-warning-bg0 px-4 py-2 text-center text-sm font-bold text-white">
              ⚠️ ცხოველი დაკარგულია — დაგვეხმარე დაბრუნებაში
            </div>
          )}
          {pet.isDeceased && (
            <div className="absolute inset-x-0 top-0 bg-fg px-4 py-2 text-center text-sm font-bold text-bg">
              გარდაცვლილი
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                HappyPet · საჯარო პროფილი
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
                📞 დაკავშირება
              </a>
            )}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Info label="ზომა" value={pet.size ? sizeLabels[pet.size] : '—'} />
            <Info label="ფერი" value={pet.color || '—'} />
            <Info label="სტერილიზაცია" value={pet.isSterilized ? 'კი' : 'არა'} />
            <Info label="ვაქცინაცია" value={pet.vaccinations.isVaccinated ? 'კი' : 'არა'} />
            {pet.distinguishingMarks && (
              <Info label="განმასხვავებელი ნიშნები" value={pet.distinguishingMarks} className="sm:col-span-2" />
            )}
            {pet.isLost && (
              <>
                <Info label="ბოლო ნახვა" value={formatDate(pet.lastSeenAt)} />
                <Info label="ბოლო ადგილი" value={pet.lastSeenAddress || '—'} />
              </>
            )}
          </div>

          {pet.vaccinations.isVaccinated && (
            <div className="mt-5 rounded-2xl border border-brand-ring bg-brand-subtle p-4 text-sm text-brand-subtle-fg">
              <p className="font-semibold">ვაქცინაციის სტატუსი</p>
              <p className="mt-1">
                {pet.vaccinations.count} ჩანაწერი
                {pet.vaccinations.lastVaccinatedAt
                  ? ` · ბოლო: ${formatDate(pet.vaccinations.lastVaccinatedAt)}`
                  : ''}
                {pet.vaccinations.nextDueAt
                  ? ` · შემდეგი: ${formatDate(pet.vaccinations.nextDueAt)}`
                  : ''}
              </p>
              {pet.vaccinations.isOverdue && (
                <p className="mt-1 font-semibold text-warning">⚠️ ვაქცინაციის ვადა გასულია</p>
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
            <span>ეს პროფილი საჯაროდ გაზიარებულია HappyPet-ის მფლობელის მიერ.</span>
            <Link to="/" className="font-semibold text-brand hover:underline">
              HappyPet →
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-5 text-center">
        <Link
          to="/lost"
          className="inline-flex rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-fg shadow-sm hover:bg-surface-2"
        >
          დაკარგული ცხოველების გვერდი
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
