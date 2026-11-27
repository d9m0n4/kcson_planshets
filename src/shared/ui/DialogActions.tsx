import { Button } from './Button'

export function DialogActions({
  onCancel,
  label = 'Сохранить',
  onSave,
  disabled = false,
}: {
  onCancel: () => void
  label?: string
  onSave?: () => void | Promise<void>
  disabled?: boolean
}) {
  return (
    <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
      <Button variant="secondary" onClick={onCancel}>
        Отмена
      </Button>
      <Button type={onSave ? 'button' : 'submit'} onClick={onSave} disabled={disabled}>
        {label}
      </Button>
    </div>
  )
}
