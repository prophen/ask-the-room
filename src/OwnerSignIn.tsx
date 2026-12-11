import { useState } from "react";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { api } from "../convex/_generated/api";
export function OwnerSignIn() {
  const viewer = useQuery(api.users.viewer);
  const { signOut } = useAuthActions();
  const { signIn, pending } = useSignInWithUsernamePassword(api.auth);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  if (viewer === undefined) return <p>Checking sign-in…</p>;
  if (viewer)
    return (
      <div className="owner-session">
        <p>
          {viewer.owner
            ? "You’re signed in as the owner. Review each packet below."
            : "This account does not have owner review access."}
        </p>
        <button
          className="action"
          onClick={() => {
            void signOut().catch(() =>
              setError("Couldn’t sign out. Please try again."),
            );
          }}
        >
          Sign out
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
    );
  return (
    <details className="owner-session">
      <summary>Owner sign-in</summary>
      <p>Sign in to save your review. Everyone can read the log.</p>
      <form
        onSubmit={(event) => {
          void (async () => {
            event.preventDefault();
            setError("");
            try {
              const result = await signIn({ username, password });
              if (result.status === "complete") {
                setPassword("");
                return;
              }
              const e = result.userError;
              switch (e.error) {
                case "USER_NOT_FOUND":
                case "INVALID_CREDENTIALS":
                  setError("Incorrect username or password.");
                  break;
                case "PASSWORD_TOO_SHORT":
                  setError(`Use at least ${e.minimumLength} characters.`);
                  break;
                case "PASSWORD_TOO_LONG":
                  setError(`Use at most ${e.maximumLength} characters.`);
                  break;
                case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
                  setError(
                    "Remove spaces at the start or end of your password.",
                  );
                  break;
                case "RATE_LIMITED":
                  setError(
                    `Try again in ${Math.ceil(e.retryAfterMs / 1000)} seconds.`,
                  );
                  break;
                case "OTHER_ERROR":
                  setError("Sign-in failed. Please try again.");
                  break;
                default:
                  e satisfies never;
              }
            } catch {
              setError("Couldn’t connect. Please try again.");
            }
          })();
        }}
      >
        <label htmlFor="username">Username</label>
        <input
          id="username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          disabled={pending}
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={pending}
        />
        <button className="action" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    </details>
  );
}
