import { useMemo, useState } from 'react'
import { AppSidebar, type PageId } from '../widgets/app-sidebar'
import { PageHeader } from '../widgets/page-header'
import {
  employees as initialEmployees,
  tablets as initialTablets,
  keys as initialKeys,
  accounts as initialAccounts,
  changes as initialChanges,
} from './demo-data'
import type { Employee, PasswordHistory, SystemAccount, Tablet, VipnetKey } from '../entities/asset'
import { OverviewPage } from '../pages/overview'
import { TabletsPage } from '../pages/tablets'
import { EmployeesPage } from '../pages/employees'
import { KeysPage } from '../pages/keys'
import { HistoryPage } from '../pages/history'
import { TabletDrawerV2 } from '../features/tablet-details'
import { EmployeeDrawer } from '../features/employee-details'
import { ReplaceKeyModal } from '../features/key-replacement'
import { AddRecordModal } from '../features/record-create'
import { ImportKeysDialog } from '../features/key-import'

export function App() {
  const [page, setPage] = useState<PageId>('overview')
  const [tablets, setTablets] = useState(initialTablets)
  const [employees, setEmployees] = useState(initialEmployees)
  const [keys, setKeys] = useState(initialKeys)
  const [accounts, setAccounts] = useState(initialAccounts)
  const [changes, setChanges] = useState(initialChanges)
  const [passwordHistory, setPasswordHistory] = useState<PasswordHistory[]>([])
  const [search, setSearch] = useState('')
  const [districtFilter, setDistrictFilter] = useState('Все подразделения')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>()
  const [replacing, setReplacing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [importingKeys, setImportingKeys] = useState(false)
  const [notice, setNotice] = useState('')

  const selected = useMemo(
    () => tablets.find((item) => item.id === selectedId),
    [tablets, selectedId],
  )
  const selectedEmployee = employees.find((item) => item.id === selectedEmployeeId)
  const selectedEmployeeAccounts = useMemo(
    () => accounts.filter((item) => item.employeeId === selectedEmployeeId),
    [accounts, selectedEmployeeId],
  )
  const currentEmployee = selected?.workerId
    ? employees.find((item) => item.id === selected.workerId)
    : undefined
  const currentKey = selected?.keyId ? keys.find((item) => item.id === selected.keyId) : undefined
  const assignableEmployees = employees.filter(
    (item) => !item.tabletId || item.tabletId === selected?.id,
  )
  const openTablet = (id: string) => setSelectedId(id)
  const notify = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2500)
  }

  const addRecord = (record: Tablet | Employee | VipnetKey) => {
    if ('serial' in record) setTablets((items) => [record, ...items])
    else if ('role' in record) setEmployees((items) => [record, ...items])
    else setKeys((items) => [record, ...items])
    setAdding(false)
    notify('Запись добавлена в демо-реестр')
  }
  const importKeyVersions = (versions: VipnetKey[]) => {
    setKeys((items) => [...versions, ...items])
    setChanges((items) => [
      ...versions.map((version, index) => ({
        id: `import-${Date.now()}-${index}`,
        title: 'Добавлена версия VipNet-ключа',
        detail: `${version.name} · ${version.generatedAt}`,
        date: 'Только что',
        type: 'key' as const,
      })),
      ...items,
    ])
    setImportingKeys(false)
    notify(`Добавлено новых версий: ${versions.length}`)
  }
  const replaceKey = (newKeyId: string, oldStatus: 'Свободен' | 'Неисправен' | 'Заменён') => {
    if (!selected || !newKeyId) return
    const oldKey = selected.keyId
    const nextKey = keys.find((item) => item.id === newKeyId)
    setKeys((items) =>
      items.map((key) =>
        key.id === oldKey
          ? { ...key, status: oldStatus, tabletId: undefined }
          : key.id === newKeyId
            ? { ...key, status: 'Назначен', tabletId: selected.id }
            : key,
      ),
    )
    setTablets((items) =>
      items.map((item) =>
        item.id === selected.id
          ? { ...item, keyId: newKeyId, status: 'Используется', changed: 'только что' }
          : item,
      ),
    )
    setChanges((items) => [
      {
        id: `c-${Date.now()}`,
        title: 'Заменён VipNet-ключ',
        detail: `${oldKey ? keys.find((item) => item.id === oldKey)?.name : 'Без ключа'} → ${nextKey?.name} · ${selected.serial}`,
        date: 'Только что',
        type: 'key',
      },
      ...items,
    ])
    setReplacing(false)
    notify('VipNet-ключ заменён, изменение записано в историю')
  }
  const assignEmployee = (employeeId?: string) => {
    if (!selected) return
    const person = employees.find((item) => item.id === employeeId)
    setEmployees((items) =>
      items.map((item) => ({
        ...item,
        tabletId:
          item.id === employeeId
            ? selected.id
            : item.tabletId === selected.id
              ? undefined
              : item.tabletId,
      })),
    )
    setTablets((items) =>
      items.map((item) =>
        item.id === selected.id
          ? {
              ...item,
              workerId: employeeId,
              district: person?.district || item.district,
              status: employeeId ? 'Используется' : 'В резерве',
              changed: 'только что',
            }
          : item,
      ),
    )
    setChanges((items) => [
      {
        id: `c-${Date.now()}`,
        title: employeeId ? 'Планшет выдан сотруднику' : 'Планшет возвращён в резерв',
        detail: `${selected.serial} · ${person?.name || currentEmployee?.name || 'назначение снято'}`,
        date: 'Только что',
        type: 'device',
      },
      ...items,
    ])
    notify(employeeId ? 'Планшет выдан сотруднику' : 'Планшет возвращён в резерв')
  }
  const saveTablet = (updated: Tablet) => {
    const previous = tablets.find((item) => item.id === updated.id)
    setTablets((items) => items.map((item) => (item.id === updated.id ? updated : item)))
    if (previous && previous.district !== updated.district && updated.workerId) {
      setEmployees((items) =>
        items.map((item) =>
          item.id === updated.workerId ? { ...item, district: updated.district } : item,
        ),
      )
    }
    setChanges((items) => [
      {
        id: `c-${Date.now()}`,
        title: 'Изменены сведения о планшете',
        detail: `${updated.brand} ${updated.model} · ${updated.serial}`,
        date: 'Только что',
        type: 'device',
      },
      ...items,
    ])
    notify('Сведения о планшете сохранены')
  }
  const changePassword = (
    scope: 'tablet' | 'account',
    system: SystemAccount['system'] | undefined,
    value: string,
  ) => {
    if (!selected) return
    const oldValue =
      scope === 'tablet'
        ? selected.pin
        : accounts.find((item) => item.employeeId === currentEmployee?.id && item.system === system)
            ?.password || ''
    const entityId = scope === 'tablet' ? selected.id : `${currentEmployee?.id}:${system}`
    if (scope === 'tablet')
      setTablets((items) =>
        items.map((item) =>
          item.id === selected.id ? { ...item, pin: value, changed: 'только что' } : item,
        ),
      )
    else if (system && currentEmployee)
      setAccounts((items) =>
        items.map((item) =>
          item.employeeId === currentEmployee.id && item.system === system
            ? { ...item, password: value }
            : item,
        ),
      )
    setPasswordHistory((items) => [
      {
        id: `p-${Date.now()}`,
        entityId,
        label: scope === 'tablet' ? 'Пароль планшета' : `Пароль ${system}`,
        previous: oldValue,
        date: 'Только что',
      },
      ...items,
    ])
    setChanges((items) => [
      {
        id: `c-${Date.now()}`,
        title: 'Изменён пароль',
        detail: `${scope === 'tablet' ? 'Пароль планшета' : system} · ${selected.serial}`,
        date: 'Только что',
        type: 'password',
      },
      ...items,
    ])
    notify('Пароль изменён, предыдущий сохранён в истории')
  }
  const saveEmployee = (employee: Employee, updatedAccounts: SystemAccount[]) => {
    const previousEmployee = employees.find((item) => item.id === employee.id)
    const previousAccounts = accounts.filter((item) => item.employeeId === employee.id)
    const changedPasswords = previousAccounts.filter(
      (previous) =>
        updatedAccounts.find((current) => current.system === previous.system)?.password !==
        previous.password,
    )
    setEmployees((items) => items.map((item) => (item.id === employee.id ? employee : item)))
    if (previousEmployee && previousEmployee.district !== employee.district && employee.tabletId) {
      setTablets((items) =>
        items.map((item) =>
          item.id === employee.tabletId ? { ...item, district: employee.district } : item,
        ),
      )
    }
    setAccounts((items) => [
      ...items.filter((item) => item.employeeId !== employee.id),
      ...updatedAccounts,
    ])
    if (changedPasswords.length)
      setPasswordHistory((items) => [
        ...changedPasswords.map((account) => ({
          id: `p-${Date.now()}-${account.system}`,
          entityId: `${employee.id}:${account.system}`,
          label: `Пароль ${account.system}`,
          previous: account.password,
          date: 'Только что',
        })),
        ...items,
      ])
    setChanges((items) => [
      {
        id: `c-${Date.now()}`,
        title: 'Обновлена карточка сотрудника',
        detail: `${employee.name} · ${employee.district}`,
        date: 'Только что',
        type: 'device',
      },
      ...items,
    ])
    notify('Данные сотрудника и учётные записи сохранены')
  }
  const onAdd = () => setAdding(true)

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppSidebar
        active={page}
        onChange={setPage}
        open={mobileMenu}
        onClose={() => setMobileMenu(false)}
        onSelectDistrict={setDistrictFilter}
        tabletCount={tablets.length}
        availableKeyCount={keys.filter((key) => key.status === 'Свободен').length}
      />
      <main className="min-h-screen lg:pl-[258px]">
        <PageHeader
          page={page}
          search={search}
          onSearch={setSearch}
          onAdd={onAdd}
          onMenu={() => setMobileMenu(true)}
        />
        <div className="mx-auto max-w-[1500px] px-5 py-6 sm:px-8 sm:py-7">
          {page === 'overview' && (
            <OverviewPage
              tablets={tablets}
              employees={employees}
              keys={keys}
              changes={changes}
              onOpenTablet={openTablet}
              onNavigate={setPage}
              onAddTablet={() => {
                setPage('tablets')
                setAdding(true)
              }}
            />
          )}
          {page === 'tablets' && (
            <TabletsPage
              tablets={tablets}
              employees={employees}
              search={search}
              onOpen={openTablet}
              districtFilter={districtFilter}
              onDistrictFilterChange={setDistrictFilter}
            />
          )}
          {page === 'employees' && (
            <EmployeesPage
              employees={employees}
              tablets={tablets}
              search={search}
              onOpenTablet={openTablet}
              onOpenEmployee={setSelectedEmployeeId}
            />
          )}
          {page === 'keys' && (
            <KeysPage
              keys={keys}
              tablets={tablets}
              search={search}
              onOpenTablet={openTablet}
              onImport={() => setImportingKeys(true)}
            />
          )}
          {page === 'history' && <HistoryPage changes={changes} search={search} />}
          <footer className="mt-8 flex flex-col gap-1 border-t border-slate-200/70 pt-4 text-[9px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>Реестр устройств · демо-версия</span>
            <span>Данные хранятся только в памяти страницы</span>
          </footer>
        </div>
      </main>
      {selected && (
        <TabletDrawerV2
          tablet={selected}
          employee={currentEmployee}
          keyItem={currentKey}
          accounts={accounts}
          employees={assignableEmployees}
          history={passwordHistory}
          onClose={() => {
            setSelectedId(undefined)
            setReplacing(false)
          }}
          onReplaceKey={() => setReplacing(true)}
          onAssign={assignEmployee}
          onSaveTablet={saveTablet}
          onChangePassword={changePassword}
        />
      )}
      {selectedEmployee && (
        <EmployeeDrawer
          key={selectedEmployee.id}
          employee={selectedEmployee}
          tablet={
            selectedEmployee.tabletId
              ? tablets.find((item) => item.id === selectedEmployee.tabletId)
              : undefined
          }
          accounts={selectedEmployeeAccounts}
          onClose={() => setSelectedEmployeeId(undefined)}
          onOpenTablet={(id) => {
            setSelectedEmployeeId(undefined)
            openTablet(id)
          }}
          onSave={saveEmployee}
        />
      )}
      {selected && replacing && (
        <ReplaceKeyModal
          tablet={selected}
          keys={keys}
          currentKey={currentKey}
          onClose={() => setReplacing(false)}
          onConfirm={replaceKey}
        />
      )}
      {adding && (
        <AddRecordModal
          kind={page === 'keys' ? 'key' : page === 'employees' ? 'employee' : 'tablet'}
          onClose={() => setAdding(false)}
          onSave={addRecord}
        />
      )}
      {importingKeys && (
        <ImportKeysDialog
          keys={keys}
          onClose={() => setImportingKeys(false)}
          onImport={importKeyVersions}
        />
      )}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-xl"
        >
          {notice}
        </div>
      )}
    </div>
  )
}
