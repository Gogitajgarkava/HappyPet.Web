import { useState } from 'react'
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Ban, Home, MoreHorizontal, RefreshCw, RotateCcw, UserCog, Users } from 'lucide-react'
import {
  changeUserRole,
  deactivateUser,
  getAdminUsers,
  grantShelterRole,
  reactivateUser,
} from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import {
  Badge,
  Button,
  CellStack,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  Field,
  FilterBar,
  IconButton,
  Menu,
  Modal,
  PageHeader,
  Pagination,
  RoleBadge,
  SearchInput,
  Select,
  Textarea,
  formatDate,
  useToast,
  type Column,
  type MenuItem,
} from '../../components/ui'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import type { UserResponse, UserRole } from '../../types/api'

const ROLES: UserRole[] = ['User', 'PetOwner', 'Veterinarian', 'Shelter', 'Admin']
const PAGE_SIZE = 15

type Dialog =
  | { kind: 'grant'; user: UserResponse }
  | { kind: 'role'; user: UserResponse }
  | { kind: 'deactivate'; user: UserResponse }
  | { kind: 'reactivate'; user: UserResponse }

export function AdminUsersPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { user: currentUser } = useAuth()

  const [search, setSearch] = useState('')
  const [role, setRole] = useState<UserRole | ''>('')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [newRole, setNewRole] = useState<UserRole>('PetOwner')
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const query = useQuery({
    queryKey: ['admin', 'users', { search: debouncedSearch, role, page }],
    placeholderData: keepPreviousData,
    queryFn: () => getAdminUsers({ search: debouncedSearch, role, page, pageSize: PAGE_SIZE }),
  })

  async function invalidate() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] }),
    ])
  }

  function closeDialog() {
    setDialog(null)
    setReason('')
    setReasonError(null)
  }

  function onSuccess(message: string) {
    return async () => {
      toast.success(message)
      closeDialog()
      await invalidate()
    }
  }

  const onError = (error: unknown) => toast.error(getErrorMessage(error))

  const grantMutation = useMutation({
    mutationFn: grantShelterRole,
    onSuccess: onSuccess(t('admin.users.grantShelterSuccess')),
    onError,
  })

  const roleMutation = useMutation({
    mutationFn: ({ id, nextRole }: { id: number; nextRole: UserRole }) =>
      changeUserRole(id, { role: nextRole, reason: reason.trim() || null }),
    onSuccess: onSuccess(t('adminUsers.roleChanged')),
    onError,
  })

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => deactivateUser(id, { reason: reason.trim() }),
    onSuccess: onSuccess(t('adminUsers.deactivated')),
    onError,
  })

  const reactivateMutation = useMutation({
    mutationFn: reactivateUser,
    onSuccess: onSuccess(t('adminUsers.reactivated')),
    onError,
  })

  const busy =
    grantMutation.isPending ||
    roleMutation.isPending ||
    deactivateMutation.isPending ||
    reactivateMutation.isPending

  function openDialog(next: Dialog) {
    setReason('')
    setReasonError(null)
    if (next.kind === 'role') setNewRole(next.user.role)
    setDialog(next)
  }

  function submitDeactivate() {
    if (dialog?.kind !== 'deactivate') return
    // Mirrors the server rule, so the dialog fails fast instead of round-tripping.
    if (reason.trim().length < 5) {
      setReasonError(t('validation.min2'))
      return
    }
    deactivateMutation.mutate(dialog.user.id)
  }

  function onFilterChange<T>(setter: (value: T) => void) {
    return (value: T) => {
      setPage(1)
      setter(value)
    }
  }

  /** The API refuses self-targeted changes; hiding them avoids a dead action. */
  function rowActions(user: UserResponse): MenuItem[] {
    const isSelf = currentUser?.id === user.id
    const items: MenuItem[] = [
      {
        label: t('adminUsers.changeRole'),
        icon: <UserCog />,
        disabled: isSelf || busy,
        onSelect: () => openDialog({ kind: 'role', user }),
      },
    ]

    if (user.role === 'User' || user.role === 'PetOwner') {
      items.push({
        label: t('admin.users.grantShelter'),
        icon: <Home />,
        disabled: busy,
        onSelect: () => openDialog({ kind: 'grant', user }),
      })
    }

    items.push(
      user.isActive
        ? {
            label: t('adminUsers.deactivate'),
            icon: <Ban />,
            tone: 'danger',
            disabled: isSelf || busy,
            onSelect: () => openDialog({ kind: 'deactivate', user }),
          }
        : {
            label: t('adminUsers.reactivate'),
            icon: <RotateCcw />,
            disabled: busy,
            onSelect: () => openDialog({ kind: 'reactivate', user }),
          },
    )

    return items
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
      key: 'status',
      header: t('common.status'),
      sortValue: (user) => (user.isActive ? 1 : 0),
      cell: (user) =>
        user.isActive ? (
          <Badge tone="success">{t('adminUsers.statusActive')}</Badge>
        ) : (
          <div className="space-y-1">
            <Badge tone="danger">{t('adminUsers.statusDeactivated')}</Badge>
            {user.deactivationReason && (
              <p
                className="max-w-40 truncate text-2xs text-fg-subtle"
                title={user.deactivationReason}
              >
                {user.deactivationReason}
              </p>
            )}
          </div>
        ),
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
      key: 'createdAt',
      header: t('common.createdAt'),
      sortValue: (user) => user.createdAt,
      hideBelow: 'xl',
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
            onValueChange={onFilterChange(setSearch)}
            placeholder={t('admin.users.searchPlaceholder')}
            clearLabel={t('common.clear')}
          />
        </Field>
        <Field label={t('admin.users.roleFilter')} htmlFor="user-role" className="w-full sm:w-48">
          <Select
            id="user-role"
            value={role}
            onChange={(event) => onFilterChange(setRole)(event.target.value as UserRole | '')}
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
            rowActions={(user) => (
              <Menu
                label={t('common.actions')}
                items={rowActions(user)}
                trigger={
                  <IconButton label={t('common.actions')} variant="ghost">
                    <MoreHorizontal aria-hidden />
                  </IconButton>
                }
              />
            )}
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

      {/* ── Change role ─────────────────────────────────────────────────── */}
      <Modal
        open={dialog?.kind === 'role'}
        onClose={closeDialog}
        title={t('adminUsers.changeRoleTitle')}
        description={t('adminUsers.changeRoleHint')}
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={roleMutation.isPending}
              disabled={dialog?.kind === 'role' && newRole === dialog.user.role}
              onClick={() =>
                dialog?.kind === 'role' &&
                roleMutation.mutate({ id: dialog.user.id, nextRole: newRole })
              }
            >
              {t('adminUsers.changeRole')}
            </Button>
          </>
        }
      >
        {dialog?.kind === 'role' && (
          <div className="space-y-3.5">
            <p className="text-sm text-fg-muted">
              {dialog.user.firstName} {dialog.user.lastName}
              <span aria-hidden className="mx-1.5 opacity-50">
                ·
              </span>
              {dialog.user.email}
            </p>
            <Field label={t('adminUsers.newRole')} htmlFor="new-role" required>
              <Select
                id="new-role"
                value={newRole}
                onChange={(event) => setNewRole(event.target.value as UserRole)}
              >
                {ROLES.map((value) => (
                  <option key={value} value={value}>
                    {t(`role.${value}`)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label={t('adminUsers.reasonOptional')}
              htmlFor="role-reason"
              hint={t('common.optional')}
            >
              <Textarea
                id="role-reason"
                rows={3}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </Field>
          </div>
        )}
      </Modal>

      {/* ── Deactivate ──────────────────────────────────────────────────── */}
      <Modal
        open={dialog?.kind === 'deactivate'}
        onClose={closeDialog}
        title={t('adminUsers.deactivateTitle')}
        description={t('adminUsers.deactivateHint')}
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="danger"
              loading={deactivateMutation.isPending}
              onClick={submitDeactivate}
            >
              {t('adminUsers.deactivate')}
            </Button>
          </>
        }
      >
        {dialog?.kind === 'deactivate' && (
          <div className="space-y-3.5">
            <p className="text-sm text-fg-muted">
              {dialog.user.firstName} {dialog.user.lastName}
              <span aria-hidden className="mx-1.5 opacity-50">
                ·
              </span>
              {dialog.user.email}
            </p>
            <Field
              label={t('adminUsers.deactivateReason')}
              htmlFor="deactivate-reason"
              error={reasonError ?? undefined}
              required
            >
              <Textarea
                id="deactivate-reason"
                rows={3}
                value={reason}
                aria-invalid={reasonError ? true : undefined}
                placeholder={t('adminUsers.deactivateReasonPlaceholder')}
                onChange={(event) => {
                  setReason(event.target.value)
                  if (reasonError) setReasonError(null)
                }}
              />
            </Field>
          </div>
        )}
      </Modal>

      {/* ── Reactivate ──────────────────────────────────────────────────── */}
      <ConfirmDialog
        open={dialog?.kind === 'reactivate'}
        onClose={closeDialog}
        onConfirm={() => dialog?.kind === 'reactivate' && reactivateMutation.mutate(dialog.user.id)}
        title={t('adminUsers.reactivateTitle')}
        description={
          dialog?.kind === 'reactivate'
            ? t('adminUsers.reactivateConfirm', {
                name: `${dialog.user.firstName} ${dialog.user.lastName}`,
              })
            : undefined
        }
        confirmLabel={t('adminUsers.reactivate')}
        loading={reactivateMutation.isPending}
      />

      {/* ── Grant shelter role ──────────────────────────────────────────── */}
      <ConfirmDialog
        open={dialog?.kind === 'grant'}
        onClose={closeDialog}
        onConfirm={() => dialog?.kind === 'grant' && grantMutation.mutate(dialog.user.id)}
        title={t('admin.users.grantShelter')}
        description={
          dialog?.kind === 'grant'
            ? t('admin.users.grantShelterConfirm', {
                name: `${dialog.user.firstName} ${dialog.user.lastName}`,
              })
            : undefined
        }
        confirmLabel={t('admin.users.grantShelter')}
        loading={grantMutation.isPending}
      />
    </div>
  )
}
