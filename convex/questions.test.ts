/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import schema from "./schema";
import { api } from "./_generated/api";
const modules = import.meta.glob([
  "./**/*.ts",
  "!./components/**",
  "!./**/*.test.ts",
]);
async function setup() {
  const t = convexTest(schema, modules);
  const talkId = await t.run(async (ctx) => {
    const speakerId = await ctx.db.insert("users", { owner: false });
    return await ctx.db.insert("talks", {
      speakerId,
      code: "ABC234",
      title: "Test",
      intakeOpen: true,
      createdAt: 1,
      updatedAt: 1,
    });
  });
  return { t, talkId };
}
const authorId = "test-browser-identity";
const paginationOpts = { numItems: 1, cursor: null };
test("anonymous asking validates body, identity, talk existence and intake atomically", async () => {
  const { t, talkId } = await setup();
  for (const body of ["", " \n ", "x".repeat(281)])
    await expect(
      t.mutation(api.questions.ask, { code: "ABC234", authorId, body }),
    ).rejects.toThrow("1–280");
  for (const code of ["!", "ZZZZZZ"])
    await expect(
      t.mutation(api.questions.ask, { code, authorId, body: "Question?" }),
    ).rejects.toThrow("Talk not found");
  await expect(
    t.mutation(api.questions.ask, {
      code: "ABC234",
      authorId: " ",
      body: "Question?",
    }),
  ).rejects.toThrow("identity");
  const id = await t.mutation(api.questions.ask, {
    code: " abc234 ",
    authorId,
    body: "  Question?  ",
  });
  const row = await t.run((ctx) => ctx.db.get("questions", id));
  expect(row).toMatchObject({
    body: "Question?",
    voteCount: 0,
    status: "unanswered",
    talkId,
    authorId,
  });
  await t.mutation(api.questions.ask, {
    code: "ABC234",
    authorId,
    body: "x".repeat(280),
  });
  await t.run((ctx) => ctx.db.patch("talks", talkId, { intakeOpen: false }));
  await expect(
    t.mutation(api.questions.ask, {
      code: "ABC234",
      authorId,
      body: "Too late",
    }),
  ).rejects.toThrow("closed");
  expect(await t.run((ctx) => ctx.db.query("questions").take(10))).toHaveLength(
    2,
  );
});
test("public pages rank by votes, isolate talks/status, redact identities and reject hidden requests", async () => {
  const { t, talkId } = await setup();
  await t.run(async (ctx) => {
    const original = (await ctx.db.get("talks", talkId))!;
    const other = await ctx.db.insert("talks", {
      speakerId: original.speakerId,
      title: "Other",
      code: "DEF567",
      intakeOpen: true,
      createdAt: 1,
      updatedAt: 1,
    });
    for (const [body, status, voteCount, talk] of [
      ["Low", "unanswered", 1, talkId],
      ["High", "unanswered", 5, talkId],
      ["Answer", "answered", 3, talkId],
      ["Secret", "hidden", 9, talkId],
      ["Other", "unanswered", 8, other],
    ] as const) {
      await ctx.db.insert("questions", {
        talkId: talk,
        body,
        status,
        voteCount,
        authorId,
        createdAt: 1,
        updatedAt: 1,
      });
    }
  });
  const first = await t.query(api.questions.list, {
    code: "abc234",
    status: "unanswered",
    paginationOpts,
  });
  expect(first.page.map((q) => q.body)).toEqual(["High"]);
  expect(Object.keys(first.page[0]).sort()).toEqual([
    "_id",
    "body",
    "status",
    "voteCount",
  ]);
  const next = await t.query(api.questions.list, {
    code: "ABC234",
    status: "unanswered",
    paginationOpts: { ...paginationOpts, cursor: first.continueCursor },
  });
  expect(next.page.map((q) => q.body)).toEqual(["Low"]);
  expect(
    (
      await t.query(api.questions.list, {
        code: "ABC234",
        status: "answered",
        paginationOpts,
      })
    ).page.map((q) => q.body),
  ).toEqual(["Answer"]);
  await expect(
    t.query(api.questions.list, {
      code: "ABC234",
      status: "hidden",
      paginationOpts,
    } as never),
  ).rejects.toThrow();
  expect(
    (
      await t.query(api.questions.list, {
        code: "ZZZZZZ",
        status: "unanswered",
        paginationOpts,
      })
    ).page,
  ).toEqual([]);
});
