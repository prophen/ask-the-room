import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { ConvexHttpClient } from "convex/browser";
// A shell override must not redirect privileged CLI calls away from this fixture.
for (const name of [
  "CONVEX_DEPLOYMENT",
  "CONVEX_DEPLOY_KEY",
  "CONVEX_SELF_HOSTED_URL",
  "CONVEX_SELF_HOSTED_ADMIN_KEY",
]) {
  assert.ok(
    !process.env[name],
    `Unset ${name} before running this isolated smoke`,
  );
}
const env = readFileSync(new URL(".env.local", import.meta.url), "utf8");
assert.match(
  env,
  /CONVEX_DEPLOYMENT=anonymous:/,
  "This smoke only runs on its isolated anonymous local deployment",
);
const url = env.match(/CONVEX_URL=(http:\/\/127\.0\.0\.1:\d+)/)?.[1];
assert.ok(url, "Expected loopback URL");
const client = new ConvexHttpClient(url);
const cli = new URL("../../node_modules/convex/bin/main.js", import.meta.url)
  .pathname;
const owner = {
  subject: "reuse-owner",
  issuer: "https://reuse.example",
  tokenIdentifier: "https://reuse.example|reuse-owner",
};
const stranger = {
  subject: "stranger",
  issuer: "https://reuse.example",
  tokenIdentifier: "https://reuse.example|stranger",
};
function run(name, args, identity) {
  const argv = [cli, "run", name, JSON.stringify(args)];
  if (identity) argv.push("--identity", JSON.stringify(identity));
  const output = execFileSync(process.execPath, argv, {
    cwd: new URL(".", import.meta.url),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return output.trim() ? JSON.parse(output) : null;
}
async function allPages(name, args = {}, numItems = 1) {
  const rows = [];
  let cursor = null;
  let pages = 0;
  do {
    const page = await client.query(name, {
      ...args,
      paginationOpts: { numItems, cursor },
    });
    rows.push(...page.page);
    cursor = page.isDone ? null : page.continueCursor;
    assert.ok(++pages < 100, "Unexpected pagination loop");
  } while (cursor !== null);
  return { rows, pages };
}
assert.ok(
  (await client.query("log:counts", {})).every((row) => row.count === 0),
  "Use a fresh local fixture before running the smoke",
);
const results = [];
function check(name) {
  results.push(name);
  console.log(`PASS ${name}`);
}
const packet = {
  whatHappened: "Synthetic reuse fixture",
  evidence: ["Local backend smoke"],
  interpretation: "Test only",
  uncertainty: "Does not test real sign-in",
};
const input = {
  phase: "tests",
  feature: "Synthetic portability test",
  whoHitIt: "agent",
  task: "Verify independent host",
  whatTried: "Copied component",
  docsConsulted: [],
  docsAnswered: "did-not-look",
  cause: "other",
  resolution: "Synthetic",
  reviewPacket: packet,
};
await assert.rejects(client.mutation("log:add", input), /Only the owner/);
assert.throws(() => run("log:add", input, stranger), /Only the owner/);
check("anonymous and non-owner add rejected");
run("log:provision", { tokenIdentifier: owner.tokenIdentifier });
const id = run("log:add", input, owner);
assert.equal(typeof id, "string");
run(
  "log:add",
  { ...input, feature: "Second synthetic record", cause: "docs-gap" },
  owner,
);
const listed = await allPages("log:list");
assert.ok(listed.pages >= 2);
assert.equal(listed.rows.length, 2);
assert.equal(new Set(listed.rows.map((row) => row._id)).size, 2);
const filtered = await client.query("log:list", {
  cause: "other",
  paginationOpts: { numItems: 10, cursor: null },
});
assert.equal(filtered.page[0]._id, id);
assert.equal(filtered.page[0].reviewed, false);
check(
  "add returns string ID; public pagination and cause filter cross component boundary",
);
const counts = () => client.query("log:counts", {});
const count = async (cause) => (await counts()).find((x) => x.cause === cause);
assert.deepEqual(await count("other"), {
  cause: "other",
  count: 1,
  reviewed: 0,
});
const response = {
  id,
  decision: "clear-and-fair",
  note: "Synthetic approval only",
  expectedRevision: 0,
};
await assert.rejects(
  client.mutation("log:respond", response),
  /Only the owner/,
);
assert.throws(() => run("log:respond", response, stranger), /Only the owner/);
check("anonymous and non-owner review rejected");
for (const decision of [
  "explain-more",
  "clear-and-fair",
  "unresolved",
  "clear-and-fair",
]) {
  run(
    "log:respond",
    { ...response, decision, note: `Synthetic ${decision}` },
    owner,
  );
  assert.equal(
    (await count("other")).reviewed,
    decision === "clear-and-fair" ? 1 : 0,
  );
}
check("all three decisions update reviewed counters without double counting");
const pagedHistory = await allPages("log:history", { id }, 2);
const history = pagedHistory.rows;
assert.ok(pagedHistory.pages >= 2);
assert.deepEqual(
  history.map((x) => x.response.decision),
  ["clear-and-fair", "unresolved", "clear-and-fair", "explain-more"],
);
assert.ok(
  history.every(
    (x) =>
      x.revision === 0 &&
      x.source === "submitted" &&
      x.response.note.startsWith("Synthetic "),
  ),
);
check("history paginates all decisions and notes with packet revisions");
run(
  "log:correct",
  {
    id,
    cause: "docs-unclear",
    reviewPacket: { ...packet, uncertainty: "Corrected synthetic uncertainty" },
  },
  owner,
);
assert.deepEqual(await count("other"), {
  cause: "other",
  count: 0,
  reviewed: 0,
});
assert.deepEqual(await count("docs-unclear"), {
  cause: "docs-unclear",
  count: 1,
  reviewed: 0,
});
assert.throws(() => run("log:respond", response, owner), /packet changed/);
assert.throws(
  () =>
    run(
      "log:respond",
      { ...response, expectedRevision: 1, note: "x".repeat(2001) },
      owner,
    ),
  /2,000/,
);
run("log:respond", { ...response, expectedRevision: 1 }, owner);
run("log:resolve", { id, resolution: "Synthetic validated resolution" }, owner);
const current = (
  await client.query("log:list", {
    cause: "docs-unclear",
    paginationOpts: { numItems: 10, cursor: null },
  })
).page[0];
assert.equal(current.revision, 2);
assert.equal(current.reviewed, false);
assert.equal(current.reviewResponse, undefined);
assert.equal((await count("docs-unclear")).reviewed, 0);
const after = await client.query("log:history", {
  id,
  paginationOpts: { numItems: 10, cursor: null },
});
assert.deepEqual(after.page.slice(1), history);
assert.equal(after.page[0].revision, 1);
check(
  "correction moves counters, stale/long reviews reject, resolution invalidates approval and preserves history",
);
await assert.rejects(
  client.mutation("components/buildLog/entries:add", input),
  /Could not find public function/,
);
await assert.rejects(
  client.mutation("log:provision", {
    tokenIdentifier: stranger.tokenIdentifier,
  }),
  /Could not find public function|internal/,
);
check(
  "component mutation and internal owner provisioning are inaccessible to public HTTP",
);
writeFileSync(
  new URL("../../docs/issue-10-reuse-results.json", import.meta.url),
  JSON.stringify(
    {
      at: new Date().toISOString(),
      runtime: "real anonymous local Convex backend",
      convex: "1.51.2",
      identity:
        "administrator-simulated CLI identities; no JWT or browser sign-in",
      checks: results,
      finalCounts: await counts(),
      syntheticEntries: 2,
      historyEvents: after.page.length,
    },
    null,
    2,
  ) + "\n",
);
