import { useState } from 'react'
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, ExternalLink, Home, RefreshCw, ShieldOff } from 'lucide-react'
import { getAdminShelters, unverifyShelter, verifyShelter } from '../../api/admin'
import { getErrorMessage } from '../../api/client'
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
  Input,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  formatDate,
  useToast,
  type Column,
} from '../../components/ui'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import type { ShelterProfileResponse } from '../../types/api'

const PAGE_SIZE = 15

type PendingAction = { shelter: ShelterProfileResponse; action: 'verify' | 'unverify' }

export function AdminSheltersPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [verified, setVerified] = useState<'' | 'true' | 'false'>('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<PendingAction | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)
  const debouncedCity = useDebouncedValue(city.trim(), 350)

  const query = useQuery({
    queryKey: ['admin', 'shelters', { search: debouncedSearch, city: debouncedCity, verified, page }],
    placeholderData: keepPreviousData,
    queryFn: () =>
      getAdminShelters({
        search: debouncedSearch,
        city: debouncedCity,
        verified: verified === '' ? '' : verified === 'true',
        page,
        pageSize: PAGE_SIZE,
      }),
  })

  async function invalidate() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'shelters'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard', 'shelters'] }),
    ])
  }

  const verifyMutation = useMutation({
    mutationFn: verifyShelter,
    onSuccess: async () => {
      toast.success(t('admin.shelters.verifySuccess'))
      setPending(null)
      await invalidate()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const unverifyMutation = useMutation({
    mutationFn: unverifyShelter,
    onSuccess: async () => {
      toast.success(t('admin.shelters.unverifySuccess'))
      setPending(null)
      await invalidate()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function onFilterChange<T>(setter: (value: T) => void) {
    return (value: T) => {
      setPage(1)
      setter(value)
    }
  }

  const columns: Array<Column<ShelterProfileResponse>> = [
    {
      key: 'organizationName',
      header: t('admin.shelters.shelterName'),
      sortValue: (shelter) => shelter.organizationName,
      cell: (shelter) => (
        <CellStack
          primary={shelter.organizationName}
          secondary={
            <>
              {t('common.id')} {shelter.id}
              {shelter.registrationNumber && (
                <>
                  <span aria-hidden className="mx-1.5 opacity-50">
                    ·
                  </span>
                  <span className="font-mono">{shelter.registrationNumber}</span>
                </>
              )}
            </>
          }
        />
      ),
    },
    {
      key: 'city',
      header: t('common.city'),
      sortValue: (shelter) => shelter.city,
      hideBelow: 'sm',
      cell: (shelter) => <CellStack primary={shelter.city} secondary={shelter.address ?? undefined} />,
    },
    {
      key: 'contact',
      header: t('admin.shelters.contact'),
      hideBelow: 'lg',
      cell: (shelter) => (
        <div className="min-w-0">
          <div className="truncate text-fg">{shelter.phoneNumber}</div>
          {shelter.email && <div className="truncate text-xs text-fg-subtle">{shelter.email}</div>}
          {shelter.website && (
            <a
              href={shelter.website}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
            >
              {t('admin.shelters.website')}
              <ExternalLink aria-hidden className="size-3" />
            </a>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: t('common.status'),
      sortValue: (shelter) => (shelter.isVerified ? 1 : 0),
      cell: (shelter) => (
        <div className="space-y-1">
          <Badge
            tone={shelter.isVerified ? 'success' : 'warning'}
            icon={shelter.isVerified ? <BadgeCheck /> : undefined}
          >
            {shelter.isVerified ? t('status.Approved') : t('status.Pending')}
          </Badge>
          <div className="text-2xs text-fg-subtle">
            {shelter.isAcceptingApplications
              ? t('admin.shelters.accepting')
              : t('admin.shelters.notAccepting')}
          </div>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: t('common.createdAt'),
      sortValue: (shelter) => shelter.createdAt,
      hideBelow: 'xl',
      align: 'end',
      cell: (shelter) => (
        <div className="tabular-nums">
          <div>{formatDate(shelter.createdAt)}</div>
          {shelter.verifiedAt && (
            <div className="text-xs text-fg-subtle">
              {t('admin.shelters.verifiedOn', { date: formatDate(shelter.verifiedAt) })}
            </div>
          )}
        </div>
      ),
    },
  ]

  const busy = verifyMutation.isPending || unverifyMutation.isPending

  return (
    <div>
      <PageHeader
        title={t('admin.shelters.title')}
        description={t('admin.shelters.description')}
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
        <Field label={t('common.search')} htmlFor="shelter-search" className="min-w-56 flex-1">
          <SearchInput
            id="shelter-search"
            value={search}
            onValueChange={onFilterChange(setSearch)}
            placeholder={t('admin.shelters.searchPlaceholder')}
            clearLabel={t('common.clear')}
          />
        </Field>
        <Field label={t('common.city')} htmlFor="shelter-city" className="w-full sm:w-40">
          <Input
            id="shelter-city"
            value={city}
            onChange={(event) => onFilterChange(setCity)(event.target.value)}
          />
        </Field>
        <Field
          label={t('admin.shelters.verifiedFilter')}
          htmlFor="shelter-verified"
          className="w-full sm:w-48"
        >
          <Select
            id="shelter-verified"
            value={verified}
            onChange={(event) =>
              onFilterChange(setVerified)(event.target.value as '' | 'true' | 'false')
            }
          >
            <option value="">{t('admin.shelters.allShelters')}</option>
            <option value="true">{t('admin.shelters.onlyVerified')}</option>
            <option value="false">{t('admin.shelters.onlyUnverified')}</option>
          </Select>
        </Field>
      </FilterBar>

      {query.isError ? (
        <ErrorState
          title={t('admin.shelters.loadError')}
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
            caption={t('admin.shelters.title')}
            columns={columns}
            rows={query.data?.items}
            rowKey={(shelter) => shelter.id}
            loading={query.isLoading}
            skeletonRows={PAGE_SIZE}
            empty={
              <EmptyState
                icon={<Home />}
                title={t('admin.shelters.empty')}
                description={t('admin.shelters.emptyHint')}
              />
            }
            rowActions={(shelter) =>
              shelter.isVerified ? (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<ShieldOff />}
                  disabled={busy}
                  onClick={() => setPending({ shelter, action: 'unverify' })}
                >
                  {t('admin.shelters.unverify')}
                </Button>
              ) : (
                <Button
                  size="sm"
                  icon={<BadgeCheck />}
                  disabled={busy}
                  onClick={() => setPending({ shelter, action: 'verify' })}
                >
                  {t('admin.shelters.verify')}
                </Button>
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
        open={pending !== null}
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (!pending) return
          if (pending.action === 'verify') verifyMutation.mutate(pending.shelter.id)
          else unverifyMutation.mutate(pending.shelter.id)
        }}
        title={
          pending?.action === 'unverify' ? t('admin.shelters.unverify') : t('admin.shelters.verify')
        }
        description={
          pending
            ? t(
                pending.action === 'unverify'
                  ? 'admin.shelters.unverifyConfirm'
                  : 'admin.shelters.verifyConfirm',
                { name: pending.shelter.organizationName },
              )
            : undefined
        }
        tone={pending?.action === 'unverify' ? 'danger' : 'brand'}
        confirmLabel={
          pending?.action === 'unverify' ? t('admin.shelters.unverify') : t('admin.shelters.verify')
        }
        loading={busy}
      />
    </div>
  )
}
