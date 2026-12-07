import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useNotify } from '../../hooks/useNotify'
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import {
  createVaccination,
  deleteVaccination,
  getPetReminders,
  getVaccinations,
  importVaccinationsFromAirs,
  updateVaccination,
} from '../../api/vaccinations'
import { getPet } from '../../api/pets'
import { getErrorMessage } from '../../api/client'
import {
  Alert,
  Button,
  Card,
  ConfirmDialog,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
  Textarea,
} from '../../components/ui'
import {
  EmptyState,
  Pagination,
  StatusBadge,
  TableWrapper,
  Td,
  Th,
  formatDate,
  formatDateTime,
} from '../../components/portal'
import { formatAge } from '../../components/public'
import type {
  CreateVaccinationRequest,
  VaccinationResponse,
  VaccinationType,
} from '../../types/api'

const emptyForm: CreateVaccinationRequest = {
  vaccineName: '',
  disease: '',
  manufacturer: '',
  manufacturerCountry: '',
  immunityYears: null,
  vaccinationType: 'Prophylactic',
  batchNumber: '',
  certificateNumber: '',
  vaccinatedAt: new Date().toISOString().slice(0, 10),
  veterinarianName: '',
  clinicName: '',
  notes: '',
}

export function PetVaccinationsPage() {
  const [toDelete, setToDelete] = useState<number | null>(null)
  const { t } = useTranslation()
  const { id } = useParams()
  const petId = Number(id)
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<VaccinationResponse | null>(null)
  const [form, setForm] = useState<CreateVaccinationRequest>(emptyForm)
  const [reminderPage, setReminderPage] = useState(1)
  const setMessage = useNotify()

  const petQuery = useQuery({
    queryKey: ['pet', petId],
    queryFn: () => getPet(petId),
    enabled: Number.isFinite(petId),
  })

  const vaccinations = useQuery({
    queryKey: ['pet', petId, 'vaccinations'],
    queryFn: () => getVaccinations(petId),
    enabled: Number.isFinite(petId),
  })

  const reminders = useQuery({
    queryKey: ['pet', petId, 'reminders', reminderPage],
    placeholderData: keepPreviousData,
    queryFn: () => getPetReminders(petId, reminderPage, 10),
    enabled: Number.isFinite(petId),
  })

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['pet', petId, 'vaccinations'] }),
      queryClient.invalidateQueries({ queryKey: ['pet', petId, 'reminders'] }),
      queryClient.invalidateQueries({ queryKey: ['vaccinations', 'due'] }),
      queryClient.invalidateQueries({ queryKey: ['reminders', 'my'] }),
    ])
  }

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = normalizeForm(form)
      return editing
        ? updateVaccination(petId, editing.id, payload)
        : createVaccination(petId, payload)
    },
    onSuccess: async () => {
      setMessage({
        tone: 'success',
        text: editing
          ? t('health.petVaccinations.messages.updated')
          : t('health.petVaccinations.messages.created'),
      })
      closeForm()
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const deleteMutation = useMutation({
    mutationFn: (vaccinationId: number) => deleteVaccination(petId, vaccinationId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: t('health.petVaccinations.messages.deleted') })
      setToDelete(null)
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  const importMutation = useMutation({
    mutationFn: () => importVaccinationsFromAirs(petId),
    onSuccess: async (result) => {
      setMessage({
        tone: 'success',
        text: t('health.petVaccinations.messages.imported', {
          imported: result.imported,
          skipped: result.skipped,
        }),
      })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  function update<K extends keyof CreateVaccinationRequest>(
    key: K,
    value: CreateVaccinationRequest[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  function startEdit(vaccination: VaccinationResponse) {
    setEditing(vaccination)
    setForm({
      vaccineName: vaccination.vaccineName,
      disease: vaccination.disease ?? '',
      manufacturer: vaccination.manufacturer ?? '',
      manufacturerCountry: vaccination.manufacturerCountry ?? '',
      immunityYears: vaccination.immunityYears,
      vaccinationType: vaccination.vaccinationType,
      batchNumber: vaccination.batchNumber ?? '',
      certificateNumber: vaccination.certificateNumber ?? '',
      vaccinatedAt: vaccination.vaccinatedAt.slice(0, 10),
      veterinarianName: vaccination.veterinarianName ?? '',
      clinicName: vaccination.clinicName ?? '',
      notes: vaccination.notes ?? '',
    })
    setShowForm(true)
  }

  function closeForm() {
    setEditing(null)
    setShowForm(false)
    setForm(emptyForm)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!form.vaccineName.trim()) {
      setMessage({ tone: 'danger', text: t('health.petVaccinations.validation.nameRequired') })
      return
    }
    if (!form.vaccinatedAt) {
      setMessage({ tone: 'danger', text: t('health.petVaccinations.validation.dateRequired') })
      return
    }
    saveMutation.mutate()
  }

  if (petQuery.isLoading) {
    return <Spinner label={t('health.petVaccinations.loadingPet')} />
  }

  if (petQuery.isError || !petQuery.data) {
    return (
      <Alert title={t('health.petVaccinations.petLoadError')}>
        <p>{getErrorMessage(petQuery.error)}</p>
      </Alert>
    )
  }

  const pet = petQuery.data

  return (
    <div>
      <PageHeader
        title={t('health.petVaccinations.title', { name: pet.name })}
        description={t('health.petVaccinations.description', {
          age: formatAge(pet.birthDate),
          microchip: pet.microchipNumber,
        })}
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/pets/${pet.id}`}
              className="inline-flex h-10.5 items-center rounded-control border border-line-strong bg-surface px-4.5 text-sm font-semibold text-fg hover:bg-surface-2"
            >
              {t('health.petVaccinations.profile')}
            </Link>
            <Button onClick={showForm ? closeForm : openCreate}>
              {showForm
                ? t('health.petVaccinations.closeForm')
                : t('health.petVaccinations.add')}
            </Button>
          </div>
        }
      />

      {showForm && (
        <Card className="mb-5">
          <h2 className="text-lg font-bold text-fg">
            {editing
              ? t('health.petVaccinations.form.editTitle')
              : t('health.petVaccinations.form.createTitle')}
          </h2>
          <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
            <Field label={t('health.petVaccinations.form.name')} htmlFor="vac-name">
              <Input
                id="vac-name"
                value={form.vaccineName}
                onChange={(event) => update('vaccineName', event.target.value)}
              />
            </Field>
            <Field label={t('health.petVaccinations.form.disease')} htmlFor="vac-disease">
              <Input
                id="vac-disease"
                value={form.disease ?? ''}
                onChange={(event) => update('disease', event.target.value)}
              />
            </Field>
            <Field
              label={t('health.petVaccinations.form.date')}
              htmlFor="vac-date"
              hint={t('health.petVaccinations.form.dateHint')}
            >
              <Input
                id="vac-date"
                type="date"
                value={form.vaccinatedAt}
                onChange={(event) => update('vaccinatedAt', event.target.value)}
              />
            </Field>
            <Field label={t('health.petVaccinations.form.immunity')} htmlFor="vac-immunity">
              <Select
                id="vac-immunity"
                value={form.immunityYears ?? ''}
                onChange={(event) =>
                  update('immunityYears', event.target.value ? Number(event.target.value) : null)
                }
              >
                <option value="">{t('health.petVaccinations.form.notSpecified')}</option>
                <option value="1">{t('health.petVaccinations.form.years1')}</option>
                <option value="2">{t('health.petVaccinations.form.years2')}</option>
                <option value="3">{t('health.petVaccinations.form.years3')}</option>
              </Select>
            </Field>
            <Field label={t('health.petVaccinations.form.type')} htmlFor="vac-type">
              <Select
                id="vac-type"
                value={form.vaccinationType ?? ''}
                onChange={(event) =>
                  update(
                    'vaccinationType',
                    (event.target.value || null) as VaccinationType | null,
                  )
                }
              >
                <option value="">{t('health.petVaccinations.form.notSpecified')}</option>
                <option value="Prophylactic">
                  {t('health.petVaccinations.form.typeProphylactic')}
                </option>
                <option value="Mandatory">
                  {t('health.petVaccinations.form.typeMandatory')}
                </option>
              </Select>
            </Field>
            <Field label={t('health.petVaccinations.form.manufacturer')} htmlFor="vac-manufacturer">
              <Input
                id="vac-manufacturer"
                value={form.manufacturer ?? ''}
                onChange={(event) => update('manufacturer', event.target.value)}
              />
            </Field>
            <Field label={t('health.petVaccinations.form.manufacturerCountry')} htmlFor="vac-country">
              <Input
                id="vac-country"
                value={form.manufacturerCountry ?? ''}
                onChange={(event) => update('manufacturerCountry', event.target.value)}
              />
            </Field>
            <Field label={t('health.petVaccinations.form.batch')} htmlFor="vac-batch">
              <Input
                id="vac-batch"
                value={form.batchNumber ?? ''}
                onChange={(event) => update('batchNumber', event.target.value)}
              />
            </Field>
            <Field label={t('health.petVaccinations.form.certificate')} htmlFor="vac-certificate">
              <Input
                id="vac-certificate"
                value={form.certificateNumber ?? ''}
                onChange={(event) => update('certificateNumber', event.target.value)}
              />
            </Field>
            <Field label={t('health.petVaccinations.form.veterinarian')} htmlFor="vac-vet">
              <Input
                id="vac-vet"
                value={form.veterinarianName ?? ''}
                onChange={(event) => update('veterinarianName', event.target.value)}
              />
            </Field>
            <Field label={t('health.petVaccinations.form.clinic')} htmlFor="vac-clinic">
              <Input
                id="vac-clinic"
                value={form.clinicName ?? ''}
                onChange={(event) => update('clinicName', event.target.value)}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label={t('health.petVaccinations.form.notes')} htmlFor="vac-notes">
                <Textarea
                  id="vac-notes"
                  rows={3}
                  value={form.notes ?? ''}
                  onChange={(event) => update('notes', event.target.value)}
                />
              </Field>
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" loading={saveMutation.isPending}>
                {editing
                  ? t('health.petVaccinations.form.save')
                  : t('health.petVaccinations.form.add')}
              </Button>
              <Button type="button" variant="ghost" onClick={closeForm}>
                {t('common.cancel')}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-fg">{t('health.petVaccinations.history.title')}</h2>
        <Button
          variant="secondary"
          loading={importMutation.isPending}
          onClick={() => importMutation.mutate()}
        >
          {t('health.petVaccinations.history.import')}
        </Button>
      </div>

      {vaccinations.isLoading && (
        <Spinner label={t('health.petVaccinations.history.loading')} />
      )}

      {vaccinations.isError && (
        <Alert title={t('health.petVaccinations.history.loadError')}>
          <p>{getErrorMessage(vaccinations.error)}</p>
        </Alert>
      )}

      {vaccinations.data && vaccinations.data.length === 0 && (
        <EmptyState title={t('health.petVaccinations.history.emptyTitle')}>
          {t('health.petVaccinations.history.emptyHint')}
        </EmptyState>
      )}

      {vaccinations.data && vaccinations.data.length > 0 && (
        <TableWrapper>
          <thead>
            <tr>
              <Th>{t('health.petVaccinations.history.table.vaccine')}</Th>
              <Th>{t('health.petVaccinations.history.table.dates')}</Th>
              <Th>{t('health.petVaccinations.history.table.status')}</Th>
              <Th>{t('health.petVaccinations.history.table.vetClinic')}</Th>
              <Th className="text-right">
                {t('health.petVaccinations.history.table.actions')}
              </Th>
            </tr>
          </thead>
          <tbody>
            {vaccinations.data.map((vaccination) => (
              <tr key={vaccination.id} className="hover:bg-surface-2">
                <Td>
                  <div className="font-semibold text-fg">{vaccination.vaccineName}</div>
                  <div className="text-xs text-fg-muted">
                    {vaccination.disease || '—'}
                    {vaccination.manufacturer ? ` · ${vaccination.manufacturer}` : ''}
                  </div>
                  {vaccination.airsVaccinationId && (
                    <div className="text-xs text-info">AIRS</div>
                  )}
                </Td>
                <Td>
                  <div>
                    {t('health.petVaccinations.history.done', {
                      date: formatDate(vaccination.vaccinatedAt),
                    })}
                  </div>
                  <div className="text-xs text-fg-muted">
                    {t('health.petVaccinations.history.next', {
                      date: formatDate(vaccination.nextDueAt),
                    })}
                  </div>
                </Td>
                <Td>
                  {vaccination.nextDueAt ? (
                    vaccination.isOverdue ? (
                      <span className="rounded-full bg-danger-bg px-2.5 py-1 text-xs font-semibold text-danger">
                        {t('status.Expired')}
                      </span>
                    ) : (
                      <span className="rounded-full bg-brand-subtle px-2.5 py-1 text-xs font-semibold text-brand-subtle-fg">
                        {t('health.petVaccinations.history.valid')}
                      </span>
                    )
                  ) : (
                    <span className="text-xs text-fg-muted">—</span>
                  )}
                  {vaccination.daysUntilDue !== null && (
                    <div className="mt-1 text-xs text-fg-muted">
                      {t('health.petVaccinations.history.days', {
                        count: vaccination.daysUntilDue,
                      })}
                    </div>
                  )}
                </Td>
                <Td>
                  <div>{vaccination.veterinarianName || '—'}</div>
                  <div className="text-xs text-fg-muted">{vaccination.clinicName || ''}</div>
                </Td>
                <Td className="text-right">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Button
                      variant="secondary"
                      className="px-3 py-1.5 text-xs"
                      onClick={() => startEdit(vaccination)}
                    >
                      {t('health.petVaccinations.history.actions.edit')}
                    </Button>
                    <Button
                      variant="danger"
                      className="px-3 py-1.5 text-xs"
                      loading={deleteMutation.isPending}
                      onClick={() => setToDelete(vaccination.id)}
                    >
                      {t('health.petVaccinations.history.actions.delete')}
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      )}

      <div className="mt-8">
        <h2 className="text-lg font-bold text-fg">
          {t('health.petVaccinations.reminders.title')}
        </h2>
        <p className="mt-1 text-sm text-fg-muted">
          {t('health.petVaccinations.reminders.hint')}
        </p>

        {reminders.isLoading && (
          <Spinner label={t('health.petVaccinations.reminders.loading')} />
        )}
        {reminders.isError && (
          <div className="mt-3">
            <Alert>{getErrorMessage(reminders.error)}</Alert>
          </div>
        )}

        {reminders.data && reminders.data.items.length === 0 && (
          <div className="mt-3">
            <EmptyState title={t('health.petVaccinations.reminders.emptyTitle')}>
              {t('health.petVaccinations.reminders.emptyHint')}
            </EmptyState>
          </div>
        )}

        {reminders.data && reminders.data.items.length > 0 && (
          <>
            <TableWrapper>
              <thead>
                <tr>
                  <Th>{t('health.petVaccinations.reminders.table.vaccine')}</Th>
                  <Th>{t('health.petVaccinations.reminders.table.due')}</Th>
                  <Th>{t('health.petVaccinations.reminders.table.scheduled')}</Th>
                  <Th>{t('health.petVaccinations.reminders.table.status')}</Th>
                  <Th>{t('health.petVaccinations.reminders.table.sent')}</Th>
                </tr>
              </thead>
              <tbody>
                {reminders.data.items.map((reminder) => (
                  <tr key={reminder.id}>
                    <Td>{reminder.vaccineName}</Td>
                    <Td>{formatDate(reminder.dueAt)}</Td>
                    <Td>{formatDateTime(reminder.scheduledFor)}</Td>
                    <Td>
                      <StatusBadge status={reminder.status} />
                    </Td>
                    <Td>
                      {formatDateTime(reminder.sentAt)}
                      {reminder.lastError && (
                        <div className="text-xs text-danger">{reminder.lastError}</div>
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
              onPageChange={setReminderPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete !== null && deleteMutation.mutate(toDelete)}
        title={t('health.petVaccinations.history.actions.delete')}
        description={t('health.petVaccinations.history.deleteConfirm')}
        confirmLabel={t('health.petVaccinations.history.actions.delete')}
        tone="danger"
        loading={deleteMutation.isPending}
      />
    </div>
  )
}

function normalizeForm(form: CreateVaccinationRequest): CreateVaccinationRequest {
  const trimOrNull = (value: string | null | undefined) => {
    const trimmed = value?.trim()
    return trimmed ? trimmed : null
  }

  return {
    vaccineName: form.vaccineName.trim(),
    disease: trimOrNull(form.disease),
    manufacturer: trimOrNull(form.manufacturer),
    manufacturerCountry: trimOrNull(form.manufacturerCountry),
    immunityYears: form.immunityYears ?? null,
    vaccinationType: form.vaccinationType ?? null,
    batchNumber: trimOrNull(form.batchNumber),
    certificateNumber: trimOrNull(form.certificateNumber),
    vaccinatedAt: form.vaccinatedAt,
    veterinarianName: trimOrNull(form.veterinarianName),
    clinicName: trimOrNull(form.clinicName),
    notes: trimOrNull(form.notes),
  }
}
