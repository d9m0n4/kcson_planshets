import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, Laptop, Pencil, Save, UserRound, X } from 'lucide-react'
import type { Employee, SystemAccount, Tablet, WorkerType, District } from '../../../entities/asset'
import { BrandMark, FormField } from '../../../shared/ui'

const districts: District[] = ['Яранск', 'Кикнур', 'Санчурск', 'Тужа']
const systems: SystemAccount['system'][] = ['ЕАИС', 'ЕИСДУ']
type AccountDraft = Record<SystemAccount['system'], { login: string; password: string }>

export function EmployeeDrawer({
  employee,
  tablet,
  accounts,
  onClose,
  onOpenTablet,
  onSave,
}: {
  employee: Employee
  tablet?: Tablet
  accounts: SystemAccount[]
  onClose: () => void
  onOpenTablet: (id: string) => void
  onSave: (employee: Employee, accounts: SystemAccount[]) => void
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(employee.name)
  const [role, setRole] = useState<WorkerType>(employee.role)
  const [district, setDistrict] = useState<District>(employee.district)
  const [accountDraft, setAccountDraft] = useState<AccountDraft>({
    ЕАИС: {
      login: accounts.find((item) => item.system === 'ЕАИС')?.login || '',
      password: accounts.find((item) => item.system === 'ЕАИС')?.password || '',
    },
    ЕИСДУ: {
      login: accounts.find((item) => item.system === 'ЕИСДУ')?.login || '',
      password: accounts.find((item) => item.system === 'ЕИСДУ')?.password || '',
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const updatedAccounts = systems.flatMap((system) => {
      const draft = accountDraft[system]
      return draft.login.trim() || draft.password.trim()
        ? [{ employeeId: employee.id, system, login: draft.login.trim(), password: draft.password }]
        : []
    })
    onSave({ ...employee, name: name.trim(), role, district }, updatedAccounts)
    setEditing(false)
  }
  const cancelEditing = () => {
    setName(employee.name)
    setRole(employee.role)
    setDistrict(employee.district)
    setAccountDraft({
      ЕАИС: {
        login: accounts.find((item) => item.system === 'ЕАИС')?.login || '',
        password: accounts.find((item) => item.system === 'ЕАИС')?.password || '',
      },
      ЕИСДУ: {
        login: accounts.find((item) => item.system === 'ЕИСДУ')?.login || '',
        password: accounts.find((item) => item.system === 'ЕИСДУ')?.password || '',
      },
    })
    setEditing(false)
  }
  const setAccountField = (
    system: SystemAccount['system'],
    field: 'login' | 'password',
    value: string,
  ) =>
    setAccountDraft((current) => ({ ...current, [system]: { ...current[system], [field]: value } }))

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/25"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="scrollbar-soft h-full w-full max-w-[540px] overflow-y-auto bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/95 px-6 py-4 backdrop-blur">
          <div className="text-xs font-medium text-muted">Карточка сотрудника</div>
          <button
            aria-label="Закрыть"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 pb-8 pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <UserRound size={22} />
              </div>
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-ink">{employee.name}</h2>
                <p className="mt-1 text-xs text-muted">
                  {employee.role} · {employee.district}
                </p>
              </div>
            </div>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Pencil size={13} />
                Изменить
              </button>
            )}
          </div>
          {editing ? (
            <form onSubmit={submit} className="mt-6 space-y-5">
              <section className="rounded-xl border border-line p-4">
                <h3 className="text-xs font-semibold text-ink">Личные данные</h3>
                <FormField className="mt-3" label="ФИО">
                  <input
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className={input}
                  />
                </FormField>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField label="Должность">
                    <select
                      value={role}
                      onChange={(event) => setRole(event.target.value as WorkerType)}
                      className={input}
                    >
                      <option>Соцработник</option>
                      <option>Помощник по уходу</option>
                    </select>
                  </FormField>
                  <FormField label="Подразделение">
                    <select
                      value={district}
                      onChange={(event) => setDistrict(event.target.value as District)}
                      className={input}
                    >
                      {districts.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </FormField>
                </div>
              </section>
              <section>
                <h3 className="mb-2 text-xs font-semibold text-ink">Учётные записи</h3>
                <div className="space-y-3">
                  {systems.map((system) => (
                    <div key={system} className="rounded-xl border border-line p-4">
                      <div className="mb-3 text-xs font-semibold text-ink">{system}</div>
                      <FormField label="Логин">
                        <input
                          value={accountDraft[system].login}
                          onChange={(event) => setAccountField(system, 'login', event.target.value)}
                          className={input}
                        />
                      </FormField>
                      <FormField className="mt-3" label="Пароль">
                        <input
                          type="password"
                          value={accountDraft[system].password}
                          onChange={(event) =>
                            setAccountField(system, 'password', event.target.value)
                          }
                          className={`${input} font-mono`}
                        />
                      </FormField>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[10px] leading-4 text-muted">
                  Оставьте оба поля пустыми, если у сотрудника ещё нет учётной записи в этой
                  системе.
                </p>
              </section>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="h-9 rounded-lg border border-line px-3.5 text-xs font-medium text-slate-600"
                >
                  Отмена
                </button>
                <button className="flex h-9 items-center gap-1.5 rounded-lg bg-brand-600 px-4 text-xs font-semibold text-white hover:bg-brand-700">
                  <Save size={14} />
                  Сохранить
                </button>
              </div>
            </form>
          ) : (
            <>
              <section className="mt-6 rounded-xl border border-line p-4">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Данные сотрудника
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <Info label="ФИО" value={employee.name} />
                  <Info label="Должность" value={employee.role} />
                  <Info label="Подразделение" value={employee.district} />
                  <Info
                    label="Устройство"
                    value={tablet ? `${tablet.brand} ${tablet.model}` : 'Не выдано'}
                  />
                </div>
              </section>
              <section className="mt-5">
                <h3 className="mb-2 text-xs font-semibold text-ink">Учётные записи</h3>
                <div className="space-y-3">
                  {systems.map((system) => {
                    const account = accounts.find((item) => item.system === system)
                    return (
                      <div key={system} className="rounded-xl border border-line p-4">
                        <div className="mb-3 text-xs font-semibold text-ink">{system}</div>
                        {account ? (
                          <>
                            <Info label="Логин" value={account.login || 'Не указан'} />
                            <div className="mt-3">
                              <AccountPassword value={account.password || 'Не указан'} />
                            </div>
                          </>
                        ) : (
                          <p className="text-xs text-muted">Учётная запись не добавлена</p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
              <section className="mt-5">
                <h3 className="mb-2 text-xs font-semibold text-ink">Выданный планшет</h3>
                {tablet ? (
                  <button
                    onClick={() => onOpenTablet(tablet.id)}
                    className="flex w-full items-center gap-3 rounded-xl border border-line p-4 text-left hover:bg-slate-50"
                  >
                    <BrandMark brand={tablet.brand} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-ink">
                        {tablet.brand} {tablet.model}
                      </span>
                      <span className="mt-1 block truncate font-mono text-[10px] text-muted">
                        {tablet.serial} · №{tablet.inventory}
                      </span>
                    </span>
                    <Laptop size={16} className="text-brand-600" />
                  </button>
                ) : (
                  <p className="rounded-xl border border-dashed border-line p-4 text-xs text-muted">
                    Планшет не назначен.
                  </p>
                )}
              </section>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
const input =
  'mt-1.5 h-10 w-full rounded-lg border border-line bg-white px-3 text-xs text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-blue-50'
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] text-muted">{label}</div>
      <div className="mt-1 text-xs font-medium text-ink">{value}</div>
    </div>
  )
}
function AccountPassword({ value }: { value: string }) {
  const [visible, setVisible] = useState(false)
  return (
    <div>
      <div className="text-[10px] text-muted">Пароль</div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-ink">{visible ? value : '••••••••••'}</span>
        <button
          type="button"
          aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
          onClick={() => setVisible(!visible)}
          className="rounded p-1 text-slate-400 hover:bg-slate-100"
        >
          {visible ? <EyeOff size={13} /> : <Eye size={13} />}
        </button>
      </div>
    </div>
  )
}
