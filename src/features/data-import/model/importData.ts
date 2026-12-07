import type * as XLSXTypes from 'xlsx'
import { EMPLOYEE_ROLES } from '../../../entities/employee'
import { DISTRICTS } from '../../../entities/department'
import { SYSTEM_ACCOUNT_SYSTEM } from '../../../entities/system-account'
import { IMPORTABLE_TABLET_STATUSES, TABLET_STATUS } from '../../../entities/tablet'

export type ImportKind = 'employees' | 'tablets' | 'keys'
export type ImportRow = Record<string, string>

export const importKinds: Record<
  ImportKind,
  { title: string; fileName: string; headers: string[]; guide: string[] }
> = {
  employees: {
    title: 'Сотрудники',
    fileName: 'шаблон-сотрудники.xlsx',
    headers: [
      'ФИО*',
      'Должность',
      'Подразделение*',
      'Логин ЕАИС',
      'Пароль ЕАИС',
      'Логин ЕИСДУ',
      'Пароль ЕИСДУ',
    ],
    guide: [
      `ФИО и подразделение обязательны. Должность: ${EMPLOYEE_ROLES.map((role) => `«${role}»`).join(' или ')}.`,
      'Для каждой учётной записи заполните и логин, и пароль либо оставьте обе ячейки пустыми.',
      `Допустимые подразделения: ${DISTRICTS.join(', ')}.`,
    ],
  },
  tablets: {
    title: 'Планшеты',
    fileName: 'шаблон-планшеты.xlsx',
    headers: [
      'Марка*',
      'Модель*',
      'Заводской номер',
      'Инвентарный номер*',
      'Подразделение*',
      'Состояние',
      'Причина списания',
      'Пароль планшета',
      'SIM-карта',
    ],
    guide: [
      'Обязательны марка, модель, инвентарный номер и подразделение. Заводской номер можно добавить позже.',
      `Состояние можно оставить пустым — тогда планшет попадёт в резерв. Допустимы: ${IMPORTABLE_TABLET_STATUSES.join(', ')}.`,
      'Для списанного планшета укажите причину. Планшеты импортируются без сотрудника и VipNet-ключа; назначьте их после загрузки в карточках.',
      'Номера и SIM указывайте как текст, чтобы Excel не убрал ведущие нули.',
    ],
  },
  keys: {
    title: 'VipNet-ключи',
    fileName: 'шаблон-vipnet-ключи.xlsx',
    headers: [
      'Название ключа*',
      'Пароль ключа*',
      'Дата выпуска*',
      'Действует до',
      'Подпись пользователя',
      'Исходный файл',
      'Время изменения файла',
    ],
    guide: [
      'Обязательны название, пароль и дата выпуска. Каждая строка добавляет версию ключа.',
      'Повторная версия того же ключа должна иметь новую дату выпуска. Назначение планшету укажите позже в карточке.',
      'Подпись пользователя хранится как справочный текст и не связывается с сотрудником.',
      'Даты задавайте в формате ГГГГ-ММ-ДД.',
      'Исходный файл и время его изменения заполняются при импорте из папки VipNet.',
    ],
  },
}

function normalizeCell(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === 'number') return String(value)
  return String(value ?? '').trim()
}

function getRowObject(headers: string[], cells: unknown[]): ImportRow {
  return Object.fromEntries(headers.map((header, index) => [header, normalizeCell(cells[index])]))
}

export async function parseImportFile(
  file: File,
  kind: ImportKind,
): Promise<{ rows: ImportRow[]; errors: string[] }> {
  const XLSX = await import('xlsx')
  return file.arrayBuffer().then((buffer) => {
    let workbook: XLSXTypes.WorkBook
    try {
      workbook = XLSX.read(buffer, { type: 'array', cellDates: true })
    } catch {
      return {
        rows: [],
        errors: [
          'Не удалось прочитать файл. Скачайте актуальный шаблон и сохраните его как .xlsx.',
        ],
      }
    }
    const sheet = workbook.Sheets['Данные']
    if (!sheet)
      return { rows: [], errors: ['В книге нет листа «Данные». Используйте шаблон приложения.'] }
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: '' })
    const headers = (matrix[0] || []).map(normalizeCell)
    const definition = importKinds[kind]
    const missingHeaders = definition.headers.filter((header) => !headers.includes(header))
    const extraHeaders = headers.filter((header) => header && !definition.headers.includes(header))
    if (missingHeaders.length || extraHeaders.length) {
      return {
        rows: [],
        errors: [
          ...(missingHeaders.length ? [`Не найдены столбцы: ${missingHeaders.join(', ')}.`] : []),
          ...(extraHeaders.length ? [`Неизвестные столбцы: ${extraHeaders.join(', ')}.`] : []),
          ['Скачайте шаблон ещё раз и не меняйте названия заголовков.'],
        ].flat(),
      }
    }
    if (new Set(headers).size !== headers.length)
      return {
        rows: [],
        errors: [
          'В заголовках есть повторяющиеся названия столбцов. Скачайте шаблон и сохраните его без изменений.',
        ],
      }
    const rows: ImportRow[] = []
    const errors: string[] = []
    const requiredHeaders = definition.headers.filter((header) => header.endsWith('*'))
    matrix.slice(1).forEach((cells, index) => {
      const row = getRowObject(headers, cells)
      if (Object.values(row).every((value) => !value)) return
      const rowNumber = index + 2
      for (const header of requiredHeaders) {
        if (!row[header])
          errors.push(`Строка ${rowNumber}: заполните «${header.replace('*', '')}».`)
      }
      if (
        kind !== 'keys' &&
        !DISTRICTS.includes(row['Подразделение*'] as (typeof DISTRICTS)[number])
      ) {
        errors.push(
          `Строка ${rowNumber}: подразделение должно быть одним из: ${DISTRICTS.join(', ')}.`,
        )
      }
      if (kind === 'employees') {
        if (
          ['списан', 'ремонт'].includes(
            (row['ФИО*'] || '').toLocaleLowerCase('ru').replaceAll('ё', 'е').trim(),
          )
        ) {
          errors.push(
            `Строка ${rowNumber}: «${row['ФИО*']}» — состояние планшета, а не ФИО сотрудника.`,
          )
        }
        const role = row.Должность
        if (role && !EMPLOYEE_ROLES.includes(role as (typeof EMPLOYEE_ROLES)[number]))
          errors.push(`Строка ${rowNumber}: неизвестная должность «${role}».`)
        for (const [login, password, label] of [
          ['Логин ЕАИС', 'Пароль ЕАИС', SYSTEM_ACCOUNT_SYSTEM.EAIS],
          ['Логин ЕИСДУ', 'Пароль ЕИСДУ', SYSTEM_ACCOUNT_SYSTEM.EISDU],
        ]) {
          if (Boolean(row[login]) !== Boolean(row[password]))
            errors.push(`Строка ${rowNumber}: для ${label} заполните и логин, и пароль.`)
        }
      } else if (kind === 'tablets') {
        const status = row.Состояние
        if (
          status &&
          !IMPORTABLE_TABLET_STATUSES.includes(
            status as (typeof IMPORTABLE_TABLET_STATUSES)[number],
          )
        )
          errors.push(`Строка ${rowNumber}: неизвестное состояние «${status}».`)
        if (status === TABLET_STATUS.RETIRED && !row['Причина списания'])
          errors.push(`Строка ${rowNumber}: укажите причину списания.`)
      } else {
        for (const field of ['Дата выпуска*', 'Действует до']) {
          const value = row[field]
          if (value && !isValidDate(value))
            errors.push(
              `Строка ${rowNumber}: поле «${field.replace('*', '')}» должно быть корректной датой ГГГГ-ММ-ДД.`,
            )
        }
        if (
          isValidDate(row['Дата выпуска*']) &&
          isValidDate(row['Действует до']) &&
          row['Действует до'] <= row['Дата выпуска*']
        ) {
          errors.push(`Строка ${rowNumber}: срок действия должен быть позже даты выпуска.`)
        }
        if (
          row['Время изменения файла'] &&
          Number.isNaN(Date.parse(row['Время изменения файла']))
        ) {
          errors.push(`Строка ${rowNumber}: «Время изменения файла» должно содержать дату и время.`)
        }
      }
      rows.push(row)
    })
    const uniqueField =
      kind === 'tablets'
        ? (row: ImportRow) => row['Инвентарный номер*'].toLocaleLowerCase('ru')
        : kind === 'keys'
          ? (row: ImportRow) =>
              `${row['Название ключа*'].toLocaleLowerCase('ru')}|${row['Дата выпуска*']}`
          : (row: ImportRow) =>
              `${row['ФИО*'].toLocaleLowerCase('ru')}|${row['Подразделение*'].toLocaleLowerCase('ru')}`
    const seen = new Map<string, number>()
    rows.forEach((row, index) => {
      const key = uniqueField(row)
      if (!key || key === '|') return
      const previous = seen.get(key)
      if (previous !== undefined)
        errors.push(`Строка ${index + 2}: повторяется запись из строки ${previous + 2}.`)
      else seen.set(key, index)
    })
    if (!rows.length) errors.push('В файле нет строк для импорта.')
    if (rows.length > 500) errors.push('За один раз можно загрузить не более 500 строк.')
    return { rows, errors }
  })
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}
