export const TABLET_STATUS = {
  IN_USE: 'Используется',
  RESERVE: 'В резерве',
  ATTENTION: 'Требует внимания',
  REPAIR: 'В ремонте',
  BROKEN: 'Неисправен',
  RETIRED: 'Списан',
} as const

export const TABLET_STATUSES = [
  TABLET_STATUS.IN_USE,
  TABLET_STATUS.RESERVE,
  TABLET_STATUS.ATTENTION,
  TABLET_STATUS.REPAIR,
  TABLET_STATUS.BROKEN,
  TABLET_STATUS.RETIRED,
] as const

export const IMPORTABLE_TABLET_STATUSES = [
  TABLET_STATUS.RESERVE,
  TABLET_STATUS.ATTENTION,
  TABLET_STATUS.REPAIR,
  TABLET_STATUS.BROKEN,
  TABLET_STATUS.RETIRED,
] as const

export const TABLET_STATUSES_WITHOUT_ASSIGNMENT: readonly TabletStatus[] = [
  TABLET_STATUS.RESERVE,
  TABLET_STATUS.REPAIR,
  TABLET_STATUS.BROKEN,
  TABLET_STATUS.RETIRED,
]

export const TABLET_STATUSES_NEED_ATTENTION: readonly TabletStatus[] = [
  TABLET_STATUS.ATTENTION,
  TABLET_STATUS.REPAIR,
  TABLET_STATUS.BROKEN,
]

export const TABLET_STATUS_FROM_API = {
  in_use: TABLET_STATUS.IN_USE,
  reserve: TABLET_STATUS.RESERVE,
  attention: TABLET_STATUS.ATTENTION,
  repair: TABLET_STATUS.REPAIR,
  broken: TABLET_STATUS.BROKEN,
  retired: TABLET_STATUS.RETIRED,
} satisfies Record<string, TabletStatus>

export const TABLET_BRANDS = [
  'Aquarius',
  'Prestigio',
  'Dexp',
  'Blackview',
  'Не определена',
] as const

export type TabletStatus = (typeof TABLET_STATUS)[keyof typeof TABLET_STATUS]
export type TabletBrand = (typeof TABLET_BRANDS)[number]
