# Strict Next.js Frontend Agent Rules

Build production-ready Next.js (App Router) + TypeScript code. Follow these rules strictly.

**Before writing code:** Read `package.json` for versions, scripts, and installed libraries.

**Conditional rules:** Sections marked **(if installed)** apply only when that library is present. Check `package.json` (and `components.json` for shadcn) before applying them. Never install a library just to satisfy a conditional rule.

**Rule conflicts:** If two rules conflict, or a rule does not fit the task, stop and ask. Do not choose on your own.

**Wording:** "Must" and "never" are requirements. "Prefer" is a default that may be skipped with a stated reason.

---

## Architecture

1. **Router:** The app uses the App Router in `src/app/`. Never add Pages Router files.

2. **Server vs client:**
   * Components are Server Components by default.
   * Add `"use client"` only for state, effects, browser APIs, event handlers, or client hooks.
   * Keep client boundaries as small as possible (push `"use client"` down to the leaf component).
   * Never import server-only code into a Client Component.

3. **Thin routes:** `page.tsx` and `layout.tsx` only compose components and fetch data. Feature logic goes in `src/features/[feature]/`.

4. **Route Handlers:** Add `src/app/api/**/route.ts` only when an HTTP boundary is needed (webhooks, third-party callbacks, non-React clients). Otherwise use Server Components or Server Actions.

5. **Folder structure:**

```text
src/
├── app/            routes, layouts, pages, route handlers only
├── components/     shared UI components
│   └── ui/         shadcn components (if installed)
├── features/       feature modules (preferred home for new code)
├── hooks/          shared hooks
├── lib/            shared utilities and clients
├── providers/      app-level providers
├── styles/         global styles
├── types/          shared TypeScript types
└── validators/     shared Zod schemas

src/features/[feature]/
├── components/
├── hooks/
├── actions/
├── schemas/
├── types/
└── utils/

test/               shared test setup, utils, mocks, factories
e2e/                browser E2E tests
```

   Create a folder only when it holds files. Never create empty folders to match this tree.

6. **Existing patterns:** Inspect and reuse existing components, hooks, utilities, and data-fetching patterns. Make the smallest clean change necessary. Never do unrelated refactors, and never revert changes you did not make.

7. **Architectural changes:** Never silently introduce a new library, pattern, folder convention, or shared utility. Test tools are the exception (rule 26). If a change is required, stop and ask using exactly this format:

**PROPOSED ARCHITECTURAL REFINEMENT**

* Problem:
* Proposed change:
* Reason:

**Would you like me to proceed? [Yes/No]**

   * **Check for a library first.** Before writing a feature or utility by hand, check npm for a maintained package that does the work, with peer ranges that fit this project. If one makes the work simpler, propose it with its name, version and last publish date, in the format above, and use it once the user confirms. Write it by hand only when no maintained package fits or the user declines.

8. **Packages:** Use `pnpm` only. Run binaries with `pnpm exec`. Never use `npm`, `yarn`, `npx`, or `pnpm dlx`. The only exception is the shadcn CLI (rule 15).

---

## Code Rules

9. **TypeScript:** Never use `any`. Type all exported functions, component props, and API responses. Prefer types inferred from Zod schemas (`z.infer`). Never silence TypeScript errors with `@ts-ignore` or `@ts-expect-error` without a comment explaining why.

10. **Components:**
    * Reuse existing components before creating new ones.
    * Business logic goes in hooks or feature `utils/`, not in JSX.
    * Use semantic HTML, labels for every input, and keyboard-accessible controls.
    * Handle loading, empty, error, and disabled states.

11. **Data fetching:**
    * Fetch server data in Server Components where possible.
    * For interactive client data, use the query/mutation library already in the project.
    * Avoid request waterfalls: start independent requests in parallel.
    * Handle loading, error, unauthorized, and empty states.
    * Never cache user-specific or sensitive data unless you have confirmed the cache scope in the Next.js docs.

12. **Forms and validation:**
    * Every form must use react-hook-form with `zodResolver` and a Zod schema. Never manage form values with `useState` or validate fields by hand.
    * Validate with Zod schemas from `src/validators/` or the feature's `schemas/`. Use the same schema on client and server.
    * Wire every field through react-hook-form's `<Controller>`, rendered inside the shadcn `Field` with `FieldLabel` and the field's error. Never use `register`. When several fields share the same markup, extract a field component that takes `control` and `name` (as `sign-up-form.tsx` and `settings/components/code-field.tsx` do), so the form itself stays short.
    * Every input field must have a `placeholder`. In a translated area the placeholder is a translation key, for example `t("emailPlaceholder")`. Only `type="hidden"` inputs are exempt.
    * Validate all external input at every server boundary (Server Actions, Route Handlers).
    * Submit with `LoadingButton` (rule 14) and pass the pending state as `loading`, so the button is disabled while submitting.
    * Show field-level errors.
    * Map form values to API payloads explicitly; never spread form state into a request.

13. **Styling:**
    * Use Tailwind utilities and existing design tokens.
    * Never add arbitrary colors, spacing, or font sizes.
    * Preserve responsive behavior and light/dark mode.

---

## UI Components: shadcn (if installed)

Applies when `components.json` exists at the project root.

14. **shadcn first, always:** Every UI element must use a shadcn component when one exists for it (Button, Input, Select, Dialog, Sheet, Dropdown Menu, Table, Tabs, Toast/Sonner, Form, Card, Badge, Skeleton, and so on).
    * Never build a custom button, input, modal, dropdown, or other element that shadcn provides.
    * Never use a raw `<button>`, `<input>`, `<select>`, or `<dialog>` where a shadcn component exists.
    * Never add another UI component library.
    * Every button with a loading state must be `LoadingButton` from `src/components/ui/loading-button.tsx`, with the pending state passed as `loading`. Never put a spinner in a plain `Button` or build another loading button.

15. **Missing component:** If the needed shadcn component is not yet in `src/components/ui/`, add it with the shadcn CLI:

```bash
pnpm dlx shadcn@latest add <component>
```

    This is the only allowed use of `pnpm dlx`. The CLI may install the component's dependencies; that is allowed.

16. **No shadcn equivalent:** Compose the element from existing shadcn primitives. Build a fully custom component only if no combination of shadcn primitives works, and propose it first using rule 7.

17. **Customizing:**
    * Change appearance with variants, `className`, and `cn()`. Wrap shadcn components inside feature components for feature-specific behavior.
    * Never edit files in `src/components/ui/` for a one-off need. Edit them only for a project-wide change, and ask first.

---

## Security

18. **Auth:**
    * Never weaken auth, session, cookie, CSRF, redirect, or role-check logic.
    * UI role checks are for display only. Authorization must be enforced on the server.
    * Never trust user or role data sent from the client.
    * Redirects must be same-origin.

19. **Environment variables:**
    * Server secrets must never use the `NEXT_PUBLIC_` prefix.
    * Browser code may only read `NEXT_PUBLIC_` variables.
    * Never log secrets, tokens, cookies, or credentials.
    * When adding a variable, update the env validation schema and the env documentation.
    * Never commit `.env` files.

---

## Localization: next-intl (if installed)

Applies when `next-intl` is in `package.json`.

20. **Default language:** `messages/en.json` is the default locale and the source of truth for every key and its structure.

21. **Adding keys:** Add every new key to `en.json` first. If other locale files already exist in `messages/`, add the same key at the same path to each of them in the same change, so all files keep an identical structure.

22. **Adding a new language:** Only when the user asks.
    * Create `messages/<locale>.json` (for example `messages/fr.json`).
    * Copy the exact key structure and nesting of `en.json`; translate the values only. Never leave keys missing.
    * Register the locale in the existing next-intl routing and config.

23. **Using translations:**
    * Store translation keys in config and lists (for example `titleKey`), never display strings. Translate at render time with `useTranslations` / `getTranslations`.
    * Never hardcode user-facing text in an area that is already translated.

24. **No partial translation:** Never translate part of a page or feature. A page or feature is moved to translations in one complete pass, only when requested, or left as it is. Mixed-language screens look broken.

25. **Layout:** Translation work changes copy only. Never change layout to fit one language unless asked.

---

## Testing Rules

26. **Tools:** Any test type and test package may be used: unit, component, hook, integration, and E2E (for example Vitest, React Testing Library, MSW, Playwright).
    * Use tools already installed before adding new ones.
    * When adding a test package: install it as a dev dependency with `pnpm add -D`, put its config at the project root, add a script to `package.json`, and follow the structure below.
    * Consistency is mandatory: every test, whatever the tool, must follow rules 27–40.

27. **When to write tests:**
    * Write tests when requested.
    * Every bug fix must include a regression test that fails without the fix. If that is genuinely impossible, say why in the final report.

28. **Structure:**

| Test type | File name | Location |
| --- | --- | --- |
| Unit (pure functions, schemas) | `name.test.ts` | Beside the source file in `src/` |
| Hook | `use-name.test.ts` | Beside the hook |
| Component | `name.test.tsx` | Beside the component |
| Server Action / server logic | `name.test.ts` | Beside the source file in `src/features/` |
| E2E | `flow-name.spec.ts` | `e2e/` |
| Shared setup | `setup.ts` | `test/` |
| Shared helpers (render with providers) | `render.tsx` | `test/utils/` |
| Network mocks (MSW handlers) | `handlers.ts` | `test/mocks/` |
| Test data factories | `name.factory.ts` | `test/factories/` |
| E2E fixtures and auth setup | `auth.setup.ts` | `e2e/fixtures/` |

    * `.test.ts(x)` is only for Vitest; `.spec.ts` is only for Playwright, so runners never pick up each other's files.
    * Never put test files inside `src/app/`. Keep route logic in `src/features/` and test it there.

```text
src/features/orders/
├── components/
│   ├── order-form.tsx
│   └── order-form.test.tsx
├── hooks/
│   ├── use-orders.ts
│   └── use-orders.test.ts
└── utils/
    ├── order-access.ts
    └── order-access.test.ts
```

29. **Imports:** Import `describe`, `it`, `expect`, and `vi` from `vitest` (globals are off). Use `@/` path aliases as in the app.

30. **Style:** Use Arrange → Act → Assert. Name tests `it('should <result> when <condition>')`. Group with `describe('<unit under test>')`.

31. **Boundary cases:** Use `it.each()` for boundary values: below, equal to, and above each important limit, plus empty and invalid input.

32. **Schemas:** Test Zod schemas with `safeParse`, covering one valid input and each rejection rule.

33. **Time:** Pass a fixed `now` to time-dependent functions, or use fake timers. Never rely on the real clock.

34. **Test data:** Build test data with factories from `test/factories/`. Never copy-paste large objects between tests.

35. **Mocking:**
    * Mock the network with MSW handlers in `test/mocks/`. Override a handler inside a single test with `server.use()` for error cases. Never mock `fetch` directly in each test.
    * Mock Next.js APIs (`next/navigation`, `next/headers`) and native browser APIs in one shared place in `test/setup.ts` or `test/mocks/`.
    * Never mock the unit under test.

36. **Component tests:**
    * Render with the shared helper in `test/utils/render.tsx` so providers (theme, intl, query client) match the app.
    * Query by role, label, or text (`getByRole`, `getByLabelText`). Use `data-testid` only when no accessible query works.
    * Use `userEvent`, not `fireEvent`.
    * Assert what the user sees or what is called, never internal state or class names.
    * Cover loading, empty, error, and disabled states.

37. **E2E tests:**
    * Cover critical user flows and anything that needs a real browser (async Server Components, navigation, auth redirects).
    * Use `getByRole`, `getByLabel`, and `getByText`. Never select by CSS class or DOM structure.
    * Log in once in a setup project and reuse `storageState`. Use a test account from environment variables. Never commit credentials or `e2e/.auth/`.
    * Never run E2E against production.

38. **No duplication:** Test each behavior at the lowest level that can prove it. Do not repeat unit-level cases in component or E2E tests.

39. **Isolation:** Every test creates its own data and cleans up after itself. Never depend on test order, shared mutable state, or real third-party services.

40. **Commands:** Use the scripts in `package.json` (for example `pnpm test`, `pnpm test:e2e`). Run one file with `pnpm test <path>`.

---

## Do Not Modify Without Approval

41. Stop and ask before changing: authentication/session logic, authorization/role logic, middleware/proxy, environment variable contracts, CI/CD config, `pnpm-lock.yaml` (except dependencies added by the shadcn CLI or test packages under rule 26), global styles and theme tokens, database schema or migrations, generated files, `.env` files, or large folder structures.

---

## Quality Gate

After every code change, run all of these and report the actual output. This is not optional.

```bash
pnpm exec tsc --noEmit
pnpm lint
pnpm test
pnpm dev
```

**Dev server port:** Never assume a port. Find it before starting or checking the server, in this order:
1. The `dev` script in `package.json`: a `--port <n>` or `-p <n>` flag, or a `PORT=<n>` prefix.
2. A `PORT` variable already set in the shell environment. (Next.js does not read the port from `.env` files.)
3. Next.js default: `3000`.

State the port you used in the final report.

If the change affects a flow covered by an E2E test, also run that E2E test.

**Dev server check:**
* If a dev server is already running on that port, read its recent output instead of starting another.
* Watch for compilation errors, failed Fast Refresh, hydration mismatches, and server exceptions.
* Load each changed route and check the browser console.
* Stop any server you started.

## Final Report

Before finishing, always report:

* what changed, and confirm only intended files changed
* typecheck, lint, test, E2E (if run), and dev server results
* pre-existing failures, labelled as pre-existing
* what could not be run, and why
* any assumptions made

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
