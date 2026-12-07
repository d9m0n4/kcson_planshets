import type { VipnetKeyStatus } from './constants'

export type VipnetKey = {
  id: string
  name: string
  password: string
  generatedAt: string
  validUntil?: string
  sourceFile?: string
  sourceFileMtime?: string
  status: VipnetKeyStatus
  tabletId?: string
}
