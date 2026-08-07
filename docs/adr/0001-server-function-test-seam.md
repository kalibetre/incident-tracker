# ADR-0001: Test server behavior at the operation, not the server function

- **Status**: Accepted
- **Date**: 2026-08-07
- **Context ticket**: [#8](https://github.com/kalibetre/incident-tracker/issues/8), spec [#7](https://github.com/kalibetre/incident-tracker/issues/7)

## Context

The spec names TanStack Start server functions as the single test boundary:
tests call `login`, `createIncident`, `listIncidents`, `getIncident`, and
`transitionIncidentStatus` directly, with no browser and no HTTP layer, backed
by a real test SQLite database.

Invoking the `createServerFn(...).handler(...)` value from Vitest does not work.
The Start Vite plugin rewrites `.handler()` per environment. In the `client`
environment the handler becomes a `fetch` to `/_serverFn`; in the `ssr`
environment it becomes `createSsrRpc(...)`, which resolves the real handler
through a manifest that only exists inside a running Start `server`
environment. Vitest's Node pool runs in the `ssr` environment, so the callable
it sees is a stub: calling it directly returns `undefined`, and reaching the
real code would require booting the dev server and going over HTTP — exactly
the layer the spec excludes.

Options considered:

1. Boot the Start server in tests and call server functions over HTTP.
   Rejected: reintroduces the HTTP layer, slow, and makes database reset racy.
2. Mock the database so server functions can run anywhere.
   Rejected: the spec requires a real database.
3. Split each server function into a plain operation plus a logic-free
   transport wrapper, and test the operation.

## Decision

Option 3. Every server behavior is a plain exported async function — an
**operation** — holding all validation, authorization, and data access.
`createServerFn` wrappers contain no logic beyond resolving the session and
delegating. Operations that depend on the caller take it as an explicit
parameter, so tests can call the same operation as a driver and as a manager.

Tests import operations directly and run them against a real SQLite file that
is migrated and emptied between tests (`tests/helpers/test-db.ts`).

## Consequences

- The seam the spec wanted is preserved in substance: in-process calls, real
  database, assertions on return values, thrown errors, and state read back
  through another operation.
- Logic that leaks into a wrapper is invisible to tests. Keeping wrappers
  trivial is a rule reviewers must enforce; see
  `docs/agents/server-functions.md`.
- Session extraction itself is untested at this seam. It is a single shared
  helper used by every wrapper, so it gets covered indirectly once the login
  ticket lands and directly by its own unit test.
