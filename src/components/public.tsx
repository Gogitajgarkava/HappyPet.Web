import type { ReactNode } from 'react'
import { Cat, Dog, PawPrint } from 'lucide-react'
import i18n from '../i18n'
import type { PetGender, PetSize, PetSpecies } from '../types/api'
import { cn } from './ui'

/**
 * Pet-domain labels, kept as record-shaped lookups because ~13 pages read
 * them as `speciesLabels[pet.species]`. Each access resolves through i18n, so
 * the value follows the active language; `LocaleBoundary` in App.tsx remounts
 * the tree on a language change, which keeps these in step.
 */
function translatedRecord<K extends string>(prefix: string): Record<K, string> {
  return new Proxy({} as Record<K, string>, {
    get: (target, key) => {
      // Tooling (React Refresh, console inspection) probes proxies with symbol
      // keys. Stringifying a symbol throws, so let those fall through to the
      // empty target instead of building an i18n key from them.
      if (typeof key === 'symbol') return Reflect.get(target, key)
      return i18n.t(`${prefix}.${key}` as 'pet.ageUnknown')
    },
  })
}

export const speciesLabels = translatedRecord<PetSpecies>('pet.species')
export const genderLabels = translatedRecord<PetGender>('pet.gender')
export const sizeLabels = translatedRecord<PetSize>('pet.size')

/** Line icons rather than emoji, so they inherit colour and size. */
export const speciesIcons: Record<PetSpecies, ReactNode> = {
  Dog: <Dog />,
  Cat: <Cat />,
  Other: <PawPrint />,
}

function ageLabel(months: number) {
  if (months < 12) {
    return i18n.t('pet.ageMonths', { count: Math.max(months, 1) })
  }
  return i18n.t('pet.ageYears', { count: Math.floor(months / 12) })
}

export function formatAge(birthDate: string | null | undefined) {
  if (!birthDate) return i18n.t('pet.ageUnknown')
  const birth = new Date(birthDate)
  if (Number.isNaN(birth.getTime())) return i18n.t('pet.ageUnknown')

  const now = new Date()
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth()
  if (now.getDate() < birth.getDate()) months -= 1
  if (months < 0) return i18n.t('pet.ageUnknown')

  return ageLabel(months)
}

export function formatAgeMonths(months: number | null | undefined) {
  if (months === null || months === undefined) return i18n.t('pet.ageUnknown')
  return ageLabel(months)
}

/**
 * Photo container with a warm gradient placeholder. The species icon shows
 * only when there is no photo.
 */
export function PetPhotoFrame({
  src,
  species,
  alt,
  className,
  iconClassName,
}: {
  src?: string | null
  species: PetSpecies
  alt?: string
  className?: string
  iconClassName?: string
}) {
  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-brand-100 via-surface-2 to-accent-soft dark:from-brand-950 dark:via-surface-2 dark:to-accent-bg',
        className,
      )}
    >
      {src ? (
        <img src={src} alt={alt ?? ''} className="h-full w-full object-cover" />
      ) : (
        <span
          aria-hidden
          className={cn('text-brand/35 dark:text-brand/30 [&>svg]:size-14', iconClassName)}
        >
          {speciesIcons[species]}
        </span>
      )}
    </div>
  )
}
