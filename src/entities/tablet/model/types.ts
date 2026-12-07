import type { District } from '../../department'
import type { TabletBrand, TabletStatus } from './constants'

export type Tablet = {
  id: string
  brand: TabletBrand
  model: string
  serial: string
  inventory: string
  district: District
  workerId?: string
  status: TabletStatus
  statusReason?: string
  pin: string
  keyId?: string
  keyName?: string
  sim?: string
  changed: string
}
