import { Archive, UserRound } from 'lucide-react'
import { EMPLOYMENT_STATUS, type Employee } from '../../../entities/employee'
import { TabletStatusBadge, type Tablet } from '../../../entities/tablet'
import { BrandMark, Button } from '../../../shared/ui'

export function EmployeeRow({
  person,
  tablet,
  onOpen,
  onOpenTablet,
}: {
  person: Employee
  tablet?: Tablet
  onOpen: (id: string) => void
  onOpenTablet: (id: string) => void
}) {
  const archived = person.employmentStatus === EMPLOYMENT_STATUS.DISMISSED

  return (
    <tr
      onClick={() => onOpen(person.id)}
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
          <Button
            variant="ghost"
            onClick={(event) => {
              event.stopPropagation()
              onOpenTablet(tablet.id)
            }}
            className="h-auto w-full justify-start gap-2 rounded-none p-0 text-left hover:bg-transparent"
          >
            <BrandMark brand={tablet.brand} />
            <span>
              <span className="block text-[11px] font-medium text-ink">
                {tablet.brand} {tablet.model}
              </span>
              <span className="mt-0.5 block font-mono text-[9px] text-muted">
                {archived
                  ? `Ранее выдан · ${tablet.serial || 'без серийного номера'}`
                  : tablet.serial}
              </span>
            </span>
          </Button>
        ) : (
          <span className="text-[11px] text-slate-400">Не выдан</span>
        )}
      </td>
      <td className="px-4 py-3.5 font-mono text-[10px] text-slate-600">{tablet?.keyName || '—'}</td>
      <td className="px-4 py-3.5">
        {archived ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">
            <Archive size={12} /> Уволен
          </span>
        ) : tablet ? (
          <TabletStatusBadge value={tablet.status} />
        ) : (
          <span className="text-[10px] text-slate-400">Без планшета</span>
        )}
      </td>
    </tr>
  )
}
