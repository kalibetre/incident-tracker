import { eq } from "drizzle-orm";

import { getDb } from "~/db/client";
import { users, type UserRole } from "~/db/schema";

import { verifyPassword } from "./password";

export type AuthSession = {
  userId: number;
  email: string;
  role: UserRole;
};

export type AuthSessionStore = {
  update(data: AuthSession): Promise<unknown>;
  clear(): Promise<unknown>;
};

export type AuthSessionReader = {
  readonly data: Partial<AuthSession> | undefined;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

const INVALID_CREDENTIALS = "Invalid email or password.";
const DUMMY_PASSWORD_HASH =
  "0123456789abcdef0123456789abcdef:" +
  "050e301d679c92320cde47e89442a6f8bfec3bba9c3b292f9ccc88ec39c3bbff" +
  "715c931c9dbbca3258fcf3a74e8cc2ced4cde53c85fdb714bc7f848d420a6ef1";

function parseCredentials(input: unknown): LoginCredentials {
  if (
    typeof input !== "object" ||
    input === null ||
    !("email" in input) ||
    typeof input.email !== "string" ||
    input.email.trim().length === 0 ||
    !("password" in input) ||
    typeof input.password !== "string" ||
    input.password.length === 0
  ) {
    throw new Error(INVALID_CREDENTIALS);
  }

  return { email: input.email.trim().toLowerCase(), password: input.password };
}

/** Authenticates seeded credentials and persists the caller's session. */
export async function login(
  input: unknown,
  session: AuthSessionStore,
): Promise<AuthSession> {
  const credentials = parseCredentials(input);
  const db = getDb();
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      passwordHash: users.passwordHash,
      role: users.role,
    })
    .from(users)
    .where(eq(users.email, credentials.email))
    .limit(1);

  const passwordMatches = verifyPassword(
    credentials.password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );
  if (!user || !passwordMatches) {
    throw new Error(INVALID_CREDENTIALS);
  }

  const authenticatedUser = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };
  await session.update(authenticatedUser);
  return authenticatedUser;
}

/** Ends the caller's session. Safe to call when already logged out. */
export async function logout(
  session: AuthSessionStore,
): Promise<{ success: true }> {
  await session.clear();
  return { success: true };
}

/** Returns the authenticated user carried by the session, if any. */
export async function getCurrentSession(
  session: AuthSessionReader,
): Promise<AuthSession | null> {
  const data = session.data;
  if (
    !data ||
    typeof data.userId !== "number" ||
    typeof data.email !== "string" ||
    (data.role !== "driver" && data.role !== "manager")
  ) {
    return null;
  }

  return { userId: data.userId, email: data.email, role: data.role };
}
