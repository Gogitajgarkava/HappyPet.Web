import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import { ApiError, getErrorMessage } from '../api/client'
import { Alert, Button, Field, Input } from '../components/ui'
import { AuthShell, AuthLink } from '../components/AuthShell'
import { LogoMark } from '../components/BrandMark'

export function LoginPage() {
  const { t } = useTranslation()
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

  const notVerified = error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED'

  return (
    <AuthShell
      icon={<LogoMark className="mx-0 size-14" />}
      title={t('auth.loginTitle')}
      subtitle={t('auth.loginSubtitle')}
      footer={
        <>
          {t('auth.noAccount')} <AuthLink to="/register">{t('auth.goRegister')}</AuthLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {justVerified && (
          <Alert tone="success" title={t('auth.emailVerifiedTitle')}>
            {t('auth.emailVerifiedText')}
          </Alert>
        )}
        {justReset && (
          <Alert tone="success" title={t('auth.passwordChangedTitle')}>
            {t('auth.passwordChangedText')}
          </Alert>
        )}

        {error && (
          <Alert tone="danger" title={t('auth.loginFailed')}>
            {notVerified ? (
              <>
                {t('auth.notVerifiedPrompt')}{' '}
                <Link
                  className="font-semibold text-brand underline"
                  to={`/verify-email?email=${encodeURIComponent(email)}`}
                >
                  {t('auth.enterCode')}
                </Link>
              </>
            ) : (
              getErrorMessage(error)
            )}
          </Alert>
        )}

        <Field label={t('auth.emailLabel')} htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Field label={t('auth.passwordLabel')} htmlFor="password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-brand hover:underline"
          >
            {t('auth.forgotPassword')}
          </Link>
        </div>

        <Button type="submit" fullWidth size="lg" loading={pending}>
          {t('auth.loginTitle')}
        </Button>
      </form>
    </AuthShell>
  )
}
