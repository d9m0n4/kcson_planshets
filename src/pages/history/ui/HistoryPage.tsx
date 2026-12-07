import { useState } from 'react'
import { Activity, KeyRound, Laptop, Search, ShieldCheck } from 'lucide-react'
import type { AuditEntry } from '../../../entities/audit-entry'

export function HistoryPage({
  changes,
  search: globalSearch,
}: {
  changes: AuditEntry[]
  search: string
}) {
  const [query, setQuery] = useState('')
  const list = changes.filter((item) => {
    const text = `${item.title} ${item.detail}`.toLocaleLowerCase('ru')
    const localText = query.trim().toLocaleLowerCase('ru')
    const globalText = globalSearch.trim().toLocaleLowerCase('ru')
    return (!localText || text.includes(localText)) && (!globalText || text.includes(globalText))
  })
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Mini label="Записей в журнале" value={changes.length} />
        <Mini
          label="Пароли и ключи"
          value={changes.filter((c) => c.type === 'key' || c.type === 'password').length}
          tone="violet"
        />
        <Mini
          label="Выдачи устройств"
          value={changes.filter((c) => c.type === 'device').length}
          tone="green"
        />
      </div>
      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-panel">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">Журнал изменений</h2>
            <p className="mt-1 text-[11px] text-muted">События изменений реестра</p>
          </div>
          <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-line px-3 sm:w-[240px]">
            <Search size={14} className="text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по журналу"
              className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </label>
        </div>
        <div className="divide-y divide-line">
          {list.map((change) => {
            const Icon =
              change.type === 'key' ? KeyRound : change.type === 'password' ? ShieldCheck : Laptop
            return (
              <div key={change.id} className="flex items-start gap-3.5 px-5 py-4">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${change.type === 'key' ? 'bg-indigo-50 text-indigo-600' : change.type === 'password' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}
                >
                  <Icon size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-ink">{change.title}</div>
                  <div className="mt-1 text-[11px] text-muted">{change.detail}</div>
                </div>
                <span className="whitespace-nowrap text-[10px] text-slate-400">{change.date}</span>
              </div>
            )
          })}
          {!list.length && (
            <p className="px-6 py-14 text-center text-xs text-muted">
              Изменений по этому запросу нет.
            </p>
          )}
        </div>
      </section>
      <div className="flex gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-[10px] leading-5 text-blue-800">
        <Activity size={14} className="mt-0.5 shrink-0" />
        <span>
          Журнал изменений сохраняется в базе данных. Старые пароли доступны в истории карточек;
          сами пароли не записываются в журнал событий.
        </span>
      </div>
    </div>
  )
}
function Mini({
  label,
  value,
  tone = 'blue',
}: {
  label: string
  value: number
  tone?: 'blue' | 'violet' | 'green'
}) {
  const c = { blue: 'text-brand-600', violet: 'text-violet-600', green: 'text-emerald-600' }
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3.5 shadow-panel">
      <div className="text-[10px] text-muted">{label}</div>
      <div className={`mt-2 text-xl font-semibold ${c[tone]}`}>{value}</div>
    </div>
  )
}
