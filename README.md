<p align="center">
  <a href="https://invito.webphics.com/"><img src="./assets/readme/hero.svg" width="100%" alt="Invito: an invitation card that greets every guest by name, with one link per guest on WhatsApp and every RSVP in one list"></a>
</p>

<p align="center">
  <a href="https://invito.webphics.com/"><b>invito.webphics.com</b></a>
  ·
  <a href="#what-a-guest-sees">What a guest sees</a>
  ·
  <a href="#run-it-locally">Run it locally</a>
  ·
  <a href="https://www.supportkori.com/tajbinkhanevan">Support me on SupportKori</a>
</p>

# Invito: digital wedding invitation cards with RSVPs on WhatsApp

Invito makes a digital invitation card for a wedding, walima, gaye holud, engagement, anniversary
or birthday, in Bengali or English. The host sends each guest a personal link on WhatsApp. The
guest opens it on their phone, sees the card addressed to them by name, and RSVPs without an
account or an app. The host sees every answer in one guest list.

<p align="center">
  <a href="https://invito.webphics.com/"><img src="./assets/readme/showcase.webp" width="100%" alt="Invito on desktop and phone: the home page headline 'An invitation card that greets every guest by name' in a browser, the same page on a phone, and a guest's invitation greeting 'প্রিয় রহিম উদ্দিন' above a green arch card with an RSVP button"></a>
</p>

## Eleven designs, filled in from a form

Hosts pick a design and fill in the names, date and venue. The card lays itself out; nobody drags
text boxes around. Every design works for Bengali and English cards.

<p align="center">
  <img src="./assets/readme/designs.webp" width="100%" alt="Seven invitation card designs: Red and gold, Green arch, Ivory alpona, Navy jali, Jamdani, Nakshi kantha and Blush florals">
</p>

| Event type  | Bengali       | Opens with the Bismillah block by default |
| ----------- | ------------- | ----------------------------------------- |
| Wedding     | বিয়ে          | Yes                                       |
| Walima      | ওয়ালিমা       | Yes                                       |
| Gaye holud  | গায়ে হলুদ     | Yes                                       |
| Engagement  | বাগদান         | No                                        |
| Anniversary | বিবাহবার্ষিকী   | No                                        |
| Birthday    | জন্মদিন        | No                                        |

Each type starts with its own title and greeting, and the host can change both. Anything else uses
the Other type.

Bengali cards also show the date in the Bengali calendar (for example ২৭ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ),
worked out from the event date. The host can overwrite it.

## What a guest sees

<p align="center">
  <img src="./assets/readme/guest-page.webp" width="360" alt="A guest's invitation on a phone: the greeting 'প্রিয় রহিম উদ্দিন' above a green arch card, a countdown, and buttons for details and RSVP">
</p>

- The card, greeting them by name.
- Directions to the venue and a calendar file.
- A countdown to the day, in the event's time zone.
- An RSVP with party size, which they can change or cancel until the deadline.
- One tap to call the family who invited them.

When the host shares a link on WhatsApp, the chat shows a preview picture of the card's design with
the names of the people it celebrates, such as the bride and groom. The server draws the picture with `@napi-rs/canvas`, which
shapes Bengali text correctly ([ADR 0007](docs/adr/0007-link-preview-picture-per-invitation.md)).

## How it works

<p align="center">
  <img src="./assets/readme/how-it-works.svg" width="100%" alt="Three steps: make the card, send each guest a link on WhatsApp, see who is coming in one guest list">
</p>

1. **Make the card.** Pick an event type and a design, then fill in the names, date and venue. The
   live preview is the same component guests see.
2. **Send each guest their own link.** Add guests one at a time or paste a list. Each row has a
   WhatsApp button that opens the chat with your message and that guest's link.
3. **See who is coming.** The guest list shows who opened their invitation, who is coming and how
   many people they bring, with totals at the top. A day after an invitation is sent, a guest who
   has not answered gets a Remind button with your reminder. Set a seat limit and an RSVP
   deadline, and download the list as CSV.

Invitation links are long random codes. Anyone holding the link can open it and RSVP, so guests
never sign in ([ADR 0002](docs/adr/0002-invitation-links-are-bearer-links.md)).

## Start a card

Open [invito.webphics.com](https://invito.webphics.com/) and create an account with Google or an
email address. Hosts sign in; guests never do.

<p align="center">
  <a href="https://invito.webphics.com/sign-up"><img src="./assets/readme/sign-up.webp" width="100%" alt="The Invito sign-up page: three invitation cards on a deep red panel beside the 'Create your account' form with Sign up with Google, name, email and password"></a>
</p>

## Built with

Next.js 16 (App Router) and React 19 · Tailwind CSS 4 with shadcn on Base UI · Better Auth (Google,
email and password, sign-in links) · Drizzle ORM on Postgres (Neon) · Resend for auth email ·
Vitest, MSW and Playwright · deployed on Vercel.

Domain terms (host, guest, event, design, card, invitation) are defined in [GLOSSARY.md](GLOSSARY.md).
Architecture decisions are in [docs/adr/](docs/adr/).

## Run it locally

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm db:migrate              # create the tables in DATABASE_URL
pnpm dev
```

`pnpm dev` serves on port 3000 unless `PORT` is set in the shell, for example `PORT=3102 pnpm dev`.
Next.js does not read `PORT` from `.env` files.

### Environment variables

The app validates its environment at startup. `next dev`, `next build` and `next start` load
`next.config.ts`, which imports the two env modules. If a required variable is missing, blank or
invalid, the app stops before serving anything and prints a list like this:

```text
Invalid environment variables:
  - DATABASE_URL is missing
Set them in .env.local. See .env.example for the full list.
```

| File                           | Holds                                                       |
| ------------------------------ | ----------------------------------------------------------- |
| `src/lib/env/server-schema.ts` | Server-only variables. Never prefixed with `NEXT_PUBLIC_`.  |
| `src/lib/env/server.ts`        | Parses `process.env` against the server schema.             |
| `src/lib/env/client.ts`        | Browser variables. Every key starts with `NEXT_PUBLIC_`.    |
| `.env.example`                 | Every variable, with a short comment. Copy to `.env.local`. |

To add a variable:

1. Add it to the schema in `server-schema.ts` or `client.ts`. For a `NEXT_PUBLIC_` variable, also
   pass it by name in the `parseEnv` call in `client.ts`, because Next.js inlines only values that
   code names in full.
2. Add it to `.env.example` with a comment.
3. Add it to the table below.

| Variable               | Where  | Required | Purpose                                                                 |
| ---------------------- | ------ | -------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`         | server | yes      | Postgres (Neon) connection string, `postgresql://...`                   |
| `BETTER_AUTH_SECRET`   | server | yes      | Signs session cookies. At least 32 characters (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL`      | server | yes      | The app's own URL, for example `http://localhost:3000`. Must be `https://` in production (only localhost may use `http://`) |
| `GOOGLE_CLIENT_ID`     | server | yes      | Google OAuth client id for "Sign in with Google"                        |
| `GOOGLE_CLIENT_SECRET` | server | yes      | Google OAuth client secret                                              |
| `RESEND_API_KEY`       | server | yes      | Resend API key (`re_...`) for the auth emails (verify, reset, sign-in link) |
| `EMAIL_FROM`           | server | yes      | Sender of those emails, `Invito <auth@your-domain>`, on a domain verified in Resend |
| `EMAIL_TRANSPORT`      | server | no       | `resend` (default) sends the emails; `log` writes them to `test-results/auth-emails.jsonl` instead. Must be `resend` in production |

`NODE_ENV` is set by Next.js and Vercel. The schema reads it only to require `https://` for
`BETTER_AUTH_URL` in production, which makes Better Auth set `Secure` session cookies.

Playwright also reads `E2E_HOST_EMAIL` and `E2E_HOST_PASSWORD` from `.env.local` for the shared
E2E host account. The app does not use them.

#### Email

Resend sends three emails and nothing else: the link to verify a new email sign-up, the link to
reset a password, and the sign-in link a host asks for on `/sign-in-link`. Guests never get email.
The sender is `src/lib/email/auth-email.ts`; `src/lib/auth/create-auth.ts` calls it from Better
Auth's `sendVerificationEmail` and `sendResetPassword` hooks and the magic link plugin's
`sendMagicLink`. Email sign-in needs a verified address. A sign-in link works once, for 15 minutes,
and only for an address that already has an account. Tests never call Resend. In
Vitest, MSW answers `https://api.resend.com/emails` (`test/mocks/resend.ts`). The Playwright dev
server runs with `EMAIL_TRANSPORT=log`, and E2E tests open the links from
`test-results/auth-emails.jsonl` (`src/lib/email/log-email.ts`). The env schema and the sender
both refuse `log` in production.

In the Google Cloud console, add `<BETTER_AUTH_URL>/api/auth/callback/google` as an authorised
redirect URI for each URL the app runs on.

### Database

Drizzle ORM on Postgres (Neon). The schema is in `src/lib/db/schema/`, the generated SQL
migrations are in `drizzle/` and are committed. `drizzle.config.ts` reads `DATABASE_URL` from
`.env.local`.

1. Change the schema in `src/lib/db/schema/`.
2. Run `pnpm db:generate --name <short-name>` to write a new migration. Never edit a committed
   migration.
3. Run `pnpm db:migrate` to apply it to `DATABASE_URL`.

Code that reads or writes data takes a `Database` (`src/lib/db/types.ts`) as an argument. The app
passes `db` from `src/lib/db`; tests pass an in-memory database from `createTestDb()` in
`test/db.ts`.

### Scripts

| Command                  | What it does                                                         |
| ------------------------ | -------------------------------------------------------------------- |
| `pnpm dev`               | Start the dev server                                                 |
| `pnpm lint`              | Run ESLint                                                           |
| `pnpm exec tsc --noEmit` | Type-check                                                           |
| `pnpm test`              | Run unit and component tests once (Vitest)                           |
| `pnpm test:watch`        | Run Vitest in watch mode                                             |
| `pnpm test <path>`       | Run one test file                                                    |
| `pnpm test:e2e`          | Run Playwright E2E tests. Starts `pnpm dev` on `PORT` (default 3102) |
| `pnpm db:generate`       | Write a SQL migration from schema changes (drizzle-kit)              |
| `pnpm db:migrate`        | Apply pending migrations to `DATABASE_URL`                           |
| `pnpm db:check`          | Check the migration history                                          |

### Tests

- Vitest with React Testing Library, user-event and jest-dom. Config: `vitest.config.mts`. Test
  files are `*.test.ts(x)` beside their source in `src/`.
- Shared setup is `test/setup.ts`. It starts the MSW server, cleans up after each test and mocks
  `next/navigation` (spies in `test/mocks/next-navigation.ts`).
- Render components with `renderWithProviders` from `test/utils/render.tsx`. It returns a `user`
  from user-event.
- Network mocks: default handlers in `test/mocks/handlers.ts`. Override one in a single test with
  `server.use()` from `test/mocks/server.ts`. Unhandled requests fail the test.
- Database tests use `createTestDb()` from `test/db.ts`: a fresh in-memory Postgres (PGlite) with
  every migration applied. Start such a file with `// @vitest-environment node`.
- Playwright E2E tests are `e2e/*.spec.ts`. Config: `playwright.config.ts`. Install the browser once
  with `pnpm exec playwright install chromium`. They need `.env.local` with a real (non-production)
  database, because they sign up and sign in through the app. A `setup` project signs the E2E host
  in once and saves the session to `e2e/.auth/host.json` (ignored by git); tests run signed in
  unless they call `test.use({ storageState: { cookies: [], origins: [] } })`.
- The E2E dev server sends no email (`EMAIL_TRANSPORT=log`). Read a verification or reset link
  with `waitForEmailLink` from `e2e/fixtures/emails.ts`. Playwright starts its own server on
  `PORT` (default 3102). A dev server you started yourself on that port is not reused, because it
  would send real email.
