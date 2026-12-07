import { useEffect, useMemo, useState } from 'react'
import { AppSidebar, type PageId } from '../widgets/app-sidebar'
import { PageHeader } from '../widgets/page-header'
import type { Employee, PasswordHistory, SystemAccount, Tablet, VipnetKey } from '../entities/asset'
import { LoginScreen } from './LoginScreen'
import { OverviewPage } from '../pages/overview'
import { TabletsPage } from '../pages/tablets'
import { EmployeesPage } from '../pages/employees'
import { KeysPage } from '../pages/keys'
import { formatAuditEntry, HistoryPage } from '../pages/history'
import { TabletDrawerV2 } from '../features/tablet-details'
import { EmployeeDrawer } from '../features/employee-details'
import { ReplaceKeyModal } from '../features/key-replacement'
import { AddRecordModal } from '../features/record-create'
import { ImportKeysDialog } from '../features/key-import'
import { ImportDataDialog, type ImportKind, type ImportRow } from '../features/data-import'
import { KeyDetailsDialog } from '../features/key-details'

async function apiRequest<T = Record<string, unknown>>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(path, { ...init, credentials: 'include' })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Не удалось выполнить запрос к серверу.')
  return data as T
}

export function App() {
  const [auth, setAuth] = useState<'checking' | 'anonymous' | 'loading' | 'ready'>('checking')
  const [page, setPage] = useState<PageId>('overview')
  const [tablets, setTablets] = useState<Tablet[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [keys, setKeys] = useState<VipnetKey[]>([])
  const [accounts, setAccounts] = useState<SystemAccount[]>([])
  const [changes, setChanges] = useState<
    {
      id: string
      title: string
      detail: string
      date: string
      type: 'key' | 'password' | 'device'
    }[]
  >([])
  const [passwordHistory, setPasswordHistory] = useState<PasswordHistory[]>([])
  const [search, setSearch] = useState('')
  const [districtFilter, setDistrictFilter] = useState('Все подразделения')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>()
  const [selectedKeyId, setSelectedKeyId] = useState<string>()
  const [replacing, setReplacing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [importingKeys, setImportingKeys] = useState(false)
  const [importingData, setImportingData] = useState(false)
  const [notice, setNotice] = useState('')

  const a = '1'

  const loadRegistry = async (quiet = false) => {
    if (!quiet) setAuth('loading')
    const response = await fetch('/api/registry', { credentials: 'include' })
    if (!response.ok) throw new Error('registry')
    const data = await response.json()
    const id = (value: string) => String(value)
    setTablets(
      data.tablets.map((row: Record<string, unknown>) => ({
        id: id(row.id as string),
        brand: row.brand,
        model: row.model,
        serial: row.serial || '',
        inventory: row.inventory || '',
        district: row.district || 'Яранск',
        workerId: row.worker_id,
        status:
          (
            {
              in_use: 'Используется',
              reserve: 'В резерве',
              attention: 'Требует внимания',
              repair: 'В ремонте',
              broken: 'Неисправен',
              retired: 'Списан',
            } as Record<string, string>
          )[String(row.status)] || 'В резерве',
        statusReason: row.status_reason || undefined,
        pin: row.pin || '',
        keyId: row.key_id,
        keyName: row.key_name || undefined,
        sim: row.sim || '',
        changed: '—',
      })),
    )
    setEmployees(
      data.employees.map((row: Record<string, unknown>) => ({
        id: id(row.id as string),
        name: row.name,
        role: row.role === 'Помощник по уходу' ? 'Помощник по уходу' : 'Соцработник',
        district: row.district || 'Яранск',
        tabletId: row.tablet_id,
        previousTabletId: row.previous_tablet_id,
        employmentStatus: row.employment_status === 'dismissed' ? 'dismissed' : 'active',
      })),
    )
    setKeys(
      data.keys.map((row: Record<string, unknown>) => ({
        id: id(row.id as string),
        name: row.name,
        password: row.password || '',
        generatedAt: String(row.generated_at).slice(0, 10),
        validUntil: row.valid_until ? String(row.valid_until).slice(0, 10) : undefined,
        sourceFile: row.source_file ? String(row.source_file) : undefined,
        sourceFileMtime: row.source_file_mtime ? String(row.source_file_mtime) : undefined,
        status: row.tablet_id
          ? 'Назначен'
          : row.status === 'defective'
            ? 'Неисправен'
            : row.status === 'retired'
              ? 'Заменён'
              : 'Свободен',
        tabletId: row.tablet_id,
      })),
    )
    setAccounts(
      data.accounts.map((row: Record<string, unknown>) => ({
        employeeId: row.employee_id,
        system: row.system === 'EAIS' ? 'ЕАИС' : 'ЕИСДУ',
        login: row.login || '',
        password: row.password || '',
        closed: Boolean(row.closed),
      })),
    )
    setChanges(data.changes.map((row: Record<string, unknown>) => formatAuditEntry(row)))
    setPasswordHistory(
      (data.passwordHistory || []).map((row: Record<string, unknown>) => ({
        id: id(row.id as string),
        entityId: String(row.entityId),
        label: String(row.label),
        previous: String(row.previous || ''),
        date: String(row.date),
      })),
    )
    setAuth('ready')
  }

  useEffect(() => {
    fetch('/api/session', { credentials: 'include' })
      .then(async (response) => {
        if (!response.ok) throw new Error('anonymous')
        await loadRegistry()
      })
      .catch(() => setAuth('anonymous'))
  }, [])

  const login = async (username: string, password: string) => {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ login: username, password }),
    })
    if (!response.ok) throw new Error('login')
    await loadRegistry()
  }

  const logout = async () => {
    await fetch('/api/logout', { method: 'POST', credentials: 'include' })
    setTablets([])
    setEmployees([])
    setKeys([])
    setAccounts([])
    setChanges([])
    setAuth('anonymous')
  }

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
    (item) =>
      item.employmentStatus !== 'dismissed' && (!item.tabletId || item.tabletId === selected?.id),
  )
  const openTablet = (id: string) => setSelectedId(id)
  const notify = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2500)
  }
  const persistRows = async (kind: ImportKind, rows: ImportRow[]) => {
    const response = await fetch('/api/import', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, rows }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || 'Не удалось сохранить записи.')
    await loadRegistry(true)
    return Number(data.imported) || rows.length
  }

  if (auth === 'checking' || auth === 'loading')
    return (
      <div className="grid min-h-screen place-items-center text-sm text-muted">
        Загружаем реестр…
      </div>
    )
  if (auth === 'anonymous') return <LoginScreen onLogin={login} />

  const addRecord = async (record: Tablet | Employee | VipnetKey) => {
    if ('serial' in record) {
      await persistRows('tablets', [
        {
          'Марка*': record.brand,
          'Модель*': record.model,
          'Заводской номер': record.serial,
          'Инвентарный номер*': record.inventory,
          'Подразделение*': record.district,
          Состояние: 'В резерве',
          'Причина списания': '',
          'Пароль планшета': record.pin,
          'SIM-карта': record.sim || '',
        },
      ])
    } else if ('role' in record) {
      await persistRows('employees', [
        {
          'ФИО*': record.name,
          Должность: record.role,
          'Подразделение*': record.district,
          'Логин ЕАИС': '',
          'Пароль ЕАИС': '',
          'Логин ЕИСДУ': '',
          'Пароль ЕИСДУ': '',
        },
      ])
    } else {
      await persistRows('keys', [
        {
          'Название ключа*': record.name,
          'Пароль ключа*': record.password,
          'Дата выпуска*': record.generatedAt,
          'Действует до': record.validUntil || '',
          'Подпись пользователя': '',
          'Исходный файл': '',
          'Время изменения файла': '',
        },
      ])
    }
    setAdding(false)
    notify('Запись сохранена в БД')
  }
  const importKeyVersions = async (versions: VipnetKey[]): Promise<void> => {
    await persistRows(
      'keys',
      versions.map((version) => ({
        'Название ключа*': version.name,
        'Пароль ключа*': version.password,
        'Дата выпуска*': version.generatedAt,
        'Действует до': version.validUntil || '',
        'Подпись пользователя': '',
        'Исходный файл': version.sourceFile || '',
        'Время изменения файла': version.sourceFileMtime || '',
      })),
    )
    setImportingKeys(false)
    notify(`В БД сохранено новых версий: ${versions.length}`)
  }
  const replaceKey = async (newKeyId: string, oldStatus: 'Свободен' | 'Неисправен' | 'Заменён') => {
    if (!selected || !newKeyId) return
    await apiRequest(`/api/tablets/${encodeURIComponent(selected.id)}/key-assignment`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keyVersionId: newKeyId, oldStatus }),
    })
    await loadRegistry(true)
    setReplacing(false)
    notify('VipNet-ключ заменён и сохранён в БД')
  }
  const downloadMovementDocument = async (tabletId: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `/api/tablets/${encodeURIComponent(tabletId)}/movement-document`,
        { method: 'POST', credentials: 'include' },
      )
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Не удалось подготовить документ перемещения.')
      }
      const blob = await response.blob()
      const disposition = response.headers.get('content-disposition') || ''
      const encodedName = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
      const simpleName = disposition.match(/filename="?([^";]+)"?/i)?.[1]
      const filename = encodedName
        ? decodeURIComponent(encodedName)
        : simpleName || 'Внутреннее перемещение НФА.xlsx'
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      return true
    } catch (error) {
      notify(
        error instanceof Error ? error.message : 'Не удалось подготовить документ перемещения.',
      )
      return false
    }
  }
  const assignEmployee = async (employeeId?: string) => {
    if (!selected) return
    const person = employees.find((item) => item.id === employeeId)
    const response = await fetch(`/api/tablets/${encodeURIComponent(selected.id)}/assignment`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId: employeeId || null }),
    })
    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      notify(data.error || 'Не удалось изменить выдачу в БД')
      throw new Error('assignment-save')
    }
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
    const documentDownloaded = await downloadMovementDocument(selected.id)
    notify(
      documentDownloaded
        ? `${employeeId ? 'Планшет выдан' : 'Планшет возвращён на склад'}; документ скачан для печати`
        : 'Перемещение сохранено в БД, но документ скачать не удалось',
    )
  }
  const saveTablet = async (updated: Tablet) => {
    const response = await fetch(`/api/tablets/${encodeURIComponent(updated.id)}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brand: updated.brand,
        model: updated.model,
        serial: updated.serial,
        inventory: updated.inventory,
        district: updated.district,
        sim: updated.sim || '',
        status: updated.status,
        statusReason: updated.statusReason || '',
      }),
    })
    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      notify(data.error || 'Не удалось сохранить планшет в БД')
      throw new Error('tablet-save')
    }
    const previous = tablets.find((item) => item.id === updated.id)
    setTablets((items) => items.map((item) => (item.id === updated.id ? updated : item)))
    if (['В резерве', 'В ремонте', 'Неисправен', 'Списан'].includes(updated.status)) {
      setTablets((items) =>
        items.map((item) =>
          item.id === updated.id
            ? { ...item, workerId: undefined, keyId: undefined, keyName: undefined }
            : item,
        ),
      )
      setEmployees((items) =>
        items.map((item) =>
          item.tabletId === updated.id ? { ...item, tabletId: undefined } : item,
        ),
      )
      if (previous?.keyId)
        setKeys((items) =>
          items.map((item) =>
            item.id === previous.keyId
              ? { ...item, status: 'Свободен', tabletId: undefined }
              : item,
          ),
        )
    }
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
    notify('Сведения о планшете сохранены в БД')
    if (previous && previous.status !== updated.status && updated.status === 'В резерве') {
      const documentDownloaded = await downloadMovementDocument(updated.id)
      notify(
        documentDownloaded
          ? 'Планшет перемещён на склад; документ скачан для печати'
          : 'Перемещение сохранено в БД, но документ скачать не удалось',
      )
    }
  }
  const changePassword = async (
    scope: 'tablet' | 'account',
    system: SystemAccount['system'] | undefined,
    value: string,
  ): Promise<void> => {
    if (!selected) return
    if (scope === 'tablet') {
      await apiRequest(`/api/tablets/${encodeURIComponent(selected.id)}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: value }),
      })
      await loadRegistry(true)
    } else if (system && currentEmployee) {
      const updatedAccounts = accounts
        .filter((item) => item.employeeId === currentEmployee.id && !item.closed)
        .map((item) => (item.system === system ? { ...item, password: value } : item))
      if (!updatedAccounts.some((item) => item.system === system))
        throw new Error('Учётная запись не найдена.')
      await saveEmployee(currentEmployee, updatedAccounts)
    } else {
      throw new Error('Не удалось определить учётную запись.')
    }
    notify('Пароль сохранён, предыдущая версия осталась в истории')
  }
  const saveEmployee = async (
    employee: Employee,
    updatedAccounts: SystemAccount[],
    accountCloseReason?: string,
  ): Promise<void> => {
    await apiRequest(`/api/employees/${encodeURIComponent(employee.id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: employee.name,
        role: employee.role,
        district: employee.district,
        accounts: updatedAccounts,
        accountCloseReason,
      }),
    })
    await loadRegistry(true)
    notify('Данные сотрудника и версии учётных записей сохранены')
  }
  const dismissEmployee = async (employeeId: string, reason: string): Promise<void> => {
    const result = await apiRequest<{ tabletId?: string | null }>(
      `/api/employees/${encodeURIComponent(employeeId)}/dismiss`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      },
    )
    await loadRegistry(true)
    const documentDownloaded = result.tabletId
      ? await downloadMovementDocument(result.tabletId)
      : false
    setSelectedEmployeeId(undefined)
    notify(
      result.tabletId
        ? documentDownloaded
          ? 'Планшет возвращён на склад; документ скачан для печати'
          : 'Сотрудник архивирован, но документ перемещения скачать не удалось'
        : 'Сотрудник перемещён в архив',
    )
  }
  const archiveTablet = async (reason: string): Promise<void> => {
    if (!selected) return
    await saveTablet({ ...selected, status: 'Списан', statusReason: reason })
    setSelectedId(undefined)
    notify('Планшет списан и перемещён в архив')
  }
  const saveKey = async (updated: VipnetKey): Promise<void> => {
    await apiRequest(`/api/keys/${encodeURIComponent(updated.id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: updated.name,
        generatedAt: updated.generatedAt,
        validUntil: updated.validUntil || '',
        password: updated.password,
      }),
    })
    await loadRegistry(true)
    setSelectedKeyId(undefined)
    notify('Версия VipNet-ключа сохранена')
  }
  const archiveKey = async (key: VipnetKey, reason: string): Promise<void> => {
    await apiRequest(`/api/keys/${encodeURIComponent(key.id)}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    })
    await loadRegistry(true)
    setSelectedKeyId(undefined)
    notify('Версия ключа перемещена в архив')
  }
  const onAdd = () => setAdding(true)
  const importData = async (kind: ImportKind, rows: ImportRow[]) => {
    const imported = await persistRows(kind, rows)
    setImportingData(false)
    notify(`Импорт завершён: добавлено строк — ${imported}.`)
  }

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
        <div className="border-b border-amber-200 bg-amber-50 px-5 py-2 text-center text-xs text-amber-900">
          Изменения сохраняются в БД. Удаление убирает запись из активного списка и сохраняет её
          историю в архиве.
        </div>
        <PageHeader
          page={page}
          search={search}
          onSearch={setSearch}
          onAdd={onAdd}
          onImport={() => setImportingData(true)}
          onMenu={() => setMobileMenu(true)}
        />
        <div className="flex justify-end px-6 pt-3">
          <button onClick={logout} className="text-xs text-muted hover:text-slate-900">
            Выйти
          </button>
        </div>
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
              onEditKey={setSelectedKeyId}
            />
          )}
          {page === 'history' && <HistoryPage changes={changes} search={search} />}
          <footer className="mt-8 flex flex-col gap-1 border-t border-slate-200/70 pt-4 text-[9px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>Реестр устройств</span>
            <span>Данные загружаются из PostgreSQL</span>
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
          onArchiveTablet={archiveTablet}
        />
      )}
      {selectedEmployee && (
        <EmployeeDrawer
          key={selectedEmployee.id}
          employee={selectedEmployee}
          tablet={
            selectedEmployee.tabletId || selectedEmployee.previousTabletId
              ? tablets.find(
                  (item) =>
                    item.id === (selectedEmployee.tabletId || selectedEmployee.previousTabletId),
                )
              : undefined
          }
          accounts={selectedEmployeeAccounts}
          history={passwordHistory}
          onClose={() => setSelectedEmployeeId(undefined)}
          onOpenTablet={(id) => {
            setSelectedEmployeeId(undefined)
            openTablet(id)
          }}
          onSave={saveEmployee}
          onDismiss={(reason) => dismissEmployee(selectedEmployee.id, reason)}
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
      {selectedKeyId && keys.find((key) => key.id === selectedKeyId) && (
        <KeyDetailsDialog
          item={keys.find((key) => key.id === selectedKeyId)!}
          history={passwordHistory}
          onClose={() => setSelectedKeyId(undefined)}
          onSave={saveKey}
          onArchive={archiveKey}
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
      {importingData && (
        <ImportDataDialog onClose={() => setImportingData(false)} onImport={importData} />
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
