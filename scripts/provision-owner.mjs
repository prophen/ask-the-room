// Usage: node --env-file=.env.local scripts/provision-owner.mjs USERNAME_FILE PASSWORD_FILE DEPLOYMENT
// Production requires prior explicit approval; files must belong to the known owner.
// Files come from T3's private credential card. Never pass passwords as CLI values.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
const deployment = process.argv[4];
if (!["posh-toucan-669", "beaming-pika-848"].includes(deployment))
  throw new Error("Specify the verified dev or production deployment name.");
if (process.env.CONVEX_DEPLOY_KEY)
  throw new Error(
    "Use the administrator CLI login, without CONVEX_DEPLOY_KEY.",
  );
if (process.env.VITE_CONVEX_URL !== `https://${deployment}.convex.cloud`)
  throw new Error(
    "HTTP URL does not match the explicit owner-provisioning target.",
  );
if (
  deployment === "beaming-pika-848" &&
  process.env.APPROVED_OWNER_TARGET !== deployment
)
  throw new Error(
    "Production owner provisioning requires explicit session approval.",
  );
const client = new ConvexHttpClient(process.env.VITE_CONVEX_URL, {
  logger: false,
});
async function main() {
  const username = readFileSync(process.argv[2], "utf8").trim();
  const password = readFileSync(process.argv[3], "utf8");
  const created = await client.mutation(api.auth.signUpWithUsernamePassword, {
    username,
    password,
  });
  if (created.status !== "complete") {
    console.error(
      `Account not created: ${created.userError.error}. No owner role was assigned.`,
    );
    process.exitCode = 1;
    return;
  }
  client.setAuth(created.tokens.accessToken);
  try {
    execFileSync(
      "npx",
      [
        "convex",
        "run",
        "--deployment",
        deployment,
        "users:setOwner",
        JSON.stringify({ id: created.tokens.userId, owner: true }),
      ],
      { stdio: "pipe" },
    );
    const viewer = await client.query(api.users.viewer, {});
    if (!viewer?.owner) throw new Error("Owner setup failed");
  } finally {
    await client.mutation(api.auth.signOut, {
      refreshToken: created.tokens.refreshToken,
    });
    client.clearAuth();
  }
  const signedIn = await client.mutation(api.auth.signInWithUsernamePassword, {
    username,
    password,
  });
  if (signedIn.status !== "complete")
    throw new Error("Sign-in verification failed");
  client.setAuth(signedIn.tokens.accessToken);
  try {
    if (!(await client.query(api.users.viewer, {}))?.owner)
      throw new Error("Role verification failed");
  } finally {
    await client.mutation(api.auth.signOut, {
      refreshToken: signedIn.tokens.refreshToken,
    });
  }
  if ((await client.query(api.users.viewer, {})) !== null)
    throw new Error("Sign-out verification failed");
  console.log(
    "Owner account created. Deployed sign-up, sign-in, owner lookup, and session revocation verified. Sign in on /build-log using your chosen credentials.",
  );
}
main().catch(() => {
  console.error(
    "Owner setup did not finish. Credentials and session tokens have been withheld. Check the account state before retrying.",
  );
  process.exitCode = 1;
});
