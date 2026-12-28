type AuthLayoutProps = {
  title: string
  description?: React.ReactNode
  children?: React.ReactNode
}

export const AuthLayout = ({
  title,
  description,
  children,
}: AuthLayoutProps) => {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-sm flex-col justify-center gap-6 p-6">
      <span className="text-2xl font-bold text-primary">CV Patch</span>

      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">{title}</h1>

        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      {children}
    </main>
  )
}
