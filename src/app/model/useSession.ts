import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, request, sendJson } from '../../shared/api'
import { handleError } from '../../shared/lib/errors'

type SessionStatus = 'checking' | 'anonymous' | 'authenticated' | 'error'

export function useSession() {
  const [status, setStatus] = useState<SessionStatus>('checking')
  const [checkingAttempt, setCheckingAttempt] = useState(0)
  const signingOut = useRef(false)

  const expire = useCallback(() => setStatus('anonymous'), [])
  const retry = () => {
    setStatus('checking')
    setCheckingAttempt((attempt) => attempt + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    const check = async () => {
      try {
        await request('/api/session', { signal: controller.signal }, 'SESSION_CHECK_FAILED')
        if (!controller.signal.aborted) setStatus('authenticated')
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) {
          expire()
        } else {
          setStatus('error')
          handleError(error)
        }
      }
    }
    void check()
    return () => controller.abort()
  }, [checkingAttempt, expire])

  const login = async (login: string, password: string) => {
    await sendJson('/api/login', 'POST', { login, password }, 'LOGIN_FAILED')
    setStatus('authenticated')
  }

  const logout = async () => {
    if (signingOut.current) return
    signingOut.current = true
    try {
      await request('/api/logout', { method: 'POST' }, 'LOGOUT_FAILED')
      expire()
    } catch (error) {
      handleError(error)
    } finally {
      signingOut.current = false
    }
  }

  return { status, retry, login, logout, expire }
}
