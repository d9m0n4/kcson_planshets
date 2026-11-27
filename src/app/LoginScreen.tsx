import { useState, type FormEvent } from 'react'
import { Button, FormField, Input } from '../shared/ui'

export function LoginScreen({
  onLogin,
}: {
  onLogin: (login: string, password: string) => Promise<void>
}) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onLogin(login, password)
    } catch {
      setError('Не удалось войти. Проверьте логин и пароль администратора.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-line bg-white p-7 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-slate-900">Учёт планшетов</h1>
        <p className="mt-2 text-sm text-muted">Войдите как администратор, чтобы открыть реестр.</p>
        <div className="mt-6 space-y-4">
          <FormField label="Логин" required>
            <Input
              autoComplete="username"
              value={login}
              onChange={(event) => setLogin(event.target.value)}
              required
            />
          </FormField>
          <FormField label="Пароль" required>
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </FormField>
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy} className="mt-6 w-full">
          {busy ? 'Входим…' : 'Войти'}
        </Button>
      </form>
    </main>
  )
}
