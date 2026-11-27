import { cn } from './ui'

/**
 * The HappyPet paw mark. Drawn as a path rather than an emoji so it inherits
 * `currentColor`, scales crisply and looks the same on every platform.
 */
export function PawMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={cn('size-5', className)}
    >
      {/* Four toes */}
      <ellipse cx="7.1" cy="7.4" rx="2.45" ry="3.15" transform="rotate(-18 7.1 7.4)" />
      <ellipse cx="12" cy="5.6" rx="2.5" ry="3.3" />
      <ellipse cx="16.9" cy="7.4" rx="2.45" ry="3.15" transform="rotate(18 16.9 7.4)" />
      <ellipse cx="20.3" cy="12.6" rx="2.2" ry="2.8" transform="rotate(34 20.3 12.6)" />
      <ellipse cx="3.7" cy="12.6" rx="2.2" ry="2.8" transform="rotate(-34 3.7 12.6)" />
      {/* Pad */}
      <path d="M12 11.1c3.05 0 5.85 2.2 5.85 5.07 0 2.37-1.9 3.98-4.3 3.98-.72 0-1.2-.13-1.55-.13s-.83.13-1.55.13c-2.4 0-4.3-1.61-4.3-3.98C6.15 13.3 8.95 11.1 12 11.1Z" />
    </svg>
  )
}

/** Full lockup: mark in a rounded tile plus the wordmark. */
export function BrandLockup({
  subtitle,
  size = 'md',
  className,
}: {
  subtitle?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const tile = { sm: 'size-8', md: 'size-10', lg: 'size-12' }[size]
  const mark = { sm: 'size-4', md: 'size-5', lg: 'size-6' }[size]
  const word = { sm: 'text-sm', md: 'text-base', lg: 'text-lg' }[size]

  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'grid shrink-0 place-items-center rounded-[0.9rem] bg-brand text-brand-fg shadow-e1',
          tile,
        )}
      >
        <PawMark className={mark} />
      </span>
      <span className="min-w-0">
        <span className={cn('block truncate font-bold tracking-tight text-fg', word)}>
          HappyPet
        </span>
        {subtitle && (
          <span className="block truncate text-xs text-fg-subtle">{subtitle}</span>
        )}
      </span>
    </span>
  )
}
