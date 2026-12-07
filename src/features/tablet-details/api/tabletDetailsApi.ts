import type { Tablet } from '../../../entities/tablet'
import { request, sendJson } from '../../../shared/api'

function tabletPath(id: string) {
  return `/api/tablets/${encodeURIComponent(id)}`
}

export async function updateTablet(tablet: Tablet): Promise<void> {
  const { brand, model, serial, inventory, district, sim, status, statusReason } = tablet
  await sendJson(
    tabletPath(tablet.id),
    'PUT',
    {
      brand,
      model,
      serial,
      inventory,
      district,
      sim: sim || '',
      status,
      statusReason: statusReason || '',
    },
    'TABLET_SAVE_FAILED',
  )
}

export async function updateTabletAssignment(id: string, employeeId?: string): Promise<void> {
  await sendJson(
    `${tabletPath(id)}/assignment`,
    'PUT',
    { employeeId: employeeId || null },
    'ASSIGNMENT_SAVE_FAILED',
  )
}

export async function updateTabletPassword(id: string, password: string): Promise<void> {
  await sendJson(`${tabletPath(id)}/password`, 'PUT', { password }, 'PASSWORD_SAVE_FAILED')
}

export async function downloadMovementDocument(id: string): Promise<void> {
  const response = await request(
    `${tabletPath(id)}/movement-document`,
    { method: 'POST' },
    'MOVEMENT_DOCUMENT_FAILED',
  )
  const blob = await response.blob()
  const disposition = response.headers.get('content-disposition') || ''
  const encodedName = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  const simpleName = disposition.match(/filename="?([^";]+)"?/i)?.[1]
  const filename = encodedName
    ? decodeURIComponent(encodedName)
    : simpleName || 'Внутреннее перемещение НФА.xlsx'
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
