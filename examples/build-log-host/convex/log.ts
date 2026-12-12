import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { v } from "convex/values";
import {
  query,
  mutation,
  internalMutation,
  type MutationCtx,
} from "./_generated/server";
import { components } from "./_generated/api";
import {
  entryFields,
  entryValidator,
  countsValidator,
  causeValidator,
  reviewDecisionValidator,
  reviewPacketValidator,
  reviewHistoryValidator,
} from "./components/buildLog/validators";

async function requireOwner(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  const owner =
    identity &&
    (await ctx.db
      .query("owners")
      .withIndex("by_identity", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier),
      )
      .unique());
  if (!owner) throw new Error("Only the owner can write.");
}
// Test provisioning only: no signup or public grant endpoint.
export const provision = internalMutation({
  args: { tokenIdentifier: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("owners")
      .withIndex("by_identity", (q) =>
        q.eq("tokenIdentifier", args.tokenIdentifier),
      )
      .unique();
    if (!existing) await ctx.db.insert("owners", args);
    return null;
  },
});
export const list = query({
  args: {
    paginationOpts: paginationOptsValidator,
    cause: v.optional(causeValidator),
  },
  returns: paginationResultValidator(entryValidator),
  handler: (ctx, args) => ctx.runQuery(components.buildLog.entries.list, args),
});
export const counts = query({
  args: {},
  returns: countsValidator,
  handler: (ctx) => ctx.runQuery(components.buildLog.entries.counts, {}),
});
export const history = query({
  args: { id: v.string(), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(reviewHistoryValidator),
  handler: (ctx, args) =>
    ctx.runQuery(components.buildLog.reviewHistory.list, args),
});
export const add = mutation({
  args: entryFields,
  returns: v.string(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    return ctx.runMutation(components.buildLog.entries.add, args);
  },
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
    await requireOwner(ctx);
    return ctx.runMutation(components.buildLog.entries.respond, args);
  },
});
export const correct = mutation({
  args: {
    id: v.string(),
    cause: v.optional(causeValidator),
    reviewPacket: reviewPacketValidator,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    return ctx.runMutation(
      components.buildLog.entries.updateReviewPacket,
      args,
    );
  },
});
export const resolve = mutation({
  args: { id: v.string(), resolution: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    return ctx.runMutation(components.buildLog.entries.resolve, args);
  },
});
