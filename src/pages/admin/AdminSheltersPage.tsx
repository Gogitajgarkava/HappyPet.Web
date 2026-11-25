import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getAdminShelters,
  unverifyShelter,
  verifyShelter,
} from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import {
  EmptyState,
  FilterBar,
  Pagination,
  TableWrapper,
  Td,
  Th,
  formatDate,
} from '../../components/portal'

export function AdminSheltersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [verified, setVerified] = useState<'' | 'true' | 'false'>('')
  const [page, setPage] = useState(1)
  const [applied, setApplied] = useState({ search: '', city: '', verified: '' as '' | 'true' | 'false' })
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const query = useQuery({
    queryKey: ['admin', 'shelters', applied, page],
    queryFn: () =>
      getAdminShelters({
        search: applied.search,
        city: applied.city,
        verified: applied.verified === '' ? '' : applied.verified === 'true',
        page,
        pageSize: 15,
      }),
  })

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'shelters'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard', 'shelters'] }),
    ])
  }

  const verifyMutation = useMutation({
    mutationFn: verifyShelter,
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'თავშესაფარი წარმატებით ვერიფიცირდა.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const unverifyMutation = useMutation({
    mutationFn: unverifyShelter,
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'თავშესაფრის ვერიფიკაცია გაუქმდა.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  function applyFilters(event: FormEvent) {
    event.preventDefault()
    setPage(1)
    setApplied({ search: search.trim(), city: city.trim(), verified })
  }

  function resetFilters() {
    setSearch('')
    setCity('')
    setVerified('')
    setPage(1)
    setApplied({ search: '', city: '', verified: '' })
  }

  const busy = verifyMutation.isPending || unverifyMutation.isPending

  return (
    <div>
      <PageHeader
        title="თავშესაფრები"
        description="თავშესაფრის პროფილების ვერიფიკაცია და მართვა."
        action={
          <Button variant="secondary" onClick={() => void query.refetch()}>
            განახლება
          </Button>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <FilterBar>
        <form className="flex flex-1 flex-wrap items-end gap-3" onSubmit={applyFilters}>
          <div className="min-w-48 flex-1">
            <Field label="ძებნა" htmlFor="shelter-search">
              <input
                id="shelter-search"
                className={inputClass}
                placeholder="ორგანიზაცია, ელფოსტა, ტელეფონი"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </Field>
          </div>
          <div className="w-40">
            <Field label="ქალაქი" htmlFor="shelter-city">
              <input
                id="shelter-city"
                className={inputClass}
                placeholder="თბილისი"
                value={city}
                onChange={(event) => setCity(event.target.value)}
              />
            </Field>
          </div>
          <div className="w-40">
            <Field label="ვერიფიკაცია" htmlFor="shelter-verified">
              <select
                id="shelter-verified"
                className={inputClass}
                value={verified}
                onChange={(event) => setVerified(event.target.value as '' | 'true' | 'false')}
              >
                <option value="">ყველა</option>
                <option value="true">ვერიფიცირებული</option>
                <option value="false">არავერიფიცირებული</option>
              </select>
            </Field>
          </div>
          <Button type="submit">ძებნა</Button>
          <Button type="button" variant="ghost" onClick={resetFilters}>
            გასუფთავება
          </Button>
        </form>
      </FilterBar>

      {query.isLoading && <Spinner label="თავშესაფრები იტვირთება…" />}

      {query.isError && (
        <Alert title="თავშესაფრები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(query.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void query.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {query.data && query.data.items.length === 0 && (
        <EmptyState title="თავშესაფრები ვერ მოიძებნა">
          შეცვალე ძებნის პარამეტრები ან გაასუფთავე ფილტრები.
        </EmptyState>
      )}

      {query.data && query.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>ორგანიზაცია</Th>
                <Th>ქალაქი</Th>
                <Th>კონტაქტი</Th>
                <Th>სტატუსი</Th>
                <Th>რეგისტრაცია</Th>
                <Th className="text-right">მოქმედება</Th>
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((shelter) => (
                <tr key={shelter.id} className="hover:bg-stone-50/70">
                  <Td>
                    <div className="font-semibold text-stone-900">{shelter.organizationName}</div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      ID {shelter.id} · მომხმარებელი #{shelter.userId}
                    </div>
                    {shelter.registrationNumber && (
                      <div className="mt-0.5 font-mono text-xs text-stone-500">
                        {shelter.registrationNumber}
                      </div>
                    )}
                  </Td>
                  <Td>
                    <div>{shelter.city}</div>
                    {shelter.address && <div className="text-xs text-stone-500">{shelter.address}</div>}
                  </Td>
                  <Td>
                    <div>{shelter.phoneNumber}</div>
                    {shelter.email && <div className="text-xs text-stone-500">{shelter.email}</div>}
                    {shelter.website && (
                      <a
                        href={shelter.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-medium text-brand-700 hover:underline"
                      >
                        ვებსაიტი
                      </a>
                    )}
                  </Td>
                  <Td>
                    <div className="space-y-1">
                      <span
                        className={
                          shelter.isVerified
                            ? 'inline-flex rounded-full bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-800'
                            : 'inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800'
                        }
                      >
                        {shelter.isVerified ? 'ვერიფიცირებული' : 'მოლოდინში'}
                      </span>
                      <div className="text-xs text-stone-500">
                        {shelter.isAcceptingApplications ? 'იღებს განაცხადებს' : 'არ იღებს განაცხადებს'}
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <div>{formatDate(shelter.createdAt)}</div>
                    {shelter.verifiedAt && (
                      <div className="text-xs text-stone-500">ვერიფ.: {formatDate(shelter.verifiedAt)}</div>
                    )}
                  </Td>
                  <Td className="text-right">
                    {shelter.isVerified ? (
                      <Button
                        variant="secondary"
                        className="px-3 py-1.5 text-xs"
                        loading={busy}
                        onClick={() => {
                          if (window.confirm('ნამდვილად გსურს ვერიფიკაციის გაუქმება?')) {
                            unverifyMutation.mutate(shelter.id)
                          }
                        }}
                      >
                        ვერიფიკაციის გაუქმება
                      </Button>
                    ) : (
                      <Button
                        className="px-3 py-1.5 text-xs"
                        loading={busy}
                        onClick={() => verifyMutation.mutate(shelter.id)}
                      >
                        ვერიფიკაცია
                      </Button>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
          <Pagination
            page={query.data.page}
            totalPages={query.data.totalPages}
            totalCount={query.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
