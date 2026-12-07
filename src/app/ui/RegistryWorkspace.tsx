import { downloadMovementDocument } from '../../features/tablet-details'
import { ERROR_MESSAGES, handleError } from '../../shared/lib/errors'
import { useRegistry } from '../model/useRegistry'
import { LoadScreen } from './LoadScreen'
import { RegistryScreen } from './RegistryScreen'

export function RegistryWorkspace({
  notify,
  onLogout,
  onSessionExpired,
}: {
  notify: (message: string) => void
  onLogout: () => void
  onSessionExpired: () => void
}) {
  const { state, retry, refreshAfterSave } = useRegistry(onSessionExpired)

  if (state.status === 'loading') return <LoadScreen message="Загружаем реестр…" />
  if (state.status === 'error') {
    return (
      <LoadScreen
        message={
          state.afterSave
            ? 'Изменения сохранены в БД, но не удалось обновить реестр.'
            : ERROR_MESSAGES.REGISTRY_LOAD_FAILED
        }
        onRetry={retry}
        onLogout={onLogout}
      />
    )
  }

  const completeSave = async (message: string, movementTabletId?: string) => {
    notify(message)
    const refreshed = refreshAfterSave()
    if (movementTabletId) {
      try {
        await downloadMovementDocument(movementTabletId)
        notify(`${message}. Документ скачан для печати.`)
      } catch (error) {
        handleError(error)
      }
    }
    await refreshed
  }

  return <RegistryScreen registry={state.data} onLogout={onLogout} onSaved={completeSave} />
}
