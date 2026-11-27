import { useState, type FormEvent } from 'react'
import {
  TABLET_BRANDS,
  type District,
  type Employee,
  type Tablet,
  type VipnetKey,
  type WorkerType,
} from '../../../entities/asset'
import { Dialog, DialogActions, FormField, Input, Select } from '../../../shared/ui'

type Kind = 'tablet' | 'employee' | 'key'
const districts: District[] = ['Яранск', 'Кикнур', 'Санчурск', 'Тужа']
const today = () => new Date().toISOString().slice(0, 10)

export function AddRecordModal({
  kind,
  onClose,
  onSave,
}: {
  kind: Kind
  onClose: () => void
  onSave: (value: Tablet | Employee | VipnetKey) => void | Promise<void>
}) {
  const [name, setName] = useState('')
  const [serial, setSerial] = useState('')
  const [inventory, setInventory] = useState('')
  const [district, setDistrict] = useState<District>('Яранск')
  const [brand, setBrand] = useState<Tablet['brand']>('Aquarius')
  const [role, setRole] = useState<WorkerType>('Помощник по уходу')
  const [password, setPassword] = useState('')
  const [generatedAt, setGeneratedAt] = useState(today)
  const [validUntil, setValidUntil] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const title =
    kind === 'tablet'
      ? 'Новый планшет'
      : kind === 'employee'
        ? 'Новый сотрудник'
        : 'Новая версия VipNet'
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const id = `${kind}-${crypto.randomUUID()}`
    setBusy(true)
    setError('')
    try {
      if (kind === 'tablet') {
        await onSave({
          id,
          brand,
          model:
            brand === 'Aquarius'
              ? 'Cmp NS220'
              : brand === 'Prestigio'
                ? 'Grace PMT4791'
                : brand === 'Dexp'
                  ? 'Ursus H310'
                  : brand === 'Blackview'
                    ? 'Не определена'
                    : 'Не определена',
          serial,
          inventory,
          district,
          status: 'В резерве',
          pin: '',
          changed: 'сейчас',
        } satisfies Tablet)
      } else if (kind === 'employee') {
        await onSave({ id, name: name.trim(), role, district } satisfies Employee)
      } else {
        await onSave({
          id,
          name: name.trim(),
          password,
          generatedAt,
          validUntil: validUntil || undefined,
          status: 'Свободен',
        } satisfies VipnetKey)
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Не удалось сохранить запись.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      title={title}
      description="Новая запись будет сохранена в базе данных."
      onClose={onClose}
      size="sm"
    >
      <form onSubmit={submit} className="space-y-4">
        {kind === 'tablet' && (
          <>
            <FormField label="Марка">
              <Select
                value={brand}
                onChange={(event) => setBrand(event.target.value as typeof brand)}
              >
                {TABLET_BRANDS.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Серийный номер">
              <Input
                value={serial}
                onChange={(event) => setSerial(event.target.value)}
                placeholder="Например, ANS220…"
              />
            </FormField>
            <FormField label="Инвентарный номер">
              <Input
                required
                value={inventory}
                onChange={(event) => setInventory(event.target.value)}
              />
            </FormField>
            <FormField label="Подразделение">
              <Select
                value={district}
                onChange={(event) => setDistrict(event.target.value as District)}
              >
                {districts.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </Select>
            </FormField>
          </>
        )}
        {kind === 'employee' && (
          <>
            <FormField label="ФИО">
              <Input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Фамилия, имя, отчество"
              />
            </FormField>
            <FormField label="Должность">
              <Select value={role} onChange={(event) => setRole(event.target.value as WorkerType)}>
                <option>Помощник по уходу</option>
                <option>Соцработник</option>
              </Select>
            </FormField>
            <FormField label="Подразделение">
              <Select
                value={district}
                onChange={(event) => setDistrict(event.target.value as District)}
              >
                {districts.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </Select>
            </FormField>
          </>
        )}
        {kind === 'key' && (
          <>
            <p className="rounded-md bg-brand-50 px-3 py-2 text-xs leading-5 text-brand-700">
              Перевыпуск ключа добавляется отдельной версией.
            </p>
            <FormField label="Название ключа">
              <Input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Имя из файла VipNet"
              />
            </FormField>
            <FormField label="Ключевая фраза">
              <Input
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </FormField>
            <FormField label="Дата генерации">
              <Input
                required
                type="date"
                value={generatedAt}
                onChange={(event) => setGeneratedAt(event.target.value)}
              />
            </FormField>
            <FormField label="Действует до">
              <Input
                type="date"
                value={validUntil}
                onChange={(event) => setValidUntil(event.target.value)}
              />
            </FormField>
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}
        <DialogActions
          onCancel={onClose}
          label={busy ? 'Сохранение…' : 'Добавить'}
          disabled={busy}
        />
      </form>
    </Dialog>
  )
}
