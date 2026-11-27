import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Home, RefreshCw, Users } from 'lucide-react'
import { getAdminUsers, grantShelterRole } from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import {
  Button,
  CellStack,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  Field,
  FilterBar,
  PageHeader,
  Pagination,
  RoleBadge,
  SearchInput,
  Select,
  StatusBadge,
  formatDate,
  useToast,
  type Column,
} from '../../components/ui'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import type { UserResponse, UserRole } from '../../types/api'

const ROLES: UserRole[] = ['User', 'PetOwner', 'Veterinarian', 'Shelter', 'Admin']
const PAGE_SIZE = 15

export function AdminUsersPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [role, setRole] = useState<UserRole | ''>('')
  const [page, setPage] = useState(1)
  const [grantTarget, setGrantTarget] = useState<UserResponse | null>(null)

  // Typing in the search box filters as you go rather than needing a submit.
  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const query = useQuery({
    queryKey: ['admin', 'users', { search: debouncedSearch, role, page }],
    queryFn: () => getAdminUsers({ search: debouncedSearch, role, page, pageSize: PAGE_SIZE }),
  })

  const grantMutation = useMutation({
    mutationFn: grantShelterRole,
    onSuccess: async () => {
      toast.success(t('admin.users.grantShelterSuccess'))
      setGrantTarget(null)
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function resetToFirstPage<T>(setter: (value: T) => void) {
    return (value: T) => {
      setPage(1)
      setter(value)
    }
  }

  const columns: Array<Column<UserResponse>> = [
    {
      key: 'name',
      header: t('admin.users.columnUser'),
      sortValue: (user) => `${user.lastName} ${user.firstName}`,
      cell: (user) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-2xs font-bold text-fg-muted">
            {user.firstName.charAt(0)}
            {user.lastName.charAt(0)}
          </span>
          <CellStack
            primary={`${user.firstName} ${user.lastName}`}
            secondary={`${t('common.id')} ${user.id} · ${user.personalId}`}
          />
        </div>
      ),
    },
    {
      key: 'role',
      header: t('common.role'),
      sortValue: (user) => user.role,
      cell: (user) => <RoleBadge role={user.role} />,
    },
    {
      key: 'email',
      header: t('common.email'),
      sortValue: (user) => user.email,
      hideBelow: 'md',
      cell: (user) => (
        <CellStack
          primary={user.email}
          secondary={
            <span className={user.isEmailVerified ? 'text-success' : 'text-warning'}>
              {user.isEmailVerified ? t('admin.users.verified') : t('admin.users.unverified')}
            </span>
          }
        />
      ),
    },
    {
      key: 'phone',
      header: t('common.phone'),
      hideBelow: 'lg',
      cell: (user) => <CellStack primary={user.phoneNumber || '—'} secondary={user.address || '—'} />,
    },
    {
      key: 'createdAt',
      header: t('common.createdAt'),
      sortValue: (user) => user.createdAt,
      hideBelow: 'sm',
      align: 'end',
      cell: (user) => <span className="tabular-nums">{formatDate(user.createdAt)}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title={t('admin.users.title')}
        description={t('admin.users.description')}
        action={
          <Button
            variant="secondary"
            icon={<RefreshCw />}
            loading={query.isRefetching}
            onClick={() => void query.refetch()}
          >
            {t('common.refresh')}
          </Button>
        }
      />

      <FilterBar>
        <Field label={t('common.search')} htmlFor="user-search" className="min-w-56 flex-1">
          <SearchInput
            id="user-search"
            value={search}
            onValueChange={resetToFirstPage(setSearch)}
            placeholder={t('admin.users.searchPlaceholder')}
            clearLabel={t('common.clear')}
          />
        </Field>
        <Field label={t('admin.users.roleFilter')} htmlFor="user-role" className="w-full sm:w-48">
          <Select
            id="user-role"
            value={role}
            onChange={(event) =>
              resetToFirstPage(setRole)(event.target.value as UserRole | '')
            }
          >
            <option value="">{t('admin.users.allRoles')}</option>
            {ROLES.map((value) => (
              <option key={value} value={value}>
                {t(`role.${value}`)}
              </option>
            ))}
          </Select>
        </Field>
      </FilterBar>

      {query.isError ? (
        <ErrorState
          title={t('admin.users.loadError')}
          message={getErrorMessage(query.error)}
          action={
            <Button variant="secondary" size="sm" onClick={() => void query.refetch()}>
              {t('common.retry')}
            </Button>
          }
        />
      ) : (
        <>
          <DataTable
            caption={t('admin.users.title')}
            columns={columns}
            rows={query.data?.items}
            rowKey={(user) => user.id}
            loading={query.isLoading}
            skeletonRows={PAGE_SIZE}
            empty={
              <EmptyState
                icon={<Users />}
                title={t('admin.users.empty')}
                description={t('admin.users.emptyHint')}
              />
            }
            rowActions={(user) =>
              user.role === 'User' || user.role === 'PetOwner' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Home />}
                  onClick={() => setGrantTarget(user)}
                >
                  {t('admin.users.grantShelter')}
                </Button>
              ) : user.role === 'Shelter' ? (
                <StatusBadge status="Approved" />
              ) : (
                <span className="text-xs text-fg-subtle">—</span>
              )
            }
          />

          {query.data && (
            <Pagination
              page={query.data.page}
              totalPages={query.data.totalPages}
              totalCount={query.data.totalCount}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <ConfirmDialog
        open={grantTarget !== null}
        onClose={() => setGrantTarget(null)}
        onConfirm={() => grantTarget && grantMutation.mutate(grantTarget.id)}
        title={t('admin.users.grantShelter')}
        description={
          grantTarget
            ? t('admin.users.grantShelterConfirm', {
                name: `${grantTarget.firstName} ${grantTarget.lastName}`,
              })
            : undefined
        }
        confirmLabel={t('admin.users.grantShelter')}
        loading={grantMutation.isPending}
      />
    </div>
  )
}
