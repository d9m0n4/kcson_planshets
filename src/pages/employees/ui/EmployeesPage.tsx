import { useMemo, useState } from 'react'
import { Search, UserRound } from 'lucide-react'
import type { Employee, Tablet } from '../../../entities/asset'
import { StatusBadge } from '../../../entities/asset'
import { BrandMark, SortButton, StatCard } from '../../../shared/ui'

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
            key: tabletA?.keyId || '',
            status: tabletA?.status || 'Без планшета',
          }
          const valuesB = {
            name: b.name,
            role: b.role,
            district: b.district,
            tablet: `${tabletB?.brand || ''} ${tabletB?.model || ''} ${tabletB?.serial || ''}`,
            key: tabletB?.keyId || '',
            status: tabletB?.status || 'Без планшета',
          }
          return (
            valuesA[sort.field].localeCompare(valuesB[sort.field], 'ru', {
              numeric: true,
              sensitivity: 'base',
            }) * (sort.direction === 'asc' ? 1 : -1)
          )
        }),
    [employees, tablets, globalText, localText, sort],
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
        <StatCard label="В списке" value={employees.length} />
        <StatCard
          label="С выданным планшетом"
          value={employees.filter((e) => e.tabletId).length}
          tone="green"
        />
        <StatCard
          label="Без устройства"
          value={employees.filter((e) => !e.tabletId).length}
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
              У каждого сотрудника может быть один планшет
            </p>
          </div>
          <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-line px-3 sm:w-[240px]">
            <Search size={14} className="text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по ФИО"
              className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </label>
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
                const tablet = tablets.find((t) => t.id === person.tabletId)
                return (
                  <tr
                    key={person.id}
                    onClick={() => onOpenEmployee(person.id)}
                    className="cursor-pointer border-t border-line/80 hover:bg-[#f9fbfe]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf4ff] text-brand-600">
                          <UserRound size={15} />
                        </div>
                        <span className="text-xs font-semibold text-ink">{person.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-600">{person.role}</td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-600">{person.district}</td>
                    <td className="px-4 py-3.5">
                      {tablet ? (
                        <button
                          onClick={(event) => {
                            event.stopPropagation()
                            onOpenTablet(tablet.id)
                          }}
                          className="flex items-center gap-2 text-left"
                        >
                          <BrandMark brand={tablet.brand} />
                          <span>
                            <span className="block text-[11px] font-medium text-ink">
                              {tablet.brand} {tablet.model}
                            </span>
                            <span className="mt-0.5 block font-mono text-[9px] text-muted">
                              {tablet.serial}
                            </span>
                          </span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Не выдан</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[10px] text-slate-600">
                      {tablet?.keyId || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      {tablet ? (
                        <StatusBadge value={tablet.status} />
                      ) : (
                        <span className="text-[10px] text-slate-400">Без планшета</span>
                      )}
                    </td>
                  </tr>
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
