import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Check, Inbox, RefreshCw, X } from 'lucide-react'
import {
  approveApplication,
  completeApplication,
  getAdoptionListing,
  getListingApplications,
  rejectApplication,
} from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import {
  Alert,
  Button,
  ButtonLink,
  CellStack,
  DataTable,
  EmptyState,
  ErrorState,
  Field,
  FilterBar,
  Modal,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  Textarea,
  formatDate,
  formatDateTime,
  useToast,
  type Column,
} from '../../components/ui'
import type {
  AdoptionApplicationResponse,
  AdoptionApplicationStatus,
} from '../../types/api'

type ApplicationAction = 'approve' | 'reject' | 'complete'

const STATUSES: AdoptionApplicationStatus[] = [
  'Pending',
  'Approved',
  'Rejected',
  'Withdrawn',
  'Completed',
]
const PAGE_SIZE = 15

export function ShelterListingApplicationsPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { id } = useParams()
  const listingId = Number(id)

  const [status, setStatus] = useState<AdoptionApplicationStatus | ''>('')
  const [page, setPage] = useState(1)
  const [action, setAction] = useState<{ id: number; type: ApplicationAction } | null>(null)
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState<string | null>(null)

  const listing = useQuery({
    queryKey: ['shelter', 'listing', listingId],
    queryFn: () => getAdoptionListing(listingId),
    enabled: Number.isFinite(listingId),
  })

  const applications = useQuery({
    queryKey: ['shelter', 'listing-applications', listingId, status, page],
    placeholderData: keepPreviousData,
    queryFn: () => getListingApplications(listingId, { status, page, pageSize: PAGE_SIZE }),
    enabled: Number.isFinite(listingId),
  })

  const mutation = useMutation({
    mutationFn: ({ type }: { type: ApplicationAction }) => {
      if (!action) throw new Error('no application selected')
      const payload = { note: note.trim() || null }
      if (type === 'approve') return approveApplication(action.id, payload)
      if (type === 'reject') return rejectApplication(action.id, payload)
      return completeApplication(action.id, payload)
    },
    onSuccess: async () => {
      toast.success(t('portal.applications.statusUpdated'))
      closeDialog()
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['shelter', 'listing-applications', listingId] }),
        queryClient.invalidateQueries({ queryKey: ['shelter', 'dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['shelter', 'listings'] }),
      ])
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function openDialog(applicationId: number, type: ApplicationAction) {
    setAction({ id: applicationId, type })
    setNote('')
    setNoteError(null)
  }

  function closeDialog() {
    setAction(null)
    setNote('')
    setNoteError(null)
  }

  function submitAction() {
    if (!action) return
    // A rejection has to carry a reason — the applicant sees it.
    if (action.type === 'reject' && !note.trim()) {
      setNoteError(t('portal.applications.reasonRequired'))
      return
    }
    mutation.mutate({ type: action.type })
  }

  if (!Number.isFinite(listingId)) {
    return <Alert tone="danger">{t('portal.applications.invalidId')}</Alert>
  }

  const columns: Array<Column<AdoptionApplicationResponse>> = [
    {
      key: 'applicant',
      header: t('portal.applications.columnApplicant'),
      sortValue: (application) => application.fullName,
      cell: (application) => (
        <CellStack
          primary={application.fullName}
          secondary={t('portal.applications.userNumber', { id: application.applicantUserId })}
        />
      ),
    },
    {
      key: 'contact',
      header: t('portal.applications.columnContact'),
      hideBelow: 'md',
      cell: (application) => (
        <div className="min-w-0">
          <div className="truncate text-fg">{application.email}</div>
          <div className="truncate text-xs text-fg-subtle">{application.phone}</div>
          {application.address && (
            <div className="truncate text-xs text-fg-subtle">{application.address}</div>
          )}
        </div>
      ),
    },
    {
      key: 'message',
      header: t('portal.applications.columnMessage'),
      hideBelow: 'lg',
      cell: (application) => (
        <div className="max-w-64">
          <p className="whitespace-pre-line text-xs text-fg-muted">
            {application.message || '—'}
          </p>
          {application.decisionNote && (
            <p className="mt-1 text-xs text-fg-subtle">
              {t('portal.applications.decisionNote', { note: application.decisionNote })}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: t('common.status'),
      sortValue: (application) => application.status,
      cell: (application) => (
        <div className="space-y-1">
          <StatusBadge status={application.status} />
          {application.reviewedAt && (
            <div className="text-2xs tabular-nums text-fg-subtle">
              {formatDate(application.reviewedAt)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: t('common.date'),
      sortValue: (application) => application.createdAt,
      hideBelow: 'xl',
      align: 'end',
      cell: (application) => (
        <span className="whitespace-nowrap text-xs tabular-nums">
          {formatDateTime(application.createdAt)}
        </span>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title={
          listing.data
            ? t('portal.applications.titleWithPet', { petName: listing.data.petName })
            : t('portal.applications.title')
        }
        description={t('portal.applications.description')}
        action={
          <ButtonLink
            to="/shelter/listings"
            variant="secondary"
            className="rounded-pill"
            icon={<ArrowLeft />}
          >
            {t('nav.listings')}
          </ButtonLink>
        }
      />

      {listing.data && (
        <div className="mb-4 rounded-card border border-line bg-surface p-4 text-sm shadow-e1">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={listing.data.status} />
            <span className="text-fg-muted">{listing.data.city}</span>
            <span className="text-fg-muted">
              {t('portal.applications.publishedAt', {
                date: formatDate(listing.data.publishedAt),
              })}
            </span>
            <span className="text-fg-subtle">
              {t('common.id')} {listing.data.id}
            </span>
          </div>
          {listing.data.description && (
            <p className="mt-2 leading-relaxed text-fg-muted">{listing.data.description}</p>
          )}
        </div>
      )}

      <FilterBar>
        <Field label={t('common.status')} htmlFor="application-status" className="w-full sm:w-52">
          <Select
            id="application-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as AdoptionApplicationStatus | '')
              setPage(1)
            }}
          >
            <option value="">{t('common.all')}</option>
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {t(`status.${value}`)}
              </option>
            ))}
          </Select>
        </Field>
        <Button
          variant="secondary"
          icon={<RefreshCw />}
          loading={applications.isRefetching}
          onClick={() => void applications.refetch()}
        >
          {t('common.refresh')}
        </Button>
      </FilterBar>

      {applications.isError ? (
        <ErrorState
          title={t('portal.common.applicationsLoadError')}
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
            caption={t('portal.applications.title')}
            columns={columns}
            rows={applications.data?.items}
            rowKey={(application) => application.id}
            loading={applications.isLoading}
            skeletonRows={PAGE_SIZE}
            empty={
              <EmptyState
                icon={<Inbox />}
                title={t('portal.applications.emptyTitle')}
                description={t('portal.applications.emptyText')}
              />
            }
            rowActions={(application) =>
              application.status === 'Pending' ? (
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    icon={<Check />}
                    onClick={() => openDialog(application.id, 'approve')}
                  >
                    {t('portal.applications.approve')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<X />}
                    onClick={() => openDialog(application.id, 'reject')}
                  >
                    {t('portal.applications.reject')}
                  </Button>
                </div>
              ) : application.status === 'Approved' ? (
                <Button
                  size="sm"
                  icon={<Check />}
                  onClick={() => openDialog(application.id, 'complete')}
                >
                  {t('portal.applications.complete')}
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

      <Modal
        open={action !== null}
        onClose={closeDialog}
        title={
          action?.type === 'approve'
            ? t('portal.applications.approveTitle')
            : action?.type === 'reject'
              ? t('portal.applications.rejectTitle')
              : t('portal.applications.complete')
        }
        description={
          action?.type === 'reject'
            ? t('portal.applications.rejectHint')
            : t('portal.applications.noteHint')
        }
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog} disabled={mutation.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              variant={action?.type === 'reject' ? 'danger' : 'primary'}
              loading={mutation.isPending}
              onClick={submitAction}
            >
              {t('common.confirm')}
            </Button>
          </>
        }
      >
        <Field
          label={
            action?.type === 'reject'
              ? t('portal.applications.reasonLabel')
              : t('portal.applications.noteLabel')
          }
          htmlFor="decision-note"
          error={noteError ?? undefined}
        >
          <Textarea
            id="decision-note"
            rows={4}
            value={note}
            aria-invalid={noteError ? true : undefined}
            onChange={(event) => {
              setNote(event.target.value)
              if (noteError) setNoteError(null)
            }}
          />
        </Field>
      </Modal>
    </div>
  )
}
