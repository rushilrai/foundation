# Test a Convex backend with no account

Runs cv-patch's or webcase's whole backend on your machine, signs up a real user, and touches nothing live. Works for both apps.

**First check that the app folder has no `.env.local`.** If it has one, it points at a real deployment: work in a fresh git worktree instead, which has none.

## Start it

In `apps/cv-patch` or `apps/webcase`, in this order (a push fails before the variables are set):

```bash
export CONVEX_AGENT_MODE=anonymous
npx convex init
npx convex env set <<'END'
RESEND_API_KEY=made-up
SENDER_EMAIL=sender@example.com
SENDER_NAME=Local
SITE_URL=http://localhost:3000
OPENROUTER_API_KEY=made-up
END
npx convex dev
```

Run one app at a time: `convex init` fails while another local backend is on port 3210. If one was left behind, `lsof -ti :3210` finds it.

This makes a local deployment, writes its URL to `.env.local`, and keeps its data in `.convex/`. Git ignores both. It also rewrites `convex/_generated`: commit that if a function file was added or a variable declared.

In a second terminal, `bun run dev` opens the app on `http://localhost:3000`.

## Sign up

Use the app's own sign-up page with any made-up address at `example.com`. No email leaves: Resend refuses the made-up key, and that error in the log is expected. The link is still in the local database, newest first:

```bash
export CONVEX_AGENT_MODE=anonymous
npx convex data content --component resend --order desc --limit 1 --format json |
  sed -n 's/.*Bytes("\([^"]*\)").*/\1/p' | base64 -d
```

Open it in the same browser. A forgotten password works the same way.

## What it can't show

The model keys are made up too, so anything that calls a model fails: reading or rewriting a resume, summaries, tag suggestions, Ask. For those, set a real `OPENROUTER_API_KEY` on the local deployment with `npx convex env set`. Those calls are paid. cv-patch's PDFs fail the same way without a real `CLOUDCONVERT_API_KEY`.

## Finish

Stop both commands, then delete `.env.local` and `.convex/` in the app folder. Left behind, they make every later `convex` command there use the local deployment.
