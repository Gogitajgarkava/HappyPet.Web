import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMyReminders } from '../api/vaccinations'
import { getErrorMessage } from '../api/client'
import { Alert, Button, PageHeader, Spinner } from '../components/ui'
import {
  EmptyState,
  Pagination,
  StatusBadge,
  TableWrapper,
  Td,
  Th,
  formatDate,
  formatDateTime,
} from '../components/portal'

export function RemindersPage() {
  const [page, setPage] = useState(1)

  const reminders = useQuery({
    queryKey: ['reminders', 'my', page],
    queryFn: () => getMyReminders(page, 15),
  })

  return (
    <div>
      <PageHeader
        title="შეხსენებები"
        description="ვაქცინაციის ვადებზე გაგზავნილი და დაგეგმილი ელ-ფოსტის შეხსენებები."
        action={
          <Link
            to="/vaccinations/due"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            მოახლოებული ვაქცინაციები
          </Link>
        }
      />

      {reminders.isLoading && <Spinner label="შეხსენებები იტვირთება…" />}

      {reminders.isError && (
        <Alert title="შეხსენებები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(reminders.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void reminders.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {reminders.data && reminders.data.items.length === 0 && (
        <EmptyState title="შეხსენებები არ არის">
          როცა ცხოველს ვაქცინაციის ვადა დაუახლოვდება, შეხსენება აქ გამოჩნდება.
        </EmptyState>
      )}

      {reminders.data && reminders.data.items.length > 0 && (
        <>
          <TableWrapper>
            <thead>
              <tr>
                <Th>ცხოველი / ვაქცინა</Th>
                <Th>ვადა</Th>
                <Th>დაგეგმილი</Th>
                <Th>სტატუსი</Th>
                <Th>გაგზავნა</Th>
              </tr>
            </thead>
            <tbody>
              {reminders.data.items.map((reminder) => (
                <tr key={reminder.id} className="hover:bg-stone-50/70">
                  <Td>
                    <Link
                      to={`/pets/${reminder.petId}/vaccinations`}
                      className="font-semibold text-stone-900 hover:text-brand-700"
                    >
                      {reminder.petName}
                    </Link>
                    <div className="text-xs text-stone-500">{reminder.vaccineName}</div>
                  </Td>
                  <Td>{formatDate(reminder.dueAt)}</Td>
                  <Td>{formatDateTime(reminder.scheduledFor)}</Td>
                  <Td>
                    <StatusBadge status={reminder.status} />
                    {reminder.skipReason && (
                      <div className="mt-1 text-xs text-stone-500">{reminder.skipReason}</div>
                    )}
                  </Td>
                  <Td>
                    {formatDateTime(reminder.sentAt)}
                    <div className="text-xs text-stone-500">
                      ცდები: {reminder.attemptCount}
                    </div>
                    {reminder.lastError && (
                      <div className="text-xs text-red-600">{reminder.lastError}</div>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
          <Pagination
            page={reminders.data.page}
            totalPages={reminders.data.totalPages}
            totalCount={reminders.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
