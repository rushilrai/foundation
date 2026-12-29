import { Badge } from '@/components/ui/badge'
import type { Patch } from '@/modules/patch/schema'

const statusVariantMap = {
  generating: 'generating',
  ready: 'success',
  error: 'error',
} as const

type PatchStatusBadgeProps = {
  status: Patch['status']
}

export const PatchStatusBadge = ({ status }: PatchStatusBadgeProps) => {
  return <Badge variant={statusVariantMap[status]}>{status}</Badge>
}
