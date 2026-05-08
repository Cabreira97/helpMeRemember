import { Badge } from '@/components/ui/badge'
import { PRIORITY_CONFIG, type Priority } from '@/lib/utils'

export function PriorityBadge({ priority }: { priority: Priority }) {
  const cfg = PRIORITY_CONFIG[priority]
  return (
    <Badge className={cfg.bg + ' ' + cfg.color}>
      {cfg.emoji} {cfg.label}
    </Badge>
  )
}
