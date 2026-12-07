import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useToast } from '../components/ui'

export interface Coordinates {
  latitude: number
  longitude: number
}

/**
 * Asks the browser where the user is. Browsers only allow this on secure pages
 * (HTTPS, or localhost during development).
 */
export function useGeolocation() {
  const { t } = useTranslation()
  const toast = useToast()
  const [locating, setLocating] = useState(false)

  function locate(onFound: (coordinates: Coordinates) => void) {
    if (!navigator.geolocation) {
      toast.error(t('lost.locationDenied'))
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false)
        onFound({
          latitude: Number(position.coords.latitude.toFixed(5)),
          longitude: Number(position.coords.longitude.toFixed(5)),
        })
      },
      () => {
        setLocating(false)
        toast.error(t('lost.locationDenied'))
      },
      { timeout: 10_000 },
    )
  }

  return { locating, locate }
}
