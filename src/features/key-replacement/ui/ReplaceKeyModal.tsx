import { useState } from 'react'
import { ArrowRight, KeyRound, X } from 'lucide-react'
import type { Tablet, VipnetKey } from '../../../entities/asset'
import { formatKeyDate } from '../../../shared/ui'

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
  onConfirm: (newKeyId: string, oldStatus: 'Свободен' | 'Неисправен' | 'Заменён') => void
}) {
  const available = keys.filter((key) => key.status === 'Свободен')
  const [nextId, setNextId] = useState(available[0]?.id || '')
  const [oldStatus, setOldStatus] = useState<'Свободен' | 'Неисправен' | 'Заменён'>('Неисправен')
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/35 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-[450px] rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <KeyRound size={18} />
            </div>
            <h2 className="mt-4 text-base font-semibold text-ink">Замена VipNet-ключа</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Выберите свободный ключ для планшета {tablet.serial}.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={17} />
          </button>
        </div>
        <div className="my-5 flex items-center gap-2 rounded-xl bg-slate-50 p-3">
          <div className="min-w-0 flex-1">
            <div className="text-[10px] text-muted">Сейчас назначен</div>
            <div className="mt-1 truncate font-mono text-xs font-medium text-ink">
              {currentKey?.name || 'Нет ключа'}
            </div>
          </div>
          <ArrowRight size={15} className="text-slate-400" />
          <div className="min-w-0 flex-1">
            <div className="text-[10px] text-muted">Свободных ключей</div>
            <div className="mt-1 text-xs font-semibold text-ink">{available.length}</div>
          </div>
        </div>
        {available.length ? (
          <>
            <label className="block text-[11px] font-medium text-slate-600">
              Новый ключ
              <select
                value={nextId}
                onChange={(e) => setNextId(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-line bg-white px-3 text-xs text-ink outline-none focus:border-brand-500"
              >
                {available.map((key) => (
                  <option key={key.id} value={key.id}>
                    {key.name} · {formatKeyDate(key.generatedAt)}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-[11px] font-medium text-slate-600">
              Что сделать со старой версией
              <select
                value={oldStatus}
                onChange={(e) =>
                  setOldStatus(e.target.value as 'Свободен' | 'Неисправен' | 'Заменён')
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-line bg-white px-3 text-xs text-ink outline-none focus:border-brand-500"
              >
                <option value="Неисправен">Отметить как неисправную</option>
                <option value="Свободен">Вернуть в резерв</option>
                <option value="Заменён">Архивировать как предыдущую версию</option>
              </select>
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={onClose}
                className="h-9 rounded-lg border border-line px-3.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Отмена
              </button>
              <button
                onClick={() => onConfirm(nextId, oldStatus)}
                className="h-9 rounded-lg bg-brand-600 px-4 text-xs font-semibold text-white hover:bg-brand-700"
              >
                Заменить ключ
              </button>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
            Свободных VipNet-ключей нет. Добавьте или освободите ключ, чтобы выполнить замену.
          </div>
        )}
      </div>
    </div>
  )
}
