import type { SystemAccountSystem } from './constants'

export type SystemAccount = {
  employeeId: string
  system: SystemAccountSystem
  login: string
  password: string
  closed?: boolean
}
