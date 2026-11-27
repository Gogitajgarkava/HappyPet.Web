import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMyShelterProfile, upsertMyShelterProfile } from '../../api/shelter'
import { ApiError, getErrorMessage } from '../../api/client'
import { Alert, Button, Card, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import type { UpdateShelterProfileRequest } from '../../types/api'

const emptyForm: UpdateShelterProfileRequest = {
  organizationName: '',
  registrationNumber: '',
  description: '',
  city: '',
  address: '',
  phoneNumber: '',
  email: '',
  website: '',
  isAcceptingApplications: true,
}

export function ShelterProfilePage() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<UpdateShelterProfileRequest>(emptyForm)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)

  const query = useQuery({
    queryKey: ['shelter', 'profile'],
    queryFn: getMyShelterProfile,
    retry: false,
  })

  useEffect(() => {
    if (!query.data) return
    setForm({
      organizationName: query.data.organizationName,
      registrationNumber: query.data.registrationNumber ?? '',
      description: query.data.description ?? '',
      city: query.data.city,
      address: query.data.address ?? '',
      phoneNumber: query.data.phoneNumber,
      email: query.data.email ?? '',
      website: query.data.website ?? '',
      isAcceptingApplications: query.data.isAcceptingApplications,
    })
  }, [query.data])

  const mutation = useMutation({
    mutationFn: upsertMyShelterProfile,
    onSuccess: async () => {
      setMessage({ tone: 'success', text: 'პროფილი შენახულია.' })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['shelter', 'profile'] }),
        queryClient.invalidateQueries({ queryKey: ['shelter', 'dashboard'] }),
      ])
    },
    onError: (error) => setMessage({ tone: 'danger', text: getErrorMessage(error) }),
  })

  function update<K extends keyof UpdateShelterProfileRequest>(
    key: K,
    value: UpdateShelterProfileRequest[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!form.organizationName.trim() || !form.city.trim() || !form.phoneNumber.trim()) {
      setMessage({
        tone: 'danger',
        text: 'ორგანიზაციის სახელი, ქალაქი და ტელეფონი სავალდებულოა.',
      })
      return
    }

    mutation.mutate({
      ...form,
      organizationName: form.organizationName.trim(),
      city: form.city.trim(),
      phoneNumber: form.phoneNumber.trim(),
      registrationNumber: form.registrationNumber?.trim() || null,
      description: form.description?.trim() || null,
      address: form.address?.trim() || null,
      email: form.email?.trim() || null,
      website: form.website?.trim() || null,
    })
  }

  const notFound = query.isError && query.error instanceof ApiError && query.error.status === 404

  if (query.isLoading) return <Spinner label="პროფილი იტვირთება…" />

  if (query.isError && !notFound) {
    return (
      <Alert title="პროფილი ვერ ჩაიტვირთა">
        <p>{getErrorMessage(query.error)}</p>
        <Button variant="secondary" className="mt-3" onClick={() => void query.refetch()}>
          ხელახლა ცდა
        </Button>
      </Alert>
    )
  }

  return (
    <div>
      <PageHeader
        title="თავშესაფრის პროფილი"
        description="ეს ინფორმაცია ჩანს საჯარო გვერდზე და ადმინისტრატორის ვერიფიკაციისთვის."
      />

      {notFound && (
        <div className="mb-4">
          <Alert tone="info" title="პროფილი ჯერ არ არის შექმნილი">
            შეავსე ფორმა და შეინახე — პროფილი ავტომატურად შეიქმნება.
          </Alert>
        </div>
      )}

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      {query.data && (
        <div className="mb-4 rounded-2xl border border-line bg-surface p-4 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-fg">ვერიფიკაციის სტატუსი:</span>
            <span
              className={
                query.data.isVerified
                  ? 'rounded-full bg-brand-subtle px-2.5 py-1 text-xs font-semibold text-brand-subtle-fg'
                  : 'rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning'
              }
            >
              {query.data.isVerified ? 'ვერიფიცირებული' : 'მოლოდინში'}
            </span>
            <span className="text-fg-muted">
              ID {query.data.id} · მომხმარებელი #{query.data.userId}
            </span>
          </div>
        </div>
      )}

      <Card>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <div className="sm:col-span-2">
            <Field label="ორგანიზაციის სახელი *" htmlFor="organizationName">
              <input
                id="organizationName"
                className={inputClass}
                value={form.organizationName}
                onChange={(event) => update('organizationName', event.target.value)}
                required
              />
            </Field>
          </div>
          <Field label="საიდენტიფიკაციო ნომერი" htmlFor="registrationNumber">
            <input
              id="registrationNumber"
              className={inputClass}
              value={form.registrationNumber ?? ''}
              onChange={(event) => update('registrationNumber', event.target.value)}
            />
          </Field>
          <Field label="ქალაქი *" htmlFor="city">
            <input
              id="city"
              className={inputClass}
              value={form.city}
              onChange={(event) => update('city', event.target.value)}
              required
            />
          </Field>
          <Field label="მისამართი" htmlFor="address">
            <input
              id="address"
              className={inputClass}
              value={form.address ?? ''}
              onChange={(event) => update('address', event.target.value)}
            />
          </Field>
          <Field label="ტელეფონი *" htmlFor="phoneNumber">
            <input
              id="phoneNumber"
              className={inputClass}
              value={form.phoneNumber}
              onChange={(event) => update('phoneNumber', event.target.value)}
              required
            />
          </Field>
          <Field label="ელფოსტა" htmlFor="email">
            <input
              id="email"
              type="email"
              className={inputClass}
              value={form.email ?? ''}
              onChange={(event) => update('email', event.target.value)}
            />
          </Field>
          <Field label="ვებსაიტი" htmlFor="website">
            <input
              id="website"
              type="url"
              className={inputClass}
              placeholder="https://"
              value={form.website ?? ''}
              onChange={(event) => update('website', event.target.value)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="აღწერა" htmlFor="description">
              <textarea
                id="description"
                className={`${inputClass} min-h-28`}
                value={form.description ?? ''}
                onChange={(event) => update('description', event.target.value)}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-fg-muted sm:col-span-2">
            <input
              type="checkbox"
              className="size-4 rounded border-line-strong text-brand focus:ring-brand"
              checked={Boolean(form.isAcceptingApplications)}
              onChange={(event) => update('isAcceptingApplications', event.target.checked)}
            />
            ახლა ვიღებ ადოპციის განაცხადებს
          </label>

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" loading={mutation.isPending}>
              შენახვა
            </Button>
            {query.data && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setForm({
                    organizationName: query.data.organizationName,
                    registrationNumber: query.data.registrationNumber ?? '',
                    description: query.data.description ?? '',
                    city: query.data.city,
                    address: query.data.address ?? '',
                    phoneNumber: query.data.phoneNumber,
                    email: query.data.email ?? '',
                    website: query.data.website ?? '',
                    isAcceptingApplications: query.data.isAcceptingApplications,
                  })
                  setMessage(null)
                }}
              >
                ცვლილებების გაუქმება
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  )
}
