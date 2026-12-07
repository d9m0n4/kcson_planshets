import { useState } from 'react'
import { Archive, Eye, EyeOff, KeyRound, Pencil } from 'lucide-react'
import type { Tablet } from '../../../entities/tablet'
import {
  VipnetKeyStatusBadge,
  VIPNET_KEY_STATUS,
  type VipnetKey,
} from '../../../entities/vipnet-key'
import { Button } from '../../../shared/ui'
import { formatKeyDate } from '../../../shared/utils'

export function KeyRow({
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
          <Button
            variant="ghost"
            size="icon"
            aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
            onClick={() => setShow(!show)}
            className="h-6 w-6 rounded p-0 text-slate-400 hover:bg-transparent hover:text-slate-700"
          >
            {show ? <EyeOff size={13} /> : <Eye size={13} />}
          </Button>
        </div>
      </td>
      <td className="px-4 py-3.5">
        <VipnetKeyStatusBadge value={item.status} />
      </td>
      <td className="px-4 py-3.5">
        {tablet ? (
          <Button
            variant="ghost"
            onClick={() => onOpen(tablet.id)}
            className="h-auto w-full justify-start rounded-none p-0 text-left hover:bg-transparent"
          >
            <span>
              <span className="block text-[11px] font-medium text-brand-600 hover:underline">
                {tablet.brand} {tablet.model}
              </span>
              <span className="mt-0.5 block font-mono text-[9px] text-muted">{tablet.serial}</span>
            </span>
          </Button>
        ) : (
          <span className="text-[11px] text-slate-400">Не назначен</span>
        )}
      </td>
      <td className="px-4 py-3.5 text-[11px] text-slate-600">{tablet?.district || '—'}</td>
      <td className="px-4 py-3.5 text-right">
        <Button
          variant="ghost"
          size="icon"
          aria-label={
            item.status === VIPNET_KEY_STATUS.REPLACED
              ? 'Просмотреть архивную версию ключа'
              : 'Редактировать версию ключа'
          }
          title={item.status === VIPNET_KEY_STATUS.REPLACED ? 'Просмотреть' : 'Редактировать'}
          onClick={() => onEdit(item.id)}
          className="h-8 w-8 rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          {item.status === VIPNET_KEY_STATUS.REPLACED ? (
            <Archive size={14} />
          ) : (
            <Pencil size={14} />
          )}
        </Button>
      </td>
    </tr>
  )
}
