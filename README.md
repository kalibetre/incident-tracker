# Incident Tracker

Internal incident reporting app for a transport fleet. Drivers submit incident
reports; managers triage them through a status workflow. See spec
[#7](https://github.com/kalibetre/incident-tracker/issues/7).

Stack: TanStack Start (TypeScript, React) + SQLite via Drizzle ORM. Runs
locally; no deployment target.

## Getting started

```sh
npm install
npm run db:seed   # migrates, then creates the driver and manager accounts
npm run dev
```

There is no self-service signup. `db:seed` creates the only accounts:

| Role    | Email                 | Password           |
| ------- | --------------------- | ------------------ |
| Driver  | `driver@example.com`  | `driver-password`  |
| Manager | `manager@example.com` | `manager-password` |

`db:seed` is idempotent — rerun it any time.

## Scripts

| Script                | What it does                                    |
| --------------------- | ----------------------------------------------- |
| `npm run dev`         | Dev server                                      |
| `npm run build`       | Production build into `dist/`                   |
| `npm start`           | Serve the production build                      |
| `npm test`            | Full test suite                                 |
| `npm run typecheck`   | `tsc --noEmit`                                  |
| `npm run db:generate` | Generate a migration from `src/db/schema.ts`    |
| `npm run db:migrate`  | Apply migrations                                |
| `npm run db:seed`     | Migrate, then seed the driver/manager accounts  |

The database file defaults to `data/incident-tracker.db`; override with
`DATABASE_URL`.

Cookie sessions use a development-only secret when running locally. Set
`SESSION_SECRET` to a private value of at least 32 characters in production;
the app refuses to authenticate there without one.

## Layout

```
src/db/          Drizzle schema, connection, migrations, seed data
src/server/      Operations (all request-handling behavior) + their wrappers
src/routes/      File-based routes
tests/           Vitest suites, run against a real throwaway SQLite database
drizzle/         Generated SQL migrations
```

## Writing server behavior

All server behavior goes in an **operation** — a plain async function that
tests call directly. Server functions are logic-free transport wrappers around
them. Read `docs/agents/server-functions.md` before adding one, and
`docs/adr/0001-server-function-test-seam.md` for why.
