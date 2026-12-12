// Read-only public reads plus expected-denied anonymous write checks.
// Never approves a finding; requires denial before any record lookup.
import assert from "node:assert/strict";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
const url = process.env.VITE_CONVEX_URL;
assert.ok(
  [
    "https://posh-toucan-669.convex.cloud",
    "https://beaming-pika-848.convex.cloud",
  ].includes(url),
);
const client = new ConvexHttpClient(url, { logger: false });
const page = await client.query(api.buildLog.list, {
  paginationOpts: { numItems: 1, cursor: null },
});
assert.ok(page.page.length > 0, "Public production log must contain evidence");
assert.equal(await client.query(api.users.viewer, {}), null);
await assert.rejects(
  client.mutation(api.buildLog.respond, {
    id: "release-check-nonexistent",
    decision: "unresolved",
    note: "",
    expectedRevision: 0,
  }),
  /Only the owner/,
);
await assert.rejects(
  client.mutation("users:setOwner", {
    id: "release-check-nonexistent",
    owner: true,
  }),
  /internal|public|not found/i,
);
console.log(
  "Public log read succeeds; anonymous review and internal role endpoint reject access.",
);
