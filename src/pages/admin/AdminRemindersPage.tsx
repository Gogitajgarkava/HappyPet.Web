import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { runReminders } from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Card, PageHeader } from '../../components/ui'
import { StatCard, formatDateTime } from '../../components/portal'
import type { ReminderRunResponse } from '../../types/api'

export function AdminRemindersPage() {
  const [result, setResult] = useState<ReminderRunResponse | null>(null)
  const [history, setHistory] = useState<ReminderRunResponse[]>([])
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const mutation = useMutation({
    mutationFn: runReminders,
    onSuccess: (data) => {
      setResult(data)
      setHistory((items) => [data, ...items].slice(0, 8))
      setMessage({
        tone: 'success',
        text: 'შეხსენებების გაშვება დასრულდა. შედეგი ქვემოთაა.',
      })
    },
    onError: (error) => {
      setMessage({ tone: 'error', text: getErrorMessage(error) })
    },
  })

  return (
    <div>
      <PageHeader
        title="ვაქცინაციის შეხსენებები"
        description="ელფოსტით გასაგზავნი ვაქცინაციის შეხსენებების ხელით გაშვება."
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="text-lg font-bold text-stone-900">შეხსენებების ჯობი</h2>
          <p className="mt-2 text-sm text-stone-600">
            ჯობი ამოწმებს ვაქცინაციის ვადებს, ქმნის დაგეგმილ შეხსენებებს და ცდილობს მათ
            გაგზავნას. დუბლირების თავიდან ასაცილებლად უკვე გაგზავნილი ან გამოტოვებული
            შეხსენებები ხელახლა არ იგზავნება.
          </p>
          <div className="mt-4 rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
            <p className="font-semibold text-stone-800">ავტომატური გაშვება</p>
            <p className="mt-1">
              ფონური სერვისი ირთვება კონფიგურაციით{' '}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs">Reminders:Enabled</code>.
              თუ ის გამორთულია, ადმინს შეუძლია ხელით გაუშვას ჯობი ამ გვერდიდან.
            </p>
          </div>
          <Button className="mt-4" loading={mutation.isPending} onClick={() => mutation.mutate()}>
            შეხსენებების გაშვება
          </Button>

          {result && (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                ბოლო გაშვება · {formatDateTime(result.runAt)}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                <StatCard label="კანდიდატი" value={result.candidates} tone="stone" />
                <StatCard label="გაგზავნილი" value={result.sent} />
                <StatCard label="ვერ გაიგზავნა" value={result.failed} tone="red" />
                <StatCard label="გამოტოვებული" value={result.skipped} tone="amber" />
                <StatCard label="განმეორებითი" value={result.retried} tone="sky" />
              </div>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-stone-900">გაშვებების ისტორია</h2>
          <p className="mt-1 text-xs text-stone-500">ამ სესიაში შესრულებული გაშვებები.</p>
          <div className="mt-3 space-y-2">
            {history.length === 0 && (
              <p className="rounded-xl bg-stone-50 px-3 py-6 text-center text-sm text-stone-500">
                ჯერ არაფერი გაშვებულა.
              </p>
            )}
            {history.map((run) => (
              <div key={run.runAt} className="rounded-xl bg-stone-50 px-3 py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-stone-800">{formatDateTime(run.runAt)}</span>
                  <span className="text-stone-500">{run.candidates} კანდიდატი</span>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-stone-600">
                  <span>გაგზავნა: {run.sent}</span>
                  <span>შეცდომა: {run.failed}</span>
                  <span>გამოტოვება: {run.skipped}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
