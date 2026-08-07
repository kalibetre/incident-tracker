# Server functions and the test seam

Every piece of server behavior in this app is written as an **operation**: a
plain exported async function that does its own validation, authorization, and
database work. A TanStack Start server function wraps it as transport.

```ts
// src/server/health.ts
export async function checkHealth(): Promise<Health> {
  const db = getDb();
  // ...all the behavior lives here
}

/** Transport wrapper. Holds no behavior of its own. */
export const health = createServerFn({ method: "GET" }).handler(() =>
  checkHealth(),
);
```

Tests call the operation. They never go through HTTP, a browser, or a mock
database — they run against a real, migrated, throwaway SQLite file.

```ts
// tests/health.test.ts
const db = useTestDb();

it("reports ok against the test database", async () => {
  await expect(checkHealth()).resolves.toEqual({ ok: true, userCount: 0 });
});
```

## Why the wrapper is separate

Ideally tests would invoke the `createServerFn` value itself. They can't: the
Start compiler rewrites `.handler(...)` per Vite environment, and in every
environment Vitest can reach, the handler has been replaced by an RPC stub that
only resolves inside a running Start server. Driving that from Vitest would mean
booting the dev server and testing over HTTP, which is the seam the spec
explicitly rules out.

Splitting the operation out gets the intended seam back, with one rule that
makes it honest:

> **The wrapper must contain no logic.** No validation, no auth checks, no
> data munging — only session lookup and a call to the operation. Anything the
> wrapper does, tests cannot see.

## Passing the caller

Operations that depend on who is calling take the caller as an explicit
parameter rather than reading a session themselves. That is what lets a test
call the same operation as a driver and as a manager and assert on the
authorization outcome.

```ts
export async function listIncidents(caller: Caller, filters: IncidentFilters) { ... }

export const listIncidentsFn = createServerFn({ method: "GET" })
  .handler(({ data }) => listIncidents(requireSession(), data));
```

## What to assert on

Assert on what the operation returns, what it throws, and what a *different*
operation reads back afterwards. Never assert on Drizzle query shape or emitted
SQL.

## The test database

`useTestDb()` (in `tests/helpers/test-db.ts`) gives the calling file its own
SQLite file under the OS temp directory, migrates it to the current schema,
points the app's `getDb()` at it, and empties every table before each test. Each
file gets its own database, so files run in parallel safely.
