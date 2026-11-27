import type { Status } from '../model/types'

const styles: Record<Status | 'Назначен' | 'Свободен' | 'Неисправен' | 'Заменён', string> = {
  Используется: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  'В резерве': 'bg-slate-100 text-slate-600 ring-slate-200',
  'Требует внимания': 'bg-amber-50 text-amber-700 ring-amber-100',
  'В ремонте': 'bg-orange-50 text-orange-700 ring-orange-100',
  Неисправен: 'bg-rose-50 text-rose-700 ring-rose-100',
  Списан: 'bg-slate-200 text-slate-700 ring-slate-300',
  Назначен: 'bg-blue-50 text-blue-700 ring-blue-100',
  Свободен: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  Заменён: 'bg-slate-100 text-slate-500 ring-slate-200',
}

export function StatusBadge({ value }: { value: keyof typeof styles }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${styles[value]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {value}
    </span>
  )
}
