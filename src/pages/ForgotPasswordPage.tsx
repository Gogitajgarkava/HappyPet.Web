import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { forgotPassword, resetPassword } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { Alert, Button, Card, Field, inputClass } from '../components/ui'

export function ForgotPasswordPage() {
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
      setNotice('თუ ანგარიში არსებობს, პაროლის აღდგენის კოდი გაიგზავნა ელ-ფოსტაზე.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password !== confirmPassword) {
      setError('პაროლები არ ემთხვევა.')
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
    <div className="mx-auto max-w-md py-6">
      <div className="mb-6 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-amber-100 text-2xl">🔑</div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900">პაროლის აღდგენა</h1>
        <p className="mt-1 text-sm text-stone-600">
          {step === 'request'
            ? 'მიუთითე ელ-ფოსტა და გამოგიგზავნით აღდგენის კოდს.'
            : 'შეიყვანე კოდი და ახალი პაროლი.'}
        </p>
      </div>

      <Card>
        {step === 'request' ? (
          <form onSubmit={handleRequest} className="space-y-4">
            {error && <Alert title="ვერ გაიგზავნა">{error}</Alert>}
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
            <Button type="submit" fullWidth loading={pending}>
              კოდის გაგზავნა
            </Button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            {notice && <Alert tone="success">{notice}</Alert>}
            {error && <Alert title="პაროლი ვერ შეიცვალა">{error}</Alert>}
            <Field label="კოდი" htmlFor="code" hint="კოდი მოქმედებს 10 წუთი.">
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
            <Field label="ახალი პაროლი" htmlFor="password">
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                className={inputClass}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>
            <Field label="გაიმეორე პაროლი" htmlFor="confirmPassword">
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                className={inputClass}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </Field>
            <Button type="submit" fullWidth loading={pending} disabled={code.length !== 6}>
              პაროლის შეცვლა
            </Button>
          </form>
        )}
      </Card>

      <p className="mt-5 text-center text-sm text-stone-600">
        <Link to="/login" className="font-semibold text-brand-700 hover:underline">
          დაბრუნება შესვლაზე
        </Link>
      </p>
    </div>
  )
}
