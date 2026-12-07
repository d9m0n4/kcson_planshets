import { useMemo, useState } from 'react'
import { Download, Filter, Search } from 'lucide-react'
import { DISTRICTS } from '../../../entities/department'
import type { Employee } from '../../../entities/employee'
import {
  TABLET_STATUS,
  TABLET_STATUSES_NEED_ATTENTION,
  TABLET_STATUSES,
  type Tablet,
} from '../../../entities/tablet'
import { Button, Select, SortButton, StatCard } from '../../../shared/ui'
import { TabletRow } from './TabletRow'

type TabletSortField = 'device' | 'serial' | 'employee' | 'district' | 'key' | 'status'

export function TabletsPage({
  tablets,
  employees,
  search,
  onOpen,
  districtFilter,
  onDistrictFilterChange,
}: {
  tablets: Tablet[]
  employees: Employee[]
  search: string
  onOpen: (id: string) => void
  districtFilter: string
  onDistrictFilterChange: (district: string) => void
}) {
  const [brand, setBrand] = useState('Все марки')
  const [status, setStatus] = useState('Все состояния')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ field: TabletSortField; direction: 'asc' | 'desc' }>({
    field: 'device',
    direction: 'asc',
  })
  const [page, setPage] = useState(0)
  const brandOptions = useMemo(
    () => ['Все марки', ...new Set(tablets.map((item) => item.brand).filter(Boolean))],
    [tablets],
  )
  const globalText = search.trim().toLocaleLowerCase('ru')
  const localText = query.trim().toLocaleLowerCase('ru')
  const filtered = useMemo(
    () =>
      tablets
        .filter((item) => {
          const employee = employees.find((e) => e.id === item.workerId)
          const haystack = [
            item.serial,
            item.inventory,
            item.brand,
            item.model,
            item.district,
            employee?.name,
          ]
            .join(' ')
            .toLocaleLowerCase('ru')
          const matchesText =
            (!globalText || haystack.includes(globalText)) &&
            (!localText || haystack.includes(localText))
          return (
            matchesText &&
            (districtFilter === 'Все подразделения' || item.district === districtFilter) &&
            (brand === 'Все марки' || item.brand === brand) &&
            (status === 'Все состояния' || item.status === status)
          )
        })
        .slice()
        .sort((a, b) => {
          const employeeA = employees.find((e) => e.id === a.workerId)?.name || ''
          const employeeB = employees.find((e) => e.id === b.workerId)?.name || ''
          const valuesA = {
            device: `${a.brand} ${a.model} ${a.inventory}`,
            serial: a.serial,
            employee: employeeA,
            district: a.district,
            key: a.keyName || '',
            status: a.status,
          }
          const valuesB = {
            device: `${b.brand} ${b.model} ${b.inventory}`,
            serial: b.serial,
            employee: employeeB,
            district: b.district,
            key: b.keyName || '',
            status: b.status,
          }
          const comparison = valuesA[sort.field].localeCompare(valuesB[sort.field], 'ru', {
            numeric: true,
            sensitivity: 'base',
          })
          return comparison * (sort.direction === 'asc' ? 1 : -1)
        }),
    [tablets, employees, globalText, localText, districtFilter, brand, status, sort],
  )
  const sortBy = (field: TabletSortField) =>
    setSort((current) =>
      current.field === field
        ? { field, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { field, direction: 'asc' },
    )
  const pageSize = 25
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const pageItems = filtered.slice(currentPage * pageSize, currentPage * pageSize + pageSize)
  const exportCsv = () => {
    const escape = (value: string) => `"${value.replaceAll('"', '""')}"`
    const rows = [
      [
        'Марка',
        'Модель',
        'Серийный номер',
        'Инвентарный номер',
        'Сотрудник',
        'Подразделение',
        'VipNet',
        'Состояние',
      ],
      ...filtered.map((item) => [
        item.brand,
        item.model,
        item.serial,
        item.inventory,
        employees.find((person) => person.id === item.workerId)?.name || '',
        item.district,
        item.keyName || '',
        item.status,
      ]),
    ]
    const csv = `\uFEFF${rows.map((row) => row.map(escape).join(';')).join('\r\n')}`
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'реестр-планшетов.csv'
    link.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Всего устройств" value={tablets.length} />
        <StatCard
          label="Выдано сотрудникам"
          value={tablets.filter((t) => t.workerId).length}
          tone="green"
        />
        <StatCard
          label="В резерве"
          value={tablets.filter((t) => t.status === TABLET_STATUS.RESERVE).length}
          tone="slate"
        />
        <StatCard
          label="Нужна проверка"
          value={tablets.filter((t) => TABLET_STATUSES_NEED_ATTENTION.includes(t.status)).length}
          tone="amber"
        />
      </div>
      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-panel">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              Реестр устройств{' '}
              <span className="ml-1 font-normal text-muted">{filtered.length}</span>
            </h2>
            <p className="mt-1 text-[11px] text-muted">
              Поиск по ФИО, серийному и инвентарному номеру
            </p>
          </div>
          <div className="flex flex-wrap md:flex-nowrap items-center gap-2">
            <label className="flex h-9 min-w-[195px] flex-1 items-center gap-2 rounded-lg border border-line px-3 sm:flex-none">
              <Search size={14} className="text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Найти устройство"
                className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
              />
            </label>
            <FilterSelect
              value={districtFilter}
              onChange={onDistrictFilterChange}
              options={['Все подразделения', ...DISTRICTS]}
            />
            <FilterSelect value={brand} onChange={setBrand} options={brandOptions} />
            <FilterSelect
              value={status}
              onChange={setStatus}
              options={['Все состояния', ...TABLET_STATUSES]}
            />
            <Button
              variant="secondary"
              title="Экспорт отфильтрованных записей в CSV"
              onClick={exportCsv}
              className="h-9 rounded-lg px-3 text-[11px] font-medium"
            >
              <Download size={13} />
              Экспорт
            </Button>
          </div>
        </div>
        <div className="scrollbar-soft overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left">
            <thead>
              <tr className="bg-[#fafbfd] text-[10px] font-semibold uppercase tracking-[.08em] text-slate-400">
                <th className="px-5 py-3">
                  <SortButton
                    label="Устройство"
                    field="device"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortButton
                    label="Серийный номер"
                    field="serial"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortButton
                    label="Сотрудник"
                    field="employee"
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
                    label="VipNet-ключ"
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
                <th className="px-4 py-3">Пароль</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((item) => {
                const employee = employees.find((e) => e.id === item.workerId)
                return <TabletRow key={item.id} item={item} employee={employee} onOpen={onOpen} />
              })}
            </tbody>
          </table>
          {!pageItems.length && (
            <div className="px-6 py-14 text-center">
              <div className="text-sm font-medium text-ink">Ничего не найдено</div>
              <p className="mt-1 text-xs text-muted">Попробуйте изменить запрос или фильтры.</p>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 border-t border-line px-5 py-3 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>
            Показано {pageItems.length} из {filtered.length} устройств (всего {tablets.length})
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 0}
              onClick={() => setPage((value) => Math.max(0, value - 1))}
              className="h-auto rounded-md px-2.5 py-1.5 text-[10px] disabled:opacity-40"
            >
              Назад
            </Button>
            <span className="rounded-md bg-brand-50 px-2.5 py-1.5 font-semibold text-brand-700">
              {currentPage + 1} / {pageCount}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= pageCount - 1}
              onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))}
              className="h-auto rounded-md px-2.5 py-1.5 text-[10px] disabled:opacity-40"
            >
              Далее
            </Button>
          </div>
        </div>
      </section>
      <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-[10px] leading-5 text-blue-800">
        <Filter size={14} className="shrink-0" />
        <span>
          Пароли скрыты в списке. Откройте карточку устройства, чтобы посмотреть или скопировать
          доступ.
        </span>
      </div>
    </div>
  )
}
function FilterSelect({
  value,
  options,
  onChange,
}: {
  value: string
  options: string[]
  onChange: (v: string) => void
}) {
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      containerClassName="w-auto"
      className="h-9 max-w-[160px] rounded-lg border-line pl-3 pr-8 text-[10px] text-slate-600"
    >
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </Select>
  )
}
