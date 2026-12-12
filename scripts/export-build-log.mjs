import { writeFileSync } from "node:fs";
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
const lines = [
  "# Build log",
  "",
  `Exported ${new Date().toISOString()}. Cause classifications are provisional until reviewed by Nikema.`,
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
writeFileSync("BUILD_LOG.md", lines.join("\n"));
console.log(`Exported ${entries.length} entries to BUILD_LOG.md`);
