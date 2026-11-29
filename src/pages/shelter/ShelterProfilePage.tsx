import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMyShelterProfile, upsertMyShelterProfile } from '../../api/shelter'
import { ApiError, getErrorMessage } from '../../api/client'
import {
  Alert,
  Badge,
  Button,
  Card,
  ErrorState,
  Field,
  Input,
  PageHeader,
  Spinner,
  Textarea,
  useToast,
} from '../../components/ui'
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
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [form, setForm] = useState<UpdateShelterProfileRequest>(emptyForm)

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
      toast.success(t('portal.profile.saved'))
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['shelter', 'profile'] }),
        queryClient.invalidateQueries({ queryKey: ['shelter', 'dashboard'] }),
      ])
    },
    onError: (error) => toast.error(getErrorMessage(error)),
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
      toast.error(t('portal.profile.requiredFields'))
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

  if (query.isLoading) return <Spinner label={t('portal.profile.loading')} />

  if (query.isError && !notFound) {
    return (
      <ErrorState
        title={t('portal.profile.loadErrorTitle')}
        message={getErrorMessage(query.error)}
        action={
          <Button variant="secondary" size="sm" onClick={() => void query.refetch()}>
            {t('common.retry')}
          </Button>
        }
      />
    )
  }

  return (
    <div>
      <PageHeader
        title={t('portal.profile.title')}
        description={t('portal.profile.description')}
      />

      {notFound && (
        <div className="mb-4">
          <Alert tone="info" title={t('portal.profile.notFoundTitle')}>
            {t('portal.profile.notFoundText')}
          </Alert>
        </div>
      )}

      {query.data && (
        <div className="mb-4 rounded-2xl border border-line bg-surface p-4 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-fg">{t('portal.profile.verificationStatus')}</span>
            <Badge tone={query.data.isVerified ? 'success' : 'warning'}>
              {query.data.isVerified ? t('portal.common.verified') : t('status.Pending')}
            </Badge>
            <span className="text-fg-muted">
              {t('portal.profile.idAndUser', { id: query.data.id, userId: query.data.userId })}
            </span>
          </div>
        </div>
      )}

      <Card>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <div className="sm:col-span-2">
            <Field label={t('portal.profile.organizationNameLabel')} htmlFor="organizationName">
              <Input
                id="organizationName"
                value={form.organizationName}
                onChange={(event) => update('organizationName', event.target.value)}
                required
              />
            </Field>
          </div>
          <Field label={t('portal.profile.registrationNumber')} htmlFor="registrationNumber">
            <Input
              id="registrationNumber"
              value={form.registrationNumber ?? ''}
              onChange={(event) => update('registrationNumber', event.target.value)}
            />
          </Field>
          <Field label={t('portal.common.cityRequiredLabel')} htmlFor="city">
            <Input
              id="city"
              value={form.city}
              onChange={(event) => update('city', event.target.value)}
              required
            />
          </Field>
          <Field label={t('portal.profile.address')} htmlFor="address">
            <Input
              id="address"
              value={form.address ?? ''}
              onChange={(event) => update('address', event.target.value)}
            />
          </Field>
          <Field label={t('portal.profile.phoneRequired')} htmlFor="phoneNumber">
            <Input
              id="phoneNumber"
              value={form.phoneNumber}
              onChange={(event) => update('phoneNumber', event.target.value)}
              required
            />
          </Field>
          <Field label={t('common.email')} htmlFor="email">
            <Input
              id="email"
              type="email"
              value={form.email ?? ''}
              onChange={(event) => update('email', event.target.value)}
            />
          </Field>
          <Field label={t('portal.profile.website')} htmlFor="website">
            <Input
              id="website"
              type="url"
              placeholder="https://"
              value={form.website ?? ''}
              onChange={(event) => update('website', event.target.value)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label={t('portal.common.description')} htmlFor="description">
              <Textarea
                id="description"
                rows={4}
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
            {t('portal.profile.acceptingApplications')}
          </label>

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" loading={mutation.isPending}>
              {t('common.save')}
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
                }}
              >
                {t('portal.profile.resetChanges')}
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  )
}
