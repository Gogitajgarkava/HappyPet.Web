import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { KeyRound } from 'lucide-react'
import { forgotPassword, resetPassword } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { Alert, Button, Field, Input, cn } from '../components/ui'
import { AuthShell, AuthLink, otpInputClass } from '../components/AuthShell'

export function ForgotPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [step, setStep] = useState<'request' | 'reset'>('request')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function handleRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await forgotPassword(email.trim())
      setStep('reset')
      setNotice(t('auth.resetCodeSent'))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password !== confirmPassword) {
      setError(t('validation.passwordMismatch'))
      return
    }
    setPending(true)
    setError(null)
    try {
      await resetPassword(email.trim(), code.trim(), password)
      navigate('/login?reset=1', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthShell
      icon={<KeyRound />}
      tone="accent"
      title={t('auth.forgotTitle')}
      subtitle={
        step === 'request' ? t('auth.forgotSubtitleRequest') : t('auth.forgotSubtitleReset')
      }
      footer={<AuthLink to="/login">{t('auth.backToLogin')}</AuthLink>}
    >
      {step === 'request' ? (
        <form onSubmit={handleRequest} className="space-y-4">
          {error && (
            <Alert tone="danger" title={t('auth.sendFailed')}>
              {error}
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

          <Button type="submit" fullWidth size="lg" className="rounded-pill" loading={pending}>
            {t('auth.sendCode')}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="space-y-4">
          {notice && <Alert tone="success">{notice}</Alert>}
          {error && (
            <Alert tone="danger" title={t('auth.resetFailed')}>
              {error}
            </Alert>
          )}

          <Field label={t('auth.codeLabel')} htmlFor="code" hint={t('auth.codeHint10')}>
            <Input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              placeholder="000000"
              className={cn(otpInputClass)}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
            />
          </Field>

          <Field label={t('auth.newPassword')} htmlFor="password">
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>

          <Field label={t('auth.repeatPassword')} htmlFor="confirmPassword">
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </Field>

          <Button
            type="submit"
            fullWidth
            size="lg"
            className="rounded-pill"
            loading={pending}
            disabled={code.length !== 6}
          >
            {t('auth.changePassword')}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
