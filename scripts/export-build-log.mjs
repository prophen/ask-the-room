import { writeFileSync, readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
const client = new ConvexHttpClient(process.env.VITE_CONVEX_URL);
const entries = [];
let cursor = null;
for (;;) {
  const result = await client.query(api.buildLog.list, {
    paginationOpts: { numItems: 50, cursor },
  });
  entries.push(...result.page);
  if (result.isDone) break;
  cursor = result.continueCursor;
}
const exportedAt = new Date().toISOString();
const histories = {};
const counts = await client.query(api.buildLog.counts, {});
const lines = [
  "# Build log",
  "",
  `Exported ${exportedAt}. Cause classifications are provisional until reviewed by Nikema.`,
  "",
];
for (const row of entries) {
  lines.push(
    `## ${row.feature}`,
    "",
    `- Entry: ${row._id}`,
    `- At: ${new Date(row.at).toISOString()}`,
    `- Phase: ${row.phase}`,
    `- Cause: ${row.cause}`,
    `- Reviewed: ${row.reviewed}`,
    `- Packet revision: ${row.revision ?? 0}`,
    `- Who hit it: ${row.whoHitIt}`,
    `- Docs answered: ${row.docsAnswered}`,
    "",
    `**Task:** ${row.task}`,
    "",
    `**First attempt:** ${row.whatTried}`,
    "",
  );
  if (row.reviewPacket) {
    lines.push(
      "### Review packet",
      "",
      `**What happened:** ${row.reviewPacket.whatHappened}`,
      "",
      "**Evidence:**",
      "",
      ...row.reviewPacket.evidence.map((item) => `- ${item}`),
      "",
      `**Proposed interpretation:** ${row.reviewPacket.interpretation}`,
      "",
      `**What’s uncertain:** ${row.reviewPacket.uncertainty}`,
      "",
      "Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.",
      "",
    );
  }
  if (row.reviewResponse)
    lines.push(
      "### Saved owner response",
      "",
      `Decision: ${row.reviewResponse.decision}`,
      "",
      `Saved: ${new Date(row.reviewResponse.at).toISOString()}`,
      "",
      `Note: ${row.reviewResponse.note || "(none)"}`,
      "",
    );
  let historyCursor = null;
  const history = [];
  do {
    const result = await client.query(api.buildLog.history, {
      id: row._id,
      paginationOpts: { numItems: 50, cursor: historyCursor },
    });
    history.push(...result.page);
    historyCursor = result.isDone ? null : result.continueCursor;
  } while (historyCursor !== null);
  histories[row._id] = history;
  if (history.length) {
    lines.push("### Review history (newest first)", "");
    for (const event of history) {
      lines.push(
        `- ${new Date(event.response.at).toISOString()} — ${event.response.decision}; packet revision ${event.revision}; source: ${event.source}`,
        `  Note: ${event.response.note || "(none)"}`,
      );
      if (event.evidence) lines.push(`  Recovery evidence: ${event.evidence}`);
    }
    lines.push("");
  }
  if (row.error)
    lines.push(
      "**Observed problem:**",
      "",
      ...row.error.split("\n").map((line) => `> ${line}`),
      "",
    );
  lines.push(`**Resolution:** ${row.resolution}`, "");
  if (row.suggestedFix)
    lines.push(`**Suggested fix:** ${row.suggestedFix}`, "");
  if (row.evidence) lines.push(`**Evidence:** ${row.evidence}`, "");
  if (row.timeLostMinutes !== undefined)
    lines.push(
      `**Estimated time lost:** ${row.timeLostMinutes} minutes (rough estimate).`,
      "",
    );
  if (row.docsConsulted.length)
    lines.push(
      "**Docs consulted:**",
      "",
      ...row.docsConsulted.map((url) => `- ${url}`),
      "",
    );
}
// Preserve original inputs and identify changes without treating old hypotheses as current.
const reconciliation = readdirSync("docs/entries")
  .filter((name) => name.endsWith(".json"))
  .sort()
  .map((name) => {
    const original = JSON.parse(readFileSync(`docs/entries/${name}`, "utf8"));
    const matches = entries.filter(
      (row) => row.feature === original.feature && row.task === original.task,
    );
    const current = matches.length === 1 ? matches[0] : null;
    const changes = current
      ? Object.keys(original)
          .filter(
            (key) =>
              JSON.stringify(original[key]) !== JSON.stringify(current[key]),
          )
          .map((field) => ({
            field,
            original: original[field],
            current: current[field] ?? null,
          }))
      : [];
    return {
      source: `docs/entries/${name}`,
      entryId: current?._id ?? null,
      status: current
        ? "matched by feature and task"
        : "unmatched or ambiguous; manual reconciliation required",
      changes,
    };
  });
lines.push(
  "## Original inputs and later corrections",
  "",
  "Original files remain unchanged. The differences below compare recorded inputs with this export; they do not establish the dates or authors of edits. Review history records decisions, not a complete packet-edit audit trail.",
  "",
);
for (const item of reconciliation) {
  lines.push(
    `### ${item.source}`,
    "",
    `Source: [preserved input](${item.source}); live entry: ${item.entryId ?? "unmatched"}. ${item.status}.`,
    "",
  );
  for (const change of item.changes)
    lines.push(
      `**${change.field}** (original → current):`,
      "",
      "```json",
      JSON.stringify(change, null, 2),
      "```",
      "",
    );
  if (!item.changes.length) lines.push("No changed input fields found.", "");
}
for (const counter of counts) {
  const matching = entries.filter((row) => row.cause === counter.cause);
  assert.equal(
    counter.count,
    matching.length,
    `Counter mismatch: ${counter.cause}`,
  );
  assert.equal(
    counter.reviewed,
    matching.filter((row) => row.reviewed).length,
    `Reviewed counter mismatch: ${counter.cause}`,
  );
}
// This is a sequential public export, not an atomic database backup. Recheck the
// complete read before writing so ordinary concurrent edits cause a retry.
const reread = [];
let next = null;
do {
  const page = await client.query(api.buildLog.list, {
    paginationOpts: { numItems: 50, cursor: next },
  });
  reread.push(...page.page);
  next = page.isDone ? null : page.continueCursor;
} while (next !== null);
assert.deepEqual(reread, entries, "Log changed during export; rerun");
for (const row of entries) {
  const again = [];
  let cursor = null;
  do {
    const page = await client.query(api.buildLog.history, {
      id: row._id,
      paginationOpts: { numItems: 50, cursor },
    });
    again.push(...page.page);
    cursor = page.isDone ? null : page.continueCursor;
  } while (cursor !== null);
  assert.deepEqual(
    again,
    histories[row._id],
    "History changed during export; rerun",
  );
}
assert.deepEqual(
  await client.query(api.buildLog.counts, {}),
  counts,
  "Counts changed during export; rerun",
);
const markdown = lines.join("\n");
const snapshot = {
  exportedAt,
  source: process.env.VITE_CONVEX_URL,
  entries,
  histories,
  counts,
  reconciliation,
};
// Heuristic guard only: public notes still need a human privacy review.
for (const text of [markdown, JSON.stringify(snapshot)]) {
  assert.doesNotMatch(
    text,
    /(?:eyJ[A-Za-z0-9_-]+\.){2}[A-Za-z0-9_-]+|(?:sk_live_|sk_test_|ghp_|github_pat_)[A-Za-z0-9_]+|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/,
    "Possible secret in public export",
  );
}
writeFileSync(
  "docs/build-log-snapshot.json",
  JSON.stringify(snapshot, null, 2) + "\n",
);
writeFileSync("BUILD_LOG.md", markdown);
console.log(`Exported ${entries.length} entries to BUILD_LOG.md`);
