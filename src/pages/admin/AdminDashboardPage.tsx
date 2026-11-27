import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Home,
  Inbox,
  Link2,
  PawPrint,
  RefreshCcw,
  RefreshCw,
  ShoppingBag,
  Users,
} from 'lucide-react'
import {
  getAdminMarketplaceListings,
  getAdminShelterDashboard,
  getAdminUsers,
  getOperatorDashboard,
} from '../../api/admin'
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
  formatDate,
} from '../../components/ui'

export function AdminDashboardPage() {
  const { t } = useTranslation()

  const shelters = useQuery({
    queryKey: ['admin', 'dashboard', 'shelters'],
    queryFn: getAdminShelterDashboard,
  })
  const transfers = useQuery({
    queryKey: ['admin', 'dashboard', 'transfers'],
    queryFn: getOperatorDashboard,
  })
  const users = useQuery({
    queryKey: ['admin', 'users', { page: 1, pageSize: 5 }],
    queryFn: () => getAdminUsers({ page: 1, pageSize: 5 }),
  })
  const listings = useQuery({
    queryKey: ['admin', 'marketplace', { page: 1, pageSize: 5 }],
    queryFn: () => getAdminMarketplaceListings({ page: 1, pageSize: 5 }),
  })
  const blocked = useQuery({
    queryKey: ['admin', 'marketplace', 'blocked-count'],
    queryFn: () => getAdminMarketplaceListings({ status: 'Blocked', page: 1, pageSize: 1 }),
  })

  const queries = [shelters, transfers, users, listings, blocked]
  const isLoading = queries.some((query) => query.isLoading)
  const isRefetching = queries.some((query) => query.isRefetching)
  const error = queries.find((query) => query.error)?.error

  function refetchAll() {
    queries.forEach((query) => void query.refetch())
  }

  const blockedCount = blocked.data?.totalCount ?? 0
  const pendingTransfers = transfers.data?.pendingTransfers ?? 0
  const pendingApplications = shelters.data?.pendingApplications ?? 0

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
          {isLoading ? (
            <>
              <StatGridSkeleton />
              <StatGridSkeleton />
            </>
          ) : (
            <>
              <StatGrid>
                <StatCard
                  to="/admin/users"
                  label={t('admin.dashboard.stats.users')}
                  value={users.data?.totalCount ?? 0}
                  hint={t('admin.dashboard.stats.usersHint')}
                  icon={<Users />}
                />
                <StatCard
                  to="/admin/shelters"
                  label={t('admin.dashboard.stats.shelters')}
                  value={shelters.data?.totalShelters ?? 0}
                  hint={t('admin.dashboard.stats.sheltersHint', {
                    count: shelters.data?.verifiedShelters ?? 0,
                  })}
                  icon={<Home />}
                />
                <StatCard
                  to="/admin/marketplace"
                  label={t('admin.dashboard.stats.listings')}
                  value={listings.data?.totalCount ?? 0}
                  hint={t('admin.dashboard.stats.listingsHint', { count: blockedCount })}
                  icon={<ShoppingBag />}
                  tone={blockedCount > 0 ? 'danger' : 'neutral'}
                />
                <StatCard
                  to="/admin/transfers"
                  label={t('admin.dashboard.stats.pendingTransfers')}
                  value={pendingTransfers}
                  hint={t('admin.dashboard.stats.pendingTransfersHint', {
                    count: transfers.data?.totalTransfers ?? 0,
                  })}
                  icon={<RefreshCcw />}
                  tone={pendingTransfers > 0 ? 'warning' : 'neutral'}
                />
              </StatGrid>

              <StatGrid>
                <StatCard
                  label={t('admin.dashboard.stats.activeAdoptions')}
                  value={shelters.data?.activeListings ?? 0}
                  icon={<PawPrint />}
                />
                <StatCard
                  label={t('admin.dashboard.stats.pendingApplications')}
                  value={pendingApplications}
                  icon={<Inbox />}
                  tone={pendingApplications > 0 ? 'warning' : 'neutral'}
                />
                <StatCard
                  label={t('admin.dashboard.stats.completedAdoptions')}
                  value={shelters.data?.completedAdoptions ?? 0}
                  icon={<CheckCircle2 />}
                  tone="success"
                />
                <StatCard
                  label={t('admin.dashboard.stats.airsSynced')}
                  value={transfers.data?.syncedTransfers ?? 0}
                  icon={<Link2 />}
                  tone="info"
                />
              </StatGrid>
            </>
          )}

          <div className="grid gap-3 lg:grid-cols-2">
            {isLoading ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : (
              <>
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
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-2xs font-bold text-fg-muted">
                            {user.firstName.charAt(0)}
                            {user.lastName.charAt(0)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-fg">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="truncate text-xs text-fg-subtle">{user.email}</p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <RoleBadge role={user.role} />
                          <span className="hidden text-xs tabular-nums text-fg-subtle sm:inline">
                            {formatDate(user.createdAt)}
                          </span>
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
              icon={<Home />}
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
              to="/admin/reminders"
              icon={<BellRing />}
              title={t('admin.dashboard.quickLinks.reminders')}
              description={t('admin.dashboard.quickLinks.remindersHint')}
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

