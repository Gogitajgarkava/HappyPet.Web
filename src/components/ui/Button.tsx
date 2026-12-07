import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { cn } from './utils'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'subtle'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-brand-fg shadow-e1 hover:bg-brand-hover active:translate-y-px disabled:bg-brand/45',
  secondary:
    'border border-line-strong bg-surface text-fg shadow-e1 hover:bg-surface-2 active:translate-y-px',
  subtle: 'bg-surface-2 text-fg hover:bg-surface-3 active:translate-y-px',
  ghost: 'text-fg-muted hover:bg-surface-2 hover:text-fg',
  danger:
    'bg-danger text-white shadow-e1 hover:brightness-110 active:translate-y-px disabled:bg-danger/45 dark:text-danger-bg',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1.5 px-3.5 text-xs',
  md: 'h-10.5 gap-2 px-4.5 text-sm',
  lg: 'h-13 gap-2.5 rounded-2xl px-6 text-base',
  icon: 'size-9.5 shrink-0',
}

const baseClass =
  'inline-flex items-center justify-center rounded-control font-semibold transition-[background-color,color,box-shadow,transform] duration-150 disabled:pointer-events-none disabled:opacity-60'

function buttonClass({
  variant = 'primary',
  size = 'md',
  fullWidth,
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  className?: string
}) {
  return cn(baseClass, variants[variant], sizes[size], fullWidth && 'w-full', className)
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  loading?: boolean
  /** Rendered before the label; hidden while loading. */
  icon?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    fullWidth,
    loading,
    icon,
    className,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass({ variant, size, fullWidth, className })}
    >
      {loading ? (
        <Loader2 aria-hidden className="size-4 animate-spin" />
      ) : (
        icon && (
          <span aria-hidden className="shrink-0 [&>svg]:size-4">
            {icon}
          </span>
        )
      )}
      {children}
    </button>
  )
})

/**
 * A link that looks like a button. Use this rather than a Button with an
 * onClick that navigates: it renders a real anchor, so middle-click,
 * ctrl-click and "open in new tab" all work.
 */
export const ButtonLink = forwardRef<
  HTMLAnchorElement,
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    to: string
    variant?: ButtonVariant
    size?: ButtonSize
    fullWidth?: boolean
    icon?: ReactNode
    children: ReactNode
  }
>(function ButtonLink(
  { to, variant = 'primary', size = 'md', fullWidth, icon, className, children, ...props },
  ref,
) {
  return (
    <Link
      {...props}
      ref={ref}
      to={to}
      className={buttonClass({ variant, size, fullWidth, className })}
    >
      {icon && (
        <span aria-hidden className="shrink-0 [&>svg]:size-4">
          {icon}
        </span>
      )}
      {children}
    </Link>
  )
})

/** A button that only contains an icon. `label` becomes its accessible name. */
export const IconButton = forwardRef<
  HTMLButtonElement,
  Omit<ButtonProps, 'size' | 'icon' | 'children'> & { label: string; children: ReactNode }
>(function IconButton({ label, children, variant = 'ghost', className, ...props }, ref) {
  return (
    <Button
      {...props}
      ref={ref}
      variant={variant}
      size="icon"
      aria-label={label}
      title={label}
      className={cn('[&>svg]:size-4.5', className)}
    >
      {children}
    </Button>
  )
})
