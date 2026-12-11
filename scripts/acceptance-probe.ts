// Dev-only acceptance helper loaded explicitly through Vite, never by the app.
// Synthetic account credentials live only in memory. Never grants owner access.
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";
export async function prepare() {
  if (
    import.meta.env.VITE_CONVEX_URL !== "https://posh-toucan-669.convex.cloud"
  )
    throw new Error("Acceptance probe is restricted to posh-toucan-669 dev");
  const client = new ConvexHttpClient(import.meta.env.VITE_CONVEX_URL, {
    logger: false,
  });
  const credentials = {
    username: `acceptance${crypto.randomUUID().replace(/-/g, "")}`,
    password: `${crypto.randomUUID()}${crypto.randomUUID()}`,
  };
  const signup = await client.mutation(
    api.auth.signUpWithUsernamePassword,
    credentials,
  );
  if (signup.status !== "complete") throw new Error("Synthetic signup failed");
  client.setAuth(signup.tokens.accessToken);
  try {
    const viewer = await client.query(api.users.viewer, {});
    if (viewer?.owner !== false) throw new Error("Expected non-owner");
    const code = await client.mutation(api.talks.create, {
      title: "Issue 9 acceptance fixture",
    });
    for (let i = 1; i <= 23; i++)
      await client.mutation(api.questions.ask, {
        code,
        authorId: "acceptance_fixture_browser",
        body: `Acceptance question ${i}`,
      });
    const entries = await client.query(api.buildLog.list, {
      paginationOpts: { numItems: 1, cursor: null },
    });
    let denied = false;
    try {
      await client.mutation(api.buildLog.respond, {
        id: entries.page[0]._id,
        decision: "unresolved",
        note: "Must not be written",
        expectedRevision: entries.page[0].revision ?? 0,
      });
    } catch (error) {
      denied = String(error).includes("Only the owner");
    }
    if (!denied) throw new Error("Non-owner review denial missing");
    // Native setters notify React without returning credentials to the tool transcript.
    for (const [id, value] of Object.entries(credentials)) {
      const input = document.getElementById(id);
      if (!(input instanceof HTMLInputElement))
        throw new Error("Open owner sign-in first");
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )!.set!.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return { code, questions: 23, nonOwnerReviewDenied: denied };
  } finally {
    await client.mutation(api.auth.signOut, {
      refreshToken: signup.tokens.refreshToken,
    });
  }
}
