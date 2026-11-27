import { useState, type FormEvent } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { FormField } from './FormField'
import { Input } from './Input'
import { Textarea } from './Textarea'

export function ConfirmActionDialog({
  title,
  description,
  phrase,
  confirmLabel,
  reasonLabel = 'Причина',
  reasonRequired = true,
  onClose,
  onConfirm,
}: {
  title: string
  description: string
  phrase: string
  confirmLabel: string
  reasonLabel?: string
  reasonRequired?: boolean
  onClose: () => void
  onConfirm: (reason: string) => Promise<void>
}) {
  const [typedPhrase, setTypedPhrase] = useState('')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onConfirm(reason.trim())
      onClose()
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : 'Не удалось выполнить действие.',
      )
    } finally {
      setBusy(false)
    }
  }

  const close = () => {
    if (!busy) onClose()
  }

  return (
    <Dialog title={title} description={description} onClose={close} size="sm">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-900">
          <AlertTriangle className="mt-0.5 shrink-0" size={17} />
          <p>Запись исчезнет из действующего реестра, но останется в архиве вместе с историей.</p>
        </div>
        {reasonRequired && (
          <FormField label={reasonLabel} required>
            <Textarea
              required
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </FormField>
        )}
        <FormField label={`Для подтверждения введите: ${phrase}`} required>
          <Input
            autoComplete="off"
            value={typedPhrase}
            onChange={(event) => setTypedPhrase(event.target.value)}
            required
          />
        </FormField>
        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={close} disabled={busy}>
            Отмена
          </Button>
          <Button
            type="submit"
            variant="danger"
            disabled={busy || typedPhrase !== phrase || (reasonRequired && !reason.trim())}
          >
            {busy ? 'Выполняю…' : confirmLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
