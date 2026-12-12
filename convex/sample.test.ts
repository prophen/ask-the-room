/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { registerCore } from "@convex-dev/auth/test";
import schema from "./schema";
import { api, internal } from "./_generated/api";
const modules = import.meta.glob([
  "./**/*.ts",
  "!./components/**",
  "!./**/*.test.ts",
]);
function setup() {
  const t = convexTest(schema, modules);
  registerCore(t);
  return t;
}

test("setup is idempotent, clearly labeled, zero-vote and never grants ownership", async () => {
  const t = setup();
  expect(await t.query(api.sample.get, {})).toBeNull();
  const speakerId = await t.run((ctx) =>
    ctx.db.insert("users", { owner: false }),
  );
  await expect(
    t.mutation(internal.sample.setup, { speakerId }),
  ).rejects.toThrow("known owner");
  expect(await t.run((ctx) => ctx.db.get("users", speakerId))).toMatchObject({
    owner: false,
  });
  await t.run((ctx) => ctx.db.patch("users", speakerId, { owner: true }));
  await t.mutation(internal.sample.setup, { speakerId });
  const before = await t.run(async (ctx) => ({
    talks: await ctx.db.query("talks").collect(),
    questions: await ctx.db.query("questions").collect(),
    users: await ctx.db.query("users").collect(),
  }));
  await t.mutation(internal.sample.setup, { speakerId });
  expect(await t.query(api.sample.get, {})).toBe("SAMPLE");
  expect(await t.query(api.talks.getByCode, { code: "SAMPLE" })).toMatchObject({
    sample: "public-v1",
    isSpeaker: false,
  });
  expect(before.questions).toHaveLength(5);
  expect(
    before.questions.every(
      (q) => q.body.startsWith("[Sample question") && q.voteCount === 0,
    ),
  ).toBe(true);
  expect(
    await t.run(async (ctx) => ({
      talks: await ctx.db.query("talks").collect(),
      questions: await ctx.db.query("questions").collect(),
      users: await ctx.db.query("users").collect(),
    })),
  ).toEqual(before);
});

test("reset preserves visitor questions, all votes, other talks and owner state", async () => {
  const t = setup();
  const speakerId = await t.run((ctx) =>
    ctx.db.insert("users", { owner: true }),
  );
  await t.mutation(internal.sample.setup, { speakerId });
  const manifest = (await t.run((ctx) => ctx.db.query("samples").unique()))!;
  const otherId = await t.run((ctx) =>
    ctx.db.insert("talks", {
      title: "Real talk",
      code: "REAL12",
      speakerId,
      intakeOpen: false,
      createdAt: 1,
      updatedAt: 1,
    }),
  );
  const visitorId = await t.mutation(api.questions.ask, {
    code: "SAMPLE",
    authorId: "visitor_identity_123",
    body: "Visitor question",
  });
  await t.mutation(api.questions.toggleVote, {
    code: "SAMPLE",
    questionId: manifest.questionIds[0],
    voterId: "visitor_identity_123",
  });
  await t.run(async (ctx) => {
    await ctx.db.patch("questions", manifest.questionIds[0], {
      status: "hidden",
    });
    await ctx.db.patch("talks", manifest.talkId, { intakeOpen: false });
  });
  // Setup must not silently undo moderation on rerun.
  await t.mutation(internal.sample.setup, { speakerId });
  expect(
    (await t.query(api.talks.getByCode, { code: "SAMPLE" }))?.intakeOpen,
  ).toBe(false);
  const preserved = () =>
    t.run(async (ctx) => ({
      other: await ctx.db.get("talks", otherId),
      visitor: await ctx.db.get("questions", visitorId),
      votes: await ctx.db.query("votes").collect(),
      users: await ctx.db.query("users").collect(),
    }));
  const before = await preserved();
  for (let i = 0; i < 2; i++) {
    await t.mutation(internal.sample.reset, {});
    expect(await preserved()).toEqual(before);
    expect(
      await t.run((ctx) => ctx.db.get("questions", manifest.questionIds[0])),
    ).toMatchObject({ status: "unanswered", voteCount: 1 });
  }
  expect(
    await t.run((ctx) => ctx.db.query("questions").collect()),
  ).toHaveLength(6);
});

test("code collision and corrupted manifest fail closed without partial resets", async () => {
  const t = setup();
  const speakerId = await t.run((ctx) =>
    ctx.db.insert("users", { owner: true }),
  );
  const realId = await t.run((ctx) =>
    ctx.db.insert("talks", {
      title: "Real talk",
      code: "SAMPLE",
      speakerId,
      intakeOpen: false,
      createdAt: 1,
      updatedAt: 1,
    }),
  );
  const before = await t.run((ctx) => ctx.db.get("talks", realId));
  await expect(
    t.mutation(internal.sample.setup, { speakerId }),
  ).rejects.toThrow("occupied");
  await expect(t.mutation(internal.sample.reset, {})).rejects.toThrow(
    "registry",
  );
  expect(await t.run((ctx) => ctx.db.get("talks", realId))).toEqual(before);
  await t.run((ctx) => ctx.db.patch("talks", realId, { code: "REAL12" }));
  await t.mutation(internal.sample.setup, { speakerId });
  const manifest = (await t.run((ctx) => ctx.db.query("samples").unique()))!;
  await t.run((ctx) =>
    ctx.db.patch("questions", manifest.questionIds[4], { talkId: realId }),
  );
  await t.run((ctx) =>
    ctx.db.patch("talks", manifest.talkId, { intakeOpen: false }),
  );
  const snapshot = () =>
    t.run(async (ctx) => ({
      talks: await ctx.db.query("talks").collect(),
      questions: await ctx.db.query("questions").collect(),
    }));
  const state = await snapshot();
  await expect(t.mutation(internal.sample.reset, {})).rejects.toThrow(
    "mismatch",
  );
  expect(await snapshot()).toEqual(state);
});
