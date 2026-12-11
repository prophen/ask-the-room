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
    "_creationTime",
    "_id",
    "body",
    "hasVoted",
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

test("vote toggles are atomic, unique per browser and preserve counts across repeated and parallel requests", async () => {
  const { t } = await setup();
  const questionId = await t.mutation(api.questions.ask, {
    code: "ABC234",
    authorId,
    body: "Vote?",
  });
  const toggle = (voterId: string) =>
    t.mutation(api.questions.toggleVote, {
      code: " abc234 ",
      questionId,
      voterId,
    });
  const check = async (count: number) => {
    const rows = await t.run((ctx) =>
      ctx.db
        .query("votes")
        .withIndex("by_question_and_voter", (q) =>
          q.eq("questionId", questionId),
        )
        .take(100),
    );
    const question = await t.run((ctx) => ctx.db.get("questions", questionId));
    expect(rows).toHaveLength(count);
    expect(new Set(rows.map((v) => v.voterId)).size).toBe(count);
    expect(question?.voteCount).toBe(count);
  };
  for (let i = 0; i < 6; i++) {
    await toggle(authorId);
    await check((i + 1) % 2);
  }
  await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      toggle(`parallel-voter-${i.toString().padStart(3, "0")}`),
    ),
  );
  await check(10);
  await Promise.all(Array.from({ length: 6 }, () => toggle(authorId)));
  await check(10);
  const page = await t.query(api.questions.list, {
    code: "ABC234",
    status: "unanswered",
    voterId: "parallel-voter-000",
    paginationOpts,
  });
  expect(page.page[0].hasVoted).toBe(true);
  expect(JSON.stringify(page)).not.toContain("parallel-voter-000");
});

test("voting allows answered and closed intake but rejects hidden, missing, cross-talk and invalid identities", async () => {
  const { t, talkId } = await setup();
  const questionId = await t.mutation(api.questions.ask, {
    code: "ABC234",
    authorId,
    body: "Vote?",
  });
  const args = { code: "ABC234", questionId, voterId: authorId };
  await t.run(async (ctx) => {
    await ctx.db.patch("talks", talkId, { intakeOpen: false });
    await ctx.db.patch("questions", questionId, { status: "answered" });
    const talk = (await ctx.db.get("talks", talkId))!;
    await ctx.db.insert("talks", {
      speakerId: talk.speakerId,
      code: "DEF567",
      title: "Other",
      intakeOpen: true,
      createdAt: 1,
      updatedAt: 1,
    });
  });
  expect(await t.mutation(api.questions.toggleVote, args)).toEqual({
    hasVoted: true,
    voteCount: 1,
  });
  for (const voterId of [
    "",
    "short",
    "x".repeat(129),
    "é".repeat(16),
    "a b".repeat(10),
  ])
    await expect(
      t.mutation(api.questions.toggleVote, { ...args, voterId }),
    ).rejects.toThrow("identity");
  for (const code of ["DEF567", "ZZZZZZ", "!"])
    await expect(
      t.mutation(api.questions.toggleVote, { ...args, code }),
    ).rejects.toThrow("unavailable");
  await t.run((ctx) =>
    ctx.db.patch("questions", questionId, { status: "hidden" }),
  );
  await expect(t.mutation(api.questions.toggleVote, args)).rejects.toThrow(
    "unavailable",
  );
  expect(
    (await t.run((ctx) => ctx.db.get("questions", questionId)))?.voteCount,
  ).toBe(1);
  await t.run((ctx) => ctx.db.delete("questions", questionId));
  await expect(t.mutation(api.questions.toggleVote, args)).rejects.toThrow(
    "unavailable",
  );
});

test("invalid persisted count fails atomically instead of removing the vote and going negative", async () => {
  const { t } = await setup();
  const questionId = await t.mutation(api.questions.ask, {
    code: "ABC234",
    authorId,
    body: "Vote?",
  });
  const args = { code: "ABC234", questionId, voterId: authorId };
  await t.mutation(api.questions.toggleVote, args);
  await t.run((ctx) => ctx.db.patch("questions", questionId, { voteCount: 0 }));
  await expect(t.mutation(api.questions.toggleVote, args)).rejects.toThrow(
    "repair",
  );
  expect(await t.run((ctx) => ctx.db.query("votes").take(10))).toHaveLength(1);
});
