import type { AuditEntry } from '../../entities/audit-entry'
import type { CredentialHistoryEntry } from '../../entities/credential-history'
import { DEFAULT_DISTRICT, type District } from '../../entities/department'
import {
  DEFAULT_EMPLOYEE_ROLE,
  EMPLOYEE_ROLE,
  EMPLOYMENT_STATUS,
  type Employee,
} from '../../entities/employee'
import { SYSTEM_ACCOUNT_SYSTEM, type SystemAccount } from '../../entities/system-account'
import { TABLET_STATUS, TABLET_STATUS_FROM_API, type Tablet } from '../../entities/tablet'
import { VIPNET_KEY_STATUS, type VipnetKey } from '../../entities/vipnet-key'
import { formatAuditEntry } from '../../pages/history'
import { request } from '../../shared/api'

export type Registry = {
  tablets: Tablet[]
  employees: Employee[]
  keys: VipnetKey[]
  accounts: SystemAccount[]
  changes: AuditEntry[]
  passwordHistory: CredentialHistoryEntry[]
}

type RegistryRowId = string | number
type RegistryResponse = {
  tablets: {
    id: RegistryRowId
    brand: Tablet['brand']
    model: string
    serial: string | null
    inventory: string | null
    district: District | null
    worker_id: RegistryRowId | null
    status: keyof typeof TABLET_STATUS_FROM_API
    status_reason: string | null
    pin: string | null
    key_id: RegistryRowId | null
    key_name: string | null
    sim: string | null
  }[]
  employees: {
    id: RegistryRowId
    name: string
    role: string | null
    district: District | null
    employment_status: string
    tablet_id: RegistryRowId | null
    previous_tablet_id?: RegistryRowId | null
  }[]
  keys: {
    id: RegistryRowId
    name: string
    password: string | null
    generated_at: string
    valid_until: string | null
    source_file: string | null
    source_file_mtime: string | null
    tablet_id: RegistryRowId | null
    status: string
  }[]
  accounts: {
    employee_id: RegistryRowId
    system: string
    login: string | null
    password: string | null
    closed: boolean
  }[]
  changes: Record<string, unknown>[]
  passwordHistory?: (Omit<CredentialHistoryEntry, 'id' | 'entityId' | 'previous'> & {
    id: RegistryRowId
    entityId: RegistryRowId
    previous: string | null
  })[]
}

function optionalId(id?: RegistryRowId | null): string | undefined {
  return id == null ? undefined : String(id)
}

function keyStatus(row: RegistryResponse['keys'][number]): VipnetKey['status'] {
  if (row.tablet_id != null) return VIPNET_KEY_STATUS.ASSIGNED
  if (row.status === 'defective') return VIPNET_KEY_STATUS.DEFECTIVE
  if (row.status === 'retired') return VIPNET_KEY_STATUS.REPLACED
  return VIPNET_KEY_STATUS.AVAILABLE
}

function mapRegistry(data: RegistryResponse): Registry {
  return {
    tablets: data.tablets.map((row) => ({
      id: String(row.id),
      brand: row.brand,
      model: row.model,
      serial: row.serial || '',
      inventory: row.inventory || '',
      district: row.district || DEFAULT_DISTRICT,
      workerId: optionalId(row.worker_id),
      status: TABLET_STATUS_FROM_API[row.status] || TABLET_STATUS.RESERVE,
      statusReason: row.status_reason || undefined,
      pin: row.pin || '',
      keyId: optionalId(row.key_id),
      keyName: row.key_name || undefined,
      sim: row.sim || '',
      changed: '—',
    })),
    employees: data.employees.map((row) => ({
      id: String(row.id),
      name: row.name,
      role:
        row.role === EMPLOYEE_ROLE.CARE_ASSISTANT
          ? EMPLOYEE_ROLE.CARE_ASSISTANT
          : DEFAULT_EMPLOYEE_ROLE,
      district: row.district || DEFAULT_DISTRICT,
      tabletId: optionalId(row.tablet_id),
      previousTabletId: optionalId(row.previous_tablet_id),
      employmentStatus:
        row.employment_status === EMPLOYMENT_STATUS.DISMISSED
          ? EMPLOYMENT_STATUS.DISMISSED
          : EMPLOYMENT_STATUS.ACTIVE,
    })),
    keys: data.keys.map((row) => ({
      id: String(row.id),
      name: row.name,
      password: row.password || '',
      generatedAt: row.generated_at.slice(0, 10),
      validUntil: row.valid_until?.slice(0, 10),
      sourceFile: row.source_file || undefined,
      sourceFileMtime: row.source_file_mtime || undefined,
      status: keyStatus(row),
      tabletId: optionalId(row.tablet_id),
    })),
    accounts: data.accounts.map((row) => ({
      employeeId: String(row.employee_id),
      system: row.system === 'EAIS' ? SYSTEM_ACCOUNT_SYSTEM.EAIS : SYSTEM_ACCOUNT_SYSTEM.EISDU,
      login: row.login || '',
      password: row.password || '',
      closed: Boolean(row.closed),
    })),
    changes: data.changes.map(formatAuditEntry),
    passwordHistory: (data.passwordHistory || []).map((row) => ({
      ...row,
      id: String(row.id),
      entityId: String(row.entityId),
      previous: row.previous || '',
    })),
  }
}

export async function fetchRegistry(signal: AbortSignal): Promise<Registry> {
  const response = await request('/api/registry', { signal }, 'REGISTRY_LOAD_FAILED')
  return mapRegistry((await response.json()) as RegistryResponse)
}
