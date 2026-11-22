# Contributing to MoneyMinder

Thanks for helping improve MoneyMinder. This guide covers the local setup,
checks, and conventions used by the repository.

## Prerequisites

- Node `^22.22.3 || ^24.15.0 || >=26.0.0`
- pnpm `12.18.0` (`corepack enable` will use the version pinned in
  `package.json`)

## Setup

```bash
pnpm install
pnpm start
```

`pnpm install` runs `prepare`, which installs the Lefthook Git hooks. The dev
server is available at `http://localhost:4200`.

The frontend expects the NestJS API. It points at the deployed backend by default;
to use a local backend, change `API_ORIGIN` in `src/app/constants/api.ts` to
`http://localhost:7373`. The backend CORS configuration already allows port 4200.

## Checks before opening a pull request

Run these from the repository root:

```bash
pnpm fmt:check
pnpm lint
pnpm build
```

`pnpm build` is the typecheck and template check for this project; there is no
separate `typecheck` script. The production build also verifies SSR bundling and
prerendering.

### Tests

The test target uses Vitest, but the repository does not yet contain test files
and is missing a DOM environment. `pnpm test` will fail until either `jsdom` or
`happy-dom` is added as a dev dependency. Once tests exist, run a focused file
with:

```bash
pnpm test --watch=false --include src/app/path/file.spec.ts
```

Please include the verification you ran in the pull request description.

## Commit and hook conventions

- Commit messages must follow
  [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`,
  `refactor:`, `docs:`, `test:`, `chore:`, etc.). Commitlint enforces this on
  `commit-msg`.
- Lefthook runs on pre-commit: oxlint on staged JS/TS files and oxfmt on staged
  JS/TS/HTML/JSON/CSS/Markdown files. Formatting fixes are staged automatically.
- Do not commit generated output from `dist/`, `.angular/`, or `.agents/`.

## Code guidelines

- Use standalone Angular components and the existing `@app/*` path alias and
  `index.ts` barrels.
- Keep user-facing copy and notifications in Spanish; keep code identifiers and
  comments in English.
- Put server reads in `ApiCallsService` and writes in `FormSubmitService`. Use the
  `@ngrx/signals` stores in `src/app/store/` for state.
- Stores must stay inert during SSR. Guard browser-only loading with
  `isBrowserPlatform()`; the server has no authenticated session.
- After a ledger mutation, call `LedgerRefreshService.refreshAll()` rather than
  recomputing balances or aggregates in components.
- Handle money as the API's decimal strings and use the helpers in
  `src/app/utils/money.ts`. Use `moneyToNumber()` only for display or charts.
- When adding an authenticated dashboard route, register it in both
  `src/app/dashboard/dashboard.routes.ts` and the `clientRoutes` list in
  `src/app/app.routes.server.ts`.
- Reuse the Tailwind v4 tokens in `src/tokens.css` and the existing theme in
  `tailwind.config.js`; avoid introducing a second palette.
- Keep changes focused. Update `README.md` or `AGENTS.md` when you change
  commands, setup, or architecture in a way future contributors need to know.

## Pull requests

- Describe the user-visible change and the reason for it.
- Include the commands you ran and their results.
- Call out schema, API, authentication, or SSR changes explicitly.
- Link the related issue when one exists.

Questions and bug reports are welcome in the
[issue tracker](https://github.com/callmerosendo/money-minder/issues).
