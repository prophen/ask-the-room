// Creates a synthetic non-owner account and talk on the named dev deployment.
// Credentials exist only in memory; all sessions are revoked before exit.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
assert.equal(process.env.CONVEX_DEPLOYMENT, "dev:posh-toucan-669");
assert.equal(
  process.env.VITE_CONVEX_URL,
  "https://posh-toucan-669.convex.cloud",
);
const client = new ConvexHttpClient(process.env.VITE_CONVEX_URL, {
  logger: false,
});
const credentials = {
  username: `smoke${randomBytes(8).toString("hex")}`,
  password: randomBytes(24).toString("base64url"),
};
await assert.rejects(
  client.mutation(api.talks.create, { title: "Anonymous attempt" }),
);
const signup = await client.mutation(
  api.auth.signUpWithUsernamePassword,
  credentials,
);
assert.equal(signup.status, "complete");
client.setAuth(signup.tokens.accessToken);
let code;
try {
  assert.equal((await client.query(api.users.viewer, {})).owner, false);
  code = await client.mutation(api.talks.create, {
    title: "Issue 4 development smoke fixture",
  });
  assert.equal(
    (await client.query(api.talks.getByCode, { code })).isSpeaker,
    true,
  );
  await assert.rejects(client.mutation(api.talks.create, { title: " " }));
} finally {
  await client.mutation(api.auth.signOut, {
    refreshToken: signup.tokens.refreshToken,
  });
}
await assert.rejects(
  client.mutation(api.talks.create, { title: "Revoked attempt" }),
);
client.clearAuth();
const publicTalk = await client.query(api.talks.getByCode, {
  code: ` ${code.toLowerCase()} `,
});
assert.equal(publicTalk.isSpeaker, false);
assert.equal("speakerId" in publicTalk, false);
const signin = await client.mutation(
  api.auth.signInWithUsernamePassword,
  credentials,
);
assert.equal(signin.status, "complete");
client.setAuth(signin.tokens.accessToken);
try {
  assert.equal(
    (await client.query(api.talks.getByCode, { code })).isSpeaker,
    true,
  );
} finally {
  await client.mutation(api.auth.signOut, {
    refreshToken: signin.tokens.refreshToken,
  });
}
console.log(
  `Passed live signup, non-owner role, creation, normalized public lookup, sign-in and revocation checks. Synthetic talk retained: ${code}`,
);
