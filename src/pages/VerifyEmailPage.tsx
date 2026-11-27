import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MailCheck } from 'lucide-react'
import { resendVerification, verifyEmail } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { Alert, Button, Field, Input, cn } from '../components/ui'
import { AuthShell, AuthLink, otpInputClass } from '../components/AuthShell'

export function VerifyEmailPage() {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)

  const [email, setEmail] = useState(params.get('email') ?? '')
  const [code, setCode] = useState('')
  const [pending, setPending] = useState(false)
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Resend cooldown ticker.
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    setNotice(null)
    try {
      await verifyEmail(email.trim(), code.trim())
      navigate(`/login?email=${encodeURIComponent(email.trim())}&verified=1`, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  async function handleResend() {
    if (!email.trim()) {
      setError(t('auth.emailFirst'))
      return
    }
    setResending(true)
    setError(null)
    setNotice(null)
    try {
      await resendVerification(email.trim())
      setNotice(t('auth.resendSent'))
      setCooldown(60)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthShell
      icon={<MailCheck />}
      tone="accent"
      title={t('auth.verifyTitle')}
      subtitle={t('auth.verifySubtitle')}
      footer={<AuthLink to="/login">{t('auth.backToLogin')}</AuthLink>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert tone="danger" title={t('auth.verifyFailed')}>
            {error}
          </Alert>
        )}
        {notice && <Alert tone="success">{notice}</Alert>}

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

        <Field label={t('auth.codeLabel')} htmlFor="code" hint={t('auth.codeHint15')}>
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

        <Button
          type="submit"
          fullWidth
          size="lg"
          className="rounded-pill"
          loading={pending}
          disabled={code.length !== 6}
        >
          {t('auth.confirmButton')}
        </Button>

        <Button
          type="button"
          variant="secondary"
          fullWidth
          className="rounded-pill"
          loading={resending}
          disabled={cooldown > 0}
          onClick={handleResend}
        >
          {cooldown > 0 ? t('auth.resendCooldown', { seconds: cooldown }) : t('auth.resendCode')}
        </Button>
      </form>
    </AuthShell>
  )
}
