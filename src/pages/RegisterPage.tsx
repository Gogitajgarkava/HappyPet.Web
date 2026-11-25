import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext'
import { ApiError, getErrorMessage } from '../api/client'
import { Alert, Button, Card, Field, inputClass } from '../components/ui'

const registerSchema = z
  .object({
    personalId: z.string().regex(/^\d{11}$/, 'პირადი ნომერი უნდა შედგებოდეს 11 ციფრისგან.'),
    firstName: z.string().trim().min(2, 'მინიმუმ 2 სიმბოლო.').max(50, 'მაქსიმუმ 50 სიმბოლო.'),
    lastName: z.string().trim().min(2, 'მინიმუმ 2 სიმბოლო.').max(50, 'მაქსიმუმ 50 სიმბოლო.'),
    birthDate: z
      .string()
      .min(1, 'დაბადების თარიღი სავალდებულოა.')
      .refine((value) => !Number.isNaN(Date.parse(value)), 'შეიყვანე ვალიდური თარიღი.')
      .refine((value) => new Date(value) <= new Date(), 'დაბადების თარიღი მომავალში ვერ იქნება.'),
    email: z.string().trim().email('შეიყვანე ვალიდური ელ-ფოსტა.'),
    phoneNumber: z
      .string()
      .trim()
      .regex(/^\+9955\d{8}$/, 'ფორმატი: +9955XXXXXXXX.'),
    password: z.string().min(6, 'პაროლი მინიმუმ 6 სიმბოლო.'),
    confirmPassword: z.string().min(1, 'გაიმეორე პაროლი.'),
    address: z.string().max(200, 'მაქსიმუმ 200 სიმბოლო.').optional(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'პაროლები არ ემთხვევა.',
  })

type RegisterForm = z.infer<typeof registerSchema>

export function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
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
      if (error instanceof ApiError && error.fieldErrors) {
        const knownFields = new Set([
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
        let mapped = false
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          const key = field.charAt(0).toLowerCase() + field.slice(1)
          if (knownFields.has(key) && messages.length > 0) {
            setError(key as keyof RegisterForm, { message: messages[0] })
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
    <div className="mx-auto max-w-2xl py-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">რეგისტრაცია</h1>
        <p className="mt-1 text-sm text-stone-600">
          შექმენი ანგარიში და დაიწყე ცხოველის პროფილის მართვა.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError && <Alert title="რეგისტრაცია ვერ დასრულდა">{serverError}</Alert>}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="სახელი" htmlFor="firstName" error={errors.firstName?.message}>
              <input id="firstName" className={inputClass} autoComplete="given-name" {...register('firstName')} />
            </Field>
            <Field label="გვარი" htmlFor="lastName" error={errors.lastName?.message}>
              <input id="lastName" className={inputClass} autoComplete="family-name" {...register('lastName')} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="პირადი ნომერი" htmlFor="personalId" error={errors.personalId?.message}>
              <input
                id="personalId"
                inputMode="numeric"
                maxLength={11}
                className={inputClass}
                placeholder="01234567890"
                {...register('personalId')}
              />
            </Field>
            <Field label="დაბადების თარიღი" htmlFor="birthDate" error={errors.birthDate?.message}>
              <input id="birthDate" type="date" className={inputClass} {...register('birthDate')} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ელ-ფოსტა" htmlFor="email" error={errors.email?.message}>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={inputClass}
                placeholder="nika@example.com"
                {...register('email')}
              />
            </Field>
            <Field label="ტელეფონი" htmlFor="phoneNumber" error={errors.phoneNumber?.message}>
              <input
                id="phoneNumber"
                type="tel"
                autoComplete="tel"
                className={inputClass}
                placeholder="+995555123456"
                {...register('phoneNumber')}
              />
            </Field>
          </div>

          <Field label="მისამართი" htmlFor="address" error={errors.address?.message} hint="არასავალდებულო">
            <input id="address" className={inputClass} autoComplete="street-address" {...register('address')} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="პაროლი" htmlFor="password" error={errors.password?.message}>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                className={inputClass}
                {...register('password')}
              />
            </Field>
            <Field label="პაროლის დადასტურება" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                className={inputClass}
                {...register('confirmPassword')}
              />
            </Field>
          </div>

          <Button type="submit" fullWidth loading={pending}>
            რეგისტრაცია
          </Button>
        </form>
      </Card>

      <p className="mt-5 text-center text-sm text-stone-600">
        უკვე გაქვს ანგარიში?{' '}
        <Link to="/login" className="font-semibold text-brand-700 hover:underline">
          შესვლა
        </Link>
      </p>
    </div>
  )
}
