import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, toneSurface, type Tone } from './utils'
import type { ka } from '../../i18n/locales/ka'

export function Badge({
  tone = 'neutral',
  icon,
  children,
  className,
}: {
  tone?: Tone
  icon?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-2xs font-semibold',
        toneSurface[tone],
        className,
      )}
    >
      {icon && (
        <span aria-hidden className="[&>svg]:size-3">
          {icon}
        </span>
      )}
      {children}
    </span>
  )
}

type StatusKey = keyof typeof ka.status

/** Every status value the API can return, mapped to a tone. */
const statusTones: Record<StatusKey, Tone> = {
  Active: 'success',
  Completed: 'info',
  Expired: 'neutral',
  Blocked: 'danger',
  Withdrawn: 'neutral',
  Paused: 'warning',
  Adopted: 'success',
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
  PendingAirsSync: 'warning',
  Synced: 'success',
  Sent: 'success',
  Failed: 'danger',
  Skipped: 'neutral',
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const { t } = useTranslation()
  const key = status as StatusKey
  const tone = statusTones[key] ?? 'neutral'
  const label = key in statusTones ? t(`status.${key}`) : status

  return (
    <Badge tone={tone} className={className}>
      {label}
    </Badge>
  )
}

const roleTones: Record<keyof typeof ka.role, Tone> = {
  User: 'neutral',
  PetOwner: 'neutral',
  Veterinarian: 'info',
  Shelter: 'info',
  Admin: 'danger',
}

export function RoleBadge({ role, className }: { role: string; className?: string }) {
  const { t } = useTranslation()
  const key = role as keyof typeof ka.role
  const known = key in roleTones
  const label = known ? t(`role.${key}`) : role
  const tone: Tone = known ? roleTones[key] : 'neutral'

  return (
    <Badge tone={tone} className={className}>
      {label}
    </Badge>
  )
}
