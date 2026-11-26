import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getDueVaccinations } from '../api/vaccinations'
import { getErrorMessage } from '../api/client'
import { Alert, Button, Field, PageHeader, Spinner, inputClass } from '../components/ui'
import { EmptyState, TableWrapper, Td, Th, formatDate } from '../components/portal'

export function DueVaccinationsPage() {
  const [daysAhead, setDaysAhead] = useState(30)

  const due = useQuery({
    queryKey: ['vaccinations', 'due', daysAhead],
    queryFn: () => getDueVaccinations(daysAhead),
  })

  return (
    <div>
      <PageHeader
        title="მოახლოებული ვაქცინაციები"
        description="შენი ცხოველების ვაქცინაციები, რომელთა ვადაც უახლოეს პერიოდში იწურება."
        action={
          <Link
            to="/reminders"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            შეხსენებები
          </Link>
        }
      />

      <div className="mb-4 max-w-xs">
        <Field label="პერიოდი" htmlFor="due-days">
          <select
            id="due-days"
            className={inputClass}
            value={daysAhead}
            onChange={(event) => setDaysAhead(Number(event.target.value))}
          >
            <option value={7}>უახლოესი 7 დღე</option>
            <option value={30}>უახლოესი 30 დღე</option>
            <option value={90}>უახლოესი 90 დღე</option>
          </select>
        </Field>
      </div>

      {due.isLoading && <Spinner label="ვაქცინაციები იტვირთება…" />}

      {due.isError && (
        <Alert title="მონაცემები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(due.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void due.refetch()}>
            ხელახლა ცდა
          </Button>
        </Alert>
      )}

      {due.data && due.data.length === 0 && (
        <EmptyState title="მოახლოებული ვაქცინაციები არ არის">
          ამ პერიოდში ვაქცინაციის ვადა არცერთ ცხოველს არ ეწურება.
        </EmptyState>
      )}

      {due.data && due.data.length > 0 && (
        <TableWrapper>
          <thead>
            <tr>
              <Th>ცხოველი</Th>
              <Th>ვაქცინა</Th>
              <Th>ვადა</Th>
              <Th>დარჩენილი დღეები</Th>
              <Th className="text-right">მოქმედება</Th>
            </tr>
          </thead>
          <tbody>
            {due.data.map((vaccination) => (
              <tr key={vaccination.id} className="hover:bg-stone-50/70">
                <Td>
                  <div className="font-semibold text-stone-900">{vaccination.petName}</div>
                  <div className="text-xs text-stone-500">#{vaccination.petId}</div>
                </Td>
                <Td>
                  <div>{vaccination.vaccineName}</div>
                  <div className="text-xs text-stone-500">{vaccination.disease || ''}</div>
                </Td>
                <Td>{formatDate(vaccination.nextDueAt)}</Td>
                <Td>
                  {vaccination.isOverdue ? (
                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800">
                      ვადაგასული {Math.abs(vaccination.daysUntilDue ?? 0)} დღით
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                      {vaccination.daysUntilDue} დღე
                    </span>
                  )}
                </Td>
                <Td className="text-right">
                  <Link
                    to={`/pets/${vaccination.petId}/vaccinations`}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                  >
                    ვაქცინაციები
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      )}
    </div>
  )
}
