import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { EMPLOYMENT_STATUS, type Employee } from '../../../entities/employee'
import type { Tablet } from '../../../entities/tablet'
import { Button, SortButton, StatCard } from '../../../shared/ui'
import { EmployeeRow } from './EmployeeRow'

type EmployeeSortField = 'name' | 'role' | 'district' | 'tablet' | 'key' | 'status'

export function EmployeesPage({
  employees,
  tablets,
  search,
  onOpenTablet,
  onOpenEmployee,
}: {
  employees: Employee[]
  tablets: Tablet[]
  search: string
  onOpenTablet: (id: string) => void
  onOpenEmployee: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [lifecycle, setLifecycle] = useState<'active' | 'archived' | 'all'>('active')
  const [sort, setSort] = useState<{ field: EmployeeSortField; direction: 'asc' | 'desc' }>({
    field: 'name',
    direction: 'asc',
  })
  const globalText = search.trim().toLocaleLowerCase('ru')
  const localText = query.trim().toLocaleLowerCase('ru')
  const list = useMemo(
    () =>
      employees
        .filter((person) => {
          const isArchived = person.employmentStatus === EMPLOYMENT_STATUS.DISMISSED
          if (lifecycle === 'active' && isArchived) return false
          if (lifecycle === 'archived' && !isArchived) return false
          const haystack = `${person.name} ${person.role} ${person.district}`.toLocaleLowerCase(
            'ru',
          )
          return (
            (!globalText || haystack.includes(globalText)) &&
            (!localText || haystack.includes(localText))
          )
        })
        .slice()
        .sort((a, b) => {
          const tabletA = tablets.find((tablet) => tablet.id === a.tabletId)
          const tabletB = tablets.find((tablet) => tablet.id === b.tabletId)
          const valuesA = {
            name: a.name,
            role: a.role,
            district: a.district,
            tablet: `${tabletA?.brand || ''} ${tabletA?.model || ''} ${tabletA?.serial || ''}`,
            key: tabletA?.keyName || '',
            status: tabletA?.status || 'Без планшета',
          }
          const valuesB = {
            name: b.name,
            role: b.role,
            district: b.district,
            tablet: `${tabletB?.brand || ''} ${tabletB?.model || ''} ${tabletB?.serial || ''}`,
            key: tabletB?.keyName || '',
            status: tabletB?.status || 'Без планшета',
          }
          return (
            valuesA[sort.field].localeCompare(valuesB[sort.field], 'ru', {
              numeric: true,
              sensitivity: 'base',
            }) * (sort.direction === 'asc' ? 1 : -1)
          )
        }),
    [employees, tablets, globalText, localText, sort, lifecycle],
  )
  const sortBy = (field: EmployeeSortField) =>
    setSort((current) =>
      current.field === field
        ? { field, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { field, direction: 'asc' },
    )
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          label="Действующих сотрудников"
          value={employees.filter((e) => e.employmentStatus !== EMPLOYMENT_STATUS.DISMISSED).length}
        />
        <StatCard
          label="С выданным планшетом"
          value={
            employees.filter(
              (e) => e.tabletId && e.employmentStatus !== EMPLOYMENT_STATUS.DISMISSED,
            ).length
          }
          tone="green"
        />
        <StatCard
          label="Без устройства"
          value={
            employees.filter(
              (e) => !e.tabletId && e.employmentStatus !== EMPLOYMENT_STATUS.DISMISSED,
            ).length
          }
          tone="amber"
        />
      </div>
      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-panel">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              Сотрудники <span className="ml-1 font-normal text-muted">{list.length}</span>
            </h2>
            <p className="mt-1 text-[11px] text-muted">
              У каждого действующего сотрудника может быть один планшет
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex rounded-lg bg-slate-100 p-1">
              {(['active', 'archived', 'all'] as const).map((value) => (
                <Button
                  variant="ghost"
                  key={value}
                  onClick={() => setLifecycle(value)}
                  className={`h-auto rounded-md px-2.5 py-1.5 text-[10px] font-medium ${lifecycle === value ? 'bg-white text-slate-900 shadow-sm hover:bg-white' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  {value === 'active' ? 'Действующие' : value === 'archived' ? 'Архив' : 'Все'}
                </Button>
              ))}
            </div>
            <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-line px-3 sm:w-[220px]">
              <Search size={14} className="text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по ФИО"
                className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
              />
            </label>
          </div>
        </div>
        <div className="scrollbar-soft overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="bg-[#fafbfd] text-[10px] font-semibold uppercase tracking-[.08em] text-slate-400">
                <th className="px-5 py-3">
                  <SortButton
                    label="Сотрудник"
                    field="name"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortButton
                    label="Должность"
                    field="role"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortButton
                    label="Подразделение"
                    field="district"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortButton
                    label="Планшет"
                    field="tablet"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortButton
                    label="VipNet"
                    field="key"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortButton
                    label="Состояние"
                    field="status"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((person) => {
                const tablet = tablets.find(
                  (t) => t.id === (person.tabletId || person.previousTabletId),
                )
                return (
                  <EmployeeRow
                    key={person.id}
                    person={person}
                    tablet={tablet}
                    onOpen={onOpenEmployee}
                    onOpenTablet={onOpenTablet}
                  />
                )
              })}
            </tbody>
          </table>
          {list.length === 0 && (
            <p className="px-6 py-14 text-center text-xs text-muted">Сотрудники не найдены.</p>
          )}
        </div>
        <div className="border-t border-line px-5 py-3 text-[10px] text-muted">
          Показано {list.length} сотрудников
        </div>
      </section>
    </div>
  )
}
