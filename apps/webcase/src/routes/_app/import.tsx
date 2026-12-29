import { createFileRoute } from '@tanstack/react-router'

import { ImportScreen } from '@/screens/import'

export const Route = createFileRoute('/_app/import')({
  head: () => ({ meta: [{ title: 'Import · Webcase' }] }),
  component: ImportScreen,
})
