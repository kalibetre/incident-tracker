import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import {
  getCurrentSessionFn,
  loginFn,
  logoutFn,
  type AuthSession,
} from "~/server/auth";

export const Route = createFileRoute("/login")({
  loader: () => getCurrentSessionFn(),
  component: LoginPage,
});

function LoginPage() {
  const initialSession = Route.useLoaderData();
  const [session, setSession] = useState<AuthSession | null>(initialSession);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setPending(true);

    try {
      const authenticatedUser = await loginFn({ data: { email, password } });
      setSession(authenticatedUser);
      setPassword("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Invalid email or password.",
      );
    } finally {
      setPending(false);
    }
  }

  async function handleLogout() {
    setError(undefined);
    setPending(true);

    try {
      await logoutFn();
      setSession(null);
      setEmail("");
      setPassword("");
    } catch {
      setError("Unable to log out. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const errorMessage = error ? (
    <p className="form-error" role="alert">
      {error}
    </p>
  ) : null;

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="eyebrow">AAI Labs · Fleet operations</p>
        <h1 id="auth-title">Incident Tracker</h1>

        {session ? (
          <div className="signed-in-panel">
            <div className="role-badge">{session.role}</div>
            <h2>Welcome back</h2>
            <p>
              You’re signed in as <strong>{session.email}</strong>.
            </p>
            {errorMessage}
            <button
              className="secondary-button"
              type="button"
              onClick={handleLogout}
              disabled={pending}
            >
              {pending ? "Logging out…" : "Log out"}
            </button>
          </div>
        ) : (
          <>
            <p className="auth-intro">
              Sign in with your driver or manager account to continue.
            </p>
            <form onSubmit={handleLogin} className="login-form">
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoFocus
                />
              </label>
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </label>
              {errorMessage}
              <button className="primary-button" type="submit" disabled={pending}>
                {pending ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </>
        )}
      </section>
      <p className="auth-footer">Transport incident reporting · Internal use</p>
    </main>
  );
}
