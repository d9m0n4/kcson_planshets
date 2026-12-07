export const VIPNET_KEY_STATUS = {
  ASSIGNED: 'Назначен',
  AVAILABLE: 'Свободен',
  DEFECTIVE: 'Неисправен',
  REPLACED: 'Заменён',
} as const

export const PREVIOUS_KEY_STATUSES = [
  VIPNET_KEY_STATUS.AVAILABLE,
  VIPNET_KEY_STATUS.DEFECTIVE,
  VIPNET_KEY_STATUS.REPLACED,
] as const

export type VipnetKeyStatus = (typeof VIPNET_KEY_STATUS)[keyof typeof VIPNET_KEY_STATUS]
