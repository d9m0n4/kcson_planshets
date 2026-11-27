export type Status =
  'Используется' | 'В резерве' | 'Требует внимания' | 'В ремонте' | 'Неисправен' | 'Списан'
export type District = 'Яранск' | 'Кикнур' | 'Санчурск' | 'Тужа'
export type WorkerType = 'Соцработник' | 'Помощник по уходу'
export const TABLET_BRANDS = [
  'Aquarius',
  'Prestigio',
  'Dexp',
  'Blackview',
  'Не определена',
] as const
export type TabletBrand = (typeof TABLET_BRANDS)[number]
export type Tablet = {
  id: string
  brand: TabletBrand
  model: string
  serial: string
  inventory: string
  district: District
  workerId?: string
  status: Status
  statusReason?: string
  pin: string
  keyId?: string
  keyName?: string
  sim?: string
  changed: string
}
export type Employee = {
  id: string
  name: string
  role: WorkerType
  district: District
  tabletId?: string
  previousTabletId?: string
  employmentStatus?: 'active' | 'dismissed'
}
export type VipnetKey = {
  id: string
  name: string
  password: string
  generatedAt: string
  validUntil?: string
  sourceFile?: string
  sourceFileMtime?: string
  status: 'Назначен' | 'Свободен' | 'Неисправен' | 'Заменён'
  tabletId?: string
}
export type SystemAccount = {
  employeeId: string
  system: 'ЕАИС' | 'ЕИСДУ'
  login: string
  password: string
  closed?: boolean
}
export type Change = {
  id: string
  title: string
  detail: string
  date: string
  type: 'key' | 'password' | 'device'
}
export type PasswordHistory = {
  id: string
  entityId: string
  label: string
  previous: string
  date: string
}
