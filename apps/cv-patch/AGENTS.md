# AGENTS.md - CV Patch

Agentic coding guidelines for the CV Patch application.

## Project Overview

CV Patch is a TanStack Start/React application for managing and patching resumes. It uses Convex as the backend, Convex Auth (email and password) for authentication, and Tailwind CSS for styling.

## Build/Lint/Test Commands

```bash
# Development
bun run dev           # Start dev server on port 3000

# Build
bun run build         # Production build with Vite
bun run serve         # Preview production build

# Testing
bun run test          # Run all tests with Vitest
bun run test resumeSchema.test.ts    # Run single test file
bun run test --reporter=verbose      # Run with verbose output

# Linting & Formatting
bun run lint          # Run oxlint
bun run typecheck     # Run TypeScript
bun run format        # Format with Prettier
bun run check         # Check formatting only
```

## Code Style Guidelines

### Formatting

- **Semicolons**: Disabled (`semi: false`)
- **Quotes**: Single quotes preferred
- **Trailing commas**: Required (`"all"`)
- Prettier handles formatting - run `bun run format` before committing

### TypeScript Configuration

- ES2022 target with DOM libraries
- JSX transform: `react-jsx`
- Module resolution: `bundler`
- Strict mode enabled
- Path aliases: `@/*` → `./src/*`, `@convex/*`, `@shared/*`

### Import Conventions

**Order (grouped with blank lines):**

1. External libraries (React, TanStack, etc.)
2. Internal generated types (`convex/_generated/*`)
3. Shared modules (`@shared/*`)
4. Components (`@/components/*`)
5. Local imports (`./helpers`, `./types`)

**Examples:**

```typescript
// React/external first

// Convex generated types
import type { Doc } from '@convex/_generated/dataModel.js'
import { query } from '@convex/_generated/server'
// Shared schemas
import { ResumeDataSchema } from '@shared/resumeSchema'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'

// Components
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
// Local
import { getById } from './helpers'
```

### Naming Conventions

| Type             | Convention                  | Example                             |
| ---------------- | --------------------------- | ----------------------------------- |
| Components       | PascalCase                  | `ResumeCard.tsx`, `PdfRenderer.tsx` |
| Hooks            | camelCase with `use` prefix | `useAuth()`                         |
| Functions        | camelCase                   | `getById()`, `handleSubmit()`       |
| Constants        | UPPER_SNAKE_CASE            | `CONVEX_URL`                        |
| Types/Interfaces | PascalCase                  | `ResumeCardProps`, `Doc<'resumes'>` |
| Files            | camelCase/PascalCase        | `resumeSchema.ts`, `ResumeCard.tsx` |
| Convex queries   | camelCase                   | `list`, `get`, `create`             |
| Convex mutations | camelCase                   | `create`, `update`, `remove`        |

### Component Patterns

**Functional components with explicit return types:**

```typescript
type ResumeCardProps = {
  resume: Doc<'resumes'>
}

export const ResumeCard = ({ resume }: ResumeCardProps) => {
  return (
    <Card className="hover:border-primary/50 transition-colors">
      {/* ... */}
    </Card>
  )
}
```

**Props destructuring:** Always destructure props in the parameter list.

### Tailwind CSS Conventions

- Use `cn()` utility from `@/components/lib/utils` for conditional classes
- Prefer semantic color variables (`bg-primary`, `text-muted-foreground`)
- Use Tailwind v4 syntax (no arbitrary values when possible)
- Transitions: `transition-colors`, `transition-all` with hover states

### Convex Patterns

**Queries:**

```typescript
export const list = query({
  args: {},
  handler: async (
    ctx,
  ): Promise<{ resumes: Array<Doc<'resumes'>> } | { error: string }> => {
    const userId = await getAuthUserId(ctx)
    if (!userId) {
      return { error: 'UNAUTHORIZED' }
    }
    // ...
  },
})
```

**Mutations:** Return `{ success: true }` or `{ error: 'ERROR_CODE' }` pattern.

**Error Handling:** Return error objects instead of throwing in Convex handlers.

### Error Handling

- **Convex**: Return `{ error: 'ERROR_CODE' }` objects, check with `"error" in result`
- **React**: Use error boundaries at route level
- **Console**: Log errors with descriptive messages: `console.error('Error creating resume', error)`

### File Organization

```
src/
  components/
    ui/           # shadcn/ui components
    lib/          # Utilities (cn, etc.)
    hooks/        # React hooks
  modules/
    resume/       # Feature modules
      components/
    patch/
      components/
    common/
  routes/         # TanStack Router routes
  __tests__/      # Test files
convex/
  modules/
    resume/       # Convex functions grouped by domain
      queries.ts
      mutations.ts
      nodeActions.ts
      helpers.ts
shared/           # Shared schemas/types
```

### Testing

- Use Vitest
- Place tests in `src/__tests__/` or co-locate as `*.test.ts`
- Use `describe` and `it` blocks for organization
- Test file naming: `[module].test.ts`

### Environment Variables

- Frontend: `VITE_*` prefixed variables only
- Required: `VITE_CONVEX_URL`
- Convex (set with `npx convex env set`): `RESEND_API_KEY`, `SENDER_EMAIL`, `SENDER_NAME` and `SITE_URL` are declared in `convex/convex.config.ts`, and a deploy fails without them

### Pre-commit Checklist

1. Run `bun run format`, then `bun run lint`
2. Run `bun run test` to ensure tests pass
3. Verify TypeScript compiles (`bun run typecheck`)

### Deployment

A push to `main` deploys on Vercel. The build command in `vercel.json` deploys the Convex functions first, then builds the app. `CONVEX_DEPLOY_KEY` is set in Vercel for Production only.

## Key Dependencies

- **Framework**: TanStack Start + React 19 + Vite
- **Backend**: Convex
- **Auth**: Convex Auth v2 (`convex/auth.ts`), emails through Resend
- **Styling**: Tailwind CSS v4 + shadcn/ui on Base UI (base-lyra style)
- **Forms**: TanStack Form with Zod adapter
- **Testing**: Vitest
- **Icons**: Tabler Icons
