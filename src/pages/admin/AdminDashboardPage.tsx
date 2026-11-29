import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  CheckCircle2,
  Dog,
  Inbox,
  Link2,
  MailCheck,
  PawPrint,
  RefreshCcw,
  RefreshCw,
  ScrollText,
  Search,
  ShoppingBag,
  UserPlus,
  Users,
} from 'lucide-react'
import { getAdminMarketplaceListings, getAdminPlatformStats, getAdminUsers } from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import {
  Button,
  Card,
  CardHeader,
  CardSkeleton,
  ErrorState,
  PageHeader,
  RoleBadge,
  StatCard,
  StatGrid,
  StatGridSkeleton,
  StatusBadge,
  formatNumber,
} from '../../components/ui'
import type { UserRole } from '../../types/api'

const ROLE_ORDER: UserRole[] = ['Admin', 'Shelter', 'Veterinarian', 'PetOwner', 'User']

export function AdminDashboardPage() {
  const { t } = useTranslation()

  // One request for every counter on this page. This previously issued five
  // paged list queries, one of which asked for a single row purely to read
  // its total count.
  const stats = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: getAdminPlatformStats,
  })

  const users = useQuery({
    queryKey: ['admin', 'users', { page: 1, pageSize: 5 }],
    queryFn: () => getAdminUsers({ page: 1, pageSize: 5 }),
  })

  const listings = useQuery({
    queryKey: ['admin', 'marketplace', { page: 1, pageSize: 5 }],
    queryFn: () => getAdminMarketplaceListings({ page: 1, pageSize: 5 }),
  })

  const queries = [stats, users, listings]
  const isLoading = queries.some((query) => query.isLoading)
  const isRefetching = queries.some((query) => query.isRefetching)
  const error = queries.find((query) => query.error)?.error

  function refetchAll() {
    queries.forEach((query) => void query.refetch())
  }

  const data = stats.data

  return (
    <div>
      <PageHeader
        title={t('admin.dashboard.title')}
        description={t('admin.dashboard.description')}
        action={
          <Button
            variant="secondary"
            icon={<RefreshCw />}
            loading={isRefetching}
            onClick={refetchAll}
          >
            {t('common.refresh')}
          </Button>
        }
      />

      {error && (
        <ErrorState
          title={t('admin.dashboard.loadError')}
          message={getErrorMessage(error)}
          action={
            <Button variant="secondary" size="sm" onClick={refetchAll}>
              {t('common.retry')}
            </Button>
          }
        />
      )}

      {!error && (
        <div className="space-y-3">
          {isLoading || !data ? (
            <>
              <StatGridSkeleton />
              <StatGridSkeleton />
            </>
          ) : (
            <>
              <StatGrid>
                <StatCard
                  to="/admin/users"
                  label={t('adminStats.users')}
                  value={data.users.total}
                  hint={t('adminStats.usersActive', { count: data.users.active })}
                  icon={<Users />}
                />
                <StatCard
                  to="/admin/shelters"
                  label={t('admin.dashboard.stats.shelters')}
                  value={data.shelters.total}
                  hint={t('admin.dashboard.stats.sheltersHint', {
                    count: data.shelters.verified,
                  })}
                  icon={<PawPrint />}
                />
                <StatCard
                  to="/admin/marketplace"
                  label={t('admin.dashboard.stats.listings')}
                  value={data.marketplace.total}
                  hint={t('admin.dashboard.stats.listingsHint', {
                    count: data.marketplace.blocked,
                  })}
                  icon={<ShoppingBag />}
                  tone={data.marketplace.blocked > 0 ? 'danger' : 'neutral'}
                />
                <StatCard
                  to="/admin/transfers"
                  label={t('admin.dashboard.stats.pendingTransfers')}
                  value={data.transfers.pending}
                  hint={t('admin.dashboard.stats.pendingTransfersHint', {
                    count: data.transfers.total,
                  })}
                  icon={<RefreshCcw />}
                  tone={data.transfers.pending > 0 ? 'warning' : 'neutral'}
                />
              </StatGrid>

              <StatGrid>
                <StatCard
                  label={t('adminStats.pets')}
                  value={data.pets.total}
                  hint={t('adminStats.petsMicrochipped', { count: data.pets.withMicrochip })}
                  icon={<Dog />}
                />
                <StatCard
                  to="/lost"
                  label={t('adminStats.petsLost')}
                  value={data.pets.lost}
                  icon={<Search />}
                  tone={data.pets.lost > 0 ? 'warning' : 'neutral'}
                />
                <StatCard
                  label={t('adminStats.usersNew')}
                  value={data.users.newLast7Days}
                  icon={<UserPlus />}
                  tone={data.users.newLast7Days > 0 ? 'success' : 'neutral'}
                />
                <StatCard
                  label={t('adminStats.usersVerified')}
                  value={data.users.emailVerified}
                  hint={
                    data.users.deactivated > 0
                      ? `${formatNumber(data.users.deactivated)} ${t('adminStats.usersDeactivated').toLowerCase()}`
                      : undefined
                  }
                  icon={<MailCheck />}
                  tone={data.users.deactivated > 0 ? 'danger' : 'info'}
                />
              </StatGrid>

              <StatGrid>
                <StatCard
                  label={t('admin.dashboard.stats.activeAdoptions')}
                  value={data.adoption.activeListings}
                  icon={<PawPrint />}
                />
                <StatCard
                  label={t('admin.dashboard.stats.pendingApplications')}
                  value={data.adoption.pendingApplications}
                  icon={<Inbox />}
                  tone={data.adoption.pendingApplications > 0 ? 'warning' : 'neutral'}
                />
                <StatCard
                  label={t('admin.dashboard.stats.completedAdoptions')}
                  value={data.adoption.completedAdoptions}
                  icon={<CheckCircle2 />}
                  tone="success"
                />
                <StatCard
                  label={t('admin.dashboard.stats.airsSynced')}
                  value={data.transfers.synced}
                  icon={<Link2 />}
                  tone="info"
                />
              </StatGrid>
            </>
          )}

          <div className="grid gap-3 lg:grid-cols-3">
            {isLoading || !data ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : (
              <>
                <Card>
                  <CardHeader title={t('adminStats.byRole')} />
                  <ul className="mt-3 space-y-1.5">
                    {ROLE_ORDER.map((role) => {
                      const count = data.users.byRole[role] ?? 0
                      const share =
                        data.users.total > 0 ? Math.round((count / data.users.total) * 100) : 0
                      return (
                        <li key={role} className="flex items-center gap-3">
                          <span className="w-28 shrink-0">
                            <RoleBadge role={role} />
                          </span>
                          <span
                            aria-hidden
                            className="h-1.5 flex-1 overflow-hidden rounded-pill bg-surface-2"
                          >
                            <span
                              className="block h-full rounded-pill bg-brand"
                              style={{ width: `${share}%` }}
                            />
                          </span>
                          <span className="w-10 shrink-0 text-right text-sm font-semibold tabular-nums text-fg">
                            {formatNumber(count)}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </Card>

                <Card>
                  <CardHeader
                    title={t('admin.dashboard.recentUsers')}
                    action={
                      <Link
                        to="/admin/users"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand transition hover:gap-1.5"
                      >
                        {t('common.viewAll')}
                        <ArrowRight aria-hidden className="size-3.5" />
                      </Link>
                    }
                  />
                  <ul className="mt-3 space-y-0.5">
                    {users.data?.items.map((user) => (
                      <li
                        key={user.id}
                        className="flex items-center justify-between gap-3 rounded-control px-2.5 py-2 transition hover:bg-surface-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-fg">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="truncate text-xs text-fg-subtle">{user.email}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {!user.isActive && (
                            <span className="rounded-pill bg-danger-bg px-2 py-0.5 text-2xs font-semibold text-danger">
                              {t('adminUsers.statusDeactivated')}
                            </span>
                          )}
                          <RoleBadge role={user.role} />
                        </div>
                      </li>
                    ))}
                    {users.data?.items.length === 0 && (
                      <li className="py-8 text-center text-sm text-fg-subtle">
                        {t('admin.dashboard.noUsers')}
                      </li>
                    )}
                  </ul>
                </Card>

                <Card>
                  <CardHeader
                    title={t('admin.dashboard.recentListings')}
                    action={
                      <Link
                        to="/admin/marketplace"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand transition hover:gap-1.5"
                      >
                        {t('common.viewAll')}
                        <ArrowRight aria-hidden className="size-3.5" />
                      </Link>
                    }
                  />
                  <ul className="mt-3 space-y-0.5">
                    {listings.data?.items.map((listing) => (
                      <li
                        key={listing.id}
                        className="flex items-center justify-between gap-3 rounded-control px-2.5 py-2 transition hover:bg-surface-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-fg">{listing.petName}</p>
                          <p className="truncate text-xs text-fg-subtle">
                            {listing.city}
                            <span aria-hidden className="mx-1.5 opacity-50">
                              ·
                            </span>
                            {t(`listingType.${listing.listingType}`)}
                          </p>
                        </div>
                        <StatusBadge status={listing.status} />
                      </li>
                    ))}
                    {listings.data?.items.length === 0 && (
                      <li className="py-8 text-center text-sm text-fg-subtle">
                        {t('admin.dashboard.noListings')}
                      </li>
                    )}
                  </ul>
                </Card>
              </>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickLink
              to="/admin/shelters"
              icon={<PawPrint />}
              title={t('admin.dashboard.quickLinks.shelters')}
              description={t('admin.dashboard.quickLinks.sheltersHint')}
            />
            <QuickLink
              to="/admin/marketplace"
              icon={<ShoppingBag />}
              title={t('admin.dashboard.quickLinks.marketplace')}
              description={t('admin.dashboard.quickLinks.marketplaceHint')}
            />
            <QuickLink
              to="/admin/transfers"
              icon={<RefreshCcw />}
              title={t('admin.dashboard.quickLinks.transfers')}
              description={t('admin.dashboard.quickLinks.transfersHint')}
            />
            <QuickLink
              to="/admin/audit-log"
              icon={<ScrollText />}
              title={t('auditLog.title')}
              description={t('auditLog.description')}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function QuickLink({
  to,
  icon,
  title,
  description,
}: {
  to: string
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <Link
      to={to}
      className="group rounded-card border border-line bg-surface p-4 shadow-e1 transition hover:border-line-strong hover:shadow-e2"
    >
      <span
        aria-hidden
        className="grid size-9 place-items-center rounded-control bg-surface-2 text-fg-muted transition group-hover:bg-brand-subtle group-hover:text-brand [&>svg]:size-4.5"
      >
        {icon}
      </span>
      <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-fg">
        {title}
        <ArrowRight
          aria-hidden
          className="size-3.5 -translate-x-1 text-fg-subtle opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100"
        />
      </p>
      <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{description}</p>
    </Link>
  )
}
