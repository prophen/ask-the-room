/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import schema from "./schema";
import {
  findTalkByCode,
  findVoteByQuestionAndVoter,
  listQuestionsByStatus,
  normalizeJoinCode,
} from "./lib/qa";

const modules = import.meta.glob([
  "./**/*.ts",
  "!./components/**",
  "!./**/*.test.ts",
]);
const setup = () => convexTest(schema, modules);
async function seed() {
  const t = setup();
  const ids = await t.run(async (ctx) => {
    const speakerId = await ctx.db.insert("users", { owner: false });
    const fields = {
      speakerId,
      title: "Test talk",
      intakeOpen: true,
      createdAt: 1,
      updatedAt: 1,
    };
    const talkId = await ctx.db.insert("talks", {
      ...fields,
      code: normalizeJoinCode("ab12cd"),
    });
    const otherTalkId = await ctx.db.insert("talks", {
      ...fields,
      code: "ZZ1234",
    });
    return { speakerId, talkId, otherTalkId };
  });
  return { t, ...ids };
}

test("join codes normalize case and surrounding whitespace but reject malformed inputs", () => {
  expect(normalizeJoinCode(" \tab12Cd\n")).toBe("AB12CD");
  for (const value of [
    "",
    "ABCDE",
    "ABCDEFG",
    "AB CD1",
    "AB-123",
    "ＡB1234",
    "ß12345",
  ]) {
    expect(() => normalizeJoinCode(value)).toThrow("six letters or numbers");
  }
});

test("code lookup is exact, normalized, nullable, and detects duplicate codes", async () => {
  const { t, talkId } = await seed();
  expect((await t.run((ctx) => findTalkByCode(ctx, " ab12cd ")))?._id).toBe(
    talkId,
  );
  expect(await t.run((ctx) => findTalkByCode(ctx, "NO1234"))).toBeNull();
  await t.run(async (ctx) => {
    const talk = (await ctx.db.get("talks", talkId))!;
    const { _id, _creationTime, ...fields } = talk;
    void _id;
    void _creationTime;
    await ctx.db.insert("talks", fields);
  });
  await expect(t.run((ctx) => findTalkByCode(ctx, "AB12CD"))).rejects.toThrow();
});

test("ranked pages isolate talk and status; voter lookup isolates both keys", async () => {
  const { t, talkId, otherTalkId } = await seed();
  const ids = await t.run(async (ctx) => {
    const fields = {
      talkId,
      authorId: "browser-a",
      body: "Why?",
      status: "unanswered" as const,
      voteCount: 0,
      createdAt: 1,
      updatedAt: 1,
    };
    const low = await ctx.db.insert("questions", fields);
    const high = await ctx.db.insert("questions", { ...fields, voteCount: 5 });
    await ctx.db.insert("questions", {
      ...fields,
      status: "hidden",
      voteCount: 100,
    });
    await ctx.db.insert("questions", {
      ...fields,
      status: "answered",
      voteCount: 100,
    });
    await ctx.db.insert("questions", {
      ...fields,
      talkId: otherTalkId,
      voteCount: 100,
    });
    const vote = await ctx.db.insert("votes", {
      questionId: high,
      voterId: "browser-a",
      createdAt: 1,
    });
    await ctx.db.insert("votes", {
      questionId: low,
      voterId: "browser-b",
      createdAt: 1,
    });
    return { low, high, vote };
  });
  const first = await t.run((ctx) =>
    listQuestionsByStatus(ctx, talkId, "unanswered", {
      numItems: 1,
      cursor: null,
    }),
  );
  const second = await t.run((ctx) =>
    listQuestionsByStatus(ctx, talkId, "unanswered", {
      numItems: 1,
      cursor: first.continueCursor,
    }),
  );
  expect(first.page.map((q) => q._id)).toEqual([ids.high]);
  expect(second.page.map((q) => q._id)).toEqual([ids.low]);
  expect(
    (
      await t.run((ctx) =>
        findVoteByQuestionAndVoter(ctx, ids.high, "browser-a"),
      )
    )?._id,
  ).toBe(ids.vote);
  expect(
    await t.run((ctx) =>
      findVoteByQuestionAndVoter(ctx, ids.high, "browser-b"),
    ),
  ).toBeNull();
  expect(
    await t.run((ctx) => findVoteByQuestionAndVoter(ctx, ids.low, "browser-a")),
  ).toBeNull();
});

test("schema rejects invalid states and missing required ownership fields", async () => {
  const { t, talkId } = await seed();
  await expect(
    t.run(async (ctx) => {
      // @ts-expect-error Deliberately bypass static validation to check runtime schema.
      await ctx.db.insert("talks", {
        title: "Missing speaker",
        code: "ABC123",
        intakeOpen: true,
        createdAt: 1,
        updatedAt: 1,
      });
    }),
  ).rejects.toThrow();
  await expect(
    t.run(async (ctx) => {
      await ctx.db.insert("questions", {
        talkId,
        authorId: "browser-a",
        body: "Why?",
        // @ts-expect-error Deliberately invalid enum at runtime.
        status: "pending",
        voteCount: 0,
        createdAt: 1,
        updatedAt: 1,
      });
    }),
  ).rejects.toThrow();
  await expect(
    t.run(async (ctx) => {
      // @ts-expect-error Missing browser ownership must fail at runtime too.
      await ctx.db.insert("questions", {
        talkId,
        body: "Why?",
        status: "unanswered",
        voteCount: 0,
        createdAt: 1,
        updatedAt: 1,
      });
    }),
  ).rejects.toThrow();
  await expect(
    t.run(async (ctx) => {
      const questionId = await ctx.db.insert("questions", {
        talkId,
        authorId: "browser-a",
        body: "Why?",
        status: "unanswered",
        voteCount: 0,
        createdAt: 1,
        updatedAt: 1,
      });
      // @ts-expect-error Missing voter ownership must fail at runtime too.
      await ctx.db.insert("votes", { questionId, createdAt: 1 });
    }),
  ).rejects.toThrow();
});
