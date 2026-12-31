# apps/webcase

A personal library of saved links, used mostly on a phone as an installed web app. Used by the owner and a person or two; sign-up is open, and each person sees only their own links.

## Decisions

- **There is no test runner, by choice.** Don't add one. Check a change in the running app.
- **Nothing waits for the network before it moves.** No route has a loader or a `beforeLoad` that calls the server, so a filter tap, the save sheet and Back are instant. Keep it that way.
- **Never focus a text field by itself on a touch screen.** The keyboard comes up only when a field is tapped. Ask `isTouchScreen` in `src/lib/touch.ts`.
- **Don't rebuild `TagPicker` on Base UI's Combobox.** It loses the focus and keyboard behaviour tuned for phones.
- **Light only, one cobalt accent.** Colours and text sizes are tokens in `src/index.css`. Add a token rather than write a hex colour or an arbitrary size.
- **A shared link goes out as stored,** without its tracking parameters. That is the clean one, on purpose.

## Site rules

The base is a page's own metadata. Special handling for one site is the exception: a rule in `shared/sites` and `convex/lib/metadata/sites`, whose `types.ts` explain the parts.

- Check every URL shape, redirect and page a new rule relies on with live requests, and leave out what you couldn't check.
- A rule never makes a link worse or slower. When it doesn't match, fails or says nothing, the base result stands.
- TikTok is left out on purpose.

## Known and left open

- On a phone or tablet held sideways, Save sits behind the keyboard.

## Traps

- Shorten any text you store with `cutText` (`shared/text.ts`). A plain `slice` can leave half an emoji, and Convex rejects the whole write.
- Emailed links work once, and only in the browser that asked. An app installed on an iPhone is a browser of its own, so there the link has to be asked for in Safari; the password then works in the app.
- `web+webcase:` links open the installed app only in Chrome and Edge on a computer, not on Android or iOS.
- A `users` row is made at sign-up, before the email is confirmed. To count or find real accounts, go by confirmed email.
- The icons and favicons in `public/` are written by `scripts/generate-icons.mjs`. Change the script and run it, never the files.

## Settings

- `RESEND_API_KEY`, `SENDER_EMAIL`, `SENDER_NAME`, `SITE_URL`: a deploy fails without them.
- `OPENROUTER_API_KEY`: a deploy passes without it. Then links still save, but summaries, tag suggestions and Ask fail.
- `SENDER_EMAIL` has to be on the domain verified with Resend, which is not the app's own domain.
