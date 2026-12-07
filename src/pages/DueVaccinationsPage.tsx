import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { getDueVaccinations } from '../api/vaccinations'
import { getErrorMessage } from '../api/client'
import {
  Alert,
  Button,
  Field,
  PageHeader,
  Select,
  Spinner,
} from '../components/ui'
import { EmptyState, TableWrapper, Td, Th, formatDate } from '../components/portal'

export function DueVaccinationsPage() {
  const { t } = useTranslation()
  const [daysAhead, setDaysAhead] = useState(30)

  const due = useQuery({
    queryKey: ['vaccinations', 'due', daysAhead],
    placeholderData: keepPreviousData,
    queryFn: () => getDueVaccinations(daysAhead),
  })

  return (
    <div>
      <PageHeader
        title={t('health.dueVaccinations.title')}
        description={t('health.dueVaccinations.description')}
        action={
          <Link
            to="/reminders"
            className="inline-flex h-10.5 items-center rounded-control border border-line-strong bg-surface px-4.5 text-sm font-semibold text-fg hover:bg-surface-2"
          >
            {t('nav.reminders')}
          </Link>
        }
      />

      <div className="mb-4 max-w-xs">
        <Field label={t('health.dueVaccinations.period')} htmlFor="due-days">
          <Select
            id="due-days"
            value={daysAhead}
            onChange={(event) => setDaysAhead(Number(event.target.value))}
          >
            <option value={7}>
              {t('health.dueVaccinations.periodDays', { count: 7 })}
            </option>
            <option value={30}>
              {t('health.dueVaccinations.periodDays', { count: 30 })}
            </option>
            <option value={90}>
              {t('health.dueVaccinations.periodDays', { count: 90 })}
            </option>
          </Select>
        </Field>
      </div>

      {due.isLoading && <Spinner label={t('health.dueVaccinations.loading')} />}

      {due.isError && (
        <Alert title={t('health.dueVaccinations.loadError')}>
          <p>{getErrorMessage(due.error)}</p>
          <Button variant="secondary" className="mt-3" onClick={() => void due.refetch()}>
            {t('common.retry')}
          </Button>
        </Alert>
      )}

      {due.data && due.data.length === 0 && (
        <EmptyState title={t('health.dueVaccinations.emptyTitle')}>
          {t('health.dueVaccinations.emptyHint')}
        </EmptyState>
      )}

      {due.data && due.data.length > 0 && (
        <TableWrapper>
          <thead>
            <tr>
              <Th>{t('health.dueVaccinations.table.pet')}</Th>
              <Th>{t('health.dueVaccinations.table.vaccine')}</Th>
              <Th>{t('health.dueVaccinations.table.due')}</Th>
              <Th>{t('health.dueVaccinations.table.remaining')}</Th>
              <Th className="text-right">{t('health.dueVaccinations.table.actions')}</Th>
            </tr>
          </thead>
          <tbody>
            {due.data.map((vaccination) => (
              <tr key={vaccination.id} className="hover:bg-surface-2">
                <Td>
                  <div className="font-semibold text-fg">{vaccination.petName}</div>
                  <div className="text-xs text-fg-muted">#{vaccination.petId}</div>
                </Td>
                <Td>
                  <div>{vaccination.vaccineName}</div>
                  <div className="text-xs text-fg-muted">{vaccination.disease || ''}</div>
                </Td>
                <Td>{formatDate(vaccination.nextDueAt)}</Td>
                <Td>
                  {vaccination.isOverdue ? (
                    <span className="rounded-full bg-danger-bg px-2.5 py-1 text-xs font-semibold text-danger">
                      {t('health.dueVaccinations.overdueDays', {
                        count: Math.abs(vaccination.daysUntilDue ?? 0),
                      })}
                    </span>
                  ) : (
                    <span className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning">
                      {t('health.dueVaccinations.days', {
                        count: vaccination.daysUntilDue ?? 0,
                      })}
                    </span>
                  )}
                </Td>
                <Td className="text-right">
                  <Link
                    to={`/pets/${vaccination.petId}/vaccinations`}
                    className="rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-fg-muted hover:bg-surface-2"
                  >
                    {t('health.dueVaccinations.vaccinations')}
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
