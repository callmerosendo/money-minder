# MoneyMinder

MoneyMinder is a personal-finance dashboard built with Angular 22. It tracks
accounts, income and expenses, transfers, savings goals, reminders, credit and
debit cards, and loans. The application renders on the server, prerenders public
pages, and loads authenticated dashboard routes on the client.

The backend is a separate NestJS API consumed over HTTP. This repository contains
only the Angular frontend.

## Stack

- Angular 22 with standalone components, signals, and zoneless change detection
- `@ngrx/signals` signal stores
- Angular SSR with Express (`server.ts`)
- Tailwind CSS v4, ApexCharts, and Better Auth
- oxlint and oxfmt for linting and formatting
- Vitest via the Angular unit-test builder

## Requirements

- Node `^22.22.3 || ^24.15.0 || >=26.0.0` (required by Angular 22)
- pnpm `12.18.0` (`corepack enable` will pick up the pinned version)

## Getting started

```bash
pnpm install
pnpm start
```

Open `http://localhost:4200/`. The dev server reloads when source files change.

`pnpm install` also runs `lefthook install` and registers the Git hooks.

## Scripts

| Command                       | What it does                                                  |
| ----------------------------- | ------------------------------------------------------------- |
| `pnpm start`                  | Start the development server on port 4200                     |
| `pnpm build`                  | Production build plus SSR bundles in `dist/money-minder`      |
| `pnpm watch`                  | Development build in watch mode                               |
| `pnpm serve:ssr:money-minder` | Serve the built app on port 4000 (or `PORT`)                  |
| `pnpm lint`                   | Run oxlint                                                    |
| `pnpm lint:fix`               | Run oxlint and apply safe fixes                               |
| `pnpm fmt`                    | Format the repository with oxfmt                              |
| `pnpm fmt:check`              | Check formatting without writing files                        |
| `pnpm test`                   | Run unit tests with the Angular Vitest runner                 |
| `pnpm ng`                     | Run Angular CLI commands, e.g. `pnpm ng generate component x` |

## API and authentication

API configuration lives in `src/app/constants/api.ts`. The app currently points
at `https://money-minder-api-mqz9.onrender.com`. To use a locally running
backend, change `API_ORIGIN` to `http://localhost:7373`; the backend CORS
configuration already allows `http://localhost:4200`.

Authentication is handled by Better Auth. The backend session cookie is sent with
credentials, and a bearer token is stored in `localStorage` when the API returns
it through the `set-auth-token` header. The OAuth callback points to
`${window.location.origin}/login`, which must be listed in the backend's
`trustedOrigins`.

## Server-side rendering

Build the app first, then start the Express server:

```bash
pnpm build
pnpm serve:ssr:money-minder
```

The server listens on `PORT` or `4000`. Authenticated dashboard routes are
rendered on the client because the server cannot access the browser session.
Public pages are prerendered. When deploying behind another hostname, add it to
`security.allowedHosts` in `angular.json` or set `NG_ALLOWED_HOSTS` to a
comma-separated list in the server environment.

## Testing

The unit-test target uses the Vitest runner (`angular.json`), not Karma. The
repository does not currently include test files, and `pnpm test` reports a
missing DOM environment. Install `jsdom` or `happy-dom` as a dev dependency
before adding tests.

After that, run a focused test file with:

```bash
pnpm test --watch=false --include src/app/path/file.spec.ts
```

## Project structure

```text
src/app/
  core/          App-wide UI, auth interceptor, notifications
  dashboard/     Authenticated feature pages and shared dashboard UI
  layouts/       Public and dashboard layouts
  services/      HTTP reads/writes, auth session, notifications
  store/         @ngrx/signals stores and ledger refresh
  models/        API request/response and form types
  utils/         Money, platform, and error helpers
  adapters/      API response to view-model mapping
server.ts        Express + AngularNodeAppEngine server
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup checks, commit conventions,
and code guidelines. Agent-specific context lives in [AGENTS.md](./AGENTS.md).
