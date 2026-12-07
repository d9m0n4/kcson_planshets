import type { Employee } from '../../../entities/employee'
import type { SystemAccount } from '../../../entities/system-account'
import { sendJson } from '../../../shared/api'

export async function updateEmployee(
  employee: Employee,
  accounts: SystemAccount[],
  accountCloseReason?: string,
): Promise<void> {
  const { id, name, role, district } = employee
  await sendJson(
    `/api/employees/${encodeURIComponent(id)}`,
    'PUT',
    { name, role, district, accounts, accountCloseReason },
    'EMPLOYEE_SAVE_FAILED',
  )
}

export async function dismissEmployee(id: string, reason: string): Promise<string | undefined> {
  const response = await sendJson(
    `/api/employees/${encodeURIComponent(id)}/dismiss`,
    'POST',
    { reason },
    'EMPLOYEE_DISMISS_FAILED',
  )
  const result = (await response.json().catch(() => null)) as {
    tabletId?: string | number | null
  } | null
  return result?.tabletId == null ? undefined : String(result.tabletId)
}
