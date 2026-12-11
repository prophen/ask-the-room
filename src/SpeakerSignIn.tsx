import { useState } from "react";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
  type SignInWithUsernamePasswordResult,
  type SignUpWithUsernamePasswordResult,
} from "@convex-dev/auth/methods/username-password/react";
import { api } from "../convex/_generated/api";

type AuthError = Extract<
  SignInWithUsernamePasswordResult | SignUpWithUsernamePasswordResult,
  { status: "error" }
>["userError"];
function errorMessage(e: AuthError): string {
  switch (e.error) {
    case "USER_NOT_FOUND":
    case "INVALID_CREDENTIALS":
      return "Incorrect username or password.";
    case "USERNAME_TAKEN":
      return "That username is already taken. Sign in or choose another.";
    case "USERNAME_TOO_SHORT":
      return `Use a username with at least ${e.minimumLength} characters.`;
    case "USERNAME_TOO_LONG":
      return `Use a username with at most ${e.maximumLength} characters.`;
    case "PASSWORD_TOO_SHORT":
      return `Use a password with at least ${e.minimumLength} characters.`;
    case "PASSWORD_TOO_LONG":
      return `Use a password with at most ${e.maximumLength} characters.`;
    case "USERNAME_HAS_SURROUNDING_WHITESPACE":
      return "Remove spaces at the start or end of your username.";
    case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
      return "Remove spaces at the start or end of your password.";
    case "USERNAME_HAS_INVALID_CHARACTERS":
      return "Your username contains characters that aren’t allowed.";
    case "PASSWORD_TOO_COMMON":
      return "Choose a less common password.";
    case "RATE_LIMITED":
      return `Try again in ${Math.ceil(e.retryAfterMs / 1000)} seconds.`;
    case "OTHER_ERROR":
      return "Couldn’t connect. Please try again.";
    default:
      e satisfies never;
      return "Please try again.";
  }
}
export function SpeakerSignIn() {
  const login = useSignInWithUsernamePassword(api.auth);
  const signup = useSignUpWithUsernamePassword(api.auth);
  const [creating, setCreating] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const pending = login.pending || signup.pending;
  return (
    <div className="owner-session speaker-session">
      <h2>{creating ? "Create a speaker account" : "Speaker sign-in"}</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          void (async () => {
            const result = await (creating ? signup.signUp : login.signIn)({
              username,
              password,
            });
            if (result.status === "complete") setPassword("");
            else setError(errorMessage(result.userError));
          })();
        }}
      >
        <label htmlFor="speaker-username">Username</label>
        <input
          id="speaker-username"
          autoComplete="username"
          required
          disabled={pending}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <label htmlFor="speaker-password">Password</label>
        <input
          id="speaker-password"
          type="password"
          autoComplete={creating ? "new-password" : "current-password"}
          required
          disabled={pending}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="action" disabled={pending}>
          {pending ? "Please wait…" : creating ? "Create account" : "Sign in"}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      <button
        className="action"
        disabled={pending}
        onClick={() => {
          setCreating(!creating);
          setError("");
        }}
      >
        {creating
          ? "Already have an account? Sign in"
          : "New speaker? Create an account"}
      </button>
    </div>
  );
}
