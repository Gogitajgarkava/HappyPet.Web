import { useEffect, useState } from 'react'
import { useIsFetching, useIsMutating } from '@tanstack/react-query'

const SHOW_DELAY_MS = 150

/** Thin bar at the top of the viewport while anything loads or saves. */
export function ProgressBar() {
  const busy = useIsFetching() + useIsMutating() > 0
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Delay showing so instant (cached) responses never flash the bar.
    const timer = setTimeout(() => setVisible(busy), busy ? SHOW_DELAY_MS : 0)
    return () => clearTimeout(timer)
  }, [busy])

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-110 h-0.5 overflow-hidden transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="animate-progress h-full w-1/3 rounded-r-full bg-brand" />
    </div>
  )
}
