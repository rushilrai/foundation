import { IconTrash } from '@tabler/icons-react'

import { InlineError } from '@/components/EmptyState'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

type ConfirmDeleteProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  pending: boolean
  /** Shown in the dialog. */
  error: React.ReactNode
  /** Runs on confirm. The dialog never closes itself; the parent closes it. */
  onConfirm: () => void
}

/**
 * A destructive action row ("Delete link") that asks before it acts.
 * Fits at the bottom of the link detail sheet.
 */
export const ConfirmDelete = ({
  open,
  onOpenChange,
  pending,
  error,
  onConfirm,
}: ConfirmDeleteProps) => {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            className="h-11 w-full justify-start gap-2 rounded-lg px-3 text-sm text-destructive hover:bg-destructive/5 hover:text-destructive aria-expanded:bg-destructive/5 aria-expanded:text-destructive"
          />
        }
      >
        <IconTrash className="size-4.5" aria-hidden />
        Delete link
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this link?</AlertDialogTitle>
          <AlertDialogDescription>
            It leaves your library for good, along with its tags.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <InlineError>{error}</InlineError>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button
            className="h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:border-destructive focus-visible:ring-destructive/30"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? 'Deleting…' : 'Delete'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
