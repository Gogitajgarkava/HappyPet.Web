import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getAdoptionListings, getShelter } from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import { Alert, Card, PageHeader, Spinner } from '../../components/ui'
import { EmptyState, Pagination, formatMoney } from '../../components/portal'
import {
  PetPhotoFrame,
  formatAgeMonths,
  genderLabels,
  speciesLabels,
} from '../../components/public'

export function ShelterPublicPage() {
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
    queryFn: () => getAdoptionListings({ shelterId, page, pageSize: 9 }),
    enabled: Number.isFinite(shelterId),
  })

  if (shelterQuery.isLoading) return <Spinner label="თავშესაფარი იტვირთება…" />

  if (shelterQuery.isError || !shelterQuery.data) {
    return (
      <Alert title="თავშესაფარი ვერ ჩაიტვირთა">
        <p>{getErrorMessage(shelterQuery.error)}</p>
        <Link to="/shelters" className="mt-3 inline-flex text-sm font-semibold text-brand-700">
          თავშესაფრების სია
        </Link>
      </Alert>
    )
  }

  const shelter = shelterQuery.data

  return (
    <div>
      <PageHeader
        title={shelter.organizationName}
        description={shelter.description || 'HappyPet-ის თავშესაფარი'}
        action={
          <Link
            to="/shelters"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            ყველა თავშესაფარი
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <Card>
          <div className="flex flex-wrap gap-2">
            {shelter.isVerified ? (
              <span className="rounded-full bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-800">
                ✓ ვერიფიცირებული
              </span>
            ) : (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                ვერიფიკაციის მოლოდინში
              </span>
            )}
            <span
              className={
                shelter.isAcceptingApplications
                  ? 'rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800'
                  : 'rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600'
              }
            >
              {shelter.isAcceptingApplications ? 'იღებს განაცხადებს' : 'დროებით დახურული'}
            </span>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">ქალაქი</dt>
              <dd className="font-semibold text-stone-800">{shelter.city}</dd>
            </div>
            {shelter.address && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">მისამართი</dt>
                <dd className="font-semibold text-stone-800">{shelter.address}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">ტელეფონი</dt>
              <dd>
                <a href={`tel:${shelter.phoneNumber}`} className="font-semibold text-brand-700 hover:underline">
                  {shelter.phoneNumber}
                </a>
              </dd>
            </div>
            {shelter.email && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">ელფოსტა</dt>
                <dd>
                  <a href={`mailto:${shelter.email}`} className="break-all text-brand-700 hover:underline">
                    {shelter.email}
                  </a>
                </dd>
              </div>
            )}
            {shelter.website && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">ვებსაიტი</dt>
                <dd>
                  <a
                    href={shelter.website}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-brand-700 hover:underline"
                  >
                    {shelter.website}
                  </a>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
                რეგისტრაციის ნომერი
              </dt>
              <dd className="font-mono text-stone-800">{shelter.registrationNumber || '—'}</dd>
            </div>
          </dl>
        </Card>

        <div>
          <h2 className="text-xl font-bold tracking-tight text-stone-900">ადოპციის განცხადებები</h2>

          {listingsQuery.isLoading && <Spinner label="განცხადებები იტვირთება…" />}

          {listingsQuery.isError && (
            <div className="mt-3">
              <Alert>{getErrorMessage(listingsQuery.error)}</Alert>
            </div>
          )}

          {listingsQuery.data && listingsQuery.data.items.length === 0 && (
            <div className="mt-3">
              <EmptyState title="აქტიური განცხადებები არ არის">
                თავშესაფარს ამჟამად ადოპციის აქტიური განცხადება არ აქვს.
              </EmptyState>
            </div>
          )}

          {listingsQuery.data && listingsQuery.data.items.length > 0 && (
            <>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {listingsQuery.data.items.map((listing) => {
                  const photo = listing.photos.find((item) => item.isPrimary) ?? listing.photos[0]
                  return (
                    <Link
                      key={listing.id}
                      to={`/adoptions/${listing.id}`}
                      className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <PetPhotoFrame
                        src={photo?.url}
                        species={listing.species}
                        alt={listing.petName}
                        className="h-36 w-full"
                      />
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-stone-900 group-hover:text-brand-700">
                              {listing.petName}
                            </h3>
                            <p className="text-xs text-stone-500">
                              {speciesLabels[listing.species]}
                              {listing.breed ? ` · ${listing.breed}` : ''} ·{' '}
                              {genderLabels[listing.gender]}
                            </p>
                          </div>
                          {listing.isUrgent && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                              სასწრაფო
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-xs text-stone-500">
                          {formatAgeMonths(listing.ageMonths)} ·{' '}
                          {listing.adoptionFee
                            ? formatMoney(listing.adoptionFee, listing.currency)
                            : 'უფასოდ'}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>
              <Pagination
                page={listingsQuery.data.page}
                totalPages={listingsQuery.data.totalPages}
                totalCount={listingsQuery.data.totalCount}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
