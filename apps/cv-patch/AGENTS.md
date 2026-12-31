# apps/cv-patch

Upload a resume, edit what was read from it, paste a job, get it rewritten for that job, download it. Used by the owner and a person or two; sign-up is open.

## Decisions

- **It stays one-shot.** A rebuild around a chat and an agent was tried and rejected: it was slow and needed babysitting. Ask before adding a chat or agent flow.
- **The checks in `convex/modules/patch/validation.ts` stay.** They check that the model left names, dates, employers and links alone and added or dropped no entry or bullet. Keeping them is a decision, not leftover complexity.
- **No delete buttons and no account erasing for now.** Nothing ever sets `deleted` to true, and that is expected.

## Known and left open

- Dialogs are narrow: the shared `sm:max-w-sm` in `components/ui/dialog.tsx` wins over the `max-w-2xl` a dialog asks for.
- Uploads have no size limit.

## Traps

- The resume template is `convex/assets/resume-template.docx`, edited by hand. After a change run `bun run encode:template` (a test fails if you forget), then `bun run render:template` and open `scripts/rendered-sample.docx` to see it.
- A `users` row is made at sign-up, before the email is confirmed. To count or find real accounts, go by confirmed email.

## Settings

- `RESEND_API_KEY`, `SENDER_EMAIL`, `SENDER_NAME`, `SITE_URL`: a deploy fails without them.
- `OPENROUTER_API_KEY`, `CLOUDCONVERT_API_KEY`: a deploy passes without them. Then reading and rewriting a resume fails, or making its PDF does.
- `SENDER_EMAIL` has to be on the domain verified with Resend, which is not the app's own domain.
