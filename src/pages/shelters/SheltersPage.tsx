import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getShelters, type ShelterFilters } from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import { EmptyState, Pagination } from '../../components/portal'
import type { ShelterSummaryResponse } from '../../types/api'

function ShelterCard({ shelter }: { shelter: ShelterSummaryResponse }) {
  return (
    <Link
      to={`/shelters/${shelter.id}`}
      className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="grid size-11 place-items-center rounded-xl bg-brand-50 text-2xl">🏠</div>
        <div className="flex flex-wrap justify-end gap-1.5">
          {shelter.isVerified && (
            <span className="rounded-full bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-800">
              ✓ ვერიფიცირებული
            </span>
          )}
          {shelter.isAcceptingApplications ? (
            <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">
              იღებს განაცხადებს
            </span>
          ) : (
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
              დროებით დახურული
            </span>
          )}
        </div>
      </div>
      <h2 className="mt-4 text-lg font-bold text-stone-900 group-hover:text-brand-700">
        {shelter.organizationName}
      </h2>
      <p className="mt-1 text-sm text-stone-600">📍 {shelter.city}</p>
      <p className="mt-3 text-sm text-stone-600">📞 {shelter.phoneNumber}</p>
      {shelter.email && <p className="mt-1 truncate text-sm text-stone-500">{shelter.email}</p>}
    </Link>
  )
}

const emptyFilters: ShelterFilters = { search: '', city: '' }

export function SheltersPage() {
  const [draft, setDraft] = useState<ShelterFilters>(emptyFilters)
  const [filters, setFilters] = useState<ShelterFilters>(emptyFilters)
  const [page, setPage] = useState(1)

  const shelters = useQuery({
    queryKey: ['shelters', filters, page],
    queryFn: () => getShelters({ ...filters, page, pageSize: 12 }),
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
        title="თავშესაფრები"
        description="გაეცანი HappyPet-ის თავშესაფრებს და მათ ადოპციის განცხადებებს."
        action={
          <Link
            to="/adoptions"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            ადოპცია
          </Link>
        }
      />

      <form
        className="mb-5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
        onSubmit={apply}
      >
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
          <Field label="ძებნა" htmlFor="shelter-search">
            <input
              id="shelter-search"
              className={inputClass}
              value={draft.search ?? ''}
              onChange={(event) => setDraft((current) => ({ ...current, search: event.target.value }))}
              placeholder="ორგანიზაციის სახელი…"
            />
          </Field>
          <Field label="ქალაქი" htmlFor="shelter-city">
            <input
              id="shelter-city"
              className={inputClass}
              value={draft.city ?? ''}
              onChange={(event) => setDraft((current) => ({ ...current, city: event.target.value }))}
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

      {shelters.isLoading && <Spinner label="თავშესაფრები იტვირთება…" />}

      {shelters.isError && (
        <Alert title="თავშესაფრები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(shelters.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void shelters.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {shelters.data && shelters.data.items.length === 0 && (
        <EmptyState title="თავშესაფრები ვერ მოიძებნა">
          შეცვალე ფილტრები ან სცადე მოგვიანებით.
        </EmptyState>
      )}

      {shelters.data && shelters.data.items.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shelters.data.items.map((shelter) => (
              <ShelterCard key={shelter.id} shelter={shelter} />
            ))}
          </div>
          <Pagination
            page={shelters.data.page}
            totalPages={shelters.data.totalPages}
            totalCount={shelters.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
