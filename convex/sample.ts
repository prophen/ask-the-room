import { ConvexError, v } from "convex/values";
import { internalMutation, query, type QueryCtx } from "./_generated/server";
import { findTalkByCode } from "./lib/qa";

const KEY = "public-v1" as const;
const CODE = "SAMPLE";
const TITLE = "Sample talk — building a live Q&A";
const AUTHOR = "seeded_sample_public_v1";
const questions = [
  {
    body: "[Sample question] How do questions and votes reach everyone’s screen without refreshing?",
    status: "unanswered",
  },
  {
    body: "[Sample question] What happens to voting when the speaker closes questions?",
    status: "unanswered",
  },
  {
    body: "[Sample question] Why use a browser ID, and how could someone game the vote count?",
    status: "unanswered",
  },
  {
    body: "[Sample question] What does a reviewed build-log finding mean?",
    status: "unanswered",
  },
  {
    body: "[Sample question · answered state only] Can the build-log component be used in another app?",
    status: "answered",
  },
] as const;

async function registered(ctx: Pick<QueryCtx, "db">) {
  return await ctx.db
    .query("samples")
    .withIndex("by_key", (q) => q.eq("key", KEY))
    .unique();
}

/** Discovery reveals no administrator or registry IDs. */
export const get = query({
  args: {},
  returns: v.union(v.null(), v.string()),
  handler: async (ctx) => {
    const sample = await registered(ctx);
    if (!sample) return null;
    const talk = await ctx.db.get("talks", sample.talkId);
    return talk?.sample === KEY && talk.code === CODE ? CODE : null;
  },
});

/** Administrator CLI only. Existing known owner is supplied; never creates/promotes users. */
export const setup = internalMutation({
  args: { speakerId: v.id("users") },
  returns: v.string(),
  handler: async (ctx, { speakerId }) => {
    if (!(await ctx.db.get("users", speakerId))?.owner)
      throw new ConvexError(
        "Select the existing known owner; setup never grants roles.",
      );
    const existing = await registered(ctx);
    if (existing) {
      const talk = await ctx.db.get("talks", existing.talkId);
      if (
        talk?.sample !== KEY ||
        talk.code !== CODE ||
        talk.speakerId !== speakerId
      )
        throw new ConvexError(
          "Sample registry mismatch; inspect without overwriting.",
        );
      return CODE; // Preserve all moderation, questions and votes on rerun.
    }
    if (await findTalkByCode(ctx, CODE))
      throw new ConvexError(
        "SAMPLE is already occupied; no existing talk was changed.",
      );
    const now = Date.now();
    const talkId = await ctx.db.insert("talks", {
      sample: KEY,
      code: CODE,
      title: TITLE,
      speakerId,
      intakeOpen: true,
      createdAt: now,
      updatedAt: now,
    });
    const questionIds = [];
    for (const question of questions) {
      questionIds.push(
        await ctx.db.insert("questions", {
          ...question,
          talkId,
          authorId: AUTHOR,
          voteCount: 0,
          createdAt: now,
          updatedAt: now,
        }),
      );
    }
    await ctx.db.insert("samples", { key: KEY, talkId, questionIds });
    return CODE;
  },
});

/** Restores presentation only. No deletion, no vote reset, no evidence writes. */
export const reset = internalMutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    const sample = await registered(ctx);
    if (
      !sample ||
      sample.questionIds.length !== questions.length ||
      new Set(sample.questionIds).size !== questions.length
    )
      throw new ConvexError(
        "Sample registry missing or invalid; inspect first.",
      );
    const talk = await ctx.db.get("talks", sample.talkId);
    if (talk?.sample !== KEY || talk.code !== CODE)
      throw new ConvexError("Sample talk mismatch; nothing changed.");
    // Validate the complete bounded manifest before changing anything.
    const seeded = await Promise.all(
      sample.questionIds.map((id) => ctx.db.get("questions", id)),
    );
    if (
      seeded.some((q) => !q || q.talkId !== talk._id || q.authorId !== AUTHOR)
    )
      throw new ConvexError("Sample question mismatch; nothing changed.");
    if (talk.closureJobId) await ctx.scheduler.cancel(talk.closureJobId);
    await ctx.db.patch("talks", talk._id, {
      title: TITLE,
      intakeOpen: true,
      closesAt: undefined,
      closureJobId: undefined,
      closureRevision: (talk.closureRevision ?? 0) + 1,
      updatedAt: Date.now(),
    });
    for (let i = 0; i < questions.length; i++) {
      await ctx.db.patch("questions", sample.questionIds[i], {
        ...questions[i],
        updatedAt: Date.now(),
      });
    }
    return CODE;
  },
});
