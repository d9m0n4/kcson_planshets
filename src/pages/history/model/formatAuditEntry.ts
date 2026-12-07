import { TABLET_STATUS } from '../../../entities/tablet'
import { VIPNET_KEY_STATUS } from '../../../entities/vipnet-key'
import { EMPLOYMENT_STATUS } from '../../../entities/employee'
import type { AuditEntry } from '../../../entities/audit-entry'

const statusLabels: Record<string, string> = {
  in_use: TABLET_STATUS.IN_USE,
  reserve: TABLET_STATUS.RESERVE,
  attention: TABLET_STATUS.ATTENTION,
  repair: TABLET_STATUS.REPAIR,
  broken: TABLET_STATUS.BROKEN,
  retired: TABLET_STATUS.RETIRED,
  [EMPLOYMENT_STATUS.ACTIVE]: 'Работает',
  [EMPLOYMENT_STATUS.DISMISSED]: 'Уволен',
  available: VIPNET_KEY_STATUS.AVAILABLE,
  defective: VIPNET_KEY_STATUS.DEFECTIVE,
}

const fieldLabels: Record<string, string> = {
  brand: 'Марка',
  model: 'Модель',
  serial_number: 'Заводской номер',
  inventory_number: 'Инвентарный номер',
  status: 'Состояние',
  full_name: 'ФИО',
  position: 'Должность',
  accounts: 'Учётные записи',
  password_changed: 'Пароль',
  vipnet_key_version: 'Версия VipNet-ключа',
  valid_until: 'Действует до',
  generated_at: 'Дата выпуска',
  name: 'Название',
}

type AuditRow = Record<string, unknown>
function readChanges(value: unknown): Record<string, unknown> {
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value)
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
    } catch {
      return {}
    }
  }
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function formatValue(field: string, value: unknown): string {
  if (value == null || value === '') return 'не указано'
  if (field === 'status' || field === 'employment_status') {
    return statusLabels[String(value)] || String(value)
  }
  if (field === 'accounts' && Array.isArray(value)) return value.join(', ')
  if (typeof value === 'boolean') return value ? 'да' : 'нет'
  return String(value)
}

function describeCreated(entity: string, source: unknown): string {
  const origin = String(source || '')
  if (entity === 'tablet' && origin.startsWith('inventory-correction')) {
    return 'Планшет добавлен из исходного реестра'
  }
  if (origin === 'excel') {
    if (entity === 'tablet') return 'Планшет импортирован из Excel'
    if (entity === 'employee') return 'Сотрудник импортирован из Excel'
    if (entity === 'vipnet_key') return 'Версия VipNet-ключа импортирована из Excel'
    return 'Запись импортирована из Excel'
  }
  if (entity === 'tablet') return 'Планшет добавлен'
  if (entity === 'employee') return 'Сотрудник добавлен'
  if (entity === 'vipnet_key') return 'Версия VipNet-ключа добавлена'
  return 'Запись добавлена'
}

function describeTitle(action: string, entity: string, changes: Record<string, unknown>): string {
  if (action === 'created') return describeCreated(entity, changes.source)
  if (action === 'assigned') return 'Планшет выдан сотруднику'
  if (action === 'returned') return 'Планшет возвращён в резерв'
  if (action === 'deleted') return 'Запись архивирована'
  if (entity === 'employee' && changes.employment_status === EMPLOYMENT_STATUS.DISMISSED)
    return 'Сотрудник уволен'
  if (entity === 'tablet' && changes.status && typeof changes.status === 'object') {
    const next = (changes.status as Record<string, unknown>).new
    if (next === 'retired') return 'Планшет списан'
    if (next === 'repair') return 'Планшет отправлен в ремонт'
  }
  if (entity === 'vipnet_key') return 'Данные VipNet-ключа изменены'
  if (entity === 'employee') return 'Данные сотрудника изменены'
  if (entity === 'tablet') return 'Данные планшета изменены'
  return 'Данные записи изменены'
}

function describeDetails(entity: string, action: string, changes: Record<string, unknown>): string {
  const details: string[] = []
  const source = String(changes.source || '')

  if (changes.inventory) details.push(`Инв. № ${String(changes.inventory)}`)
  if (changes.name && (entity === 'employee' || entity === 'vipnet_key')) {
    details.push(`${entity === 'employee' ? 'ФИО' : 'Ключ'}: ${String(changes.name)}`)
  }

  for (const [field, change] of Object.entries(changes)) {
    if (
      [
        'source',
        'inventory',
        'catalogMatched',
        'employeeAssigned',
        'employee_assigned',
        'reason',
        'name',
      ].includes(field)
    ) {
      continue
    }
    if (change && typeof change === 'object' && !Array.isArray(change)) {
      const diff = change as Record<string, unknown>
      if ('old' in diff || 'new' in diff) {
        if (field === 'department_id') {
          details.push('Подразделение изменено')
        } else if (fieldLabels[field]) {
          const previous = formatValue(field, diff.old)
          const next = formatValue(field, diff.new)
          details.push(`${fieldLabels[field]}: ${previous} → ${next}`)
        }
        continue
      }
    }
    if (field === 'status') details.push(`Состояние: ${formatValue(field, change)}`)
    else if (field === 'employment_status')
      details.push(`Статус сотрудника: ${formatValue(field, change)}`)
    else if (field === 'employee_id' && change) details.push('Планшет назначен сотруднику')
    else if (field === 'accounts' && Array.isArray(change))
      details.push(`Учётные записи: ${change.join(', ')}`)
    else if (field === 'password_changed' && change) details.push('Пароль изменён')
    else if (fieldLabels[field])
      details.push(`${fieldLabels[field]}: ${formatValue(field, change)}`)
  }

  if (changes.reason) details.push(`Причина: ${String(changes.reason)}`)
  if (changes.employeeAssigned === true || changes.employee_assigned === true) {
    details.push('Назначение сотруднику восстановлено')
  }
  if (changes.employeeAssigned === false || changes.employee_assigned === false) {
    details.push('Планшет пока не назначен сотруднику')
  }
  if (source === 'excel') details.push('Источник: Excel')
  if (source.startsWith('inventory-correction'))
    details.push('Источник: реестр планшетов на 23.12.2025')

  if (!details.length && action === 'created') details.push('Запись сохранена в реестр')
  if (!details.length) details.push('Изменения сохранены')
  return details.join(' · ')
}

export function formatAuditEntry(row: AuditRow): AuditEntry {
  const changes = readChanges(row.changes)
  const entity = String(row.entity_type || '')
  const action = String(row.action || '')
  const serializedChanges = JSON.stringify(changes)
  return {
    id: String(row.id),
    title: describeTitle(action, entity, changes),
    detail: describeDetails(entity, action, changes),
    date: String(row.changed_at),
    type:
      entity === 'vipnet_key'
        ? 'key'
        : serializedChanges.includes('password_changed')
          ? 'password'
          : 'device',
  }
}
