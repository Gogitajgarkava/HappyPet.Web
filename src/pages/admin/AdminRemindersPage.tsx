import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Play,
  RotateCcw,
  SkipForward,
  Users,
} from 'lucide-react'
import { runReminders } from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import {
  Alert,
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  PageHeader,
  StatCard,
  formatDateTime,
  useToast,
} from '../../components/ui'
import type { ReminderRunResponse } from '../../types/api'

const HISTORY_LIMIT = 8

export function AdminRemindersPage() {
  const { t } = useTranslation()
  const toast = useToast()

  const [result, setResult] = useState<ReminderRunResponse | null>(null)
  const [history, setHistory] = useState<ReminderRunResponse[]>([])
  const [confirmOpen, setConfirmOpen] = useState(false)

  const mutation = useMutation({
    mutationFn: runReminders,
    onSuccess: (data) => {
      setResult(data)
      setHistory((runs) => [data, ...runs].slice(0, HISTORY_LIMIT))
      setConfirmOpen(false)
      toast.success(
        t('admin.reminders.runSuccess', { processed: data.candidates, sent: data.sent }),
      )
    },
    onError: (error) => {
      setConfirmOpen(false)
      toast.error(t('admin.reminders.runError'), getErrorMessage(error))
    },
  })

  return (
    <div>
      <PageHeader
        title={t('admin.reminders.title')}
        description={t('admin.reminders.description')}
        action={
          <Button
            icon={<Play />}
            loading={mutation.isPending}
            onClick={() => setConfirmOpen(true)}
          >
            {mutation.isPending ? t('admin.reminders.running') : t('admin.reminders.runNow')}
          </Button>
        }
      />

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <Card>
            <CardHeader title={t('admin.reminders.jobTitle')} />
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              {t('admin.reminders.jobDescription')}
            </p>
            <Alert tone="info" title={t('admin.reminders.autoRunTitle')} className="mt-4">
              {t('admin.reminders.autoRunHint')}
            </Alert>
          </Card>

          {result && (
            <Card>
              <CardHeader
                title={t('admin.reminders.lastRun', { date: formatDateTime(result.runAt) })}
              />
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                  label={t('admin.reminders.candidates')}
                  value={result.candidates}
                  icon={<Users />}
                />
                <StatCard
                  label={t('admin.reminders.stats.sent')}
                  value={result.sent}
                  icon={<CheckCircle2 />}
                  tone={result.sent > 0 ? 'success' : 'neutral'}
                />
                <StatCard
                  label={t('admin.reminders.stats.failed')}
                  value={result.failed}
                  icon={<AlertTriangle />}
                  tone={result.failed > 0 ? 'danger' : 'neutral'}
                />
                <StatCard
                  label={t('admin.reminders.stats.skipped')}
                  value={result.skipped}
                  icon={<SkipForward />}
                  tone={result.skipped > 0 ? 'warning' : 'neutral'}
                />
                <StatCard
                  label={t('admin.reminders.retried')}
                  value={result.retried}
                  icon={<RotateCcw />}
                  tone={result.retried > 0 ? 'info' : 'neutral'}
                />
              </div>
            </Card>
          )}
        </div>

        <Card>
          <CardHeader
            title={t('admin.reminders.historyTitle')}
            description={t('admin.reminders.historyHint')}
          />
          <div className="mt-3 space-y-2">
            {history.length === 0 ? (
              <div className="rounded-control border border-dashed border-line-strong px-3 py-8 text-center">
                <BellRing aria-hidden className="mx-auto size-5 text-fg-subtle" />
                <p className="mt-2 text-sm text-fg-subtle">
                  {t('admin.reminders.historyEmpty')}
                </p>
              </div>
            ) : (
              history.map((run) => (
                <div key={run.runAt} className="rounded-control bg-surface-2 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tabular-nums text-fg">
                      {formatDateTime(run.runAt)}
                    </span>
                    <span className="text-2xs tabular-nums text-fg-subtle">
                      {run.candidates} {t('admin.reminders.candidates').toLowerCase()}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-2xs">
                    <span className="text-success">
                      {t('admin.reminders.stats.sent')}: {run.sent}
                    </span>
                    <span className={run.failed > 0 ? 'text-danger' : 'text-fg-subtle'}>
                      {t('admin.reminders.stats.failed')}: {run.failed}
                    </span>
                    <span className={run.skipped > 0 ? 'text-warning' : 'text-fg-subtle'}>
                      {t('admin.reminders.stats.skipped')}: {run.skipped}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => mutation.mutate()}
        title={t('admin.reminders.runNow')}
        description={t('admin.reminders.runConfirm')}
        confirmLabel={t('admin.reminders.runNow')}
        loading={mutation.isPending}
      />
    </div>
  )
}

