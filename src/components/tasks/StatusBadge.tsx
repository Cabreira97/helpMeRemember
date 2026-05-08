import { Badge } from '@/components/ui/badge'
import { STATUS_CONFIG, type Status } from '@/lib/utils'

export function StatusBadge({ status }: { status: Status }) {
  const cfg = STATUS_CONFIG[status]
  return (
    <Badge className={cfg.bg + ' ' + cfg.color}>
      {cfg.emoji} {cfg.label}
    </Badge>
  )
}
