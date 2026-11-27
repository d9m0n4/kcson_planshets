import { useState, type FormEvent } from 'react'
import { Archive, Save } from 'lucide-react'
import type { PasswordHistory, VipnetKey } from '../../../entities/asset'
import {
  Button,
  ConfirmActionDialog,
  Dialog,
  FormField,
  Input,
  SecretValue,
} from '../../../shared/ui'

export function KeyDetailsDialog({
  item,
  history,
  onClose,
  onSave,
  onArchive,
}: {
  item: VipnetKey
  history: PasswordHistory[]
  onClose: () => void
  onSave: (updated: VipnetKey) => Promise<void>
  onArchive: (item: VipnetKey, reason: string) => Promise<void>
}) {
  const [name, setName] = useState(item.name)
  const [generatedAt, setGeneratedAt] = useState(item.generatedAt)
  const [validUntil, setValidUntil] = useState(item.validUntil || '')
  const [password, setPassword] = useState(item.password)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [archiveOpen, setArchiveOpen] = useState(false)
  const archived = item.status === 'Заменён'
  const previousPasswords = history.filter((entry) => entry.entityId === item.id)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave({
        ...item,
        name: name.trim(),
        generatedAt,
        validUntil: validUntil || undefined,
        password,
      })
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Не удалось сохранить ключ.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Dialog
        title="Версия VipNet-ключа"
        description="Изменение пароля создаёт новую запись истории. Название изменится у всех выпусков этого ключа."
        onClose={onClose}
        size="sm"
      >
        <form onSubmit={submit} className="space-y-4">
          <FormField label="Название ключа" required>
            <Input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={archived}
            />
          </FormField>
          <FormField label="Дата выпуска" required>
            <Input
              required
              type="date"
              value={generatedAt}
              onChange={(event) => setGeneratedAt(event.target.value)}
              disabled={archived}
            />
          </FormField>
          <FormField label="Действует до">
            <Input
              type="date"
              value={validUntil}
              onChange={(event) => setValidUntil(event.target.value)}
              disabled={archived}
            />
          </FormField>
          <FormField label="Пароль ключа" required>
            <Input
              required
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={archived}
            />
          </FormField>
          {previousPasswords.length > 0 && (
            <section className="rounded-lg border border-slate-200 p-3">
              <h3 className="mb-2 text-xs font-semibold text-slate-800">Предыдущие пароли</h3>
              <div className="space-y-2">
                {previousPasswords.map((entry) => (
                  <SecretValue key={entry.id} label={entry.date} value={entry.previous} />
                ))}
              </div>
            </section>
          )}
          {archived && (
            <p className="rounded-md bg-slate-100 px-3 py-2 text-xs text-slate-600">
              Архивная версия доступна только для просмотра.
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-rose-700">
              {error}
            </p>
          )}
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
            {!archived ? (
              <Button variant="danger" onClick={() => setArchiveOpen(true)} disabled={busy}>
                <Archive size={14} /> Архивировать
              </Button>
            ) : (
              <span />
            )}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={onClose} disabled={busy}>
                Отмена
              </Button>
              {!archived && (
                <Button type="submit" disabled={busy}>
                  {busy ? (
                    'Сохранение…'
                  ) : (
                    <>
                      <Save size={14} /> Сохранить
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </form>
      </Dialog>
      {archiveOpen && (
        <ConfirmActionDialog
          title="Архивировать версию ключа"
          description={`Версия «${item.name}» будет снята с назначения и скрыта из действующих ключей.`}
          phrase="УДАЛИТЬ"
          confirmLabel="Удалить и архивировать"
          reasonLabel="Причина архивации"
          onClose={() => setArchiveOpen(false)}
          onConfirm={(reason) => onArchive(item, reason)}
        />
      )}
    </>
  )
}
