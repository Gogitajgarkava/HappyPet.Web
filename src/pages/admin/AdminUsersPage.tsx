import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAdminUsers, grantShelterRole } from '../../api/admin'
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
import type { UserRole } from '../../types/api'

const roleLabels: Record<UserRole, string> = {
  User: 'მომხმარებელი',
  PetOwner: 'ცხოველის მფლობელი',
  Veterinarian: 'ვეტერინარი',
  Shelter: 'თავშესაფარი',
  Admin: 'ადმინისტრატორი',
}

const roleTones: Record<UserRole, string> = {
  User: 'bg-stone-100 text-stone-700',
  PetOwner: 'bg-sky-100 text-sky-800',
  Veterinarian: 'bg-amber-100 text-amber-800',
  Shelter: 'bg-brand-100 text-brand-800',
  Admin: 'bg-red-100 text-red-800',
}

export function AdminUsersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<UserRole | ''>('')
  const [applied, setApplied] = useState({ search: '', role: '' as UserRole | '' })
  const [page, setPage] = useState(1)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const query = useQuery({
    queryKey: ['admin', 'users', applied, page],
    queryFn: () =>
      getAdminUsers({
        search: applied.search,
        role: applied.role,
        page,
        pageSize: 15,
      }),
  })

  const grantMutation = useMutation({
    mutationFn: grantShelterRole,
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'მომხმარებელს თავშესაფრის როლი მიენიჭა.' })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  function applyFilters(event: FormEvent) {
    event.preventDefault()
    setPage(1)
    setApplied({ search: search.trim(), role })
  }

  function resetFilters() {
    setSearch('')
    setRole('')
    setPage(1)
    setApplied({ search: '', role: '' })
  }

  return (
    <div>
      <PageHeader
        title="მომხმარებლები"
        description="მოძებნე ანგარიშები, ნახე როლები და მიანიჭე თავშესაფრის როლი."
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
          <div className="min-w-56 flex-1">
            <Field label="ძებნა" htmlFor="user-search">
              <input
                id="user-search"
                className={inputClass}
                placeholder="სახელი, ელფოსტა, პირადი ნომერი, ტელეფონი"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </Field>
          </div>
          <div className="w-52">
            <Field label="როლი" htmlFor="user-role">
              <select
                id="user-role"
                className={inputClass}
                value={role}
                onChange={(event) => setRole(event.target.value as UserRole | '')}
              >
                <option value="">ყველა როლი</option>
                {Object.entries(roleLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Button type="submit">ძებნა</Button>
          <Button type="button" variant="ghost" onClick={resetFilters}>
            გასუფთავება
          </Button>
        </form>
      </FilterBar>

      {query.isLoading && <Spinner label="მომხმარებლები იტვირთება…" />}

      {query.isError && (
        <Alert title="მომხმარებლები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(query.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void query.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {query.data && query.data.items.length === 0 && (
        <EmptyState title="მომხმარებლები ვერ მოიძებნა">
          შეცვალე ძებნის პარამეტრები ან გაასუფთავე ფილტრები.
        </EmptyState>
      )}

      {query.data && query.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>მომხმარებელი</Th>
                <Th>როლი</Th>
                <Th>კონტაქტი</Th>
                <Th>ელფოსტა</Th>
                <Th>რეგისტრაცია</Th>
                <Th className="text-right">მოქმედება</Th>
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((user) => (
                <tr key={user.id} className="hover:bg-stone-50/70">
                  <Td>
                    <div className="font-semibold text-stone-900">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      ID {user.id} · {user.personalId}
                    </div>
                  </Td>
                  <Td>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${roleTones[user.role] ?? 'bg-stone-100 text-stone-700'}`}
                    >
                      {roleLabels[user.role] ?? user.role}
                    </span>
                  </Td>
                  <Td>
                    <div>{user.phoneNumber || '—'}</div>
                    <div className="text-xs text-stone-500">{user.address || '—'}</div>
                  </Td>
                  <Td>
                    <div>{user.email}</div>
                    <div className="text-xs text-stone-500">
                      {user.isEmailVerified ? 'დადასტურებული' : 'დაუდასტურებელი'}
                    </div>
                  </Td>
                  <Td>{formatDate(user.createdAt)}</Td>
                  <Td className="text-right">
                    {user.role === 'User' || user.role === 'PetOwner' ? (
                      <Button
                        className="px-3 py-1.5 text-xs"
                        loading={grantMutation.isPending}
                        onClick={() => {
                          if (
                            window.confirm(
                              `${user.firstName} ${user.lastName}-ს მიენიჭოს თავშესაფრის როლი?`,
                            )
                          ) {
                            grantMutation.mutate(user.id)
                          }
                        }}
                      >
                        თავშესაფრად
                      </Button>
                    ) : user.role === 'Shelter' ? (
                      <span className="text-xs font-medium text-brand-700">თავშესაფარი</span>
                    ) : (
                      <span className="text-xs text-stone-400">—</span>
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
