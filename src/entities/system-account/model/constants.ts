export const SYSTEM_ACCOUNT_SYSTEM = {
  EAIS: 'ЕАИС',
  EISDU: 'ЕИСДУ',
} as const

export const SYSTEM_ACCOUNT_SYSTEMS = [
  SYSTEM_ACCOUNT_SYSTEM.EAIS,
  SYSTEM_ACCOUNT_SYSTEM.EISDU,
] as const

export type SystemAccountSystem = (typeof SYSTEM_ACCOUNT_SYSTEM)[keyof typeof SYSTEM_ACCOUNT_SYSTEM]
