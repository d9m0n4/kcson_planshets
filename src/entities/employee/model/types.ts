import type { District } from '../../department'
import type { EmployeeRole, EmploymentStatus } from './constants'

export type Employee = {
  id: string
  name: string
  role: EmployeeRole
  district: District
  tabletId?: string
  previousTabletId?: string
  employmentStatus?: EmploymentStatus
}
