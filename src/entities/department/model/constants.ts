export const DISTRICT = {
  YARANSK: 'Яранск',
  KIKNUR: 'Кикнур',
  SANCHURSK: 'Санчурск',
  TUZHA: 'Тужа',
} as const

export const DISTRICTS = [
  DISTRICT.YARANSK,
  DISTRICT.KIKNUR,
  DISTRICT.SANCHURSK,
  DISTRICT.TUZHA,
] as const

export const DEFAULT_DISTRICT = DISTRICT.YARANSK
export type District = (typeof DISTRICT)[keyof typeof DISTRICT]
