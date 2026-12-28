import { IconChevronLeft } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'

type PageHeaderProps = {
  title: React.ReactNode
  /** The back link, e.g. `<Link to="/" />`; it gets the button's look. */
  back: React.ReactElement
}

/** A page away from the library: `‹ Library` on top, then the serif title. */
export const PageHeader = ({ title, back }: PageHeaderProps) => {
  return (
    <>
      <header className="flex h-14 items-center">
        <Button
          variant="ghost"
          className="-ml-3 h-11 px-3 text-muted-foreground"
          nativeButton={false}
          render={back}
        >
          <IconChevronLeft data-icon="inline-start" aria-hidden />
          Library
        </Button>
      </header>

      <h1 className="mt-2 font-serif text-2xl font-medium">{title}</h1>
    </>
  )
}
