import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Jumps to the top on route changes; query-string changes (filters, paging) keep position. */
export function ScrollToTop() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return null
}
