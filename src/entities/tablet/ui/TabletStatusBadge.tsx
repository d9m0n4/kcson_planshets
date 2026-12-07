import { TABLET_STATUS, type TabletStatus } from '../model/constants'
import { Badge } from '../../../shared/ui'

const toneByStatus: Record<
  TabletStatus,
  'success' | 'neutral' | 'warning' | 'caution' | 'danger' | 'muted'
> = {
  [TABLET_STATUS.IN_USE]: 'success',
  [TABLET_STATUS.RESERVE]: 'neutral',
  [TABLET_STATUS.ATTENTION]: 'warning',
  [TABLET_STATUS.REPAIR]: 'caution',
  [TABLET_STATUS.BROKEN]: 'danger',
  [TABLET_STATUS.RETIRED]: 'muted',
}

export function TabletStatusBadge({ value }: { value: TabletStatus }) {
  return <Badge tone={toneByStatus[value]}>{value}</Badge>
}
