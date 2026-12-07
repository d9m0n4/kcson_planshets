import { useState, type FormEvent } from 'react'
import { KeyRound, Laptop, MapPin, Pencil, Save, UserRound, X } from 'lucide-react'
import type { District } from '../../../entities/department'
import { DISTRICTS } from '../../../entities/department'
import type { Employee } from '../../../entities/employee'
import type { CredentialHistoryEntry } from '../../../entities/credential-history'
import type { SystemAccount } from '../../../entities/system-account'
import {
  TABLET_BRANDS,
  TABLET_STATUS,
  TABLET_STATUSES,
  TabletStatusBadge,
  type Tablet,
} from '../../../entities/tablet'
import { VipnetKeyStatusBadge, type VipnetKey } from '../../../entities/vipnet-key'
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
import { handleError } from '../../../shared/lib/errors'

type Props = {
  tablet: Tablet
  employee?: Employee
  keyItem?: VipnetKey
  accounts: SystemAccount[]
  employees: Employee[]
  history: CredentialHistoryEntry[]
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
  const [retireConfirmOpen, setRetireConfirmOpen] = useState(false)
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false)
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
    try {
      await onChangePassword(editTarget.scope, editTarget.system, newPassword.trim())
      setEditTarget(undefined)
      setNewPassword('')
    } catch (error) {
      handleError(error)
    }
  }
  const oldPasswords = history.filter(
    (item) =>
      item.entityId === tablet.id || (employee && item.entityId.startsWith(`${employee.id}:`)),
  )
  const saveDetails = async (event: FormEvent) => {
    event.preventDefault()
    if (details.status === TABLET_STATUS.RETIRED && tablet.status !== TABLET_STATUS.RETIRED) {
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
      handleError(error)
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
          <Button variant="ghost" size="icon" aria-label="Закрыть" onClick={onClose}>
            <X size={18} />
          </Button>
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
            <TabletStatusBadge value={tablet.status} />
          </div>
          <section className="mt-6 rounded-xl border border-line p-4">
            <div className="mb-3 flex items-center justify-between">
              <SectionHeading>Сведения об устройстве</SectionHeading>
              {!editingDetails && (
                <Button
                  variant="link"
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
                >
                  <Pencil size={12} />
                  Изменить
                </Button>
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
                      {DISTRICTS.map((district) => (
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
                      disabled={tablet.status === TABLET_STATUS.RETIRED}
                    >
                      {TABLET_STATUSES.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </Select>
                  </FormField>
                  {details.status !== tablet.status && (
                    <FormField
                      label={
                        details.status === TABLET_STATUS.RETIRED
                          ? 'Причина списания'
                          : 'Причина изменения состояния'
                      }
                    >
                      <Textarea
                        required={
                          details.status === TABLET_STATUS.RETIRED ||
                          details.status === TABLET_STATUS.REPAIR
                        }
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
                  <Button variant="secondary" onClick={() => setEditingDetails(false)}>
                    Отмена
                  </Button>
                  <Button type="submit">
                    <Save size={12} />
                    Сохранить
                  </Button>
                </div>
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
              <Button
                variant="link"
                onClick={() => {
                  setSelectedEmployee(employee?.id || '')
                  setAssignOpen(true)
                }}
              >
                <Pencil size={12} />
                Изменить
              </Button>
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
              <Button variant="link" onClick={onReplaceKey}>
                Заменить ключ
              </Button>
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
                    <VipnetKeyStatusBadge value={keyItem.status} />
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
                      <Button
                        variant="link"
                        onClick={() => setEditTarget({ scope: 'account', system: account.system })}
                      >
                        Изменить пароль
                      </Button>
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
          {tablet.status !== TABLET_STATUS.RETIRED && (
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
              } catch (error) {
                handleError(error)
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
            await onSaveTablet({
              ...tablet,
              ...details,
              status: TABLET_STATUS.RETIRED,
              statusReason: reason,
            })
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
