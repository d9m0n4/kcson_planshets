import {
  createRegistryRecord,
  ImportDataDialog,
  importKeyVersions,
  importRegistryRows,
} from '../../features/data-import'
import { dismissEmployee, EmployeeDrawer, updateEmployee } from '../../features/employee-details'
import { archiveKey, KeyDetailsDialog, updateKey } from '../../features/key-details'
import { ImportKeysDialog } from '../../features/key-import'
import { AddRecordModal } from '../../features/record-create'
import type { Registry } from '../api/registry'
import { TabletDetailsFlow } from './TabletDetailsFlow'

export type RegistryDialog =
  | { type: 'tablet'; id: string }
  | { type: 'employee'; id: string }
  | { type: 'key'; id: string }
  | { type: 'create'; kind: 'tablet' | 'employee' | 'key' }
  | { type: 'import-keys' }
  | { type: 'import-data' }

export type OnRegistrySaved = (message: string, movementTabletId?: string) => Promise<void>

export function RegistryDialogs({
  dialog,
  registry,
  onClose,
  onOpenTablet,
  onSaved,
}: {
  dialog: RegistryDialog
  registry: Registry
  onClose: () => void
  onOpenTablet: (id: string) => void
  onSaved: OnRegistrySaved
}) {
  const { tablets, employees, keys, accounts, passwordHistory } = registry
  switch (dialog.type) {
    case 'tablet': {
      const tablet = tablets.find((item) => item.id === dialog.id)
      if (!tablet) return null
      return (
        <TabletDetailsFlow
          key={tablet.id}
          tablet={tablet}
          registry={registry}
          onClose={onClose}
          onSaved={onSaved}
        />
      )
    }
    case 'employee': {
      const employee = employees.find((item) => item.id === dialog.id)
      if (!employee) return null
      const tabletId = employee.tabletId || employee.previousTabletId
      const tablet = tablets.find((item) => item.id === tabletId)
      return (
        <EmployeeDrawer
          key={employee.id}
          employee={employee}
          tablet={tablet}
          accounts={accounts.filter((account) => account.employeeId === employee.id)}
          history={passwordHistory}
          onClose={onClose}
          onOpenTablet={onOpenTablet}
          onSave={async (updated, updatedAccounts, reason) => {
            await updateEmployee(updated, updatedAccounts, reason)
            await onSaved('Данные сотрудника и версии учётных записей сохранены')
          }}
          onDismiss={async (reason) => {
            const returnedTabletId = await dismissEmployee(employee.id, reason)
            onClose()
            await onSaved(
              returnedTabletId
                ? 'Сотрудник архивирован, планшет возвращён на склад'
                : 'Сотрудник перемещён в архив',
              returnedTabletId,
            )
          }}
        />
      )
    }
    case 'key': {
      const key = keys.find((item) => item.id === dialog.id)
      if (!key) return null
      return (
        <KeyDetailsDialog
          key={key.id}
          item={key}
          history={passwordHistory}
          onClose={onClose}
          onSave={async (updated) => {
            await updateKey(updated)
            onClose()
            await onSaved('Версия VipNet-ключа сохранена')
          }}
          onArchive={async (item, reason) => {
            await archiveKey(item.id, reason)
            onClose()
            await onSaved('Версия ключа перемещена в архив')
          }}
        />
      )
    }
    case 'create':
      return (
        <AddRecordModal
          kind={dialog.kind}
          onClose={onClose}
          onSave={async (record) => {
            await createRegistryRecord(record)
            onClose()
            await onSaved('Запись сохранена в БД')
          }}
        />
      )
    case 'import-keys':
      return (
        <ImportKeysDialog
          keys={keys}
          onClose={onClose}
          onImport={async (versions) => {
            const imported = await importKeyVersions(versions)
            onClose()
            await onSaved(`В БД сохранено новых версий: ${imported}`)
          }}
        />
      )
    case 'import-data':
      return (
        <ImportDataDialog
          onClose={onClose}
          onImport={async (kind, rows) => {
            const imported = await importRegistryRows(kind, rows)
            onClose()
            await onSaved(`Импорт завершён: добавлено строк — ${imported}`)
          }}
        />
      )
  }
}
