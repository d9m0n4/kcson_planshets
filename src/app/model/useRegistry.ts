import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '../../shared/api'
import { fetchRegistry, type Registry } from '../api/registry'

type RegistryState =
  | { status: 'loading' }
  | { status: 'ready'; data: Registry }
  | { status: 'error'; afterSave: boolean }

export function useRegistry(onSessionExpired: () => void) {
  const [state, setState] = useState<RegistryState>({ status: 'loading' })
  const active = useRef(false)
  const pending = useRef<AbortController | undefined>(undefined)

  const reload = useCallback(
    (afterSave = false) => {
      if (!active.current) return Promise.resolve()
      pending.current?.abort()
      const controller = new AbortController()
      pending.current = controller
      return fetchRegistry(controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setState({ status: 'ready', data })
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return
          if (error instanceof ApiError && error.status === 401) onSessionExpired()
          else setState({ status: 'error', afterSave })
        })
        .finally(() => {
          if (pending.current === controller) pending.current = undefined
        })
    },
    [onSessionExpired],
  )

  useEffect(() => {
    active.current = true
    void reload()
    return () => {
      active.current = false
      pending.current?.abort()
    }
  }, [reload])

  const retry = () => {
    const afterSave = state.status === 'error' && state.afterSave
    setState({ status: 'loading' })
    void reload(afterSave)
  }

  return { state, retry, refreshAfterSave: () => reload(true) }
}
