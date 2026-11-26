import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMyApplications, withdrawApplication } from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, PageHeader, Spinner } from '../../components/ui'
import {
  EmptyState,
  Pagination,
  StatusBadge,
  TableWrapper,
  Td,
  Th,
  formatDate,
} from '../../components/portal'

export function MyApplicationsPage() {
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const applications = useQuery({
    queryKey: ['adoptions', 'applications', 'my', page],
    queryFn: () => getMyApplications(page, 15),
  })

  const withdrawMutation = useMutation({
    mutationFn: (id: number) => withdrawApplication(id),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'განაცხადი გაუქმდა.' })
      await queryClient.invalidateQueries({ queryKey: ['adoptions', 'applications', 'my'] })
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  return (
    <div>
      <PageHeader
        title="ჩემი ადოპციის განაცხადები"
        description="გაგზავნილი განაცხადების სტატუსები და ისტორია."
        action={
          <Link
            to="/adoptions"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            ადოპციის გვერდი
          </Link>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      {applications.isLoading && <Spinner label="განაცხადები იტვირთება…" />}

      {applications.isError && (
        <Alert title="განაცხადები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(applications.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void applications.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {applications.data && applications.data.items.length === 0 && (
        <EmptyState title="განაცხადები არ არის">
          აირჩიე ცხოველი და გაგზავნე ადოპციის განაცხადი.
        </EmptyState>
      )}

      {applications.data && applications.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>ცხოველი / თავშესაფარი</Th>
                <Th>სტატუსი</Th>
                <Th>გაგზავნა</Th>
                <Th>გადაწყვეტილება</Th>
                <Th className="text-right">მოქმედება</Th>
              </tr>
            </thead>
            <tbody>
              {applications.data.items.map((application) => (
                <tr key={application.id} className="hover:bg-stone-50/70">
                  <Td>
                    <div className="font-semibold text-stone-900">{application.petName}</div>
                    <div className="text-xs text-stone-500">{application.shelterName}</div>
                    <Link
                      to={`/adoptions/${application.listingId}`}
                      className="text-xs font-semibold text-brand-700 hover:underline"
                    >
                      განცხადების ნახვა
                    </Link>
                  </Td>
                  <Td>
                    <StatusBadge status={application.status} />
                  </Td>
                  <Td>{formatDate(application.createdAt)}</Td>
                  <Td>
                    <div>{formatDate(application.reviewedAt)}</div>
                    {application.decisionNote && (
                      <div className="text-xs text-stone-500">{application.decisionNote}</div>
                    )}
                  </Td>
                  <Td className="text-right">
                    {application.status === 'Pending' && (
                      <Button
                        variant="danger"
                        className="px-3 py-1.5 text-xs"
                        loading={withdrawMutation.isPending}
                        onClick={() => {
                          if (window.confirm('განაცხადი გაუქმდება. გავაგრძელოთ?')) {
                            withdrawMutation.mutate(application.id)
                          }
                        }}
                      >
                        გაუქმება
                      </Button>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
          <Pagination
            page={applications.data.page}
            totalPages={applications.data.totalPages}
            totalCount={applications.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
