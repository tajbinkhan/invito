# Invito

A Next.js (App Router) app for digital invitations. Domain terms are in `GLOSSARY.md` and decisions
are in `docs/adr/`.

## Getting started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

`pnpm dev` serves on port 3000 unless `PORT` is set in the shell, for example `PORT=3102 pnpm dev`.
Next.js does not read `PORT` from `.env` files.

## Environment variables

The app validates its environment at startup. `next dev`, `next build` and `next start` load
`next.config.ts`, which imports the two env modules. If a required variable is missing, blank or
invalid, the app stops before serving anything and prints a list like this:

```text
Invalid environment variables:
  - DATABASE_URL is missing
Set them in .env.local. See .env.example for the full list.
```

| File                    | Holds                                                       |
| ----------------------- | ----------------------------------------------------------- |
| `src/lib/env/server.ts` | Server-only variables. Never prefixed with `NEXT_PUBLIC_`.  |
| `src/lib/env/client.ts` | Browser variables. Every key starts with `NEXT_PUBLIC_`.    |
| `.env.example`          | Every variable, with a short comment. Copy to `.env.local`. |

No variables are required yet.

To add a variable:

1. Add it to the schema in `server.ts` or `client.ts`. For a `NEXT_PUBLIC_` variable, also pass it
   by name in the `parseEnv` call in `client.ts`, because Next.js inlines only values that code
   names in full.
2. Add it to `.env.example` with a comment.
3. Add it to the table below.

| Variable | Where | Required | Purpose |
| -------- | ----- | -------- | ------- |
| (none)   |       |          |         |

## Scripts

| Command                  | What it does                                                         |
| ------------------------ | -------------------------------------------------------------------- |
| `pnpm dev`               | Start the dev server                                                 |
| `pnpm lint`              | Run ESLint                                                           |
| `pnpm exec tsc --noEmit` | Type-check                                                           |
| `pnpm test`              | Run unit and component tests once (Vitest)                           |
| `pnpm test:watch`        | Run Vitest in watch mode                                             |
| `pnpm test <path>`       | Run one test file                                                    |
| `pnpm test:e2e`          | Run Playwright E2E tests. Starts `pnpm dev` on `PORT` (default 3102) |

## Tests

- Vitest with React Testing Library, user-event and jest-dom. Config: `vitest.config.mts`. Test
  files are `*.test.ts(x)` beside their source in `src/`.
- Shared setup is `test/setup.ts`. It starts the MSW server, cleans up after each test and mocks
  `next/navigation` (spies in `test/mocks/next-navigation.ts`).
- Render components with `renderWithProviders` from `test/utils/render.tsx`. It returns a `user`
  from user-event.
- Network mocks: default handlers in `test/mocks/handlers.ts`. Override one in a single test with
  `server.use()` from `test/mocks/server.ts`. Unhandled requests fail the test.
- Playwright E2E tests are `e2e/*.spec.ts`. Config: `playwright.config.ts`. Install the browser once
  with `pnpm exec playwright install chromium`.
