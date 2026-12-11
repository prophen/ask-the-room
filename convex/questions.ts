import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireSpeaker } from "./lib/speaker";

export const setStatus = mutation({
  args: {
    code: v.string(),
    questionId: v.id("questions"),
    status: v.union(v.literal("answered"), v.literal("hidden")),
  },
  returns: v.null(),
  handler: async (ctx, { code, questionId, status }) => {
    const talk = await requireSpeaker(ctx, code);
    const question = await ctx.db.get("questions", questionId);
    if (!question || question.talkId !== talk._id)
      throw new ConvexError("Question is unavailable for this talk.");
    // A stale answer action must never make a hidden question public again.
    if (question.status === "hidden" && status !== "hidden")
      throw new ConvexError("This question has been hidden.");
    await ctx.db.patch("questions", questionId, {
      status,
      updatedAt: Date.now(),
    });
    return null;
  },
});
import {
  findTalkByCode,
  findVoteByQuestionAndVoter,
  listQuestionsByStatus,
} from "./lib/qa";

const publicQuestion = v.object({
  _id: v.id("questions"),
  body: v.string(),
  _creationTime: v.number(),
  hasVoted: v.boolean(),
  voteCount: v.number(),
  status: v.union(v.literal("unanswered"), v.literal("answered")),
});
export const list = query({
  args: {
    code: v.string(),
    status: v.union(v.literal("unanswered"), v.literal("answered")),
    paginationOpts: paginationOptsValidator,
    voterId: v.optional(v.string()),
  },
  returns: paginationResultValidator(publicQuestion),
  handler: async (ctx, args) => {
    if (args.voterId !== undefined) validateVoter(args.voterId);
    const talk = /^[a-zA-Z0-9]{6}$/.test(args.code.trim())
      ? await findTalkByCode(ctx, args.code)
      : null;
    if (!talk) return { page: [], isDone: true, continueCursor: "" };
    const result = await listQuestionsByStatus(
      ctx,
      talk._id,
      args.status,
      args.paginationOpts,
    );
    return {
      ...result,
      page: await Promise.all(
        result.page.map(async ({ _id, _creationTime, body, voteCount }) => ({
          _creationTime,
          hasVoted: args.voterId
            ? !!(await findVoteByQuestionAndVoter(ctx, _id, args.voterId))
            : false,
          _id,
          body,
          voteCount,
          status: args.status,
        })),
      ),
    };
  },
});
export const ask = mutation({
  args: { code: v.string(), authorId: v.string(), body: v.string() },
  returns: v.id("questions"),
  handler: async (ctx, { code, authorId, body }) => {
    const trimmed = body.trim();
    if (!trimmed || body.length > 280)
      throw new ConvexError("Write a question of 1–280 characters.");
    if (!/^[a-zA-Z0-9_-]{16,128}$/.test(authorId))
      throw new ConvexError(
        "Your browser identity is unavailable. Enable browser storage and reload.",
      );
    const talk = /^[a-zA-Z0-9]{6}$/.test(code.trim())
      ? await findTalkByCode(ctx, code)
      : null;
    if (!talk) throw new ConvexError("Talk not found. Check the join code.");
    if (!talk.intakeOpen)
      throw new ConvexError("Questions are closed. Your draft is still here.");
    const now = Date.now();
    return await ctx.db.insert("questions", {
      talkId: talk._id,
      authorId,
      body: trimmed,
      status: "unanswered",
      voteCount: 0,
      createdAt: now,
      updatedAt: now,
    });
  },
});

function validateVoter(voterId: string) {
  if (!/^[a-zA-Z0-9_-]{16,128}$/.test(voterId))
    throw new ConvexError(
      "Your browser identity is unavailable. Enable browser storage and reload.",
    );
}

// Anonymous demo identity is deliberately not authorization or proof of a person.
export const toggleVote = mutation({
  args: {
    code: v.string(),
    questionId: v.id("questions"),
    voterId: v.string(),
  },
  returns: v.object({ hasVoted: v.boolean(), voteCount: v.number() }),
  handler: async (ctx, { code, questionId, voterId }) => {
    validateVoter(voterId);
    const talk = /^[a-zA-Z0-9]{6}$/.test(code.trim())
      ? await findTalkByCode(ctx, code)
      : null;
    const question = await ctx.db.get("questions", questionId);
    if (
      !talk ||
      !question ||
      question.talkId !== talk._id ||
      question.status === "hidden"
    )
      throw new ConvexError("Question is unavailable for voting.");
    const vote = await findVoteByQuestionAndVoter(ctx, questionId, voterId);
    const voteCount = question.voteCount + (vote ? -1 : 1);
    if (
      !Number.isSafeInteger(question.voteCount) ||
      !Number.isSafeInteger(voteCount) ||
      question.voteCount < 0 ||
      voteCount < 0
    )
      throw new ConvexError(
        "Vote count needs repair. Please contact the speaker.",
      );
    if (vote) await ctx.db.delete("votes", vote._id);
    else
      await ctx.db.insert("votes", {
        questionId,
        voterId,
        createdAt: Date.now(),
      });
    await ctx.db.patch("questions", questionId, {
      voteCount,
      updatedAt: Date.now(),
    });
    return { hasVoted: !vote, voteCount };
  },
});
