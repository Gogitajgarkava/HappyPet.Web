import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  getAdminMarketplaceListings,
  getAdminShelterDashboard,
  getAdminUsers,
  getOperatorDashboard,
} from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Card, PageHeader, Spinner } from '../../components/ui'
import { formatDate, StatCard, StatusBadge } from '../../components/portal'

export function AdminDashboardPage() {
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

  const isLoading =
    shelters.isLoading || transfers.isLoading || users.isLoading || listings.isLoading
  const error = shelters.error ?? transfers.error ?? users.error ?? listings.error

  return (
    <div>
      <PageHeader
        title="პლატფორმის მიმოხილვა"
        description="ერთი შეხედვით ნახე მომხმარებლები, თავშესაფრები, განცხადებები და მოლოდინში მყოფი ოპერაციები."
        action={
          <Button
            variant="secondary"
            onClick={() => {
              void shelters.refetch()
              void transfers.refetch()
              void users.refetch()
              void listings.refetch()
              void blocked.refetch()
            }}
          >
            განახლება
          </Button>
        }
      />

      {isLoading && <Spinner label="მონაცემები იტვირთება…" />}

      {error && (
        <Alert title="მიმოხილვა ვერ ჩაიტვირთა">
          <p>{getErrorMessage(error)}</p>
        </Alert>
      )}

      {!isLoading && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="მომხმარებლები"
              value={users.data?.totalCount ?? 0}
              hint="რეგისტრირებული ანგარიში"
              icon="👥"
            />
            <StatCard
              label="თავშესაფრები"
              value={shelters.data?.totalShelters ?? 0}
              hint={`${shelters.data?.verifiedShelters ?? 0} ვერიფიცირებული`}
              icon="🏠"
              tone="sky"
            />
            <StatCard
              label="მარკეტპლეისის განცხადებები"
              value={listings.data?.totalCount ?? 0}
              hint={`${blocked.data?.totalCount ?? 0} დაბლოკილი`}
              icon="🛒"
              tone={blocked.data?.totalCount ? 'red' : 'brand'}
            />
            <StatCard
              label="მოლოდინში მყოფი გადაცემები"
              value={transfers.data?.pendingTransfers ?? 0}
              hint={`სულ ${transfers.data?.totalTransfers ?? 0} გადაცემა`}
              icon="🔄"
              tone={transfers.data?.pendingTransfers ? 'amber' : 'stone'}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="აქტიური ადოპციის განცხადებები"
              value={shelters.data?.activeListings ?? 0}
              icon="🐾"
            />
            <StatCard
              label="მოლოდინში მყოფი განაცხადები"
              value={shelters.data?.pendingApplications ?? 0}
              icon="📨"
              tone="amber"
            />
            <StatCard
              label="დასრულებული ადოპციები"
              value={shelters.data?.completedAdoptions ?? 0}
              icon="✅"
            />
            <StatCard
              label="AIRS-თან სინქრონიზებული"
              value={transfers.data?.syncedTransfers ?? 0}
              icon="🔗"
              tone="sky"
            />
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <Card>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-stone-900">ბოლო მომხმარებლები</h2>
                <Link to="/admin/users" className="text-sm font-semibold text-brand-700 hover:underline">
                  ყველა
                </Link>
              </div>
              <div className="space-y-2">
                {users.data?.items.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="truncate text-xs text-stone-500">{user.email}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-stone-700">
                        {user.role}
                      </span>
                      <span className="hidden text-xs text-stone-500 sm:inline">
                        {formatDate(user.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
                {users.data?.items.length === 0 && (
                  <p className="py-6 text-center text-sm text-stone-500">მომხმარებლები არ არის.</p>
                )}
              </div>
            </Card>

            <Card>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-stone-900">ბოლო განცხადებები</h2>
                <Link
                  to="/admin/marketplace"
                  className="text-sm font-semibold text-brand-700 hover:underline"
                >
                  ყველა
                </Link>
              </div>
              <div className="space-y-2">
                {listings.data?.items.map((listing) => (
                  <div
                    key={listing.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-900">{listing.petName}</p>
                      <p className="truncate text-xs text-stone-500">
                        {listing.city} · {listing.listingType === 'Sale' ? 'გაყიდვა' : 'ჩუქება'}
                      </p>
                    </div>
                    <StatusBadge status={listing.status} />
                  </div>
                ))}
                {listings.data?.items.length === 0 && (
                  <p className="py-6 text-center text-sm text-stone-500">განცხადებები არ არის.</p>
                )}
              </div>
            </Card>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/admin/shelters"
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
            >
              <div className="text-2xl">🏠</div>
              <p className="mt-2 font-bold text-stone-900">თავშესაფრების ვერიფიკაცია</p>
              <p className="mt-1 text-sm text-stone-600">პროფილების დადასტურება ან გაუქმება.</p>
            </Link>
            <Link
              to="/admin/marketplace"
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
            >
              <div className="text-2xl">🛒</div>
              <p className="mt-2 font-bold text-stone-900">მარკეტპლეისის მოდერაცია</p>
              <p className="mt-1 text-sm text-stone-600">დაბლოკე ან განბლოკე განცხადებები.</p>
            </Link>
            <Link
              to="/admin/transfers"
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
            >
              <div className="text-2xl">🔄</div>
              <p className="mt-2 font-bold text-stone-900">მფლობელობის გადაცემები</p>
              <p className="mt-1 text-sm text-stone-600">AIRS-ის სინქრონიზაცია და უარყოფა.</p>
            </Link>
            <Link
              to="/admin/reminders"
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
            >
              <div className="text-2xl">🔔</div>
              <p className="mt-2 font-bold text-stone-900">ვაქცინაციის შეხსენებები</p>
              <p className="mt-1 text-sm text-stone-600">შეხსენებების ხელით გაშვება.</p>
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
