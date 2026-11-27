import { useState } from 'react'
import { cn } from './ui'
import { PetPhotoFrame } from './public'
import type { PetSpecies } from '../types/api'

interface GalleryPhoto {
  id: number
  url: string
  isPrimary: boolean
}

/**
 * Main image with a thumbnail strip. Lives outside `components/ui` because it
 * needs the pet-domain `PetPhotoFrame`, and importing that from inside the UI
 * barrel would be circular.
 */
export function PhotoGallery({
  photos,
  species,
  alt,
  className,
}: {
  photos: GalleryPhoto[]
  species: PetSpecies
  alt: string
  className?: string
}) {
  const [activeId, setActiveId] = useState<number | null>(null)

  const active =
    photos.find((photo) => photo.id === activeId) ??
    photos.find((photo) => photo.isPrimary) ??
    photos[0]

  return (
    <div className={className}>
      <PetPhotoFrame
        src={active?.url}
        species={species}
        alt={alt}
        className="aspect-4/3 w-full rounded-soft"
        iconClassName="[&>svg]:size-24"
      />

      {photos.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2.5">
          {photos.map((photo) => {
            const isActive = active?.id === photo.id
            return (
              <button
                key={photo.id}
                type="button"
                aria-label={alt}
                aria-pressed={isActive}
                onClick={() => setActiveId(photo.id)}
                className={cn(
                  'overflow-hidden rounded-control border-2 transition',
                  isActive
                    ? 'border-brand'
                    : 'border-transparent opacity-70 hover:opacity-100',
                )}
              >
                <img src={photo.url} alt="" className="aspect-square w-full object-cover" />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
