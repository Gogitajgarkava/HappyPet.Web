import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { PawPrint } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { getPetsByOwner } from '../api/pets'
import { getErrorMessage } from '../api/client'
import { Alert, Button, PageHeader, Spinner } from '../components/ui'
import { Pagination } from '../components/portal'
import { MyPetCard } from '../components/ListingCards'

export function PetsPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [page, setPage] = useState(1)

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['pets', user?.id, page],
    placeholderData: keepPreviousData,
    queryFn: () => getPetsByOwner(user!.id, page, 12),
    enabled: Boolean(user),
  })

  if (!user) return null

  return (
    <div>
      <PageHeader
        title={t('pets.list.title')}
        description={t('pets.list.description')}
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/vaccinations/due"
              className="inline-flex h-10.5 items-center rounded-control border border-line-strong bg-surface px-4.5 text-sm font-semibold text-fg hover:bg-surface-2"
            >
              {t('pets.list.dueVaccinations')}
            </Link>
            <Link
              to="/pets/new"
              className="inline-flex h-10.5 items-center rounded-control bg-brand px-4.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
            >
              {t('pets.list.addPetAction')}
            </Link>
          </div>
        }
      />

      {isLoading && <Spinner label={t('pets.list.loading')} />}

      {isError && (
        <Alert title={t('pets.list.loadError')}>
          <p>{getErrorMessage(error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void refetch()}>
            {t('common.retry')}
          </Button>
        </Alert>
      )}

      {data && data.items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
          <span
            aria-hidden
            className="mx-auto grid size-12 place-items-center rounded-pill bg-surface-2 text-fg-subtle"
          >
            <PawPrint className="size-5" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-fg">{t('pets.list.emptyTitle')}</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-fg-muted">
            {t('pets.list.emptyHint')}
          </p>
          <Link
            to="/pets/new"
            className="mt-5 inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            {t('pets.list.addPet')}
          </Link>
        </div>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((pet) => (
              <MyPetCard key={pet.id} pet={pet} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalCount={data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
