import { useCallback, useEffect, useRef, useState } from 'react'
import { ERROR_TOAST_EVENT, handleError } from '../../shared/lib/errors'

type Notice = { message: string; variant: 'success' | 'error' }

export function useNotifications() {
  const [notice, setNotice] = useState<Notice>()
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback((message: string, variant: Notice['variant']) => {
    window.clearTimeout(timer.current)
    setNotice({ message, variant })
    timer.current = window.setTimeout(() => setNotice(undefined), variant === 'error' ? 5000 : 2500)
  }, [])

  useEffect(() => {
    const onErrorToast = (event: Event) => {
      const { message } = (event as CustomEvent<{ message: string }>).detail
      show(message, 'error')
    }
    const onWindowError = (event: ErrorEvent) => handleError(event.error || event.message)
    const onUnhandledRejection = (event: PromiseRejectionEvent) => handleError(event.reason)

    window.addEventListener(ERROR_TOAST_EVENT, onErrorToast)
    window.addEventListener('error', onWindowError)
    window.addEventListener('unhandledrejection', onUnhandledRejection)
    return () => {
      window.removeEventListener(ERROR_TOAST_EVENT, onErrorToast)
      window.removeEventListener('error', onWindowError)
      window.removeEventListener('unhandledrejection', onUnhandledRejection)
      window.clearTimeout(timer.current)
    }
  }, [show])

  return { notice, notify: (message: string) => show(message, 'success') }
}
