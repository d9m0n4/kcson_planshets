import { useState, type FormEvent } from 'react'
import { KeyRound, Laptop, MapPin, Pencil, Save, UserRound, X } from 'lucide-react'
import type {
  District,
  Employee,
  PasswordHistory,
  SystemAccount,
  Tablet,
  VipnetKey,
} from '../../../entities/asset'
import { StatusBadge, TABLET_BRANDS } from '../../../entities/asset'
import {
  Button,
  CardSection,
  ConfirmActionDialog,
  Dialog,
  DialogActions,
  FormField,
  InfoCard,
  Input,
  SectionHeading,
  SecretValue,
  Select,
  Textarea,
} from '../../../shared/ui'

type Props = {
  tablet: Tablet
  employee?: Employee
  keyItem?: VipnetKey
  accounts: SystemAccount[]
  employees: Employee[]
  history: PasswordHistory[]
  onClose: () => void
  onReplaceKey: () => void
  onAssign: (employeeId?: string) => Promise<void>
  onSaveTablet: (tablet: Tablet) => Promise<void>
  onChangePassword: (
    scope: 'tablet' | 'account',
    system: SystemAccount['system'] | undefined,
    value: string,
  ) => Promise<void>
  onArchiveTablet: (reason: string) => Promise<void>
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
  onArchiveTablet,
}: Props) {
  const relatedAccounts = employee
    ? accounts.filter((account) => account.employeeId === employee.id)
    : []
  const [editTarget, setEditTarget] = useState<{
    scope: 'tablet' | 'account'
    system?: SystemAccount['system']
  }>()
  const [newPassword, setNewPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [retireConfirmOpen, setRetireConfirmOpen] = useState(false)
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false)
  const [saveError, setSaveError] = useState('')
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
    status: tablet.status,
    statusReason: tablet.statusReason || '',
  })
  const savePassword = async (event: FormEvent) => {
    event.preventDefault()
    if (!editTarget || !newPassword.trim()) return
    setPasswordError('')
    try {
      await onChangePassword(editTarget.scope, editTarget.system, newPassword.trim())
      setEditTarget(undefined)
      setNewPassword('')
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Не удалось сохранить пароль.')
    }
  }
  const oldPasswords = history.filter(
    (item) =>
      item.entityId === tablet.id || (employee && item.entityId.startsWith(`${employee.id}:`)),
  )
  const saveDetails = async (event: FormEvent) => {
    event.preventDefault()
    setSaveError('')
    if (details.status === 'Списан' && tablet.status !== 'Списан') {
      setRetireConfirmOpen(true)
      return
    }
    try {
      await onSaveTablet({
        ...tablet,
        ...details,
        model: details.model.trim(),
        serial: details.serial.trim(),
        inventory: details.inventory.trim(),
        sim: details.sim.trim() || undefined,
        changed: 'только что',
      })
      setEditingDetails(false)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Не удалось сохранить планшет.')
    }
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
              <SectionHeading>Сведения об устройстве</SectionHeading>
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
                      status: tablet.status,
                      statusReason: tablet.statusReason || '',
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
                    <Select
                      value={details.brand}
                      onChange={(event) =>
                        setDetails((current) => ({
                          ...current,
                          brand: event.target.value as Tablet['brand'],
                        }))
                      }
                    >
                      {TABLET_BRANDS.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label="Модель">
                    <Input
                      required
                      value={details.model}
                      onChange={(event) =>
                        setDetails((current) => ({ ...current, model: event.target.value }))
                      }
                    />
                  </FormField>
                  <FormField label="Серийный номер">
                    <Input
                      value={details.serial}
                      onChange={(event) =>
                        setDetails((current) => ({ ...current, serial: event.target.value }))
                      }
                    />
                  </FormField>
                  <FormField label="Инвентарный номер">
                    <Input
                      required
                      value={details.inventory}
                      onChange={(event) =>
                        setDetails((current) => ({ ...current, inventory: event.target.value }))
                      }
                    />
                  </FormField>
                  <FormField label="Подразделение">
                    <Select
                      value={details.district}
                      onChange={(event) =>
                        setDetails((current) => ({
                          ...current,
                          district: event.target.value as District,
                        }))
                      }
                    >
                      {['Яранск', 'Кикнур', 'Санчурск', 'Тужа'].map((district) => (
                        <option key={district}>{district}</option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label="SIM-карта">
                    <Input
                      value={details.sim}
                      onChange={(event) =>
                        setDetails((current) => ({ ...current, sim: event.target.value }))
                      }
                    />
                  </FormField>
                  <FormField label="Состояние">
                    <Select
                      value={details.status}
                      onChange={(event) =>
                        setDetails((current) => ({
                          ...current,
                          status: event.target.value as Tablet['status'],
                        }))
                      }
                      disabled={tablet.status === 'Списан'}
                    >
                      {[
                        'Используется',
                        'В резерве',
                        'Требует внимания',
                        'В ремонте',
                        'Неисправен',
                        'Списан',
                      ].map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </Select>
                  </FormField>
                  {details.status !== tablet.status && (
                    <FormField
                      label={
                        details.status === 'Списан'
                          ? 'Причина списания'
                          : 'Причина изменения состояния'
                      }
                    >
                      <Textarea
                        required={details.status === 'Списан' || details.status === 'В ремонте'}
                        value={details.statusReason}
                        onChange={(event) =>
                          setDetails((current) => ({
                            ...current,
                            statusReason: event.target.value,
                          }))
                        }
                        rows={2}
                      />
                    </FormField>
                  )}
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
                {saveError && (
                  <p role="alert" className="mt-2 text-sm text-rose-700">
                    {saveError}
                  </p>
                )}
              </form>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <InfoCard label="Инвентарный номер" value={tablet.inventory} />
                <InfoCard label="Подразделение" value={tablet.district} />
                <InfoCard label="Марка" value={tablet.brand} />
                <InfoCard label="SIM-карта" value={tablet.sim || 'Не указана'} />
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
          <CardSection
            title="Доступ к устройству"
            className="mt-5"
            action={
              <Button variant="ghost" onClick={() => setEditTarget({ scope: 'tablet' })}>
                Изменить пароль
              </Button>
            }
          >
            <SecretValue label="Текущий пароль планшета" value={tablet.pin || 'Не задан'} />
          </CardSection>
          <section className="mt-5">
            <div className="flex items-center justify-between">
              <SectionHeading>VipNet</SectionHeading>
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
                  <SecretValue label="Ключевая фраза" value={keyItem.password} />
                </>
              ) : (
                <p className="text-xs text-muted">Ключ не назначен</p>
              )}
            </div>
          </section>
          <section className="mt-5">
            <SectionHeading>Учётные записи сотрудника</SectionHeading>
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
                    <SecretValue label="Текущий пароль" value={account.password} />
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
            <SectionHeading>Предыдущие пароли</SectionHeading>
            <div className="mt-2 space-y-2">
              {oldPasswords.length ? (
                oldPasswords.map((item) => (
                  <div key={item.id} className="rounded-xl border border-line px-4 py-3">
                    <SecretValue label={`${item.label} · ${item.date}`} value={item.previous} />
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
          {tablet.status !== 'Списан' && (
            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
              <Button variant="danger" onClick={() => setArchiveConfirmOpen(true)}>
                Удалить из активного реестра
              </Button>
            </div>
          )}
        </div>
      </section>
      {editTarget && (
        <Dialog
          title="Изменить пароль"
          description="Предыдущий пароль останется доступен в истории карточки."
          onClose={() => setEditTarget(undefined)}
        >
          <form onSubmit={savePassword}>
            <label className="block text-[11px] font-medium text-slate-600">
              {editTarget.scope === 'tablet'
                ? 'Новый пароль планшета'
                : `Новый пароль ${editTarget.system}`}
              <Input
                autoFocus
                required
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />
            </label>
            <DialogActions onCancel={() => setEditTarget(undefined)} label="Сохранить пароль" />
            {passwordError && (
              <p role="alert" className="mt-3 text-sm text-rose-700">
                {passwordError}
              </p>
            )}
          </form>
        </Dialog>
      )}
      {assignOpen && (
        <Dialog
          title="Выдать планшет"
          description="У сотрудника может быть только один планшет."
          onClose={() => setAssignOpen(false)}
        >
          <label className="block text-[11px] font-medium text-slate-600">
            Сотрудник
            <Select
              value={selectedEmployee}
              onChange={(event) => setSelectedEmployee(event.target.value)}
            >
              <option value="">Не выдавать сотруднику</option>
              {employees.map((person) => (
                <option value={person.id} key={person.id}>
                  {person.name} · {person.district}
                </option>
              ))}
            </Select>
          </label>
          <DialogActions
            onCancel={() => setAssignOpen(false)}
            label="Сохранить выдачу"
            onSave={async () => {
              try {
                await onAssign(selectedEmployee || undefined)
                setAssignOpen(false)
              } catch {
                // Keep the dialog open so the administrator can correct the assignment.
              }
            }}
          />
        </Dialog>
      )}
      {retireConfirmOpen && (
        <ConfirmActionDialog
          title="Списать планшет"
          description="Планшет будет убран из действующего списка. Его выдача и VipNet-назначение закроются, история останется."
          phrase="СПИСАТЬ"
          confirmLabel="Подтвердить списание"
          reasonLabel="Причина списания"
          onClose={() => setRetireConfirmOpen(false)}
          onConfirm={async (reason) => {
            await onSaveTablet({ ...tablet, ...details, status: 'Списан', statusReason: reason })
            setEditingDetails(false)
            setRetireConfirmOpen(false)
          }}
        />
      )}
      {archiveConfirmOpen && (
        <ConfirmActionDialog
          title="Удалить планшет из активного списка"
          description={`${tablet.brand} ${tablet.model} будет списан; история выдач и паролей сохранится.`}
          phrase="УДАЛИТЬ"
          confirmLabel="Списать и архивировать"
          reasonLabel="Причина списания"
          onClose={() => setArchiveConfirmOpen(false)}
          onConfirm={onArchiveTablet}
        />
      )}
    </div>
  )
}
