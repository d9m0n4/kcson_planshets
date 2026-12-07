import { useEffect, useRef } from 'react'
import { FileSpreadsheet, Menu, Plus, Search } from 'lucide-react'
import { Button } from '../../../shared/ui'
import type { PageId } from '../../app-sidebar'

const heading: Record<PageId, { title: string; subtitle: string }> = {
  overview: { title: 'Обзор', subtitle: 'Состояние планшетов и VipNet-ключей' },
  tablets: { title: 'Планшеты', subtitle: 'Реестр устройств и текущих назначений' },
  employees: { title: 'Сотрудники', subtitle: 'Сотрудники и выданные им устройства' },
  keys: { title: 'VipNet-ключи', subtitle: 'Назначение ключей и остаток свободных' },
  history: { title: 'История изменений', subtitle: 'Журнал паролей, выдач и замен ключей' },
}

const searchLabel = 'Поиск по реестру'
const platform = globalThis.navigator?.platform || globalThis.navigator?.userAgent || ''
const searchShortcut = /Mac|iPhone|iPad|iPod/i.test(platform) ? '⌘ K' : 'Ctrl K'

export function PageHeader({
  page,
  search,
  onSearch,
  onAdd,
  onImport,
  onMenu,
}: {
  page: PageId
  search: string
  onSearch: (value: string) => void
  onAdd: () => void
  onImport: () => void
  onMenu: () => void
}) {
  const { title, subtitle } = heading[page]
  const searchInput = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      const isSearchKey = event.code === 'KeyK' || event.key.toLowerCase() === 'k'
      const input = searchInput.current
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        !event.isComposing &&
        isSearchKey &&
        input &&
        input.getClientRects().length > 0
      ) {
        event.preventDefault()
        input.focus()
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [])
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur-xl">
      <div className="flex min-h-[76px] items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Открыть меню"
            onClick={onMenu}
            className="lg:hidden"
          >
            <Menu size={19} />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-[19px] font-semibold tracking-[-.03em] text-ink">
                {title}
              </h1>
            </div>
            <p className="mt-0.5 hidden text-xs text-muted sm:block">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {page !== 'overview' && (
            <label className="hidden h-9 w-[220px] items-center gap-2 rounded-lg border border-line bg-[#fafbfd] px-3 focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100 md:flex">
              <Search size={15} className="shrink-0 text-slate-400" />
              <input
                ref={searchInput}
                value={search}
                onChange={(e) => onSearch(e.target.value)}
                aria-label={searchLabel}
                aria-keyshortcuts="Control+K Meta+K"
                placeholder={searchLabel}
                className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400"
              />
              <kbd
                aria-hidden="true"
                className="shrink-0 whitespace-nowrap rounded border border-slate-200 bg-white px-1 py-0.5 text-[9px] text-slate-500"
              >
                {searchShortcut}
              </kbd>
            </label>
          )}
          {page !== 'overview' && page !== 'history' && (
            <Button onClick={onAdd} className="shadow-sm">
              <Plus size={15} />
              <span className="hidden sm:inline">
                {page === 'keys'
                  ? 'Добавить ключ'
                  : page === 'employees'
                    ? 'Добавить сотрудника'
                    : 'Добавить планшет'}
              </span>
            </Button>
          )}
          {page !== 'history' && (
            <Button variant="secondary" onClick={onImport} aria-label="Импорт Excel">
              <FileSpreadsheet size={15} />
              <span className="hidden sm:inline">Импорт Excel</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
