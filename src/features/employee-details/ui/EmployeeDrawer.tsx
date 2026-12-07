import { useState, type FormEvent } from 'react'
import { Laptop, Pencil, Save, Trash2, UserRound, X } from 'lucide-react'
import type { CredentialHistoryEntry } from '../../../entities/credential-history'
import type { District } from '../../../entities/department'
import { DISTRICTS } from '../../../entities/department'
import {
  EMPLOYEE_ROLES,
  EMPLOYMENT_STATUS,
  type Employee,
  type EmployeeRole,
} from '../../../entities/employee'
import type { SystemAccount } from '../../../entities/system-account'
import { SYSTEM_ACCOUNT_SYSTEMS } from '../../../entities/system-account'
import type { Tablet } from '../../../entities/tablet'
import {
  BrandMark,
  Button,
  ConfirmActionDialog,
  FormField,
  InfoCard,
  Input,
  SecretValue,
  Select,
} from '../../../shared/ui'
import { handleError } from '../../../shared/lib/errors'

type AccountDraft = Record<SystemAccount['system'], { login: string; password: string }>

function createAccountDraft(accounts: SystemAccount[], employeeId: string): AccountDraft {
  return Object.fromEntries(
    SYSTEM_ACCOUNT_SYSTEMS.map((system) => {
      const account = accounts.find(
        (item) => item.employeeId === employeeId && item.system === system && !item.closed,
      )
      return [system, { login: account?.login || '', password: account?.password || '' }]
    }),
  ) as AccountDraft
}

export function EmployeeDrawer({
  employee,
  tablet,
  accounts,
  history,
  onClose,
  onOpenTablet,
  onSave,
  onDismiss,
}: {
  employee: Employee
  tablet?: Tablet
  accounts: SystemAccount[]
  history: CredentialHistoryEntry[]
  onClose: () => void
  onOpenTablet: (id: string) => void
  onSave: (employee: Employee, accounts: SystemAccount[], closeReason?: string) => Promise<void>
  onDismiss: (reason: string) => Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(employee.name)
  const [role, setRole] = useState<EmployeeRole>(employee.role)
  const [district, setDistrict] = useState<District>(employee.district)
  const [accountDraft, setAccountDraft] = useState<AccountDraft>(() =>
    createAccountDraft(accounts, employee.id),
  )
  const [dismissOpen, setDismissOpen] = useState(false)
  const [accountRemovalOpen, setAccountRemovalOpen] = useState(false)
  const [pendingAccounts, setPendingAccounts] = useState<SystemAccount[] | null>(null)
  const [busy, setBusy] = useState(false)
  const getUpdatedAccounts = () =>
    SYSTEM_ACCOUNT_SYSTEMS.flatMap((system) => {
      const draft = accountDraft[system]
      return draft.login.trim() || draft.password.trim()
        ? [{ employeeId: employee.id, system, login: draft.login.trim(), password: draft.password }]
        : []
    })
  const saveProfile = async (updatedAccounts: SystemAccount[], closeReason?: string) => {
    setBusy(true)
    try {
      await onSave({ ...employee, name: name.trim(), role, district }, updatedAccounts, closeReason)
      setEditing(false)
      setAccountRemovalOpen(false)
    } finally {
      setBusy(false)
    }
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const nextAccounts = getUpdatedAccounts()
    const removingAccount = SYSTEM_ACCOUNT_SYSTEMS.some((system) => {
      const existed = accounts.some((item) => item.system === system && !item.closed)
      return existed && !accountDraft[system].login.trim() && !accountDraft[system].password.trim()
    })
    if (removingAccount) {
      setPendingAccounts(nextAccounts)
      setAccountRemovalOpen(true)
      return
    }
    try {
      await saveProfile(nextAccounts)
    } catch (error) {
      handleError(error)
    }
  }
  const cancelEditing = () => {
    setName(employee.name)
    setRole(employee.role)
    setDistrict(employee.district)
    setAccountDraft(createAccountDraft(accounts, employee.id))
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
          <Button variant="ghost" size="icon" aria-label="Закрыть" onClick={onClose}>
            <X size={18} />
          </Button>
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
            {!editing && employee.employmentStatus !== EMPLOYMENT_STATUS.DISMISSED && (
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil size={13} />
                Изменить
              </Button>
            )}
          </div>
          {editing ? (
            <form onSubmit={submit} className="mt-6 space-y-5">
              <section className="rounded-xl border border-line p-4">
                <h3 className="text-xs font-semibold text-ink">Личные данные</h3>
                <FormField className="mt-3" label="ФИО">
                  <Input required value={name} onChange={(event) => setName(event.target.value)} />
                </FormField>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField label="Должность">
                    <Select
                      value={role}
                      onChange={(event) => setRole(event.target.value as EmployeeRole)}
                    >
                      {EMPLOYEE_ROLES.map((workerType) => (
                        <option key={workerType}>{workerType}</option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label="Подразделение">
                    <Select
                      value={district}
                      onChange={(event) => setDistrict(event.target.value as District)}
                    >
                      {DISTRICTS.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </Select>
                  </FormField>
                </div>
              </section>
              <section>
                <h3 className="mb-2 text-xs font-semibold text-ink">Учётные записи</h3>
                <div className="space-y-3">
                  {SYSTEM_ACCOUNT_SYSTEMS.map((system) => (
                    <div key={system} className="rounded-xl border border-line p-4">
                      <div className="mb-3 text-xs font-semibold text-ink">{system}</div>
                      <FormField label="Логин">
                        <Input
                          value={accountDraft[system].login}
                          onChange={(event) => setAccountField(system, 'login', event.target.value)}
                        />
                      </FormField>
                      <FormField className="mt-3" label="Пароль">
                        <Input
                          type="password"
                          value={accountDraft[system].password}
                          onChange={(event) =>
                            setAccountField(system, 'password', event.target.value)
                          }
                          className="font-mono"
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
                <Button variant="secondary" onClick={cancelEditing} disabled={busy}>
                  Отмена
                </Button>
                <Button type="submit" disabled={busy}>
                  <Save size={14} />
                  {busy ? 'Сохранение…' : 'Сохранить'}
                </Button>
              </div>
            </form>
          ) : (
            <>
              <section className="mt-6 rounded-xl border border-line p-4">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Данные сотрудника
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <InfoCard label="ФИО" value={employee.name} />
                  <InfoCard label="Должность" value={employee.role} />
                  <InfoCard label="Подразделение" value={employee.district} />
                  <InfoCard
                    label="Устройство"
                    value={tablet ? `${tablet.brand} ${tablet.model}` : 'Не выдано'}
                  />
                </div>
              </section>
              <section className="mt-5">
                <h3 className="mb-2 text-xs font-semibold text-ink">Учётные записи</h3>
                <div className="space-y-3">
                  {SYSTEM_ACCOUNT_SYSTEMS.map((system) => {
                    const account = accounts.find((item) => item.system === system)
                    return (
                      <div key={system} className="rounded-xl border border-line p-4">
                        <div className="mb-3 text-xs font-semibold text-ink">{system}</div>
                        {account ? (
                          <>
                            <InfoCard label="Логин" value={account.login || 'Не указан'} />
                            <div className="mt-3">
                              <SecretValue
                                label={account.closed ? 'Последний сохранённый пароль' : 'Пароль'}
                                value={account.password || 'Не указан'}
                              />
                              {account.closed && (
                                <p className="mt-2 text-[10px] text-slate-500">
                                  Учётная запись закрыта
                                </p>
                              )}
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
                <h3 className="mb-2 text-xs font-semibold text-ink">
                  {employee.employmentStatus === EMPLOYMENT_STATUS.DISMISSED
                    ? 'Последний выданный планшет'
                    : 'Выданный планшет'}
                </h3>
                {tablet ? (
                  <Button
                    variant="unstyled"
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
                  </Button>
                ) : (
                  <p className="rounded-xl border border-dashed border-line p-4 text-xs text-muted">
                    Планшет не назначен.
                  </p>
                )}
              </section>
              <section className="mt-5">
                <h3 className="mb-2 text-xs font-semibold text-ink">
                  История паролей учётных записей
                </h3>
                <div className="space-y-2">
                  {history
                    .filter((item) => item.entityId.startsWith(`${employee.id}:`))
                    .map((item) => (
                      <div key={item.id} className="rounded-xl border border-line p-3">
                        <SecretValue label={`${item.label} · ${item.date}`} value={item.previous} />
                      </div>
                    ))}
                  {!history.some((item) => item.entityId.startsWith(`${employee.id}:`)) && (
                    <p className="rounded-xl border border-dashed border-line p-3 text-xs text-muted">
                      Предыдущих версий пока нет.
                    </p>
                  )}
                </div>
              </section>
            </>
          )}
          {!editing && employee.employmentStatus === EMPLOYMENT_STATUS.DISMISSED && (
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              Сотрудник находится в архиве. Карточка и сохранённые учётные записи доступны только
              для просмотра.
            </div>
          )}
          {!editing && employee.employmentStatus !== EMPLOYMENT_STATUS.DISMISSED && (
            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
              <Button variant="danger" onClick={() => setDismissOpen(true)}>
                <Trash2 size={14} /> Удалить из активного списка
              </Button>
            </div>
          )}
        </div>
      </section>
      {dismissOpen && (
        <ConfirmActionDialog
          title="Архивировать сотрудника"
          description={`${employee.name} будет уволен: его учётные записи закроются, а планшет вернётся в резерв.`}
          phrase="УВОЛИТЬ"
          confirmLabel="Уволить и архивировать"
          reasonLabel="Причина увольнения"
          onClose={() => setDismissOpen(false)}
          onConfirm={onDismiss}
        />
      )}
      {accountRemovalOpen && pendingAccounts && (
        <ConfirmActionDialog
          title="Закрыть учётную запись"
          description="Учётная запись станет недействующей. Логин и пароль останутся в истории сотрудника."
          phrase="УДАЛИТЬ"
          confirmLabel="Закрыть учётную запись"
          reasonLabel="Причина закрытия"
          onClose={() => setAccountRemovalOpen(false)}
          onConfirm={(reason) => saveProfile(pendingAccounts, reason)}
        />
      )}
    </div>
  )
}
