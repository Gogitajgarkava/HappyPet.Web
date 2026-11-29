import { useCallback } from 'react'
import { useToast } from '../components/ui'

export type NotifyMessage = { tone: 'success' | 'danger' | 'info'; text: string } | null

/**
 * Shows page feedback as a toast, so it is visible wherever the user has
 * scrolled. Passing `null` is a no-op, matching the old inline-alert API.
 */
export function useNotify() {
  const toast = useToast()
  return useCallback(
    (message: NotifyMessage) => {
      if (!message) return
      if (message.tone === 'success') toast.success(message.text)
      else if (message.tone === 'info') toast.info(message.text)
      else toast.error(message.text)
    },
    [toast],
  )
}
