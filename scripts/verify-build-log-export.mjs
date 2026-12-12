import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
const snapshot = JSON.parse(
  readFileSync("docs/build-log-snapshot.json", "utf8"),
);
const markdown = readFileSync("BUILD_LOG.md", "utf8");
const client = new ConvexHttpClient(process.env.VITE_CONVEX_URL);
assert.equal(snapshot.source, process.env.VITE_CONVEX_URL);
async function pages(fn, args = {}) {
  const result = [];
  let cursor = null;
  do {
    const page = await client.query(fn, {
      ...args,
      paginationOpts: { numItems: 50, cursor },
    });
    result.push(...page.page);
    cursor = page.isDone ? null : page.continueCursor;
  } while (cursor !== null);
  return result;
}
assert.deepEqual(await pages(api.buildLog.list), snapshot.entries);
assert.deepEqual(await client.query(api.buildLog.counts, {}), snapshot.counts);
for (const row of snapshot.entries) {
  assert.ok(markdown.includes(`- Entry: ${row._id}`));
  assert.ok(markdown.includes(`- Packet revision: ${row.revision ?? 0}`));
  for (const value of Object.values(row.reviewPacket ?? {}).flat())
    assert.ok(markdown.includes(value), `Missing packet text: ${row._id}`);
  if (row.reviewResponse) {
    assert.ok(markdown.includes(`Decision: ${row.reviewResponse.decision}`));
    assert.ok(
      markdown.includes(`Note: ${row.reviewResponse.note || "(none)"}`),
    );
  }
  const history = await pages(api.buildLog.history, { id: row._id });
  assert.deepEqual(history, snapshot.histories[row._id]);
  for (const event of history) {
    assert.ok(
      markdown.includes(
        `${event.response.decision}; packet revision ${event.revision}; source: ${event.source}`,
      ),
    );
    assert.ok(markdown.includes(`Note: ${event.response.note || "(none)"}`));
    if (event.evidence) assert.ok(markdown.includes(event.evidence));
  }
}
for (const item of snapshot.reconciliation) {
  assert.ok(item.entryId, `Unmatched original: ${item.source}`);
  const original = JSON.parse(readFileSync(item.source, "utf8"));
  for (const change of item.changes) {
    assert.deepEqual(change.original, original[change.field]);
    assert.ok(markdown.includes(JSON.stringify(change, null, 2)));
  }
}
console.log(
  JSON.stringify(
    {
      entries: snapshot.entries.length,
      reviewed: snapshot.entries.filter((x) => x.reviewed).length,
      explainMore: snapshot.entries.filter(
        (x) => x.reviewResponse?.decision === "explain-more",
      ).length,
      historyEvents: Object.values(snapshot.histories).flat().length,
      reconciledInputs: snapshot.reconciliation.length,
      liveMatches: true,
    },
    null,
    2,
  ),
);
