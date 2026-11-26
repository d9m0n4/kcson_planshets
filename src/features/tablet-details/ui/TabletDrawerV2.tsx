import { useState, type FormEvent } from 'react'
import {
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  MapPin,
  Pencil,
  Save,
  UserRound,
  X,
} from 'lucide-react'
import type {
  District,
  Employee,
  PasswordHistory,
  SystemAccount,
  Tablet,
  VipnetKey,
} from '../../../entities/asset'
import { StatusBadge } from '../../../entities/asset'
import { FormField } from '../../../shared/ui'

type Props = {
  tablet: Tablet
  employee?: Employee
  keyItem?: VipnetKey
  accounts: SystemAccount[]
  employees: Employee[]
  history: PasswordHistory[]
  onClose: () => void
  onReplaceKey: () => void
  onAssign: (employeeId?: string) => void
  onSaveTablet: (tablet: Tablet) => void
  onChangePassword: (
    scope: 'tablet' | 'account',
    system: SystemAccount['system'] | undefined,
    value: string,
  ) => void
}

export function TabletDrawerV2({
  tablet,
  employee,
  keyItem,
  accounts,
  employees,
  history,
  onClose,
  onReplaceKey,
  onAssign,
  onSaveTablet,
  onChangePassword,
}: Props) {
  const relatedAccounts = employee
    ? accounts.filter((account) => account.employeeId === employee.id)
    : []
  const [editTarget, setEditTarget] = useState<{
    scope: 'tablet' | 'account'
    system?: SystemAccount['system']
  }>()
  const [newPassword, setNewPassword] = useState('')
  const [assignOpen, setAssignOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(employee?.id || '')
  const [editingDetails, setEditingDetails] = useState(false)
  const [details, setDetails] = useState({
    brand: tablet.brand,
    model: tablet.model,
    serial: tablet.serial,
    inventory: tablet.inventory,
    district: tablet.district,
    sim: tablet.sim || '',
  })
  const savePassword = (event: FormEvent) => {
    event.preventDefault()
    if (!editTarget || !newPassword.trim()) return
    onChangePassword(editTarget.scope, editTarget.system, newPassword.trim())
    setEditTarget(undefined)
    setNewPassword('')
  }
  const oldPasswords = history.filter(
    (item) =>
      item.entityId === tablet.id || (employee && item.entityId.startsWith(`${employee.id}:`)),
  )
  const saveDetails = (event: FormEvent) => {
    event.preventDefault()
    onSaveTablet({
      ...tablet,
      ...details,
      model: details.model.trim(),
      serial: details.serial.trim(),
      inventory: details.inventory.trim(),
      sim: details.sim.trim() || undefined,
      changed: 'только что',
    })
    setEditingDetails(false)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/25"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="scrollbar-soft h-full w-full max-w-[500px] overflow-y-auto bg-white shadow-2xl"
        aria-label="Карточка планшета"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/95 px-6 py-4 backdrop-blur">
          <div className="text-xs font-medium text-muted">Карточка планшета</div>
          <button
            aria-label="Закрыть"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 pb-8 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <Laptop size={22} />
              </div>
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-ink">
                  {tablet.brand} {tablet.model}
                </h2>
                <p className="mt-1 font-mono text-xs text-muted">{tablet.serial}</p>
              </div>
            </div>
            <StatusBadge value={tablet.status} />
          </div>
          <section className="mt-6 rounded-xl border border-line p-4">
            <div className="mb-3 flex items-center justify-between">
              <SectionTitle>Сведения об устройстве</SectionTitle>
              {!editingDetails && (
                <button
                  onClick={() => {
                    setDetails({
                      brand: tablet.brand,
                      model: tablet.model,
                      serial: tablet.serial,
                      inventory: tablet.inventory,
                      district: tablet.district,
                      sim: tablet.sim || '',
                    })
                    setEditingDetails(true)
                  }}
                  className="flex items-center gap-1 text-[10px] font-semibold text-brand-600"
                >
                  <Pencil size={12} />
                  Изменить
                </button>
              )}
            </div>
            {editingDetails ? (
              <form onSubmit={saveDetails} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Марка">
                    <select
                      value={details.brand}
                      onChange={(event) =>
                        setDetails((current) => ({
                          ...current,
                          brand: event.target.value as Tablet['brand'],
                        }))
                      }
                      className={fieldInput}
                    >
                      <option>Aquarius</option>
                      <option>Prestigio</option>
                    </select>
                  </FormField>
                  <FormField label="Модель">
                    <input
                      required
                      value={details.model}
                      onChange={(event) =>
                        setDetails((current) => ({ ...current, model: event.target.value }))
                      }
                      className={fieldInput}
                    />
                  </FormField>
                  <FormField label="Серийный номер">
                    <input
                      required
                      value={details.serial}
                      onChange={(event) =>
                        setDetails((current) => ({ ...current, serial: event.target.value }))
                      }
                      className={fieldInput}
                    />
                  </FormField>
                  <FormField label="Инвентарный номер">
                    <input
                      required
                      value={details.inventory}
                      onChange={(event) =>
                        setDetails((current) => ({ ...current, inventory: event.target.value }))
                      }
                      className={fieldInput}
                    />
                  </FormField>
                  <FormField label="Подразделение">
                    <select
                      value={details.district}
                      onChange={(event) =>
                        setDetails((current) => ({
                          ...current,
                          district: event.target.value as District,
                        }))
                      }
                      className={fieldInput}
                    >
                      {['Яранск', 'Кикнур', 'Санчурск', 'Тужа'].map((district) => (
                        <option key={district}>{district}</option>
                      ))}
                    </select>
                  </FormField>
                  <FormField label="SIM-карта">
                    <input
                      value={details.sim}
                      onChange={(event) =>
                        setDetails((current) => ({ ...current, sim: event.target.value }))
                      }
                      className={fieldInput}
                    />
                  </FormField>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingDetails(false)}
                    className="h-8 rounded-lg border border-line px-3 text-[10px] text-slate-600"
                  >
                    Отмена
                  </button>
                  <button className="flex h-8 items-center gap-1 rounded-lg bg-brand-600 px-3 text-[10px] font-semibold text-white">
                    <Save size={12} />
                    Сохранить
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Info label="Инвентарный номер" value={tablet.inventory} />
                <Info label="Подразделение" value={tablet.district} />
                <Info label="Марка" value={tablet.brand} />
                <Info label="SIM-карта" value={tablet.sim || 'Не указана'} />
              </div>
            )}
          </section>
          <section className="mt-6 rounded-xl border border-line p-4">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <UserRound size={15} className="text-brand-600" />
                Выдан сотруднику
              </div>
              <button
                onClick={() => {
                  setSelectedEmployee(employee?.id || '')
                  setAssignOpen(true)
                }}
                className="flex items-center gap-1 text-[10px] font-semibold text-brand-600"
              >
                <Pencil size={12} />
                Изменить
              </button>
            </div>
            {employee ? (
              <div>
                <div className="text-sm font-medium text-ink">{employee.name}</div>
                <div className="mt-1 text-xs text-muted">
                  {employee.role} · {employee.district}
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted">Планшет сейчас свободен</p>
            )}
          </section>
          <CredentialSection
            title="Доступ к устройству"
            button="Изменить пароль"
            onAction={() => setEditTarget({ scope: 'tablet' })}
          >
            <Secret label="Текущий пароль планшета" value={tablet.pin || 'Не задан'} />
          </CredentialSection>
          <section className="mt-5">
            <div className="flex items-center justify-between">
              <SectionTitle>VipNet</SectionTitle>
              <button
                onClick={onReplaceKey}
                className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
              >
                Заменить ключ
              </button>
            </div>
            <div className="mt-2 rounded-xl border border-line px-4 py-3">
              {keyItem ? (
                <>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <KeyRound size={14} />
                      </div>
                      <span className="font-mono text-xs font-medium text-ink">{keyItem.name}</span>
                    </div>
                    <StatusBadge value={keyItem.status} />
                  </div>
                  <Secret label="Ключевая фраза" value={keyItem.password} />
                </>
              ) : (
                <p className="text-xs text-muted">Ключ не назначен</p>
              )}
            </div>
          </section>
          <section className="mt-5">
            <SectionTitle>Учётные записи сотрудника</SectionTitle>
            {employee && relatedAccounts.length ? (
              <div className="mt-2 space-y-2">
                {relatedAccounts.map((account) => (
                  <div key={account.system} className="rounded-xl border border-line px-4 py-3">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink">{account.system}</span>
                      <button
                        onClick={() => setEditTarget({ scope: 'account', system: account.system })}
                        className="text-[10px] font-semibold text-brand-600"
                      >
                        Изменить пароль
                      </button>
                    </div>
                    <div className="text-[10px] text-muted">Логин</div>
                    <div className="mb-3 mt-1 font-mono text-xs text-ink">{account.login}</div>
                    <Secret label="Текущий пароль" value={account.password} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2 rounded-xl border border-dashed border-slate-200 px-4 py-4 text-xs text-muted">
                Нет добавленных учётных записей
              </div>
            )}
          </section>
          <section className="mt-5">
            <SectionTitle>Предыдущие пароли</SectionTitle>
            <div className="mt-2 space-y-2">
              {oldPasswords.length ? (
                oldPasswords.map((item) => (
                  <div key={item.id} className="rounded-xl border border-line px-4 py-3">
                    <Secret label={`${item.label} · ${item.date}`} value={item.previous} />
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-[11px] text-muted">
                  Пока не было изменений паролей.
                </div>
              )}
            </div>
          </section>
          <div className="mt-6 flex items-center gap-2 text-[10px] text-slate-400">
            <MapPin size={12} />
            Последнее изменение: {tablet.changed}
          </div>
        </div>
      </section>
      {editTarget && (
        <Dialog
          title="Изменить пароль"
          subtitle="Предыдущий пароль останется доступен в истории карточки."
          onClose={() => setEditTarget(undefined)}
        >
          <form onSubmit={savePassword}>
            <label className="block text-[11px] font-medium text-slate-600">
              {editTarget.scope === 'tablet'
                ? 'Новый пароль планшета'
                : `Новый пароль ${editTarget.system}`}
              <input
                autoFocus
                required
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-xs outline-none focus:border-brand-500"
              />
            </label>
            <DialogActions onCancel={() => setEditTarget(undefined)} label="Сохранить пароль" />
          </form>
        </Dialog>
      )}
      {assignOpen && (
        <Dialog
          title="Выдать планшет"
          subtitle="У сотрудника может быть только один планшет."
          onClose={() => setAssignOpen(false)}
        >
          <label className="block text-[11px] font-medium text-slate-600">
            Сотрудник
            <select
              value={selectedEmployee}
              onChange={(event) => setSelectedEmployee(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-line bg-white px-3 text-xs outline-none focus:border-brand-500"
            >
              <option value="">Не выдавать сотруднику</option>
              {employees.map((person) => (
                <option value={person.id} key={person.id}>
                  {person.name} · {person.district}
                </option>
              ))}
            </select>
          </label>
          <DialogActions
            onCancel={() => setAssignOpen(false)}
            label="Сохранить выдачу"
            onSave={() => {
              onAssign(selectedEmployee || undefined)
              setAssignOpen(false)
            }}
          />
        </Dialog>
      )}
    </div>
  )
}

function Secret({ value, label }: { value: string; label: string }) {
  const [visible, setVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className="min-w-0 flex-1">
        <div className="text-[10px] text-muted">{label}</div>
        <div className="mt-1 truncate font-mono text-[12px] text-ink">
          {visible ? value : '••••••••••'}
        </div>
      </div>
      <button
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Скрыть' : 'Показать'}
        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
      >
        {visible ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
      <button
        onClick={copy}
        aria-label="Скопировать"
        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
      >
        {copied ? <span className="text-[10px] text-emerald-600">✓</span> : <Copy size={14} />}
      </button>
    </div>
  )
}
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[#f7f9fc] px-3.5 py-3">
      <div className="text-[10px] text-muted">{label}</div>
      <div className="mt-1.5 truncate text-xs font-medium text-ink">{value}</div>
    </div>
  )
}
const fieldInput =
  'mt-1 h-9 w-full rounded-lg border border-line bg-white px-2.5 text-[11px] text-ink outline-none focus:border-brand-500'
function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-xs font-semibold text-ink">{children}</h3>
}
function CredentialSection({
  title,
  button,
  onAction,
  children,
}: {
  title: string
  button: string
  onAction: () => void
  children: React.ReactNode
}) {
  return (
    <section className="mt-5">
      <div className="flex items-center justify-between">
        <SectionTitle>{title}</SectionTitle>
        <button onClick={onAction} className="text-[10px] font-semibold text-brand-600">
          {button}
        </button>
      </div>
      <div className="mt-2 rounded-xl border border-line px-4 py-3">{children}</div>
    </section>
  )
}
function Dialog({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string
  subtitle: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/35 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-[400px] rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-ink">{title}</h3>
            <p className="mt-1 text-xs text-muted">{subtitle}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
            <X size={16} />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  )
}
function DialogActions({
  onCancel,
  label,
  onSave,
}: {
  onCancel: () => void
  label: string
  onSave?: () => void
}) {
  return (
    <div className="mt-5 flex justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        className="h-9 rounded-lg border border-line px-3 text-xs text-slate-600"
      >
        Отмена
      </button>
      <button
        type={onSave ? 'button' : 'submit'}
        onClick={onSave}
        className="h-9 rounded-lg bg-brand-600 px-4 text-xs font-semibold text-white"
      >
        {label}
      </button>
    </div>
  )
}
