import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { resendVerification, verifyEmail } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { Alert, Button, Card, Field, inputClass } from '../components/ui'

export function VerifyEmailPage() {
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
      setError('ჯერ შეიყვანე ელ-ფოსტა.')
      return
    }
    setResending(true)
    setError(null)
    setNotice(null)
    try {
      await resendVerification(email.trim())
      setNotice('თუ ანგარიში არსებობს, ახალი კოდი გაიგზავნა ელ-ფოსტაზე.')
      setCooldown(60)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="mb-6 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-100 text-2xl">✉️</div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900">ელ-ფოსტის დადასტურება</h1>
        <p className="mt-1 text-sm text-stone-600">
          შეიყვანე 6-ციფრიანი კოდი, რომელიც გამოგზავნილია ელ-ფოსტაზე.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <Alert title="ვერ დადასტურდა">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}

          <Field label="ელ-ფოსტა" htmlFor="email">
            <input
              id="email"
              type="email"
              required
              className={inputClass}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>

          <Field label="კოდი" htmlFor="code" hint="კოდი მოქმედებს 15 წუთი.">
            <input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              className={`${inputClass} text-center text-xl tracking-[0.4em]`}
              placeholder="000000"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
            />
          </Field>

          <Button type="submit" fullWidth loading={pending} disabled={code.length !== 6}>
            დადასტურება
          </Button>

          <Button
            type="button"
            variant="secondary"
            fullWidth
            loading={resending}
            disabled={cooldown > 0}
            onClick={handleResend}
          >
            {cooldown > 0 ? `ხელახლა გაგზავნა (${cooldown} წმ)` : 'კოდის ხელახლა გაგზავნა'}
          </Button>
        </form>
      </Card>

      <p className="mt-5 text-center text-sm text-stone-600">
        <Link to="/login" className="font-semibold text-brand-700 hover:underline">
          დაბრუნება შესვლაზე
        </Link>
      </p>
    </div>
  )
}
