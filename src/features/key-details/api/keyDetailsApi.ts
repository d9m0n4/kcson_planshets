import type { VipnetKey } from '../../../entities/vipnet-key'
import { sendJson } from '../../../shared/api'

export async function updateKey(key: VipnetKey): Promise<void> {
  const { id, name, generatedAt, validUntil, password } = key
  await sendJson(
    `/api/keys/${encodeURIComponent(id)}`,
    'PUT',
    { name, generatedAt, validUntil: validUntil || '', password },
    'KEY_SAVE_FAILED',
  )
}

export async function archiveKey(id: string, reason: string): Promise<void> {
  await sendJson(`/api/keys/${encodeURIComponent(id)}`, 'DELETE', { reason }, 'KEY_ARCHIVE_FAILED')
}
