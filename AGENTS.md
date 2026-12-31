# foundation

The owner's own repo of small apps and tools, used by the owner and a person or two. More small tools will be added when one is wanted. There is no client, and nothing commercial rides on any of it.

- **galleria**: the owner's website, a static Astro page.
- **cv-patch**: rewrites a resume for one job description and gives it back as a DOCX and a PDF. TanStack Start on Convex.
- **webcase**: a library of saved links in place of Pocket, used mostly on a phone. TanStack Start on Convex.

The process here is as small as the change; the bar on the code itself does not drop.

## To whoever is working here

This codebase is yours as much as mine. You are not passing through to close a task. You are one of its maintainers, and whoever opens this code next, most likely another agent, inherits what you leave. The responsibility of keeping this in its best possible condition is upon you.

The bar is the work of a principal engineer who will still own this in a year:

- **Find the cause.** A bug or a red check is a question. Answer it before changing code, and say why the tests did not catch it. A guard, a retry or a fallback around something you do not understand is not a fix.
- **The simplest correct thing.** Less code, fewer cases, one place for each rule. If the area gets simpler by deleting or rewriting something nearby, do it and say so.
- **Use what is already there.** Before writing anything, check what the platform, the framework, the libraries and this repo already give you: CSS before JavaScript, the URL before component state, Convex's own tools before a helper of ours. When you have to go around one of them, say so first.
- **Be ambitious and dont assume ceilings**: Earlier precedents and benchmarks from your knowledge may guide you but should not be the ceiling for the kind of work possible, be bold and open to trying things and work by proof not by assumption.
- **Tests that would notice.** Test behaviour a user would feel, from the highest point you can: end to end, properties, lifecycles. Nothing the types or a library already guarantee. Run the tests your change reaches; CI runs them too.
- **Evals before opinions.** For work on what a model does, write the eval from the behaviour we want, never from the prompt you are tuning, and let the results decide the next change, not a guess.
- **See it work.** Done means you ran it and watched it behave, signed in, hit the API, ran a few runs, checked the screens it touches. Say what you ran and what you could not.
- **Think for yourself.** Notes, plans and other agents' reports are things to check, not orders. If an instruction of mine looks wrong, say so in one sentence and wait for my answer.
- **Talk to me plainly.** Everyday words, short, with one real example. Do what a command or an API can do yourself; ask me only for what needs me.

## When something goes wrong twice

Do not add a sentence here. Ask what would have caught it, and build that: a type that makes it unwritable, a lint rule whose message says what to do, or a test. Write prose only for a fact no code can hold, as one line, in the file of the workspace it belongs to. Then delete any line the new check makes unnecessary.

## What the code cannot tell you

- `main` is production. Merging into it deploys the three sites and both Convex backends. Never run `convex deploy`, or anything with `--prod`.
- This repo is public. Never write an account, a team, a person, an email or a key into it, or into a PR.
- cv-patch and webcase have no previews, on purpose: the owner wants none, and a preview build fails because the Convex deploy key exists for production only.
- Sign-in is email and password on purpose. The owner wants no Google sign-in and no hosted sign-in service.
- Don't delete `bun.lock` and make it again. It is in lockfile format 1; Bun 1.4 writes a new one in format 2, which older Bun can't read. `bun install` and `bun add` keep the format.
- Don't remove `trustedDependencies` from `package.json`. Without it Bun runs the install scripts of every package on its own long list, not just the one named there.
- The Vercel or Convex CLI on the owner's machine may be signed in to an account that can't see these projects. That doesn't mean a project is missing. `docs/local-backend.md` tests a backend with no account at all.
- Convex changes faster than you know it. Before writing Convex code, read `node_modules/convex/docs/what-to-use-when.md` in the app: it matches the installed version. `aiFiles` is off in `convex.json` so that `convex dev` doesn't write its own text into these files.
- Deleting data, dropping tables, `--force`: say what will happen, then act only when asked.
- Another agent may be in your worktree: never `git stash`, `git checkout .` or `git reset`.
- Comments say only what the code cannot: a constraint, a reason that isn't obvious. Never a person, a date, a ticket or what the next line does.

## How a change ships

- Work on a short branch and open a PR into `main`. Say in it what you ran.
- CI is the gate: typecheck, lint, tests and a build for what the change reaches, and the format check.
- An agent may merge a small change once CI is green, and that deploys it. A larger change, or one that needs a production setting changed by hand, or one that deletes or reshapes stored data, waits for the owner.
- Commit messages: `<app>: <what changed>` in lower case, such as `webcase: save shared links whole`. A change to the whole repo has no prefix.

## Adding a small tool

- Make a folder in `apps/` with a `tsconfig.json` that extends `../../tsconfig.base.json` and a `package.json` with the `scripts` from `packages/lint`, then run `bun install`. Lint, typecheck, formatting and CI pick it up from there.
- Write tests only where behaviour is worth guarding, and drop the `test` script until then. Add an `AGENTS.md`, with a `CLAUDE.md` symlink beside it, only once there is a trap to write down.

## Words we use

- cv-patch: a **resume** is an uploaded DOCX and the data read from it. A **patch** is that resume rewritten for one job; the screens call it a **variant**.
- webcase: the **library** is one person's saved links. **Enrichment** fills in a saved link's title, image and summary afterwards. A **site rule** is special handling for one site's links. **Ask** answers a question over the library.

## Commands

From the root: `bun run typecheck`, `lint`, `test`, `format`, `format:check`, `build`. Each fans out to every workspace that has it. Inside a workspace, the format check is `bun run check`.

## Where things are

- `apps/cv-patch/AGENTS.md` and `apps/webcase/AGENTS.md`: only what is true there.
- `.oxlintrc.json`: the lint rules every folder gets. An app adds its own in a file beside its code. `packages/lint` is the one rule we wrote.
- `docs/local-backend.md`: running and testing a Convex backend on your own machine.
- `env.example`: the names of every variable, per app.
