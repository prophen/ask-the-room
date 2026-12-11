import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { components } from "./_generated/api";
import {
  causeValidator,
  entryValidator,
  countsValidator,
  reviewDecisionValidator,
  reviewHistoryValidator,
} from "./components/buildLog/validators";
import { getAuthUserId } from "@convex-dev/auth/server";
// Public reads; review writes require the server-assigned owner role.
export const list = query({
  args: {
    paginationOpts: paginationOptsValidator,
    cause: v.optional(causeValidator),
  },
  returns: paginationResultValidator(entryValidator),
  handler: async (ctx, args) =>
    await ctx.runQuery(components.buildLog.entries.list, args),
});
export const counts = query({
  args: {},
  returns: countsValidator,
  handler: async (ctx) =>
    await ctx.runQuery(components.buildLog.entries.counts, {}),
});

export const respond = mutation({
  args: {
    id: v.string(),
    decision: reviewDecisionValidator,
    note: v.string(),
    expectedRevision: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const user = userId ? await ctx.db.get("users", userId) : null;
    if (!user?.owner) throw new Error("Only the owner can review findings.");
    return await ctx.runMutation(components.buildLog.entries.respond, args);
  },
});

// Historical notes were public at submission, just like the current response.
export const history = query({
  args: { id: v.string(), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(reviewHistoryValidator),
  handler: async (ctx, args) =>
    await ctx.runQuery(components.buildLog.reviewHistory.list, args),
});
