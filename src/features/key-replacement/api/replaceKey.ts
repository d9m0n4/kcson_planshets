import type { PREVIOUS_KEY_STATUSES } from '../../../entities/vipnet-key'
import { sendJson } from '../../../shared/api'

export async function replaceTabletKey(
  tabletId: string,
  keyVersionId: string,
  oldStatus: (typeof PREVIOUS_KEY_STATUSES)[number],
): Promise<void> {
  await sendJson(
    `/api/tablets/${encodeURIComponent(tabletId)}/key-assignment`,
    'PUT',
    { keyVersionId, oldStatus },
    'KEY_REPLACE_FAILED',
  )
}
