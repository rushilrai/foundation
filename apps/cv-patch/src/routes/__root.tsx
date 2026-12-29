import { ConvexAuthProvider } from '@convex-dev/auth/react'
import { api } from '@convex/_generated/api.js'
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router'
import { ConvexReactClient } from 'convex/react'

import { env } from '@/env'
import styles from '../index.css?url'

const convex = new ConvexReactClient(env.VITE_CONVEX_URL)

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'CV Patch',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: styles,
      },
    ],
  }),
  shellComponent: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <ConvexAuthProvider client={convex} api={api.auth}>
        <Outlet />
      </ConvexAuthProvider>
    </RootDocument>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>

      <body className="h-screen">
        {children}

        <Scripts />
      </body>
    </html>
  )
}
