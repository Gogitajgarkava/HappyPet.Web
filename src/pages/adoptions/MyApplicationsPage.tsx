import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Heart, X } from 'lucide-react'
import { getMyApplications, withdrawApplication } from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import {
  Button,
  ButtonLink,
  CellStack,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  StatusBadge,
  formatDate,
  useToast,
  type Column,
} from '../../components/ui'
import type { AdoptionApplicationResponse } from '../../types/api'

const PAGE_SIZE = 15

export function MyApplicationsPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [toWithdraw, setToWithdraw] = useState<AdoptionApplicationResponse | null>(null)

  const applications = useQuery({
    queryKey: ['adoptions', 'applications', 'my', page],
    placeholderData: keepPreviousData,
    queryFn: () => getMyApplications(page, PAGE_SIZE),
  })

  const withdrawMutation = useMutation({
    mutationFn: (id: number) => withdrawApplication(id),
    onSuccess: async () => {
      toast.success(t('account.myApplications.withdrawn'))
      setToWithdraw(null)
      await queryClient.invalidateQueries({ queryKey: ['adoptions', 'applications', 'my'] })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const columns: Array<Column<AdoptionApplicationResponse>> = [
    {
      key: 'pet',
      header: t('account.myApplications.colPetShelter'),
      sortValue: (application) => application.petName,
      cell: (application) => (
        <div className="min-w-0">
          <CellStack primary={application.petName} secondary={application.shelterName} />
          <Link
            to={`/adoptions/${application.listingId}`}
            className="mt-0.5 inline-block text-xs font-semibold text-brand hover:underline"
          >
            {t('account.myApplications.viewApplication')}
          </Link>
        </div>
      ),
    },
    {
      key: 'status',
      header: t('common.status'),
      sortValue: (application) => application.status,
      cell: (application) => <StatusBadge status={application.status} />,
    },
    {
      key: 'createdAt',
      header: t('account.myApplications.colSent'),
      sortValue: (application) => application.createdAt,
      hideBelow: 'sm',
      cell: (application) => (
        <span className="tabular-nums">{formatDate(application.createdAt)}</span>
      ),
    },
    {
      key: 'decision',
      header: t('account.myApplications.colDecision'),
      hideBelow: 'md',
      cell: (application) => (
        <CellStack
          primary={<span className="tabular-nums">{formatDate(application.reviewedAt)}</span>}
          secondary={application.decisionNote ?? undefined}
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title={t('account.myApplications.title')}
        description={t('account.myApplications.description')}
        action={
          <ButtonLink to="/adoptions" variant="secondary" className="rounded-pill">
            {t('account.myApplications.adoptionsPage')}
          </ButtonLink>
        }
      />

      {applications.isError ? (
        <ErrorState
          title={t('account.myApplications.loadError')}
          message={getErrorMessage(applications.error)}
          action={
            <Button variant="secondary" size="sm" onClick={() => void applications.refetch()}>
              {t('common.retry')}
            </Button>
          }
        />
      ) : (
        <>
          <DataTable
            caption={t('account.myApplications.title')}
            columns={columns}
            rows={applications.data?.items}
            rowKey={(application) => application.id}
            loading={applications.isLoading}
            skeletonRows={PAGE_SIZE}
            empty={
              <EmptyState
                icon={<Heart />}
                title={t('account.myApplications.empty')}
                description={t('account.myApplications.emptyHint')}
              />
            }
            rowActions={(application) =>
              application.status === 'Pending' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<X />}
                  disabled={withdrawMutation.isPending}
                  onClick={() => setToWithdraw(application)}
                >
                  {t('account.myApplications.withdraw')}
                </Button>
              ) : (
                <span className="text-xs text-fg-subtle">—</span>
              )
            }
          />

          {applications.data && (
            <Pagination
              page={applications.data.page}
              totalPages={applications.data.totalPages}
              totalCount={applications.data.totalCount}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <ConfirmDialog
        open={toWithdraw !== null}
        onClose={() => setToWithdraw(null)}
        onConfirm={() => toWithdraw && withdrawMutation.mutate(toWithdraw.id)}
        title={t('account.myApplications.withdraw')}
        description={t('account.myApplications.withdrawConfirm')}
        confirmLabel={t('account.myApplications.withdraw')}
        tone="danger"
        loading={withdrawMutation.isPending}
      />
    </div>
  )
}
