import { useMemo, useState } from 'react'
import { Archive, Eye, EyeOff, FolderOpen, KeyRound, Pencil, Search } from 'lucide-react'
import type { Tablet, VipnetKey } from '../../../entities/asset'
import { StatusBadge } from '../../../entities/asset'
import { Select, SortButton, StatCard } from '../../../shared/ui'
import { formatKeyDate, keyDateTimestamp } from '../../../shared/utils'

export function KeysPage({
  keys,
  tablets,
  search: globalSearch,
  onOpenTablet,
  onImport,
  onEditKey,
}: {
  keys: VipnetKey[]
  tablets: Tablet[]
  search: string
  onOpenTablet: (id: string) => void
  onImport: () => void
  onEditKey: (keyId: string) => void
}) {
  const [filter, setFilter] = useState('Все ключи')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ field: SortField; direction: 'asc' | 'desc' }>({
    field: 'date',
    direction: 'desc',
  })
  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('ru-RU')
    const global = globalSearch.trim().toLocaleLowerCase('ru-RU')
    return keys
      .filter((key) => {
        const tablet = tablets.find((item) => item.id === key.tabletId)
        const matchesGlobal =
          !global ||
          [
            key.name,
            key.status,
            tablet?.brand,
            tablet?.model,
            tablet?.serial,
            tablet?.district,
          ].some((value) => value?.toLocaleLowerCase('ru-RU').includes(global))
        return (
          matchesGlobal &&
          (filter === 'Все ключи' ||
            (filter === 'Свободные' ? key.status === 'Свободен' : key.status === 'Назначен')) &&
          key.name.toLocaleLowerCase('ru-RU').includes(search)
        )
      })
      .slice()
      .sort((a, b) => {
        const tabletA = tablets.find((tablet) => tablet.id === a.tabletId)
        const tabletB = tablets.find((tablet) => tablet.id === b.tabletId)
        let comparison = 0
        if (sort.field === 'date')
          comparison = keyDateTimestamp(a.generatedAt) - keyDateTimestamp(b.generatedAt)
        if (sort.field === 'name')
          comparison = a.name.localeCompare(b.name, 'ru', { sensitivity: 'base' })
        if (sort.field === 'status')
          comparison = a.status.localeCompare(b.status, 'ru', { sensitivity: 'base' })
        if (sort.field === 'district')
          comparison = (tabletA?.district || '').localeCompare(tabletB?.district || '', 'ru', {
            sensitivity: 'base',
          })
        if (sort.field === 'tablet')
          comparison =
            `${tabletA?.brand || ''} ${tabletA?.model || ''} ${tabletA?.serial || ''}`.localeCompare(
              `${tabletB?.brand || ''} ${tabletB?.model || ''} ${tabletB?.serial || ''}`,
              'ru',
              { sensitivity: 'base' },
            )
        return comparison === 0
          ? a.name.localeCompare(b.name, 'ru', { sensitivity: 'base' })
          : comparison * (sort.direction === 'asc' ? 1 : -1)
      })
  }, [filter, keys, query, globalSearch, sort, tablets])
  const sortBy = (field: SortField) =>
    setSort((current) =>
      current.field === field
        ? { field, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { field, direction: field === 'date' ? 'desc' : 'asc' },
    )
  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
            <FolderOpen size={16} />
          </div>
          <div>
            <h2 className="text-xs font-semibold text-ink">Есть новые версии ключей?</h2>
            <p className="mt-1 max-w-[590px] text-[10px] leading-4 text-muted">
              Выберите распакованную папку. Система сопоставит имена и предложит добавить версии с
              датой изменения файла.
            </p>
          </div>
        </div>
        <button
          onClick={onImport}
          className="flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-600 px-3.5 text-[10px] font-semibold text-white hover:bg-brand-700"
        >
          <FolderOpen size={13} />
          Считать папку
        </button>
      </section>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Версий ключей" value={keys.length} tone="slate" />
        <StatCard
          label="Назначено"
          value={keys.filter((k) => k.status === 'Назначен').length}
          tone="blue"
        />
        <StatCard
          label="Свободно"
          value={keys.filter((k) => k.status === 'Свободен').length}
          tone="green"
        />
        <StatCard
          label="Архив / неисправно"
          value={keys.filter((k) => k.status === 'Неисправен' || k.status === 'Заменён').length}
          tone="rose"
        />
      </div>
      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-panel">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">Реестр VipNet-ключей</h2>
            <p className="mt-1 text-[11px] text-muted">
              Свободные ключи можно использовать для замены
            </p>
          </div>
          <div className="flex gap-2">
            <label className="flex h-9 items-center gap-2 rounded-lg border border-line px-3">
              <Search size={14} className="text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Найти ключ"
                className="w-[115px] bg-transparent text-xs outline-none placeholder:text-slate-400"
              />
            </label>
            <Select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              containerClassName="w-auto"
              className="h-9 rounded-lg border-line px-3 pr-8 text-[10px] text-slate-600"
            >
              <option>Все ключи</option>
              <option>Свободные</option>
              <option>Назначенные</option>
            </Select>
          </div>
        </div>
        <div className="scrollbar-soft overflow-x-auto">
          <table className="w-full min-w-[980px] text-left">
            <thead>
              <tr className="bg-[#fafbfd] text-[10px] font-semibold uppercase tracking-[.08em] text-slate-400">
                <th className="px-5 py-3">
                  <SortButton
                    label="VipNet-ключ"
                    field="name"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortButton
                    label="Дата версии"
                    field="date"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3">Ключевая фраза</th>
                <th className="px-4 py-3">
                  <SortButton
                    label="Состояние"
                    field="status"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
                <th className="px-4 py-3 text-right">Действия</th>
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
                    label="Подразделение"
                    field="district"
                    activeField={sort.field}
                    direction={sort.direction}
                    onSort={sortBy}
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((key) => (
                <KeyRow
                  key={key.id}
                  item={key}
                  tablet={tablets.find((t) => t.id === key.tabletId)}
                  onOpen={onOpenTablet}
                  onEdit={onEditKey}
                />
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <div className="px-6 py-14 text-center text-xs text-muted">Ключи не найдены.</div>
          )}
        </div>
        <div className="border-t border-line px-5 py-3 text-[10px] text-muted">
          Показано {filtered.length} из {keys.length} версий
        </div>
      </section>
      <div className="flex gap-2 rounded-xl border border-amber-100 bg-amber-50/70 px-4 py-3 text-[10px] leading-5 text-amber-800">
        <KeyRound size={14} className="mt-0.5 shrink-0" />
        <p>
          Перед назначением ключа проверьте, что он свободен и работоспособен. История каждой замены
          отображается в карточке планшета.
        </p>
      </div>
    </div>
  )
}
type SortField = 'name' | 'date' | 'status' | 'tablet' | 'district'
function KeyRow({
  item,
  tablet,
  onOpen,
  onEdit,
}: {
  item: VipnetKey
  tablet?: Tablet
  onOpen: (id: string) => void
  onEdit: (id: string) => void
}) {
  const [show, setShow] = useState(false)
  return (
    <tr className="border-t border-line/80 hover:bg-[#f9fbfe]">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <KeyRound size={15} />
          </div>
          <span>
            <span className="block font-mono text-xs font-semibold text-ink">{item.name}</span>
            <span className="mt-0.5 block text-[9px] text-muted">Отдельная версия</span>
          </span>
        </div>
      </td>
      <td className="px-4 py-3.5">
        <span className="block text-[11px] font-medium text-slate-700">
          {formatKeyDate(item.generatedAt)}
        </span>
        {item.validUntil && (
          <span className="mt-0.5 block text-[9px] text-muted">
            до {formatKeyDate(item.validUntil)}
          </span>
        )}
      </td>
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-slate-600">
            {show ? item.password : '••••••••••'}
          </span>
          <button
            aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
            onClick={() => setShow(!show)}
            className="text-slate-400 hover:text-slate-700"
          >
            {show ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
        </div>
      </td>
      <td className="px-4 py-3.5">
        <StatusBadge value={item.status} />
      </td>
      <td className="px-4 py-3.5">
        {tablet ? (
          <button onClick={() => onOpen(tablet.id)} className="text-left">
            <span className="block text-[11px] font-medium text-brand-600 hover:underline">
              {tablet.brand} {tablet.model}
            </span>
            <span className="mt-0.5 block font-mono text-[9px] text-muted">{tablet.serial}</span>
          </button>
        ) : (
          <span className="text-[11px] text-slate-400">Не назначен</span>
        )}
      </td>
      <td className="px-4 py-3.5 text-[11px] text-slate-600">{tablet?.district || '—'}</td>
      <td className="px-4 py-3.5 text-right">
        <button
          type="button"
          aria-label={
            item.status === 'Заменён'
              ? 'Просмотреть архивную версию ключа'
              : 'Редактировать версию ключа'
          }
          title={item.status === 'Заменён' ? 'Просмотреть' : 'Редактировать'}
          onClick={() => onEdit(item.id)}
          className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          {item.status === 'Заменён' ? <Archive size={14} /> : <Pencil size={14} />}
        </button>
      </td>
    </tr>
  )
}
