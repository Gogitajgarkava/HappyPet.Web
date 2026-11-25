import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError, getErrorMessage } from '../api/client'
import { Alert, Button, Card, Field, inputClass } from '../components/ui'

export function LoginPage() {
  const { login, status } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const params = new URLSearchParams(location.search)

  const [email, setEmail] = useState(params.get('email') ?? '')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<ApiError | Error | null>(null)

  const justVerified = params.get('verified') === '1'
  const justReset = params.get('reset') === '1'
  const from = (location.state as { from?: string } | null)?.from ?? '/profile'

  if (status === 'authenticated') {
    return <Navigate to="/profile" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await login(email.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err as Error)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="mb-6 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-600 text-2xl text-white shadow-sm">
          🐾
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900">შესვლა</h1>
        <p className="mt-1 text-sm text-stone-600">გააგრძელე შენი ცხოველების მართვა</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {justVerified && (
            <Alert tone="success" title="ელ-ფოსტა დადასტურებულია">
              ახლა შეგიძლია პაროლით შესვლა.
            </Alert>
          )}
          {justReset && (
            <Alert tone="success" title="პაროლი შეიცვალა">
              შედი ახალი პაროლით.
            </Alert>
          )}

          {error && (
            <Alert title="შესვლა ვერ მოხდა">
              {error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED' ? (
                <>
                  ელ-ფოსტა ჯერ არ არის დადასტურებული.{' '}
                  <Link
                    className="font-semibold underline"
                    to={`/verify-email?email=${encodeURIComponent(email)}`}
                  >
                    კოდის შეყვანა
                  </Link>
                </>
              ) : (
                getErrorMessage(error)
              )}
            </Alert>
          )}

          <Field label="ელ-ფოსტა" htmlFor="email">
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              className={inputClass}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>

          <Field label="პაროლი" htmlFor="password">
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              className={inputClass}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm font-medium text-brand-700 hover:underline">
              პაროლი დაგავიწყდა?
            </Link>
          </div>

          <Button type="submit" fullWidth loading={pending}>
            შესვლა
          </Button>
        </form>
      </Card>

      <p className="mt-5 text-center text-sm text-stone-600">
        ანგარიში არ გაქვს?{' '}
        <Link to="/register" className="font-semibold text-brand-700 hover:underline">
          დარეგისტრირდი
        </Link>
      </p>
    </div>
  )
}
