import type { Employee } from '../../../entities/employee'
import { TABLET_STATUS, type Tablet } from '../../../entities/tablet'
import type { VipnetKey } from '../../../entities/vipnet-key'
import { sendJson } from '../../../shared/api'
import type { ErrorCode } from '../../../shared/lib/errors'
import type { ImportKind, ImportRow } from '../model/importData'

export async function importRegistryRows(
  kind: ImportKind,
  rows: ImportRow[],
  errorCode: ErrorCode = 'IMPORT_FAILED',
): Promise<number> {
  const response = await sendJson('/api/import', 'POST', { kind, rows }, errorCode)
  const data = (await response.json().catch(() => null)) as { imported?: number } | null
  return data?.imported ?? rows.length
}

function toKeyImportRow(key: VipnetKey): ImportRow {
  return {
    'Название ключа*': key.name,
    'Пароль ключа*': key.password,
    'Дата выпуска*': key.generatedAt,
    'Действует до': key.validUntil || '',
    'Подпись пользователя': '',
    'Исходный файл': key.sourceFile || '',
    'Время изменения файла': key.sourceFileMtime || '',
  }
}

export function importKeyVersions(versions: VipnetKey[]): Promise<number> {
  return importRegistryRows('keys', versions.map(toKeyImportRow))
}

export async function createRegistryRecord(record: Tablet | Employee | VipnetKey): Promise<void> {
  if ('serial' in record) {
    await importRegistryRows(
      'tablets',
      [
        {
          'Марка*': record.brand,
          'Модель*': record.model,
          'Заводской номер': record.serial,
          'Инвентарный номер*': record.inventory,
          'Подразделение*': record.district,
          Состояние: TABLET_STATUS.RESERVE,
          'Причина списания': '',
          'Пароль планшета': record.pin,
          'SIM-карта': record.sim || '',
        },
      ],
      'RECORD_SAVE_FAILED',
    )
  } else if ('role' in record) {
    await importRegistryRows(
      'employees',
      [
        {
          'ФИО*': record.name,
          Должность: record.role,
          'Подразделение*': record.district,
          'Логин ЕАИС': '',
          'Пароль ЕАИС': '',
          'Логин ЕИСДУ': '',
          'Пароль ЕИСДУ': '',
        },
      ],
      'RECORD_SAVE_FAILED',
    )
  } else {
    await importRegistryRows('keys', [toKeyImportRow(record)], 'RECORD_SAVE_FAILED')
  }
}
