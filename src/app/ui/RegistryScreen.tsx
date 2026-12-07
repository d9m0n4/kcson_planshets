import { useState } from 'react'
import { VIPNET_KEY_STATUS } from '../../entities/vipnet-key'
import { EmployeesPage } from '../../pages/employees'
import { HistoryPage } from '../../pages/history'
import { KeysPage } from '../../pages/keys'
import { OverviewPage } from '../../pages/overview'
import { TabletsPage } from '../../pages/tablets'
import { AppSidebar, type PageId } from '../../widgets/app-sidebar'
import { PageHeader } from '../../widgets/page-header'
import type { Registry } from '../api/registry'
import { RegistryDialogs, type RegistryDialog, type OnRegistrySaved } from './RegistryDialogs'

export function RegistryScreen({
  registry,
  onLogout,
  onSaved,
}: {
  registry: Registry
  onLogout: () => void
  onSaved: OnRegistrySaved
}) {
  const [page, setPage] = useState<PageId>('overview')
  const [search, setSearch] = useState('')
  const [districtFilter, setDistrictFilter] = useState('Все подразделения')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [dialog, setDialog] = useState<RegistryDialog>()
  const { tablets, employees, keys, changes } = registry

  const openTablet = (id: string) => setDialog({ type: 'tablet', id })
  const openCreate = () =>
    setDialog({
      type: 'create',
      kind: page === 'keys' ? 'key' : page === 'employees' ? 'employee' : 'tablet',
    })

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppSidebar
        active={page}
        onChange={setPage}
        open={mobileMenu}
        onClose={() => setMobileMenu(false)}
        onLogout={onLogout}
        onSelectDistrict={setDistrictFilter}
        tabletCount={tablets.length}
        availableKeyCount={keys.filter((key) => key.status === VIPNET_KEY_STATUS.AVAILABLE).length}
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
          onAdd={openCreate}
          onImport={() => setDialog({ type: 'import-data' })}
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
                setDialog({ type: 'create', kind: 'tablet' })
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
              onOpenEmployee={(id) => setDialog({ type: 'employee', id })}
            />
          )}
          {page === 'keys' && (
            <KeysPage
              keys={keys}
              tablets={tablets}
              search={search}
              onOpenTablet={openTablet}
              onImport={() => setDialog({ type: 'import-keys' })}
              onEditKey={(id) => setDialog({ type: 'key', id })}
            />
          )}
          {page === 'history' && <HistoryPage changes={changes} search={search} />}
          <footer className="mt-8 flex flex-col gap-1 border-t border-slate-200/70 pt-4 text-[9px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>Реестр устройств</span>
            <span>Данные загружаются из PostgreSQL</span>
          </footer>
        </div>
      </main>
      {dialog && (
        <RegistryDialogs
          dialog={dialog}
          registry={registry}
          onClose={() => setDialog((current) => (current === dialog ? undefined : current))}
          onOpenTablet={openTablet}
          onSaved={onSaved}
        />
      )}
    </div>
  )
}
