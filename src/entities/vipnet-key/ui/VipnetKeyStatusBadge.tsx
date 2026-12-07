import { VIPNET_KEY_STATUS, type VipnetKeyStatus } from '../model/constants'
import { Badge } from '../../../shared/ui'

const toneByStatus: Record<VipnetKeyStatus, 'info' | 'success' | 'danger' | 'muted'> = {
  [VIPNET_KEY_STATUS.ASSIGNED]: 'info',
  [VIPNET_KEY_STATUS.AVAILABLE]: 'success',
  [VIPNET_KEY_STATUS.DEFECTIVE]: 'danger',
  [VIPNET_KEY_STATUS.REPLACED]: 'muted',
}

export function VipnetKeyStatusBadge({ value }: { value: VipnetKeyStatus }) {
  return <Badge tone={toneByStatus[value]}>{value}</Badge>
}
