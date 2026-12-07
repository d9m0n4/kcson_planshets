import { Button } from '../../shared/ui'

export function LoadScreen({
  message,
  onRetry,
  onLogout,
}: {
  message: string
  onRetry?: () => void
  onLogout?: () => void
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-5 text-center">
      <div>
        <p className="text-sm text-slate-700" role={onRetry ? 'alert' : 'status'}>
          {message}
        </p>
        {onRetry && (
          <div className="mt-4 flex justify-center gap-2">
            <Button onClick={onRetry}>Повторить загрузку</Button>
            {onLogout && (
              <Button variant="secondary" onClick={onLogout}>
                Выйти
              </Button>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
