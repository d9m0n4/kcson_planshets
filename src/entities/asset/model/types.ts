export type Status = 'Используется' | 'В резерве' | 'Требует внимания' | 'Неисправен'
export type District = 'Яранск' | 'Кикнур' | 'Санчурск' | 'Тужа'
export type WorkerType = 'Соцработник' | 'Помощник по уходу'
export type Tablet = {
  id: string
  brand: 'Aquarius' | 'Prestigio'
  model: string
  serial: string
  inventory: string
  district: District
  workerId?: string
  status: Status
  pin: string
  keyId?: string
  sim?: string
  changed: string
}
export type Employee = {
  id: string
  name: string
  role: WorkerType
  district: District
  tabletId?: string
}
export type VipnetKey = {
  id: string
  name: string
  password: string
  generatedAt: string
  validUntil?: string
  sourceFile?: string
  status: 'Назначен' | 'Свободен' | 'Неисправен' | 'Заменён'
  tabletId?: string
}
export type SystemAccount = {
  employeeId: string
  system: 'ЕАИС' | 'ЕИСДУ'
  login: string
  password: string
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
