import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { cn, toneSurface, type Tone } from './utils'

const icons: Partial<Record<Tone, typeof Info>> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
}

export function Alert({
  tone = 'danger',
  title,
  children,
  action,
  className,
}: {
  tone?: Tone
  title?: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  const Icon = icons[tone]

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'flex gap-3 rounded-card border px-4 py-3 text-sm',
        toneSurface[tone],
        className,
      )}
    >
      {Icon && <Icon aria-hidden className="mt-0.5 size-4.5 shrink-0" />}
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && (
          <div className={cn('text-fg-muted', Boolean(title) && 'mt-0.5')}>{children}</div>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/** Error state for a failed query, with the message already translated. */
export function ErrorState({
  title,
  message,
  action,
}: {
  title: ReactNode
  message?: ReactNode
  action?: ReactNode
}) {
  return (
    <Alert tone="danger" title={title} action={action}>
      {message}
    </Alert>
  )
}
