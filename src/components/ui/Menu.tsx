import {
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react'
import { cn } from './utils'

export interface MenuItem {
  label: string
  icon?: ReactNode
  onSelect: () => void
  tone?: 'default' | 'danger'
  disabled?: boolean
}

/** True for custom components such as IconButton, false for plain markup like <span>. */
function isButtonComponent(
  node: ReactNode,
): node is ReactElement<ButtonHTMLAttributes<HTMLButtonElement>> {
  return isValidElement(node) && typeof node.type !== 'string'
}

/**
 * Click-triggered dropdown. Closes on outside click, Escape, and selection.
 * Positioned with CSS only — fine for row actions and header switchers, which
 * is all we use it for.
 */
export function Menu({
  trigger,
  items,
  align = 'end',
  label,
}: {
  trigger: ReactNode
  items: MenuItem[]
  align?: 'start' | 'end'
  label: string
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      {isButtonComponent(trigger) ? (
        // A component trigger already renders a <button>; wrapping it would nest buttons.
        cloneElement(trigger, {
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          onClick: () => setOpen((value) => !value),
        })
      ) : (
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={label}
          onClick={() => setOpen((value) => !value)}
          className="contents"
        >
          {trigger}
        </button>
      )}

      {open && (
        <div
          role="menu"
          className={cn(
            'animate-slide-up absolute top-[calc(100%+0.25rem)] z-50 min-w-48 overflow-hidden rounded-control border border-line bg-surface p-1 shadow-e3',
            align === 'end' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((item, index) => (
            <button
              key={index}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false)
                item.onSelect()
              }}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition',
                'disabled:cursor-not-allowed disabled:opacity-45',
                item.tone === 'danger'
                  ? 'text-danger hover:bg-danger-bg'
                  : 'text-fg hover:bg-surface-2',
              )}
            >
              {item.icon && (
                <span aria-hidden className="shrink-0 text-fg-subtle [&>svg]:size-4">
                  {item.icon}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Segmented control, used for the language and theme switchers. */
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  label,
  size = 'md',
}: {
  value: T
  options: Array<{
    value: T
    label: string
    icon?: ReactNode
    /** Accessible name when `label` is empty (icon-only option). */
    srLabel?: string
  }>
  onChange: (value: T) => void
  label: string
  size?: 'sm' | 'md'
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex gap-0.5 rounded-control bg-surface-2 p-0.5',
        size === 'sm' ? 'text-2xs' : 'text-xs',
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={option.label ? undefined : (option.srLabel ?? option.value)}
            title={option.srLabel}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[0.4rem] font-medium transition',
              size === 'sm' ? 'px-2 py-1' : 'px-2.5 py-1.5',
              active
                ? 'bg-surface text-fg shadow-e1'
                : 'text-fg-muted hover:text-fg',
            )}
          >
            {option.icon && (
              <span aria-hidden className="[&>svg]:size-3.5">
                {option.icon}
              </span>
            )}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
