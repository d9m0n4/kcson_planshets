import { useState } from 'react'
import { DISTRICTS } from '../../../entities/department'
import {
  Activity,
  ChevronLeft,
  Command,
  KeyRound,
  LayoutDashboard,
  Laptop,
  LogOut,
  MapPin,
  Users,
  X,
} from 'lucide-react'
import { Button } from '../../../shared/ui'

export type PageId = 'overview' | 'tablets' | 'employees' | 'keys' | 'history'
const items: { id: PageId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Обзор', icon: LayoutDashboard },
  { id: 'tablets', label: 'Планшеты', icon: Laptop },
  { id: 'employees', label: 'Сотрудники', icon: Users },
  { id: 'keys', label: 'VipNet-ключи', icon: KeyRound },
  { id: 'history', label: 'История изменений', icon: Activity },
]

export function AppSidebar({
  active,
  onChange,
  open,
  onClose,
  onLogout,
  onSelectDistrict,
  tabletCount,
  availableKeyCount,
}: {
  active: PageId
  onChange: (page: PageId) => void
  open: boolean
  onClose: () => void
  onLogout: () => void
  onSelectDistrict: (district: string) => void
  tabletCount: number
  availableKeyCount: number
}) {
  const [expanded, setExpanded] = useState(false)
  const counts: Partial<Record<PageId, number>> = { tablets: tabletCount, keys: availableKeyCount }
  return (
    <>
      {open && (
        <Button
          variant="unstyled"
          aria-label="Закрыть меню"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col overflow-y-auto bg-[#17243a] text-white transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500 text-white shadow-lg shadow-blue-950/30">
              <Command size={18} strokeWidth={2.2} />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">Планшеты</div>
              <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[.16em] text-slate-400">
                учёт устройств
              </div>
            </div>
          </div>
          <Button
            variant="unstyled"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
            aria-label="Закрыть"
          >
            <X size={18} />
          </Button>
        </div>
        <div className="mx-4 mb-5 rounded-xl border border-white/[.08] bg-white/[.04] p-3">
          <div className="text-[10px] font-semibold uppercase tracking-[.13em] text-slate-400">
            Организация
          </div>
          <div className="mt-2 flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/20 text-blue-200">
              <MapPin size={14} />
            </div>
            <span className="truncate text-xs font-medium text-slate-100">
              МКЦСОН · Яранский район
            </span>
          </div>
        </div>
        <div className="px-4 pb-2 text-[10px] font-semibold uppercase tracking-[.16em] text-slate-500">
          РАБОЧЕЕ ПРОСТРАНСТВО
        </div>
        <nav className="space-y-1 px-3">
          {items.map(({ id, label, icon: Icon }) => (
            <Button
              variant="unstyled"
              key={id}
              onClick={() => {
                onChange(id)
                onClose()
              }}
              className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] transition ${active === id ? 'bg-blue-500 text-white shadow-md shadow-blue-950/20' : 'text-slate-300 hover:bg-white/[.07] hover:text-white'}`}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span className="flex-1">{label}</span>
              {counts[id] !== undefined && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] ${active === id ? 'bg-white/20 text-white' : 'bg-white/[.07] text-slate-400'}`}
                >
                  {counts[id]}
                </span>
              )}
            </Button>
          ))}
        </nav>
        <div className="mt-7 px-4 pb-2 text-[10px] font-semibold uppercase tracking-[.16em] text-slate-500">
          РАЗДЕЛЫ
        </div>
        <div className="space-y-1 px-3">
          <Button
            variant="unstyled"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] text-slate-300 hover:bg-white/[.07]"
          >
            <span className="grid h-5 w-5 grid-cols-2 gap-0.5 rounded-sm border border-current p-0.5">
              <span className="rounded-[1px] bg-current" />
              <span className="rounded-[1px] bg-current opacity-60" />
              <span className="rounded-[1px] bg-current opacity-60" />
              <span className="rounded-[1px] bg-current" />
            </span>
            <span className="flex-1">По подразделениям</span>
            <ChevronLeft
              className={`transition-transform ${expanded ? '-rotate-90' : ''}`}
              size={14}
            />
          </Button>
          {expanded && (
            <div className="ml-8 space-y-1 pb-1 text-xs text-slate-400">
              {DISTRICTS.map((town) => (
                <Button
                  variant="unstyled"
                  key={town}
                  onClick={() => {
                    onSelectDistrict(town)
                    onChange('tablets')
                    onClose()
                  }}
                  className="block w-full rounded-md py-1.5 text-left hover:text-white"
                >
                  {town}
                </Button>
              ))}
            </div>
          )}
        </div>
        <div className="mt-auto px-4 pb-4 pt-4">
          <div className="mb-4 rounded-xl border border-amber-300/10 bg-amber-300/[.07] p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-100">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              Локальный реестр
            </div>
            <p className="mt-1.5 text-[11px] leading-4 text-slate-400">
              Подключена база PostgreSQL. Вход выполнен как администратор.
            </p>
          </div>
          <div className="flex items-center gap-2 border-t border-white/[.08] pt-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dce9ff] text-xs font-bold text-[#3567c4]">
              АД
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium text-slate-100">Администратор</div>
              <div className="mt-0.5 text-[10px] text-slate-400">Управление реестром</div>
            </div>
            <Button
              variant="unstyled"
              onClick={onLogout}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white focus-visible:ring-offset-[#17243a]"
            >
              <LogOut size={14} aria-hidden="true" />
              Выйти
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}
