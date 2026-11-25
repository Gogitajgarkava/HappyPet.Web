import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getMyAdoptionListings, getMyShelterDashboard } from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Card, PageHeader, Spinner } from '../../components/ui'
import { StatCard, StatusBadge, formatDate } from '../../components/portal'

export function ShelterDashboardPage() {
  const dashboard = useQuery({
    queryKey: ['shelter', 'dashboard'],
    queryFn: getMyShelterDashboard,
  })
  const listings = useQuery({
    queryKey: ['shelter', 'listings', { page: 1, pageSize: 5 }],
    queryFn: () => getMyAdoptionListings({ page: 1, pageSize: 5 }),
  })

  if (dashboard.isLoading) return <Spinner label="თავშესაფრის მონაცემები იტვირთება…" />

  if (dashboard.isError) {
    return (
      <Alert title="მონაცემები ვერ ჩაიტვირთა">
        <p>{getErrorMessage(dashboard.error)}</p>
        <Button variant="secondary" className="mt-3" onClick={() => void dashboard.refetch()}>
          ხელახლა ცდა
        </Button>
      </Alert>
    )
  }

  const stats = dashboard.data!.stats
  const shelter = dashboard.data!.shelter

  return (
    <div>
      <PageHeader
        title="თავშესაფრის მიმოხილვა"
        description="განცხადებები, განაცხადები და ადოპციების მიმდინარეობა."
        action={
          <Button variant="secondary" onClick={() => void dashboard.refetch()}>
            განახლება
          </Button>
        }
      />

      {!shelter && (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-bold text-amber-900">პროფილი ჯერ არ არის შევსებული</h2>
          <p className="mt-1 text-sm text-amber-800">
            განცხადებების გამოქვეყნებამდე შეავსე თავშესაფრის ორგანიზაციის პროფილი. ვერიფიკაციას
            ადმინისტრატორი ახდენს.
          </p>
          <Link
            to="/shelter/profile"
            className="mt-4 inline-flex rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
          >
            პროფილის შევსება
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="სულ განცხადება" value={stats.totalListings} icon="📋" />
        <StatCard label="აქტიური" value={stats.activeListings} icon="🟢" />
        <StatCard label="შეჩერებული" value={stats.pausedListings} tone="amber" icon="⏸️" />
        <StatCard label="გაშვილებული" value={stats.adoptedListings} icon="🏡" />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="სულ განაცხადი" value={stats.totalApplications} tone="stone" icon="📨" />
        <StatCard label="მოლოდინში" value={stats.pendingApplications} tone="amber" icon="⏳" />
        <StatCard label="დადასტურებული" value={stats.approvedApplications} icon="✅" />
        <StatCard label="დასრულებული ადოპცია" value={stats.completedAdoptions} icon="❤️" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900">ბოლო განცხადებები</h2>
            <Link to="/shelter/listings" className="text-sm font-semibold text-brand-700 hover:underline">
              ყველა
            </Link>
          </div>
          {listings.isLoading && <Spinner label="განცხადებები იტვირთება…" />}
          <div className="space-y-2">
            {listings.data?.items.map((listing) => (
              <div
                key={listing.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold text-stone-900">{listing.petName}</p>
                  <p className="text-xs text-stone-500">
                    {listing.city} · {formatDate(listing.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={listing.status} />
                  <Link
                    to={`/shelter/listings/${listing.id}/applications`}
                    className="text-xs font-semibold text-brand-700 hover:underline"
                  >
                    განაცხადები
                  </Link>
                </div>
              </div>
            ))}
            {listings.data?.items.length === 0 && (
              <p className="rounded-xl bg-stone-50 px-3 py-8 text-center text-sm text-stone-500">
                ჯერ განცხადება არ გაქვს.
              </p>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-stone-900">ორგანიზაცია</h2>
          {shelter ? (
            <div className="mt-3 space-y-2 text-sm">
              <p className="font-semibold text-stone-900">{shelter.organizationName}</p>
              <p className="text-stone-600">
                {shelter.city}
                {shelter.address ? ` · ${shelter.address}` : ''}
              </p>
              <p className="text-stone-600">{shelter.phoneNumber}</p>
              <span
                className={
                  shelter.isVerified
                    ? 'inline-flex rounded-full bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-800'
                    : 'inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800'
                }
              >
                {shelter.isVerified ? 'ვერიფიცირებული' : 'ვერიფიკაცია მოლოდინში'}
              </span>
              <Link
                to="/shelter/profile"
                className="mt-2 block text-sm font-semibold text-brand-700 hover:underline"
              >
                პროფილის რედაქტირება →
              </Link>
            </div>
          ) : (
            <p className="mt-2 text-sm text-stone-600">
              პროფილი არ არის შევსებული. შეავსე ორგანიზაციის მონაცემები.
            </p>
          )}
        </Card>
      </div>
    </div>
  )
}
