import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import type { District, Employee, Tablet, VipnetKey, WorkerType } from '../../../entities/asset'
import { FormField } from '../../../shared/ui'

type Kind = 'tablet' | 'employee' | 'key'
const districts: District[] = ['Яранск', 'Кикнур', 'Санчурск', 'Тужа']
export function AddRecordModal({
  kind,
  onClose,
  onSave,
}: {
  kind: Kind
  onClose: () => void
  onSave: (value: Tablet | Employee | VipnetKey) => void
}) {
  const [name, setName] = useState('')
  const [serial, setSerial] = useState('')
  const [inventory, setInventory] = useState('')
  const [district, setDistrict] = useState<District>('Яранск')
  const [brand, setBrand] = useState<'Aquarius' | 'Prestigio'>('Aquarius')
  const [role, setRole] = useState<WorkerType>('Помощник по уходу')
  const [password, setPassword] = useState('')
  const [generatedAt, setGeneratedAt] = useState(() => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  })
  const [validUntil, setValidUntil] = useState('')
  const title =
    kind === 'tablet'
      ? 'Добавить планшет'
      : kind === 'employee'
        ? 'Добавить сотрудника'
        : 'Добавить VipNet-ключ'
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const id = `${kind}-${Date.now()}`
    if (kind === 'tablet')
      onSave({
        id,
        brand,
        model: brand === 'Aquarius' ? 'Cmp NS220' : 'Grace PMT4791',
        serial,
        inventory,
        district,
        status: 'В резерве',
        pin: '',
        changed: 'сегодня',
      } satisfies Tablet)
    if (kind === 'employee') onSave({ id, name, role, district } satisfies Employee)
    if (kind === 'key')
      onSave({
        id,
        name,
        password,
        generatedAt,
        validUntil: validUntil || undefined,
        status: 'Свободен',
      } satisfies VipnetKey)
  }
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/35 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <form onSubmit={submit} className="w-full max-w-[440px] rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Plus size={18} />
            </div>
            <h2 className="mt-4 text-base font-semibold text-ink">{title}</h2>
            <p className="mt-1 text-xs text-muted">Запись будет добавлена в демо-реестр.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={17} />
          </button>
        </div>
        <div className="mt-5 space-y-3">
          {kind === 'tablet' && (
            <>
              <FormField label="Марка">
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value as typeof brand)}
                  className={input}
                >
                  <option>Aquarius</option>
                  <option>Prestigio</option>
                </select>
              </FormField>
              <FormField label="Серийный номер">
                <input
                  required
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  placeholder="Например, ANS220…"
                  className={input}
                />
              </FormField>
              <FormField label="Инвентарный номер">
                <input
                  required
                  value={inventory}
                  onChange={(e) => setInventory(e.target.value)}
                  placeholder="Номер по учёту учреждения"
                  className={input}
                />
              </FormField>
              <FormField label="Подразделение">
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as District)}
                  className={input}
                >
                  {districts.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </FormField>
            </>
          )}
          {kind === 'employee' && (
            <>
              <FormField label="ФИО">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Фамилия, имя, отчество"
                  className={input}
                />
              </FormField>
              <FormField label="Должность">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as WorkerType)}
                  className={input}
                >
                  <option>Помощник по уходу</option>
                  <option>Соцработник</option>
                </select>
              </FormField>
              <FormField label="Подразделение">
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as District)}
                  className={input}
                >
                  {districts.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </FormField>
            </>
          )}
          {kind === 'key' && (
            <>
              <div className="rounded-lg bg-blue-50 px-3 py-2 text-[10px] leading-4 text-blue-800">
                Повторное имя ключа допустимо: каждая перегенерация сохраняется отдельной версией.
              </div>
              <FormField label="Название ключа">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Например, demo_vipnet_01"
                  className={input}
                />
              </FormField>
              <FormField label="Ключевая фраза">
                <input
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Пароль VipNet"
                  className={input}
                />
              </FormField>
              <FormField label="Дата генерации / получения">
                <input
                  required
                  type="date"
                  value={generatedAt}
                  onChange={(e) => setGeneratedAt(e.target.value)}
                  className={input}
                />
              </FormField>
              <FormField label="Действует до (если указано министерством)">
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className={input}
                />
              </FormField>
            </>
          )}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-line px-3.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Отмена
          </button>
          <button
            type="submit"
            className="h-9 rounded-lg bg-brand-600 px-4 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Добавить
          </button>
        </div>
      </form>
    </div>
  )
}
const input =
  'mt-1.5 h-10 w-full rounded-lg border border-line bg-white px-3 text-xs text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-blue-50'
