import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
import { Alert, Button, Card, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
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
  const { id } = useParams()
  const petId = Number(id)
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<VaccinationResponse | null>(null)
  const [form, setForm] = useState<CreateVaccinationRequest>(emptyForm)
  const [reminderPage, setReminderPage] = useState(1)
  const [message, setMessage] = useState<{ tone: 'success' | 'error' | 'info'; text: string } | null>(
    null,
  )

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
        text: editing ? 'ვაქცინაციის ჩანაწერი განახლდა.' : 'ვაქცინაციის ჩანაწერი დაემატა.',
      })
      closeForm()
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const deleteMutation = useMutation({
    mutationFn: (vaccinationId: number) => deleteVaccination(petId, vaccinationId),
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'ჩანაწერი წაიშალა.' })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
  })

  const importMutation = useMutation({
    mutationFn: () => importVaccinationsFromAirs(petId),
    onSuccess: async (result) => {
      setMessage({
        tone: 'success',
        text: `AIRS-იდან იმპორტირდა ${result.imported}, გამოტოვდა ${result.skipped} ჩანაწერი.`,
      })
      await refresh()
    },
    onError: (error) => setMessage({ tone: 'error', text: getErrorMessage(error) }),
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
      setMessage({ tone: 'error', text: 'ვაქცინის დასახელება სავალდებულოა.' })
      return
    }
    if (!form.vaccinatedAt) {
      setMessage({ tone: 'error', text: 'ვაქცინაციის თარიღი სავალდებულოა.' })
      return
    }
    saveMutation.mutate()
  }

  if (petQuery.isLoading) return <Spinner label="ცხოველი იტვირთება…" />

  if (petQuery.isError || !petQuery.data) {
    return (
      <Alert title="ცხოველი ვერ ჩაიტვირთა">
        <p>{getErrorMessage(petQuery.error)}</p>
      </Alert>
    )
  }

  const pet = petQuery.data

  return (
    <div>
      <PageHeader
        title={`${pet.name} · ვაქცინაცია`}
        description={`${formatAge(pet.birthDate)} · მიკროჩიპი ${pet.microchipNumber}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/pets/${pet.id}`}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
            >
              პროფილი
            </Link>
            <Button onClick={showForm ? closeForm : openCreate}>
              {showForm ? 'ფორმის დახურვა' : '+ ვაქცინაცია'}
            </Button>
          </div>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      {showForm && (
        <Card className="mb-5">
          <h2 className="text-lg font-bold text-stone-900">
            {editing ? 'ვაქცინაციის რედაქტირება' : 'ახალი ვაქცინაცია'}
          </h2>
          <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
            <Field label="ვაქცინის დასახელება *" htmlFor="vac-name">
              <input
                id="vac-name"
                className={inputClass}
                value={form.vaccineName}
                onChange={(event) => update('vaccineName', event.target.value)}
              />
            </Field>
            <Field label="დაავადება" htmlFor="vac-disease">
              <input
                id="vac-disease"
                className={inputClass}
                value={form.disease ?? ''}
                onChange={(event) => update('disease', event.target.value)}
              />
            </Field>
            <Field
              label="ვაქცინაციის თარიღი *"
              htmlFor="vac-date"
              hint="არაუმეტეს 1 წლის წინ"
            >
              <input
                id="vac-date"
                type="date"
                className={inputClass}
                value={form.vaccinatedAt}
                onChange={(event) => update('vaccinatedAt', event.target.value)}
              />
            </Field>
            <Field label="იმუნიტეტი (წელი)" htmlFor="vac-immunity">
              <select
                id="vac-immunity"
                className={inputClass}
                value={form.immunityYears ?? ''}
                onChange={(event) =>
                  update('immunityYears', event.target.value ? Number(event.target.value) : null)
                }
              >
                <option value="">არ არის მითითებული</option>
                <option value="1">1 წელი</option>
                <option value="2">2 წელი</option>
                <option value="3">3 წელი</option>
              </select>
            </Field>
            <Field label="ვაქცინაციის ტიპი" htmlFor="vac-type">
              <select
                id="vac-type"
                className={inputClass}
                value={form.vaccinationType ?? ''}
                onChange={(event) =>
                  update(
                    'vaccinationType',
                    (event.target.value || null) as VaccinationType | null,
                  )
                }
              >
                <option value="">არ არის მითითებული</option>
                <option value="Prophylactic">პროფილაქტიკური</option>
                <option value="Mandatory">სავალდებულო</option>
              </select>
            </Field>
            <Field label="მწარმოებელი" htmlFor="vac-manufacturer">
              <input
                id="vac-manufacturer"
                className={inputClass}
                value={form.manufacturer ?? ''}
                onChange={(event) => update('manufacturer', event.target.value)}
              />
            </Field>
            <Field label="მწარმოებლის ქვეყანა" htmlFor="vac-country">
              <input
                id="vac-country"
                className={inputClass}
                value={form.manufacturerCountry ?? ''}
                onChange={(event) => update('manufacturerCountry', event.target.value)}
              />
            </Field>
            <Field label="სერიის ნომერი" htmlFor="vac-batch">
              <input
                id="vac-batch"
                className={inputClass}
                value={form.batchNumber ?? ''}
                onChange={(event) => update('batchNumber', event.target.value)}
              />
            </Field>
            <Field label="სერტიფიკატის ნომერი" htmlFor="vac-certificate">
              <input
                id="vac-certificate"
                className={inputClass}
                value={form.certificateNumber ?? ''}
                onChange={(event) => update('certificateNumber', event.target.value)}
              />
            </Field>
            <Field label="ვეტერინარი" htmlFor="vac-vet">
              <input
                id="vac-vet"
                className={inputClass}
                value={form.veterinarianName ?? ''}
                onChange={(event) => update('veterinarianName', event.target.value)}
              />
            </Field>
            <Field label="კლინიკა" htmlFor="vac-clinic">
              <input
                id="vac-clinic"
                className={inputClass}
                value={form.clinicName ?? ''}
                onChange={(event) => update('clinicName', event.target.value)}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="შენიშვნა" htmlFor="vac-notes">
                <textarea
                  id="vac-notes"
                  className={`${inputClass} min-h-20`}
                  value={form.notes ?? ''}
                  onChange={(event) => update('notes', event.target.value)}
                />
              </Field>
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" loading={saveMutation.isPending}>
                {editing ? 'შენახვა' : 'დამატება'}
              </Button>
              <Button type="button" variant="ghost" onClick={closeForm}>
                გაუქმება
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-stone-900">ვაქცინაციის ისტორია</h2>
        <Button
          variant="secondary"
          loading={importMutation.isPending}
          onClick={() => importMutation.mutate()}
        >
          AIRS-იდან იმპორტი
        </Button>
      </div>

      {vaccinations.isLoading && <Spinner label="ვაქცინაციები იტვირთება…" />}

      {vaccinations.isError && (
        <Alert title="ვაქცინაციები ვერ ჩაიტვირთა">
          <p>{getErrorMessage(vaccinations.error)}</p>
        </Alert>
      )}

      {vaccinations.data && vaccinations.data.length === 0 && (
        <EmptyState title="ვაქცინაციის ჩანაწერები არ არის">
          დაამატე პირველი ჩანაწერი ან გამოიყენე AIRS-იდან იმპორტი.
        </EmptyState>
      )}

      {vaccinations.data && vaccinations.data.length > 0 && (
        <TableWrapper>
          <thead>
            <tr>
              <Th>ვაქცინა</Th>
              <Th>თარიღები</Th>
              <Th>სტატუსი</Th>
              <Th>ვეტერინარი / კლინიკა</Th>
              <Th className="text-right">მოქმედება</Th>
            </tr>
          </thead>
          <tbody>
            {vaccinations.data.map((vaccination) => (
              <tr key={vaccination.id} className="hover:bg-stone-50/70">
                <Td>
                  <div className="font-semibold text-stone-900">{vaccination.vaccineName}</div>
                  <div className="text-xs text-stone-500">
                    {vaccination.disease || '—'}
                    {vaccination.manufacturer ? ` · ${vaccination.manufacturer}` : ''}
                  </div>
                  {vaccination.airsVaccinationId && (
                    <div className="text-xs text-sky-700">AIRS</div>
                  )}
                </Td>
                <Td>
                  <div>გაკეთდა: {formatDate(vaccination.vaccinatedAt)}</div>
                  <div className="text-xs text-stone-500">
                    შემდეგი: {formatDate(vaccination.nextDueAt)}
                  </div>
                </Td>
                <Td>
                  {vaccination.nextDueAt ? (
                    vaccination.isOverdue ? (
                      <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800">
                        ვადაგასული
                      </span>
                    ) : (
                      <span className="rounded-full bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-800">
                        მოქმედი
                      </span>
                    )
                  ) : (
                    <span className="text-xs text-stone-500">—</span>
                  )}
                  {vaccination.daysUntilDue !== null && (
                    <div className="mt-1 text-xs text-stone-500">
                      {vaccination.daysUntilDue} დღე
                    </div>
                  )}
                </Td>
                <Td>
                  <div>{vaccination.veterinarianName || '—'}</div>
                  <div className="text-xs text-stone-500">{vaccination.clinicName || ''}</div>
                </Td>
                <Td className="text-right">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Button
                      variant="secondary"
                      className="px-3 py-1.5 text-xs"
                      onClick={() => startEdit(vaccination)}
                    >
                      რედაქტირება
                    </Button>
                    <Button
                      variant="danger"
                      className="px-3 py-1.5 text-xs"
                      loading={deleteMutation.isPending}
                      onClick={() => {
                        if (window.confirm('ვაქცინაციის ჩანაწერი წაიშლება. გავაგრძელოთ?')) {
                          deleteMutation.mutate(vaccination.id)
                        }
                      }}
                    >
                      წაშლა
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      )}

      <div className="mt-8">
        <h2 className="text-lg font-bold text-stone-900">შეხსენებები</h2>
        <p className="mt-1 text-sm text-stone-600">
          ვაქცინაციის ვადებზე ავტომატურად შექმნილი ელ-ფოსტის შეხსენებები.
        </p>

        {reminders.isLoading && <Spinner label="შეხსენებები იტვირთება…" />}
        {reminders.isError && (
          <div className="mt-3">
            <Alert>{getErrorMessage(reminders.error)}</Alert>
          </div>
        )}

        {reminders.data && reminders.data.items.length === 0 && (
          <div className="mt-3">
            <EmptyState title="შეხსენებები არ არის">
              ჩანაწერის დამატებისას შეხსენებები ავტომატურად შეიქმნება, თუ ვადა მომავალშია.
            </EmptyState>
          </div>
        )}

        {reminders.data && reminders.data.items.length > 0 && (
          <>
            <TableWrapper>
              <thead>
                <tr>
                  <Th>ვაქცინა</Th>
                  <Th>ვადა</Th>
                  <Th>დაგეგმილი</Th>
                  <Th>სტატუსი</Th>
                  <Th>გაგზავნა</Th>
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
              onPageChange={setReminderPage}
            />
          </>
        )}
      </div>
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
