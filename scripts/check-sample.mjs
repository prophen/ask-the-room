// Writes only to the explicitly verified development sample. Never use on production.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
assert.equal(process.env.CONVEX_DEPLOYMENT, "dev:posh-toucan-669");
assert.equal(
  process.env.VITE_CONVEX_URL,
  "https://posh-toucan-669.convex.cloud",
);
assert.ok(!process.env.CONVEX_DEPLOY_KEY);
const cli = (...args) => {
  const output = execFileSync(
    "npx",
    ["convex", ...args, "--deployment", "posh-toucan-669"],
    { encoding: "utf8" },
  ).trim();
  return output ? JSON.parse(output) : null;
};
const client = new ConvexHttpClient(process.env.VITE_CONVEX_URL, {
  logger: false,
});
const users = cli("data", "users", "--limit", "100", "--format", "json");
const owners = users.filter((u) => u.owner);
assert.equal(
  owners.length,
  1,
  "Inspect existing dev owner; never create/promote one in this smoke",
);
const run = (name, args) => cli("run", name, JSON.stringify(args));
const evidence = async () => {
  const entries = [];
  let cursor = null;
  do {
    const page = await client.query(api.buildLog.list, {
      paginationOpts: { numItems: 50, cursor },
    });
    entries.push(...page.page);
    cursor = page.isDone ? null : page.continueCursor;
  } while (cursor !== null);
  const histories = {};
  for (const entry of entries) {
    const history = [];
    let cursor = null;
    do {
      const page = await client.query(api.buildLog.history, {
        id: entry._id,
        paginationOpts: { numItems: 50, cursor },
      });
      history.push(...page.page);
      cursor = page.isDone ? null : page.continueCursor;
    } while (cursor !== null);
    histories[entry._id] = history;
  }
  return {
    entries,
    histories,
    counts: await client.query(api.buildLog.counts, {}),
  };
};
const beforeEvidence = await evidence();
assert.equal(run("sample:setup", { speakerId: owners[0]._id }), "SAMPLE");
const list = () =>
  client.query(api.questions.list, {
    code: "SAMPLE",
    status: "unanswered",
    paginationOpts: { numItems: 100, cursor: null },
  });
const first = await list();
assert.equal(run("sample:setup", { speakerId: owners[0]._id }), "SAMPLE");
assert.deepEqual(await list(), first);
assert.equal(await client.query(api.sample.get, {}), "SAMPLE");
const question = first.page.find((q) => q.body.startsWith("[Sample question]"));
assert.ok(question);
const identity = `sample_smoke_${crypto.randomUUID()}`;
const visitorId = await client.mutation(api.questions.ask, {
  code: "SAMPLE",
  authorId: identity,
  body: "[Dev smoke visitor fixture] Reset must preserve this visitor question.",
});
await client.mutation(api.questions.toggleVote, {
  code: "SAMPLE",
  questionId: question._id,
  voterId: identity,
});
const voted = await list();
const beforeCount = voted.page.find((q) => q._id === question._id).voteCount;
for (const name of ["sample:setup", "sample:reset"]) {
  await assert.rejects(
    client.mutation(
      name,
      name.endsWith("setup") ? { speakerId: owners[0]._id } : {},
    ),
  );
  assert.deepEqual(await list(), voted);
}
run("sample:reset", {});
run("sample:reset", {});
const after = await list();
assert.ok(after.page.some((q) => q._id === visitorId));
assert.equal(
  after.page.find((q) => q._id === question._id).voteCount,
  beforeCount,
);
// Undo just this smoke's vote, preserving everyone else's votes and the fixture question.
await client.mutation(api.questions.toggleVote, {
  code: "SAMPLE",
  questionId: question._id,
  voterId: identity,
});
assert.deepEqual(await evidence(), beforeEvidence);
assert.deepEqual(
  cli("data", "users", "--limit", "100", "--format", "json"),
  users,
);
const result = {
  target: process.env.CONVEX_DEPLOYMENT,
  at: new Date().toISOString(),
  sample: "SAMPLE",
  setupIdempotent: true,
  internalEndpointsRejectPublicCalls: true,
  resetPreservesVisitorQuestionAndVote: true,
  evidenceEntriesAndHistoryUnchanged: true,
  usersUnchanged: true,
  smokeVoteRemoved: true,
  retainedFixture: "One labeled dev visitor question per smoke run",
  limits:
    "HTTP/CLI dev checks, not production, physical browser or load acceptance",
};
writeFileSync(
  "docs/issue-12-sample-results.json",
  JSON.stringify(result, null, 2) + "\n",
);
console.log(result);
