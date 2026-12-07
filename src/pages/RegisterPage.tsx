import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext'
import { ApiError, getErrorMessage } from '../api/client'
import { Alert, Button, Field, Input } from '../components/ui'
import { AuthShell, AuthLink } from '../components/AuthShell'
import { LogoMark } from '../components/BrandMark'

/**
 * Built from `t` rather than declared at module scope, so the validation
 * messages follow the active language instead of being frozen in Georgian.
 */
function makeRegisterSchema(t: TFunction) {
  return z
    .object({
      personalId: z.string().regex(/^\d{11}$/, t('validation.personalId11')),
      firstName: z.string().trim().min(2, t('validation.min2')).max(50, t('validation.max50')),
      lastName: z.string().trim().min(2, t('validation.min2')).max(50, t('validation.max50')),
      birthDate: z
        .string()
        .min(1, t('validation.birthRequired'))
        .refine((value) => !Number.isNaN(Date.parse(value)), t('validation.birthInvalid'))
        .refine((value) => new Date(value) <= new Date(), t('validation.birthFuture')),
      email: z.string().trim().email(t('validation.emailInvalid')),
      phoneNumber: z
        .string()
        .trim()
        .regex(/^\+9955\d{8}$/, t('validation.phoneFormat')),
      password: z.string().min(6, t('validation.passwordMin6')),
      confirmPassword: z.string().min(1, t('validation.confirmRequired')),
      address: z.string().max(200, t('validation.max200')).optional(),
    })
    .refine((values) => values.password === values.confirmPassword, {
      path: ['confirmPassword'],
      message: t('validation.passwordMismatch'),
    })
}

type RegisterForm = z.infer<ReturnType<typeof makeRegisterSchema>>

const KNOWN_FIELDS = new Set<keyof RegisterForm>([
  'personalId',
  'firstName',
  'lastName',
  'birthDate',
  'email',
  'phoneNumber',
  'password',
  'confirmPassword',
  'address',
])

export function RegisterPage() {
  const { t } = useTranslation()
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const schema = useMemo(() => makeRegisterSchema(t), [t])

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      personalId: '',
      firstName: '',
      lastName: '',
      birthDate: '',
      email: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
      address: '',
    },
  })

  async function onSubmit(values: RegisterForm) {
    setPending(true)
    setServerError(null)
    try {
      await registerUser({
        personalId: values.personalId,
        firstName: values.firstName,
        lastName: values.lastName,
        birthDate: new Date(values.birthDate).toISOString(),
        email: values.email,
        phoneNumber: values.phoneNumber,
        password: values.password,
        address: values.address?.trim() || null,
      })
      navigate(`/verify-email?email=${encodeURIComponent(values.email)}`, { replace: true })
    } catch (error) {
      // Map the API's per-field errors onto the form where we can; fall back
      // to a banner when none of them match a field we render.
      if (error instanceof ApiError && error.fieldErrors) {
        let mapped = false
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          const key = (field.charAt(0).toLowerCase() + field.slice(1)) as keyof RegisterForm
          if (KNOWN_FIELDS.has(key) && messages.length > 0) {
            setError(key, { message: messages[0] })
            mapped = true
          }
        }
        if (!mapped) setServerError(getErrorMessage(error))
      } else {
        setServerError(getErrorMessage(error))
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthShell
      width="lg"
      icon={<LogoMark className="mx-0 size-14" />}
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSubtitle')}
      footer={
        <>
          {t('auth.haveAccount')} <AuthLink to="/login">{t('auth.loginTitle')}</AuthLink>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <Alert tone="danger" title={t('auth.registerFailed')}>
            {serverError}
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('auth.firstName')} htmlFor="firstName" error={errors.firstName?.message} required>
            <Input id="firstName" autoComplete="given-name" {...register('firstName')} />
          </Field>
          <Field label={t('auth.lastName')} htmlFor="lastName" error={errors.lastName?.message} required>
            <Input id="lastName" autoComplete="family-name" {...register('lastName')} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t('auth.personalId')}
            htmlFor="personalId"
            error={errors.personalId?.message}
            required
          >
            <Input
              id="personalId"
              inputMode="numeric"
              maxLength={11}
              placeholder="01234567890"
              {...register('personalId')}
            />
          </Field>
          <Field
            label={t('auth.birthDate')}
            htmlFor="birthDate"
            error={errors.birthDate?.message}
            required
          >
            <Input id="birthDate" type="date" {...register('birthDate')} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('auth.emailLabel')} htmlFor="email" error={errors.email?.message} required>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nika@example.com"
              {...register('email')}
            />
          </Field>
          <Field
            label={t('common.phone')}
            htmlFor="phoneNumber"
            error={errors.phoneNumber?.message}
            required
          >
            <Input
              id="phoneNumber"
              type="tel"
              autoComplete="tel"
              placeholder="+995555123456"
              {...register('phoneNumber')}
            />
          </Field>
        </div>

        <Field
          label={t('auth.addressLabel')}
          htmlFor="address"
          error={errors.address?.message}
          hint={t('common.optional')}
        >
          <Input id="address" autoComplete="street-address" {...register('address')} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t('auth.passwordLabel')}
            htmlFor="password"
            error={errors.password?.message}
            required
          >
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              {...register('password')}
            />
          </Field>
          <Field
            label={t('auth.confirmPassword')}
            htmlFor="confirmPassword"
            error={errors.confirmPassword?.message}
            required
          >
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              {...register('confirmPassword')}
            />
          </Field>
        </div>

        <Button type="submit" fullWidth size="lg" loading={pending}>
          {t('auth.registerTitle')}
        </Button>
      </form>
    </AuthShell>
  )
}
