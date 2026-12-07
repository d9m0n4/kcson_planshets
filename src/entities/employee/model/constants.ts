export const EMPLOYEE_ROLE = {
  SOCIAL_WORKER: 'Соцработник',
  CARE_ASSISTANT: 'Помощник по уходу',
} as const

export const EMPLOYEE_ROLES = [EMPLOYEE_ROLE.SOCIAL_WORKER, EMPLOYEE_ROLE.CARE_ASSISTANT] as const
export const DEFAULT_EMPLOYEE_ROLE = EMPLOYEE_ROLE.SOCIAL_WORKER

export const EMPLOYMENT_STATUS = {
  ACTIVE: 'active',
  DISMISSED: 'dismissed',
} as const

export type EmployeeRole = (typeof EMPLOYEE_ROLE)[keyof typeof EMPLOYEE_ROLE]
export type EmploymentStatus = (typeof EMPLOYMENT_STATUS)[keyof typeof EMPLOYMENT_STATUS]
