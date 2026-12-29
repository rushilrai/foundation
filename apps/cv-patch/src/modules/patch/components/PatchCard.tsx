import { Link } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle,
} from '@/components/ui/card'
import type { Patch } from '@/modules/patch/schema'
import { PatchStatusBadge } from './PatchStatusBadge'

type PatchCardProps = {
  patch: Patch
}

export const PatchCard = ({ patch }: PatchCardProps) => {
  return (
    <Card className="justify-between transition-colors hover:border-primary/50">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <CardTitle className="truncate text-base">{patch.title}</CardTitle>
          <PatchStatusBadge status={patch.status} />
        </div>

        <CardDescription className="line-clamp-2">
          {patch.companyName && `${patch.companyName} • `}
          {patch.roleName || 'No role specified'}
        </CardDescription>

        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {new Date(patch.createdAt).toLocaleDateString()}
          </p>
        </div>
      </CardContent>

      <CardFooter>
        <Button
          variant="default"
          size="sm"
          className="w-full"
          nativeButton={false}
          render={
            <Link
              to="/dashboard/resume/$id/patch/$patchId"
              params={{ id: patch.resumeId, patchId: patch._id }}
            >
              View
            </Link>
          }
        ></Button>
      </CardFooter>
    </Card>
  )
}
