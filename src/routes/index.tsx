import { createFileRoute } from "@tanstack/react-router";

import { health } from "~/server/health";

export const Route = createFileRoute("/")({
  loader: () => health(),
  component: Home,
});

function Home() {
  const { ok, userCount } = Route.useLoaderData();

  return (
    <main>
      <h1>AAI Labs Incident Tracker</h1>
      <p>
        Scaffold is up. Server functions: {ok ? "ok" : "failing"}. Seeded users:{" "}
        {userCount}.
      </p>
    </main>
  );
}
