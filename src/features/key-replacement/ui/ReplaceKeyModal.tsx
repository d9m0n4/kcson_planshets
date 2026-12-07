import { useState } from 'react'
import { ArrowRight, KeyRound } from 'lucide-react'
import type { Tablet } from '../../../entities/tablet'
import {
  PREVIOUS_KEY_STATUSES,
  VIPNET_KEY_STATUS,
  type VipnetKey,
} from '../../../entities/vipnet-key'
import { Button, Dialog, DialogActions, FormField, Select } from '../../../shared/ui'
import { formatKeyDate } from '../../../shared/utils'
import { handleError } from '../../../shared/lib/errors'

type PreviousKeyStatus = (typeof PREVIOUS_KEY_STATUSES)[number]

export function ReplaceKeyModal({
  tablet,
  keys,
  currentKey,
  onClose,
  onConfirm,
}: {
  tablet: Tablet
  keys: VipnetKey[]
  currentKey?: VipnetKey
  onClose: () => void
  onConfirm: (newKeyId: string, oldStatus: PreviousKeyStatus) => Promise<void>
}) {
  const available = keys.filter((key) => key.status === VIPNET_KEY_STATUS.AVAILABLE)
  const [nextId, setNextId] = useState(available[0]?.id || '')
  const [oldStatus, setOldStatus] = useState<PreviousKeyStatus>(VIPNET_KEY_STATUS.DEFECTIVE)
  const [busy, setBusy] = useState(false)
  const confirm = async () => {
    setBusy(true)
    try {
      await onConfirm(nextId, oldStatus)
    } catch (submitError) {
      handleError(submitError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      title="Замена VipNet-ключа"
      description={`Выберите свободный ключ для планшета ${tablet.serial || 'без серийного номера'}.`}
      onClose={onClose}
      size="md"
    >
      <div className="mb-5 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <KeyRound size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-slate-500">Сейчас назначен</p>
          <p className="mt-0.5 truncate font-mono text-xs font-medium text-slate-900">
            {currentKey?.name || 'Нет ключа'}
          </p>
        </div>
        <ArrowRight size={15} className="shrink-0 text-slate-400" />
        <div className="shrink-0 text-right">
          <p className="text-[11px] text-slate-500">Свободно</p>
          <p className="mt-0.5 text-xs font-semibold text-slate-900">{available.length}</p>
        </div>
      </div>

      {available.length ? (
        <div className="space-y-4">
          <FormField label="Новый ключ">
            <Select value={nextId} onChange={(event) => setNextId(event.target.value)}>
              {available.map((key) => (
                <option key={key.id} value={key.id}>
                  {key.name} · {formatKeyDate(key.generatedAt)}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Что сделать со старой версией">
            <Select
              value={oldStatus}
              onChange={(event) => setOldStatus(event.target.value as PreviousKeyStatus)}
            >
              <option value={VIPNET_KEY_STATUS.DEFECTIVE}>Отметить как неисправную</option>
              <option value={VIPNET_KEY_STATUS.AVAILABLE}>Вернуть в резерв</option>
              <option value={VIPNET_KEY_STATUS.REPLACED}>Архивировать как предыдущую версию</option>
            </Select>
          </FormField>
          <DialogActions
            onCancel={onClose}
            label={busy ? 'Сохранение…' : 'Заменить ключ'}
            onSave={confirm}
            disabled={busy}
          />
        </div>
      ) : (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-5 text-amber-800">
          Свободных VipNet-ключей нет. Добавьте или освободите ключ, чтобы выполнить замену.
          <div className="mt-4 flex justify-end">
            <Button variant="secondary" onClick={onClose}>
              Закрыть
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  )
}
