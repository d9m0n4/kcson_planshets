import { ArrowDown, ArrowUp } from 'lucide-react'

export type SortDirection = 'asc' | 'desc'

export function SortButton<T extends string>({
  label,
  field,
  activeField,
  direction,
  onSort,
}: {
  label: string
  field: T
  activeField: T
  direction: SortDirection
  onSort: (field: T) => void
}) {
  const active = activeField === field
  const Icon = direction === 'asc' ? ArrowUp : ArrowDown
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      aria-label={`Сортировать по полю «${label}»`}
      className={`inline-flex items-center gap-1.5 text-left hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${active ? 'text-brand-600' : ''}`}
    >
      <span>{label}</span>
      {active && <Icon size={12} aria-hidden="true" />}
    </button>
  )
}
