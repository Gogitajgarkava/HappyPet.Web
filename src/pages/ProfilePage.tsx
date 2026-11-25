import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '../auth/AuthContext'
import { getErrorMessage } from '../api/client'
import { updateUser } from '../api/users'
import type { UpdateUserRequest, UserRole } from '../types/api'
import { Alert, Button, Card, Field, PageHeader, inputClass } from '../components/ui'

const roleLabels: Record<UserRole, string> = {
  User: 'მომხმარებელი',
  PetOwner: 'ცხოველის მფლობელი',
  Veterinarian: 'ვეტერინარი',
  Shelter: 'თავშესაფარი',
  Admin: 'ადმინისტრატორი',
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('ka-GE', { dateStyle: 'long' }).format(date)
}

export function ProfilePage() {
  const { user, reloadUser, logout } = useAuth()
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)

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
        title="ჩემი პროფილი"
        description="ნახე და განაახლე შენი პირადი მონაცემები."
        action={
          <Button variant="secondary" onClick={handleLogout}>
            გასვლა
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit">
          <div className="flex flex-col items-center text-center">
            <div className="grid size-24 place-items-center rounded-full bg-brand-100 text-3xl font-black text-brand-800">
              {initials || '🐾'}
            </div>
            <h2 className="mt-4 text-lg font-bold text-stone-900">
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-sm text-stone-500">{user.email}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                {roleLabels[user.role]}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  user.isEmailVerified
                    ? 'bg-brand-100 text-brand-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {user.isEmailVerified ? 'ელ-ფოსტა დადასტურებულია' : 'ელ-ფოსტა არ არის დადასტურებული'}
              </span>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-stone-100 pt-5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-stone-500">პირადი ნომერი</dt>
              <dd className="font-medium text-stone-800">{user.personalId}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-stone-500">დაბადების თარიღი</dt>
              <dd className="text-right font-medium text-stone-800">{formatDate(user.birthDate)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-stone-500">რეგისტრაცია</dt>
              <dd className="text-right font-medium text-stone-800">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-stone-900">პროფილის რედაქტირება</h2>
          <p className="mt-1 text-sm text-stone-600">
            ელ-ფოსტისა და პირადი ნომრის შეცვლა ამ ეტაპზე შეუძლებელია.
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
            {saved && <Alert tone="success">პროფილი წარმატებით განახლდა.</Alert>}
            {mutation.isError && <Alert title="განახლება ვერ მოხდა">{getErrorMessage(mutation.error)}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="სახელი" htmlFor="firstName" error={errors.firstName?.message}>
                <input id="firstName" className={inputClass} {...register('firstName', { required: 'სავალდებულოა.' })} />
              </Field>
              <Field label="გვარი" htmlFor="lastName" error={errors.lastName?.message}>
                <input id="lastName" className={inputClass} {...register('lastName', { required: 'სავალდებულოა.' })} />
              </Field>
            </div>

            <Field label="ტელეფონი" htmlFor="phoneNumber" error={errors.phoneNumber?.message}>
              <input
                id="phoneNumber"
                type="tel"
                className={inputClass}
                {...register('phoneNumber', {
                  required: 'სავალდებულოა.',
                  pattern: { value: /^\+9955\d{8}$/, message: 'ფორმატი: +9955XXXXXXXX.' },
                })}
              />
            </Field>

            <Field label="მისამართი" htmlFor="address" error={errors.address?.message}>
              <input id="address" className={inputClass} {...register('address')} />
            </Field>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button type="submit" loading={mutation.isPending} disabled={!isDirty}>
                შენახვა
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
                გაუქმება
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
