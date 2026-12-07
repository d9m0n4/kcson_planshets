import type { Employee } from '../../../entities/employee'
import { TabletStatusBadge, type Tablet } from '../../../entities/tablet'
import { BrandMark } from '../../../shared/ui'

export function TabletRow({
  item,
  employee,
  onOpen,
}: {
  item: Tablet
  employee?: Employee
  onOpen: (id: string) => void
}) {
  return (
    <tr
      onClick={() => onOpen(item.id)}
      className="cursor-pointer border-t border-line/80 transition hover:bg-[#f9fbfe]"
    >
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <BrandMark brand={item.brand} />
          <div>
            <div className="text-xs font-semibold text-ink">{item.brand}</div>
            <div className="mt-0.5 text-[10px] text-muted">
              {item.model} · №{item.inventory}
            </div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 font-mono text-[10px] text-slate-600">{item.serial}</td>
      <td className="px-4 py-3.5">
        <div className="text-[11px] font-medium text-slate-700">
          {employee?.name || <span className="text-slate-400">Не выдан</span>}
        </div>
        <div className="mt-0.5 text-[10px] text-muted">{employee?.role || '—'}</div>
      </td>
      <td className="px-4 py-3.5 text-[11px] text-slate-600">{item.district}</td>
      <td className="px-4 py-3.5 font-mono text-[10px] text-slate-600">
        {item.keyName ? (
          <span className="rounded-md bg-indigo-50 px-2 py-1 text-indigo-700">{item.keyName}</span>
        ) : (
          <span className="text-slate-400">—</span>
        )}
      </td>
      <td className="px-4 py-3.5">
        <TabletStatusBadge value={item.status} />
      </td>
      <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400">
        {item.serial ? `••••${item.serial.slice(-4)}` : 'Серийный номер не указан'}
      </td>
    </tr>
  )
}
