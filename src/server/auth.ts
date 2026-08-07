import { createServerFn } from "@tanstack/react-start";
import { useSession } from "@tanstack/react-start/server";

import {
  getCurrentSession,
  login,
  logout,
  type AuthSession,
  type AuthSessionStore,
} from "./auth.operations";

export type { AuthSession } from "./auth.operations";

function sessionConfig() {
  const production = process.env.NODE_ENV === "production";
  const sessionSecret =
    process.env.SESSION_SECRET ??
    (production ? undefined : "incident-tracker-local-session-secret");

  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters.");
  }

  return {
    password: sessionSecret,
    name: production ? "__Host-incident-tracker" : "incident-tracker",
    maxAge: 60 * 60 * 24 * 7,
    cookie: {
      httpOnly: true,
      secure: production,
      sameSite: "lax" as const,
      path: "/",
    },
  };
}

async function authSession() {
  return useSession<AuthSession>(sessionConfig());
}

function asSessionStore(
  session: Awaited<ReturnType<typeof authSession>>,
): AuthSessionStore {
  return {
    update: async (data) => {
      await session.update(data);
    },
    clear: async () => {
      await session.clear();
    },
  };
}

/** Transport wrapper. All behavior lives in {@link login}. */
export const loginFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    const session = await authSession();
    return login(data, asSessionStore(session));
  });

/** Transport wrapper. All behavior lives in {@link logout}. */
export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
  const session = await authSession();
  return logout(asSessionStore(session));
});

/** Transport wrapper. All behavior lives in {@link getCurrentSession}. */
export const getCurrentSessionFn = createServerFn({ method: "GET" }).handler(
  async () => getCurrentSession(await authSession()),
);
