import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn, type Tone } from './utils'

interface Toast {
  id: number
  tone: Tone
  title: string
  description?: string
}

type ToastInput = Omit<Toast, 'id'>

interface ToastContextValue {
  show: (toast: ToastInput & { duration?: number }) => void
  success: (title: string, description?: string) => void
  error: (title: string, description?: string) => void
  info: (title: string, description?: string) => void
  warning: (title: string, description?: string) => void
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const DEFAULT_DURATION = 5000

const toneStyles: Record<Tone, { icon: typeof Info; accent: string; iconColor: string }> = {
  success: { icon: CheckCircle2, accent: 'bg-success', iconColor: 'text-success' },
  danger: { icon: XCircle, accent: 'bg-danger', iconColor: 'text-danger' },
  warning: { icon: AlertTriangle, accent: 'bg-warning', iconColor: 'text-warning' },
  info: { icon: Info, accent: 'bg-info', iconColor: 'text-info' },
  brand: { icon: Info, accent: 'bg-brand', iconColor: 'text-brand' },
  neutral: { icon: Info, accent: 'bg-neutral', iconColor: 'text-fg-muted' },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const show = useCallback(
    ({ duration = DEFAULT_DURATION, ...toast }: ToastInput & { duration?: number }) => {
      const id = nextId.current++
      // Cap the stack so a burst of failures cannot cover the whole screen.
      setToasts((current) => [...current.slice(-2), { ...toast, id }])
      if (duration > 0) {
        timers.current.set(
          id,
          setTimeout(() => dismiss(id), duration),
        )
      }
    },
    [dismiss],
  )

  // Clear pending timers if the provider unmounts mid-flight.
  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach(clearTimeout)
      pending.clear()
    }
  }, [])

  const value = useMemo<ToastContextValue>(
    () => ({
      show,
      dismiss,
      success: (title, description) => show({ tone: 'success', title, description }),
      error: (title, description) => show({ tone: 'danger', title, description, duration: 8000 }),
      info: (title, description) => show({ tone: 'info', title, description }),
      warning: (title, description) => show({ tone: 'warning', title, description }),
    }),
    [show, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: Toast[]
  onDismiss: (id: number) => void
}) {
  const { t } = useTranslation()

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-100 flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-0 sm:top-0 sm:bottom-auto sm:items-end"
    >
      {toasts.map((toast) => {
        const { icon: Icon, accent, iconColor } = toneStyles[toast.tone]
        return (
          <div
            key={toast.id}
            role={toast.tone === 'danger' ? 'alert' : 'status'}
            className="animate-slide-in-right pointer-events-auto flex w-full max-w-sm gap-3 overflow-hidden rounded-card border border-line bg-surface p-3 pl-0 shadow-e3"
          >
            <span aria-hidden className={cn('w-1 shrink-0 self-stretch rounded-r-full', accent)} />
            <Icon aria-hidden className={cn('mt-0.5 size-4.5 shrink-0', iconColor)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-fg">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              aria-label={t('common.close')}
              onClick={() => onDismiss(toast.id)}
              className="grid size-6 shrink-0 place-items-center rounded-md text-fg-subtle transition hover:bg-surface-2 hover:text-fg"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </div>
        )
      })}
    </div>,
    document.body,
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used inside a ToastProvider')
  }
  return context
}
