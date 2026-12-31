# How a change ships

## Branches

- Work on a short branch off `main`, and open a PR into `main`.
- Merging into `main` deploys production. Only the owner merges, with a merge commit, once CI is green.
- There are no previews of cv-patch or webcase, so a PR is checked by CI and by whoever ran it.

## Commits and PRs

- Commit messages: `<app>: <what changed>` in lower case, such as `webcase: save shared links whole`. A change to the whole repo has no prefix. The body says why.
- A PR says what changed, shows how it was checked (what was run and what came back; for a screen, what it looks like running), and says what was deliberately not done.
- The PR says so if production needs something by hand, such as a new variable, before it is merged.

## CI

`.github/workflows/ci.yml` runs typecheck, lint, tests and a build for the workspaces a change reaches, and the format check. It never deploys and holds no secrets. The same checks run from the root: `bun run typecheck`, `lint`, `test`, `build`, `format:check`.
