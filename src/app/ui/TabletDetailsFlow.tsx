import { useState } from 'react'
import { EMPLOYMENT_STATUS } from '../../entities/employee'
import type { SystemAccount } from '../../entities/system-account'
import { TABLET_STATUS, type Tablet } from '../../entities/tablet'
import type { PREVIOUS_KEY_STATUSES } from '../../entities/vipnet-key'
import { updateEmployee } from '../../features/employee-details'
import { ReplaceKeyModal, replaceTabletKey } from '../../features/key-replacement'
import {
  TabletDrawerV2,
  updateTablet,
  updateTabletAssignment,
  updateTabletPassword,
} from '../../features/tablet-details'
import { AppError } from '../../shared/lib/errors'
import type { Registry } from '../api/registry'
import type { OnRegistrySaved } from './RegistryDialogs'

export function TabletDetailsFlow({
  tablet,
  registry,
  onClose,
  onSaved,
}: {
  tablet: Tablet
  registry: Registry
  onClose: () => void
  onSaved: OnRegistrySaved
}) {
  const [replacing, setReplacing] = useState(false)
  const { employees, keys, accounts, passwordHistory } = registry
  const employee = employees.find((person) => person.id === tablet.workerId)
  const key = keys.find((item) => item.id === tablet.keyId)
  const assignableEmployees = employees.filter(
    (person) =>
      person.employmentStatus !== EMPLOYMENT_STATUS.DISMISSED &&
      (!person.tabletId || person.tabletId === tablet.id),
  )

  const assignEmployee = async (employeeId?: string) => {
    await updateTabletAssignment(tablet.id, employeeId)
    await onSaved(employeeId ? 'Планшет выдан сотруднику' : 'Планшет возвращён на склад', tablet.id)
  }

  const saveTablet = async (updated: Tablet) => {
    await updateTablet(updated)
    const movedToStorage =
      tablet.status !== TABLET_STATUS.RESERVE && updated.status === TABLET_STATUS.RESERVE
    await onSaved(
      movedToStorage ? 'Планшет перемещён на склад' : 'Сведения о планшете сохранены в БД',
      movedToStorage ? updated.id : undefined,
    )
  }

  const archiveTablet = async (reason: string) => {
    await updateTablet({ ...tablet, status: TABLET_STATUS.RETIRED, statusReason: reason })
    onClose()
    await onSaved('Планшет списан и перемещён в архив')
  }

  const changePassword = async (
    scope: 'tablet' | 'account',
    system: SystemAccount['system'] | undefined,
    value: string,
  ) => {
    if (scope === 'tablet') {
      await updateTabletPassword(tablet.id, value)
    } else {
      if (!system || !employee) throw new AppError('ACCOUNT_UNKNOWN')
      const activeAccounts = accounts.filter(
        (item) => item.employeeId === employee.id && !item.closed,
      )
      if (!activeAccounts.some((item) => item.system === system))
        throw new AppError('ACCOUNT_NOT_FOUND')
      await updateEmployee(
        employee,
        activeAccounts.map((item) =>
          item.system === system ? { ...item, password: value } : item,
        ),
      )
    }
    await onSaved('Пароль сохранён, предыдущая версия осталась в истории')
  }

  const replaceKey = async (keyId: string, oldStatus: (typeof PREVIOUS_KEY_STATUSES)[number]) => {
    await replaceTabletKey(tablet.id, keyId, oldStatus)
    setReplacing(false)
    await onSaved('VipNet-ключ заменён и сохранён в БД')
  }

  return (
    <>
      <TabletDrawerV2
        tablet={tablet}
        employee={employee}
        keyItem={key}
        accounts={accounts}
        employees={assignableEmployees}
        history={passwordHistory}
        onClose={onClose}
        onReplaceKey={() => setReplacing(true)}
        onAssign={assignEmployee}
        onSaveTablet={saveTablet}
        onChangePassword={changePassword}
        onArchiveTablet={archiveTablet}
      />
      {replacing && (
        <ReplaceKeyModal
          tablet={tablet}
          keys={keys}
          currentKey={key}
          onClose={() => setReplacing(false)}
          onConfirm={replaceKey}
        />
      )}
    </>
  )
}
