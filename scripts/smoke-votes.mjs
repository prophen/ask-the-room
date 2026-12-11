// Requires dev:web on 5175. Writes synthetic questions/votes to verified dev only.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
assert.equal(process.env.CONVEX_DEPLOYMENT, "dev:posh-toucan-669");
const url = process.env.VITE_CONVEX_URL;
assert.equal(url, "https://posh-toucan-669.convex.cloud");
const code = "TGT83H";
const client = new ConvexHttpClient(url);
const stamp = Date.now();
const bodies = [`Issue 6 ranking A ${stamp}`, `Issue 6 ranking B ${stamp}`];
const ids = [];
for (const body of bodies)
  ids.push(
    await client.mutation(api.questions.ask, {
      code,
      body,
      authorId: `smoke-author-${stamp}`,
    }),
  );
const browser = await chromium.launch({ headless: true });
try {
  const pages = [];
  const errors = [];
  for (let i = 0; i < 3; i++) {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`http://127.0.0.1:5175/t/${code}`);
    await page.getByText(bodies[0], { exact: true }).waitFor();
    pages.push(page);
  }
  const row = (page, body) =>
    page
      .locator(".questions li")
      .filter({ has: page.getByText(body, { exact: true }) });
  const order = (page) => page.locator(".question-body").allTextContents();
  for (const page of pages.slice(0, 2))
    assert.ok(
      (await order(page)).indexOf(bodies[1]) <
        (await order(page)).indexOf(bodies[0]),
    );
  for (const [i, page] of pages.entries()) {
    await row(page, bodies[0]).getByRole("button").click();
    for (const view of pages.slice(0, 2))
      await row(view, bodies[0])
        .getByText(`${i + 1} votes`, { exact: true })
        .waitFor();
  }
  for (const page of pages.slice(0, 2))
    assert.ok(
      (await order(page)).indexOf(bodies[0]) <
        (await order(page)).indexOf(bodies[1]),
    );
  const identities = await Promise.all(
    pages.map((page) =>
      page.evaluate(() => localStorage.getItem("ask-the-room:audience-id")),
    ),
  );
  assert.equal(new Set(identities).size, 3);
  const rollback = await pages[0].evaluate(
    async ({ url, code, id, stamp }) => {
      const { probe } = await import("/scripts/vote-client-probe.ts");
      return probe(url, code, id, `rollback-voter-${stamp}`);
    },
    { url, code, id: ids[0], stamp },
  );
  assert.equal(rollback.rejected, true);
  assert.equal(rollback.after, rollback.before);
  assert.ok(rollback.samples.includes(rollback.before + 1));
  assert.deepEqual(errors, []);
  for (const page of pages)
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
  // Separate HTTP clients ensure these aren't serialized by one client's queue.
  const clients = Array.from({ length: 12 }, () => new ConvexHttpClient(url));
  const burst = async (sameIdentity) => {
    const started = performance.now();
    const results = await Promise.allSettled(
      clients.map((c, i) =>
        c.mutation(api.questions.toggleVote, {
          code,
          questionId: ids[1],
          voterId: sameIdentity
            ? `burst-shared-${stamp}`
            : `burst-${stamp}-${i}`,
        }),
      ),
    );
    return {
      concurrency: 12,
      successful: results.filter((r) => r.status === "fulfilled").length,
      failures: results
        .filter((r) => r.status === "rejected")
        .map((r) => String(r.reason)),
      elapsedMs: Math.round(performance.now() - started),
    };
  };
  const distinct = await burst(false);
  const shared = await burst(true);
  assert.equal(distinct.successful, 12);
  assert.equal(shared.successful, 12);
  const q = await client.query(api.questions.list, {
    code,
    status: "unanswered",
    paginationOpts: { numItems: 100, cursor: null },
  });
  assert.equal(q.page.find((q) => q._id === ids[1]).voteCount, 12);
  console.log(
    JSON.stringify(
      {
        questionIds: ids,
        threeDistinctBrowserIdentities: true,
        rankingChangedInTwoViews: true,
        rollback,
        distinct,
        shared,
        finalBurstCount: 12,
        clientRetries: 0,
        serverRetries: "not exposed by HTTP responses",
        pageErrors: errors,
        noOverflowAt375: true,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
