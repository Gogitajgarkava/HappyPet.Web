import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PawMark } from '../components/BrandMark'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '../auth/AuthContext'
import { getErrorMessage } from '../api/client'
import { updateUser } from '../api/users'
import type { UpdateUserRequest } from '../types/api'
import {
  Alert,
  Button,
  Card,
  ConfirmDialog,
  Field,
  Input,
  PageHeader,
} from '../components/ui'
import { formatDate } from '../components/ui/format'


export function ProfilePage() {
  const { t } = useTranslation()
  const { user, reloadUser, logout, logoutAll } = useAuth()
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false)

  const logoutAllMutation = useMutation({
    mutationFn: logoutAll,
    onSuccess: () => navigate('/login', { replace: true }),
    onError: () => setConfirmLogoutAll(false),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateUserRequest>({
    defaultValues: {
      firstName: '',
      lastName: '',
      phoneNumber: '',
      address: '',
    },
  })

  useEffect(() => {
    if (!user) return
    reset({
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      address: user.address ?? '',
    })
  }, [user, reset])

  const mutation = useMutation({
    mutationFn: (values: UpdateUserRequest) => updateUser(user!.id, values),
    onSuccess: async () => {
      await reloadUser()
      setSaved(true)
    },
  })

  if (!user) return null

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()

  return (
    <div>
      <PageHeader
        title={t('account.profile.title')}
        description={t('account.profile.description')}
        action={
          <Button variant="secondary" onClick={handleLogout}>
            {t('common.logout')}
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit">
          <div className="flex flex-col items-center text-center">
            <div className="grid size-24 place-items-center rounded-full bg-brand-subtle text-3xl font-bold text-brand-subtle-fg">
              {initials || <PawMark className="size-8" />}
            </div>
            <h2 className="mt-4 text-lg font-bold text-fg">
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-sm text-fg-muted">{user.email}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-surface-3 px-3 py-1 text-xs font-semibold text-fg-muted">
                {t(`role.${user.role}`)}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  user.isEmailVerified
                    ? 'bg-brand-subtle text-brand-subtle-fg'
                    : 'bg-warning-bg text-warning'
                }`}
              >
                {user.isEmailVerified
                  ? t('account.profile.emailVerified')
                  : t('account.profile.emailNotVerified')}
              </span>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">{t('account.profile.personalId')}</dt>
              <dd className="font-medium text-fg">{user.personalId}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">{t('account.profile.birthDate')}</dt>
              <dd className="text-right font-medium text-fg">{formatDate(user.birthDate)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">{t('account.profile.registered')}</dt>
              <dd className="text-right font-medium text-fg">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-line pt-5">
            <h3 className="text-sm font-bold text-fg">{t('account.profile.sessionsTitle')}</h3>
            <p className="mt-1 text-xs text-fg-muted">{t('account.profile.sessionsHint')}</p>
            {logoutAllMutation.isError && (
              <div className="mt-3">
                <Alert title={t('account.profile.logoutAllFailed')}>
                  {getErrorMessage(logoutAllMutation.error)}
                </Alert>
              </div>
            )}
            <Button
              variant="secondary"
              fullWidth
              className="mt-3"
              onClick={() => setConfirmLogoutAll(true)}
            >
              {t('account.profile.logoutAll')}
            </Button>
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-fg">{t('account.profile.editTitle')}</h2>
          <p className="mt-1 text-sm text-fg-muted">
            {t('account.profile.editHint')}
          </p>

          <form
            className="mt-5 space-y-4"
            onSubmit={handleSubmit(async (values) => {
              setSaved(false)
              await mutation.mutateAsync({
                ...values,
                address: values.address?.trim() || null,
              })
            })}
          >
            {saved && <Alert tone="success">{t('account.profile.updated')}</Alert>}
            {mutation.isError && <Alert title={t('account.profile.updateFailed')}>{getErrorMessage(mutation.error)}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('account.profile.firstName')} htmlFor="firstName" error={errors.firstName?.message}>
                <Input id="firstName" {...register('firstName', { required: t('account.profile.requiredField') })} />
              </Field>
              <Field label={t('account.profile.lastName')} htmlFor="lastName" error={errors.lastName?.message}>
                <Input id="lastName" {...register('lastName', { required: t('account.profile.requiredField') })} />
              </Field>
            </div>

            <Field label={t('account.profile.phone')} htmlFor="phoneNumber" error={errors.phoneNumber?.message}>
              <Input
                id="phoneNumber"
                type="tel"
                {...register('phoneNumber', {
                  required: t('account.profile.requiredField'),
                  pattern: { value: /^\+9955\d{8}$/, message: t('validation.phoneFormat') },
                })}
              />
            </Field>

            <Field label={t('account.profile.address')} htmlFor="address" error={errors.address?.message}>
              <Input id="address" {...register('address')} />
            </Field>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button type="submit" loading={mutation.isPending} disabled={!isDirty}>
                {t('common.save')}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={!isDirty || mutation.isPending}
                onClick={() =>
                  reset({
                    firstName: user.firstName,
                    lastName: user.lastName,
                    phoneNumber: user.phoneNumber,
                    address: user.address ?? '',
                  })
                }
              >
                {t('common.cancel')}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmLogoutAll}
        onClose={() => setConfirmLogoutAll(false)}
        onConfirm={() => logoutAllMutation.mutate()}
        title={t('account.profile.logoutAll')}
        description={t('account.profile.logoutAllConfirm')}
        confirmLabel={t('account.profile.logoutAll')}
        tone="danger"
        loading={logoutAllMutation.isPending}
      />
    </div>
  )
}
