import { Component, type ReactNode } from 'react'
import { getErrorMessage, handleError } from '../shared/lib/errors'
import { Button, Toast } from '../shared/ui'

type Props = { children: ReactNode }
type State = { error: Error | null }

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error) {
    handleError(error)
  }

  render() {
    if (this.state.error) {
      return (
        <main className="grid min-h-screen place-items-center bg-canvas px-5 text-center">
          <section className="max-w-md">
            <Toast message={getErrorMessage(this.state.error)} variant="error" />
            <h1 className="text-lg font-semibold text-ink">Не удалось открыть страницу</h1>
            <p className="mt-2 text-sm text-muted">
              Перезагрузите приложение. Если ошибка повторится, сообщите администратору.
            </p>
            <Button className="mt-5" onClick={() => window.location.reload()}>
              Перезагрузить
            </Button>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
