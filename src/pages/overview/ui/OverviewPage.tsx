import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CircleAlert,
  KeyRound,
  Laptop,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { DISTRICTS } from '../../../entities/department'
import { EMPLOYMENT_STATUS, type Employee } from '../../../entities/employee'
import type { AuditEntry } from '../../../entities/audit-entry'
import {
  TABLET_STATUS,
  TABLET_STATUSES_NEED_ATTENTION,
  TabletStatusBadge,
  type Tablet,
} from '../../../entities/tablet'
import { VIPNET_KEY_STATUS, type VipnetKey } from '../../../entities/vipnet-key'
import { BrandMark, Button } from '../../../shared/ui'

export function OverviewPage({
  tablets,
  employees,
  keys,
  changes,
  onOpenTablet,
  onNavigate,
  onAddTablet,
}: {
  tablets: Tablet[]
  employees: Employee[]
  keys: VipnetKey[]
  changes: AuditEntry[]
  onOpenTablet: (id: string) => void
  onNavigate: (page: 'tablets' | 'keys' | 'employees' | 'history') => void
  onAddTablet: () => void
}) {
  const assigned = tablets.filter((item) => item.workerId).length
  const available = keys.filter((item) => item.status === VIPNET_KEY_STATUS.AVAILABLE).length
  const byTown = DISTRICTS.map((town) => ({
    town,
    count: tablets.filter((item) => item.district === town).length,
  }))
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-muted">
            {new Intl.DateTimeFormat('ru-RU', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }).format(new Date())}
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-[-.035em] text-ink">
            Доброе утро, администратор
          </h2>
          <p className="mt-1 text-xs text-muted">Сводка по планшетам и доступам организации.</p>
        </div>
        <Button
          variant="secondary"
          onClick={onAddTablet}
          className="h-9 self-start rounded-lg px-3 text-xs font-semibold shadow-sm sm:self-auto"
        >
          <Plus size={15} />
          Новое устройство
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          icon={<Laptop size={17} />}
          label="Планшетов в реестре"
          value={String(tablets.length)}
          note={`${assigned} выдано сотрудникам`}
          tone="blue"
          change="+2 за месяц"
          up
        />
        <Metric
          icon={<Users size={17} />}
          label="Сотрудников с планшетом"
          value={String(assigned)}
          note={`из ${employees.filter((employee) => employee.employmentStatus !== EMPLOYMENT_STATUS.DISMISSED).length} действующих`}
          tone="violet"
          change="1 свободен"
        />
        <Metric
          icon={<KeyRound size={17} />}
          label="Свободных VipNet-ключей"
          value={String(available)}
          note={`${keys.filter((item) => item.status === VIPNET_KEY_STATUS.ASSIGNED).length} сейчас назначено`}
          tone="green"
          change="хватит для замены"
          up
        />
        <Metric
          icon={<CircleAlert size={17} />}
          label="Требуют внимания"
          value={String(
            tablets.filter((item) => TABLET_STATUSES_NEED_ATTENTION.includes(item.status)).length,
          )}
          note="планшеты и доступы"
          tone="amber"
          change="1 неисправен"
        />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-panel">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">Планшеты по подразделениям</h3>
              <p className="mt-1 text-[11px] text-muted">
                Распределение устройств по подразделениям
              </p>
            </div>
            <Button
              variant="ghost"
              onClick={() => onNavigate('tablets')}
              className="h-auto gap-1 rounded-none p-0 text-[11px] font-semibold text-brand-600 hover:bg-transparent hover:text-brand-700"
            >
              Все планшеты <ArrowRight size={13} />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
            {byTown.map(({ town, count }, i) => (
              <div key={town} className="rounded-xl bg-[#f7f9fc] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-600">{town}</span>
                  <span
                    className={`h-2 w-2 rounded-full ${['bg-blue-500', 'bg-violet-500', 'bg-teal-500', 'bg-amber-500'][i]}`}
                  />
                </div>
                <div className="mt-4 text-xl font-semibold tracking-tight text-ink">{count}</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    style={{
                      width: `${Math.max(18, (count / Math.max(1, tablets.length)) * 100)}%`,
                    }}
                    className={`h-full rounded-full ${['bg-blue-500', 'bg-violet-500', 'bg-teal-500', 'bg-amber-500'][i]}`}
                  />
                </div>
                <div className="mt-2 text-[10px] text-muted">устройств</div>
              </div>
            ))}
          </div>
          <div className="border-t border-line px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-ink">Недавно обновлялись</h3>
              <Button
                variant="ghost"
                onClick={() => onNavigate('tablets')}
                className="h-auto rounded-none p-0 text-[10px] font-semibold text-brand-600 hover:bg-transparent"
              >
                Открыть реестр
              </Button>
            </div>
            <div className="space-y-1">
              {tablets.slice(0, 3).map((tablet) => {
                const person = employees.find((e) => e.id === tablet.workerId)
                return (
                  <Button
                    variant="ghost"
                    onClick={() => onOpenTablet(tablet.id)}
                    key={tablet.id}
                    className="h-auto w-full justify-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-slate-50"
                  >
                    <BrandMark brand={tablet.brand} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-medium text-ink">
                        {tablet.brand} {tablet.model}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[10px] text-muted">
                        {tablet.serial}
                      </span>
                    </span>
                    <span className="hidden text-[10px] text-slate-500 sm:block">
                      {person?.name || TABLET_STATUS.RESERVE}
                    </span>
                    <TabletStatusBadge value={tablet.status} />
                  </Button>
                )
              })}
            </div>
          </div>
        </section>
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-panel">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold text-ink">VipNet-ключи</h3>
                <p className="mt-1 text-[11px] text-muted">
                  Свободные ключи можно назначить при замене
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck size={17} />
              </div>
            </div>
            <div className="mt-5 flex items-end justify-between">
              <div>
                <div className="text-3xl font-semibold tracking-[-.05em] text-ink">
                  {available}
                  <span className="ml-1.5 text-sm font-medium text-muted">свободно</span>
                </div>
                <div className="mt-1 text-[10px] text-muted">из {keys.length} ключей в реестре</div>
              </div>
              <Button
                variant="secondary"
                onClick={() => onNavigate('keys')}
                className="h-8 gap-1 rounded-lg border-transparent bg-slate-50 px-2.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
              >
                Управлять <ArrowRight size={12} />
              </Button>
            </div>
            <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                style={{
                  width: `${(keys.filter((k) => k.status === VIPNET_KEY_STATUS.ASSIGNED).length / keys.length) * 100}%`,
                }}
                className="bg-brand-500"
              />
              <div
                style={{ width: `${(available / keys.length) * 100}%` }}
                className="bg-emerald-400"
              />
              <div className="flex-1 bg-rose-300" />
            </div>
            <div className="mt-2 flex justify-between text-[9px] text-muted">
              <span>
                Назначены {keys.filter((k) => k.status === VIPNET_KEY_STATUS.ASSIGNED).length}
              </span>
              <span>
                Неисправны {keys.filter((k) => k.status === VIPNET_KEY_STATUS.DEFECTIVE).length}
              </span>
            </div>
          </section>
          <section className="rounded-2xl border border-line bg-white shadow-panel">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-ink">Последние изменения</h3>
                <p className="mt-1 text-[11px] text-muted">История учётных данных и выдач</p>
              </div>
              <Button
                variant="ghost"
                onClick={() => onNavigate('history')}
                className="h-auto rounded-none p-0 text-[10px] font-semibold text-brand-600 hover:bg-transparent"
              >
                Вся история
              </Button>
            </div>
            <div className="p-2">
              {changes.slice(0, 4).map((change) => (
                <div key={change.id} className="flex items-start gap-3 rounded-lg px-3 py-2.5">
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${change.type === 'key' ? 'bg-indigo-50 text-indigo-600' : change.type === 'password' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}
                  >
                    {change.type === 'key' ? (
                      <KeyRound size={13} />
                    ) : change.type === 'password' ? (
                      <ShieldCheck size={13} />
                    ) : (
                      <Laptop size={13} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[11px] font-medium text-ink">{change.title}</div>
                    <div className="mt-0.5 truncate text-[10px] text-muted">{change.detail}</div>
                  </div>
                  <span className="whitespace-nowrap text-[9px] text-slate-400">{change.date}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
      <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-[11px] leading-5 text-blue-800">
        <span className="font-semibold">В этом макете используются вымышленные данные.</span> Перед
        переносом в рабочую систему потребуется импорт реестров и проверка совпадений.
      </div>
    </div>
  )
}

function Metric({
  icon,
  label,
  value,
  note,
  tone,
  change,
  up,
}: {
  icon: React.ReactNode
  label: string
  value: string
  note: string
  tone: 'blue' | 'violet' | 'green' | 'amber'
  change: string
  up?: boolean
}) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    violet: 'bg-violet-50 text-violet-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-700',
  }
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-panel">
      <div className="flex items-start justify-between">
        <span className="text-[11px] font-medium text-slate-500">{label}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${colors[tone]}`}>
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between">
        <span className="text-[27px] font-semibold leading-none tracking-[-.05em] text-ink">
          {value}
        </span>
        <span
          className={`flex items-center gap-0.5 text-[9px] font-medium ${up ? 'text-emerald-600' : 'text-slate-500'}`}
        >
          {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {change}
        </span>
      </div>
      <p className="mt-2.5 text-[10px] text-muted">{note}</p>
    </section>
  )
}
