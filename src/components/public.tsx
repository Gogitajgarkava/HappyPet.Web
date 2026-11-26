import type { PetGender, PetSize, PetSpecies } from '../types/api'
import { cn } from './ui'

export const speciesLabels: Record<PetSpecies, string> = {
  Dog: 'ძაღლი',
  Cat: 'კატა',
  Other: 'სხვა',
}

export const speciesIcons: Record<PetSpecies, string> = {
  Dog: '🐶',
  Cat: '🐱',
  Other: '🐾',
}

export const genderLabels: Record<PetGender, string> = {
  Male: 'მამრი',
  Female: 'მდედრი',
  Neutered: 'კასტრირებული',
  Spayed: 'სტერილიზებული',
}

export const sizeLabels: Record<PetSize, string> = {
  Small: 'პატარა',
  Medium: 'საშუალო',
  Large: 'დიდი',
}

export function formatAge(birthDate: string | null | undefined) {
  if (!birthDate) return 'ასაკი უცნობია'
  const birth = new Date(birthDate)
  if (Number.isNaN(birth.getTime())) return 'ასაკი უცნობია'
  const now = new Date()
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth()
  if (now.getDate() < birth.getDate()) months -= 1
  if (months < 0) return 'ასაკი უცნობია'
  if (months < 12) return `${Math.max(months, 1)} თვის`
  return `${Math.floor(months / 12)} წლის`
}

export function formatAgeMonths(months: number | null | undefined) {
  if (months === null || months === undefined) return 'ასაკი უცნობია'
  if (months < 12) return `${Math.max(months, 1)} თვის`
  return `${Math.floor(months / 12)} წლის`
}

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
        'relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-brand-50 to-amber-50',
        className,
      )}
    >
      {src ? (
        <img src={src} alt={alt ?? ''} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden className={cn('text-6xl', iconClassName)}>
          {speciesIcons[species]}
        </span>
      )}
    </div>
  )
}
