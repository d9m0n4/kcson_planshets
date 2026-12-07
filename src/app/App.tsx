import { ERROR_MESSAGES } from '../shared/lib/errors'
import { Toast } from '../shared/ui'
import { LoginScreen } from './LoginScreen'
import { useNotifications } from './model/useNotifications'
import { useSession } from './model/useSession'
import { LoadScreen } from './ui/LoadScreen'
import { RegistryWorkspace } from './ui/RegistryWorkspace'

export function App() {
  const { notice, notify } = useNotifications()
  const session = useSession()

  return (
    <>
      {session.status === 'checking' && <LoadScreen message="Проверяем сессию…" />}
      {session.status === 'error' && (
        <LoadScreen message={ERROR_MESSAGES.SESSION_CHECK_FAILED} onRetry={session.retry} />
      )}
      {session.status === 'anonymous' && <LoginScreen onLogin={session.login} />}
      {session.status === 'authenticated' && (
        <RegistryWorkspace
          notify={notify}
          onLogout={session.logout}
          onSessionExpired={session.expire}
        />
      )}
      {notice && <Toast message={notice.message} variant={notice.variant} />}
    </>
  )
}
