import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  CheckCircle2,
  CircleDot,
  ClipboardList,
  Heart,
  Home,
  Hourglass,
  Inbox,
  PauseCircle,
} from 'lucide-react'
import { getMyAdoptionListings, getMyShelterDashboard } from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, ButtonLink, Card, PageHeader, Spinner } from '../../components/ui'
import { StatCard, StatusBadge, formatDate } from '../../components/portal'

export function ShelterDashboardPage() {
  const { t } = useTranslation()
  const dashboard = useQuery({
    queryKey: ['shelter', 'dashboard'],
    queryFn: getMyShelterDashboard,
  })
  const listings = useQuery({
    queryKey: ['shelter', 'listings', { page: 1, pageSize: 5 }],
    queryFn: () => getMyAdoptionListings({ page: 1, pageSize: 5 }),
  })

  if (dashboard.isLoading) return <Spinner label={t('portal.dashboard.loading')} />

  if (dashboard.isError) {
    return (
      <Alert title={t('portal.dashboard.loadErrorTitle')}>
        <p>{getErrorMessage(dashboard.error)}</p>
        <Button variant="secondary" className="mt-3" onClick={() => void dashboard.refetch()}>
          {t('common.retry')}
        </Button>
      </Alert>
    )
  }

  const stats = dashboard.data!.stats
  const shelter = dashboard.data!.shelter

  return (
    <div>
      <PageHeader
        title={t('portal.dashboard.title')}
        description={t('portal.dashboard.description')}
        action={
          <Button variant="secondary" onClick={() => void dashboard.refetch()}>
            {t('common.refresh')}
          </Button>
        }
      />

      {!shelter && (
        <div className="mb-5 rounded-card border border-warning-line bg-warning-bg p-5">
          <h2 className="font-bold text-warning">{t('portal.dashboard.profileIncompleteTitle')}</h2>
          <p className="mt-1 text-sm text-warning">
            {t('portal.dashboard.profileIncompleteText')}
          </p>
          <ButtonLink to="/shelter/profile" className="mt-4 rounded-pill">
            {t('portal.dashboard.completeProfile')}
          </ButtonLink>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('portal.dashboard.stats.totalListings')}
          value={stats.totalListings}
          icon={<ClipboardList />}
        />
        <StatCard label={t('status.Active')} value={stats.activeListings} icon={<CircleDot />} />
        <StatCard
          label={t('status.Paused')}
          value={stats.pausedListings}
          tone="warning"
          icon={<PauseCircle />}
        />
        <StatCard label={t('status.Adopted')} value={stats.adoptedListings} icon={<Home />} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('portal.dashboard.stats.totalApplications')}
          value={stats.totalApplications}
          tone="neutral"
          icon={<Inbox />}
        />
        <StatCard
          label={t('status.Pending')}
          value={stats.pendingApplications}
          tone="warning"
          icon={<Hourglass />}
        />
        <StatCard label={t('status.Approved')} value={stats.approvedApplications} icon={<CheckCircle2 />} />
        <StatCard
          label={t('portal.dashboard.stats.completedAdoptions')}
          value={stats.completedAdoptions}
          icon={<Heart />}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-fg">{t('portal.dashboard.recentListings')}</h2>
            <Link to="/shelter/listings" className="text-sm font-semibold text-brand hover:underline">
              {t('common.all')}
            </Link>
          </div>
          {listings.isLoading && <Spinner label={t('portal.common.listingsLoading')} />}
          <div className="space-y-2">
            {listings.data?.items.map((listing) => (
              <div
                key={listing.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold text-fg">{listing.petName}</p>
                  <p className="text-xs text-fg-muted">
                    {listing.city} · {formatDate(listing.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={listing.status} />
                  <Link
                    to={`/shelter/listings/${listing.id}/applications`}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    {t('portal.common.applications')}
                  </Link>
                </div>
              </div>
            ))}
            {listings.data?.items.length === 0 && (
              <p className="rounded-xl bg-surface-2 px-3 py-8 text-center text-sm text-fg-muted">
                {t('portal.dashboard.noListings')}
              </p>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-fg">{t('portal.dashboard.organization')}</h2>
          {shelter ? (
            <div className="mt-3 space-y-2 text-sm">
              <p className="font-semibold text-fg">{shelter.organizationName}</p>
              <p className="text-fg-muted">
                {shelter.city}
                {shelter.address ? ` · ${shelter.address}` : ''}
              </p>
              <p className="text-fg-muted">{shelter.phoneNumber}</p>
              <span
                className={
                  shelter.isVerified
                    ? 'inline-flex rounded-full bg-brand-subtle px-2.5 py-1 text-xs font-semibold text-brand-subtle-fg'
                    : 'inline-flex rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning'
                }
              >
                {shelter.isVerified
                  ? t('portal.common.verified')
                  : t('portal.dashboard.verificationPending')}
              </span>
              <Link
                to="/shelter/profile"
                className="mt-2 block text-sm font-semibold text-brand hover:underline"
              >
                {t('portal.dashboard.editProfile')}
              </Link>
            </div>
          ) : (
            <p className="mt-2 text-sm text-fg-muted">
              {t('portal.dashboard.profileMissing')}
            </p>
          )}
        </Card>
      </div>
    </div>
  )
}
