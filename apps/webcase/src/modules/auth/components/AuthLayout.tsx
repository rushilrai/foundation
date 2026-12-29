import { Wordmark } from '@/components/Wordmark'

type AuthLayoutProps = {
  title: string
  description?: React.ReactNode
  children?: React.ReactNode
}

/** The page around every auth form and message. */
export const AuthLayout = ({
  title,
  description,
  children,
}: AuthLayoutProps) => {
  return (
    <main className="page-column flex min-h-dvh flex-col">
      <div className="flex flex-1 flex-col justify-center py-12">
        <Wordmark className="text-3xl" />

        <h1 className="mt-10 font-serif text-2xl font-medium">{title}</h1>

        {description && (
          <p className="mt-1 text-sm text-pretty text-muted-foreground">
            {description}
          </p>
        )}

        {children}
      </div>
    </main>
  )
}
