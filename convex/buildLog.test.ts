/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, expect, test, vi } from "vitest";
afterEach(() => vi.unstubAllEnvs());
import schema from "./schema";
import componentSchema from "./components/buildLog/schema";
import { api, components, internal } from "./_generated/api";
import { api as componentApi } from "./components/buildLog/_generated/api";
const modules = import.meta.glob([
  "./**/*.ts",
  "!./components/**",
  "!./**/*.test.ts",
]);
const componentModules = import.meta.glob("./components/buildLog/**/*.ts");
function setup() {
  const t = convexTest(schema, modules);
  t.registerComponent("buildLog", componentSchema, componentModules);
  return t;
}
const entry = {
  phase: "setup" as const,
  feature: "Test fixture",
  whoHitIt: "agent" as const,
  task: "Exercise the component boundary",
  whatTried: "Test input",
  docsConsulted: [],
  docsAnswered: "did-not-look" as const,
  cause: "other" as const,
  resolution: "Test resolution",
};
test("host queries paginate component entries and filter causes without losing records", async () => {
  const t = setup();
  const ids = [];
  for (let i = 0; i < 4; i++)
    ids.push(
      await t.mutation(components.buildLog.entries.add, {
        ...entry,
        task: `Task ${i}`,
        cause: i === 3 ? "docs-gap" : "other",
      }),
    );
  const first = await t.query(api.buildLog.list, {
    paginationOpts: { numItems: 2, cursor: null },
  });
  const second = await t.query(api.buildLog.list, {
    paginationOpts: { numItems: 2, cursor: first.continueCursor },
  });
  expect(
    new Set([...first.page, ...second.page].map((row) => row._id)),
  ).toEqual(new Set(ids));
  expect(first.isDone).toBe(false);
  expect(second.isDone).toBe(true);
  expect(first.page.every((row) => !row.reviewed)).toBe(true);
  const filtered = await t.query(api.buildLog.list, {
    cause: "docs-gap",
    paginationOpts: { numItems: 10, cursor: null },
  });
  expect(filtered.page.map((row) => row._id)).toEqual([ids[3]]);
  const counts = await t.query(api.buildLog.counts, {});
  expect(counts.find((row) => row.cause === "other")?.count).toBe(3);
  expect(counts.find((row) => row.cause === "docs-gap")?.count).toBe(1);
});
test("changing a reviewed resolution resets review without changing cause counts", async () => {
  const t = setup();
  const id = await t.mutation(components.buildLog.entries.add, entry);
  await t.mutation(components.buildLog.entries.markReviewed, {
    id,
    reviewed: true,
  });
  await t.mutation(components.buildLog.entries.resolve, {
    id,
    resolution: "Updated evidence",
  });
  const result = await t.query(api.buildLog.list, {
    paginationOpts: { numItems: 10, cursor: null },
  });
  expect(result.page[0].reviewed).toBe(false);
  expect(result.page[0].resolution).toBe("Updated evidence");
  expect(
    (await t.query(api.buildLog.counts, {})).find(
      (row) => row.cause === "other",
    )?.count,
  ).toBe(1);
});
test("rejecting an invalid time estimate leaves entries and counters untouched", async () => {
  const t = setup();
  await expect(
    t.mutation(components.buildLog.entries.add, {
      ...entry,
      timeLostMinutes: -1,
    }),
  ).rejects.toThrow("nonnegative finite");
  expect(
    (await t.query(api.buildLog.counts, {})).every((row) => row.count === 0),
  ).toBe(true);
});
test("reviewed counts follow review changes without double counting", async () => {
  const t = setup();
  const { add, markReviewed, resolve } = components.buildLog.entries;
  const other = async () =>
    (await t.query(api.buildLog.counts, {})).find(
      (row) => row.cause === "other",
    );
  const first = await t.mutation(add, entry);
  const second = await t.mutation(add, entry);
  const elsewhere = await t.mutation(add, { ...entry, cause: "docs-gap" });
  expect(await other()).toEqual({ cause: "other", count: 2, reviewed: 0 });

  await t.mutation(markReviewed, { id: first, reviewed: true });
  await t.mutation(markReviewed, { id: first, reviewed: true });
  await t.mutation(markReviewed, { id: elsewhere, reviewed: true });
  expect(await other()).toEqual({ cause: "other", count: 2, reviewed: 1 });

  await t.mutation(markReviewed, { id: second, reviewed: true });
  await t.mutation(markReviewed, { id: second, reviewed: false });
  await t.mutation(resolve, { id: second, resolution: "Never reviewed" });
  expect((await other())?.reviewed).toBe(1);

  await t.mutation(resolve, { id: first, resolution: "Changed since review" });
  expect(await other()).toEqual({ cause: "other", count: 2, reviewed: 0 });
});
test("counters written before reviewed counts existed start from zero", async () => {
  const t = convexTest(componentSchema, componentModules);
  const id = await t.run(async (ctx) => {
    await ctx.db.insert("causeCounts", { cause: "other", count: 1 });
    return await ctx.db.insert("entries", { ...entry, at: 1, reviewed: false });
  });
  const reviewed = async () =>
    (await t.query(componentApi.entries.counts, {})).find(
      (row) => row.cause === "other",
    )?.reviewed;
  expect(await reviewed()).toBe(0);
  await t.mutation(componentApi.entries.markReviewed, { id, reviewed: true });
  expect(await reviewed()).toBe(1);
});

test("review packet corrections move counters atomically and invalidate review", async () => {
  const t = setup();
  const id = await t.mutation(components.buildLog.entries.add, {
    ...entry,
    cause: "agent-ignored-docs",
  });
  await t.mutation(components.buildLog.entries.markReviewed, {
    id,
    reviewed: true,
  });
  const packet = {
    whatHappened: "Lint rejected an accepted deployment.",
    evidence: ["Lint output"],
    interpretation: "The cause is not established.",
    uncertainty: "No evidence of ignoring an instruction.",
  };
  await t.mutation(components.buildLog.entries.updateReviewPacket, {
    id,
    cause: "other",
    reviewPacket: packet,
  });
  await t.mutation(components.buildLog.entries.updateReviewPacket, {
    id,
    cause: "other",
    reviewPacket: packet,
  });
  const counts = await t.query(api.buildLog.counts, {});
  expect(counts.find((row) => row.cause === "agent-ignored-docs")).toEqual({
    cause: "agent-ignored-docs",
    count: 0,
    reviewed: 0,
  });
  expect(counts.find((row) => row.cause === "other")).toEqual({
    cause: "other",
    count: 1,
    reviewed: 0,
  });
  const result = await t.query(api.buildLog.list, {
    paginationOpts: { cursor: null, numItems: 10 },
  });
  expect(result.page[0].reviewPacket).toEqual(packet);
  expect(result.page[0].reviewed).toBe(false);
  await t.mutation(components.buildLog.entries.markReviewed, {
    id,
    reviewed: true,
  });
  await t.mutation(components.buildLog.entries.updateReviewPacket, {
    id,
    reviewPacket: { ...packet, uncertainty: "Revised uncertainty" },
  });
  expect(
    (await t.query(api.buildLog.counts, {})).find(
      (row) => row.cause === "other",
    )?.reviewed,
  ).toBe(0);
});

test("only the assigned owner can save decisions; stale packets and signed-out sessions are rejected", async () => {
  vi.stubEnv("CONVEX_CLOUD_URL", "https://test.convex.cloud");
  const { registerCore, sessionIdentity } =
    await import("@convex-dev/auth/test");
  const t = setup();
  registerCore(t);
  const packet = {
    whatHappened: "Observed",
    evidence: ["Test evidence"],
    interpretation: "Provisional",
    uncertainty: "Not settled",
  };
  const id = await t.mutation(components.buildLog.entries.add, {
    ...entry,
    reviewPacket: packet,
  });
  const args = {
    id,
    decision: "clear-and-fair" as const,
    note: "Fair description",
    expectedRevision: 0,
  };
  await expect(t.mutation(api.buildLog.respond, args)).rejects.toThrow(
    "Only the owner",
  );
  const userId = await t.mutation(internal.users.createUser, {
    method: { name: "usernamePassword", profile: {} },
  });
  // Seed a real auth-core session in the isolated test database. Password hashing
  // is checked on the deployed backend; Node cannot load its WASM directly.
  const tokens = await t.mutation(
    components.auth.public._internal_dangerous_signIn,
    {
      userId,
      claims: { method: "usernamePassword", profile: {} },
      componentPath: "authPassword",
      accessTokenTtlSeconds: 60,
      refreshInactivityTimeoutSeconds: 3600,
      sessionMaxLifetimeSeconds: 3600,
    },
  );
  const signedIn = t.withIdentity(sessionIdentity(tokens));
  const viewer = await signedIn.query(api.users.viewer, {});
  expect(viewer?.owner).toBe(false);
  await expect(signedIn.mutation(api.buildLog.respond, args)).rejects.toThrow(
    "Only the owner",
  );
  await t.mutation(internal.users.setOwner, { id: viewer!.id, owner: true });
  await signedIn.mutation(api.buildLog.respond, args);
  let page = await t.query(api.buildLog.list, {
    paginationOpts: { numItems: 10, cursor: null },
  });
  expect(page.page[0].reviewed).toBe(true);
  expect(page.page[0].reviewResponse?.note).toBe("Fair description");
  await signedIn.mutation(api.buildLog.respond, {
    ...args,
    decision: "explain-more",
    note: "Explain the test",
  });
  page = await t.query(api.buildLog.list, {
    paginationOpts: { numItems: 10, cursor: null },
  });
  expect(page.page[0].reviewed).toBe(false);
  expect(page.page[0].reviewResponse?.decision).toBe("explain-more");
  expect(page.page[0].reviewResponse?.note).toBe("Explain the test");
  await signedIn.mutation(api.buildLog.respond, {
    ...args,
    decision: "unresolved",
    note: "Leave this open",
  });
  page = await t.query(api.buildLog.list, {
    paginationOpts: { numItems: 10, cursor: null },
  });
  expect(page.page[0].reviewed).toBe(false);
  expect(page.page[0].reviewResponse).toMatchObject({
    decision: "unresolved",
    note: "Leave this open",
  });
  await t.mutation(components.buildLog.entries.updateReviewPacket, {
    id,
    reviewPacket: packet,
  });
  await expect(signedIn.mutation(api.buildLog.respond, args)).rejects.toThrow(
    "packet changed",
  );
  await expect(
    signedIn.mutation(api.buildLog.respond, {
      ...args,
      expectedRevision: 1,
      note: "a".repeat(2001),
    }),
  ).rejects.toThrow("2,000");
  await signedIn.mutation(api.auth.signOut, {
    refreshToken: tokens.refreshToken,
  });
  await expect(
    signedIn.mutation(api.buildLog.respond, { ...args, expectedRevision: 1 }),
  ).rejects.toThrow("Only the owner");
});

test("response history survives new decisions and packet changes, with stable pagination", async () => {
  const t = setup();
  const id = await t.mutation(components.buildLog.entries.add, {
    ...entry,
    reviewPacket: {
      whatHappened: "Fixture",
      evidence: [],
      interpretation: "Test",
      uncertainty: "Synthetic",
    },
  });
  for (const decision of [
    "explain-more",
    "clear-and-fair",
    "unresolved",
  ] as const) {
    await t.mutation(components.buildLog.entries.respond, {
      id,
      decision,
      note: `Note for ${decision}`,
      expectedRevision: 0,
    });
  }
  const first = await t.query(api.buildLog.history, {
    id,
    paginationOpts: { numItems: 2, cursor: null },
  });
  const second = await t.query(api.buildLog.history, {
    id,
    paginationOpts: { numItems: 2, cursor: first.continueCursor },
  });
  expect(first.isDone).toBe(false);
  expect(second.isDone).toBe(true);
  const events = [...first.page, ...second.page];
  expect(events.map((e) => e.response.decision)).toEqual([
    "unresolved",
    "clear-and-fair",
    "explain-more",
  ]);
  expect(events.map((e) => e.response.note)).toEqual([
    "Note for unresolved",
    "Note for clear-and-fair",
    "Note for explain-more",
  ]);
  expect(
    events.every((e) => e.revision === 0 && e.source === "submitted"),
  ).toBe(true);
  await t.mutation(components.buildLog.entries.resolve, {
    id,
    resolution: "New evidence",
  });
  await expect(
    t.mutation(components.buildLog.entries.respond, {
      id,
      decision: "clear-and-fair",
      note: "Stale",
      expectedRevision: 0,
    }),
  ).rejects.toThrow("packet changed");
  const after = await t.query(api.buildLog.history, {
    id,
    paginationOpts: { numItems: 10, cursor: null },
  });
  expect(after.page).toEqual(events);
  const current = (
    await t.query(api.buildLog.list, {
      paginationOpts: { numItems: 10, cursor: null },
    })
  ).page[0];
  expect(current.reviewResponse).toBeUndefined();
  expect(current.reviewed).toBe(false);
  expect(current.revision).toBe(1);
});

test("legacy and recovered responses are preserved idempotently without changing current approval", async () => {
  const t = convexTest(componentSchema, componentModules);
  const response = {
    decision: "clear-and-fair" as const,
    note: "Current note",
    at: 200,
  };
  const id = await t.run(async (ctx) => {
    await ctx.db.insert("causeCounts", {
      cause: "other",
      count: 1,
      reviewed: 1,
    });
    return ctx.db.insert("entries", {
      ...entry,
      at: 1,
      reviewed: true,
      revision: 2,
      reviewResponse: response,
    });
  });
  await t.mutation(componentApi.reviewHistory.preserveCurrent, { id });
  await t.mutation(componentApi.reviewHistory.preserveCurrent, { id });
  const recovered = {
    id,
    revision: 2,
    response: {
      decision: "explain-more" as const,
      note: "Earlier question",
      at: 100,
    },
    evidence: "Captured query output",
    recoveryKey: "test-observation",
  };
  await t.mutation(componentApi.reviewHistory.recover, recovered);
  await t.mutation(componentApi.reviewHistory.recover, recovered);
  await expect(
    t.mutation(componentApi.reviewHistory.recover, {
      ...recovered,
      evidence: "Different",
    }),
  ).rejects.toThrow("different evidence");
  const history = await t.query(componentApi.reviewHistory.list, {
    id,
    paginationOpts: { numItems: 10, cursor: null },
  });
  expect(history.page.map((e) => e.source)).toEqual([
    "existing-response",
    "recovered",
  ]);
  expect(history.page.map((e) => e.response.at)).toEqual([200, 100]);
  const current = await t.run((ctx) => ctx.db.get("entries", id));
  expect(current?.reviewResponse).toEqual(response);
  expect(current?.reviewed).toBe(true);
  expect(current?.revision).toBe(2);
  expect(
    (await t.query(componentApi.entries.counts, {})).find(
      (x) => x.cause === "other",
    )?.reviewed,
  ).toBe(1);
  await t.mutation(componentApi.entries.updateReviewPacket, {
    id,
    reviewPacket: {
      whatHappened: "Changed",
      evidence: [],
      interpretation: "Test",
      uncertainty: "Synthetic",
    },
  });
  expect(
    (
      await t.query(componentApi.reviewHistory.list, {
        id,
        paginationOpts: { numItems: 10, cursor: null },
      })
    ).page,
  ).toEqual(history.page);
});
