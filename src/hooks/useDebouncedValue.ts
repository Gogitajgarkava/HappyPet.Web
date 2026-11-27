import { useEffect, useState } from 'react'

/**
 * Delays propagating a value until it has been stable for `delay` ms.
 * Used so search boxes filter as you type without a request per keystroke.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
