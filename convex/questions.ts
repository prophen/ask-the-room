import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { findTalkByCode, listQuestionsByStatus } from "./lib/qa";

const publicQuestion = v.object({
  _id: v.id("questions"),
  body: v.string(),
  voteCount: v.number(),
  status: v.union(v.literal("unanswered"), v.literal("answered")),
});
export const list = query({
  args: {
    code: v.string(),
    status: v.union(v.literal("unanswered"), v.literal("answered")),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(publicQuestion),
  handler: async (ctx, args) => {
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
      page: result.page.map(({ _id, body, voteCount }) => ({
        _id,
        body,
        voteCount,
        status: args.status,
      })),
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
