import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { v } from "convex/values";
import { preserveCurrentResponse } from "./reviewHistory";
import { mutation, query, type MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import {
  causes,
  causeValidator,
  countsValidator,
  entryFields,
  entryValidator,
  reviewPacketValidator,
  reviewDecisionValidator,
} from "./validators";

/** Sets an entry's review state and keeps its cause's reviewed count in step. */
async function setReviewed(
  ctx: MutationCtx,
  id: Id<"entries">,
  reviewed: boolean,
) {
  const entry = await ctx.db.get("entries", id);
  if (!entry) throw new Error("Entry not found.");
  if (entry.reviewed === reviewed) return;
  const row = await ctx.db
    .query("causeCounts")
    .withIndex("by_cause", (q) => q.eq("cause", entry.cause))
    .unique();
  if (!row) throw new Error("Cause counter not found.");
  await ctx.db.patch("entries", id, { reviewed });
  await ctx.db.patch("causeCounts", row._id, {
    reviewed: (row.reviewed ?? 0) + (reviewed ? 1 : -1),
  });
}

export const add = mutation({
  args: entryFields,
  returns: v.id("entries"),
  handler: async (ctx, args) => {
    if (!args.task.trim() || !args.feature.trim())
      throw new Error("Task and feature are required.");
    if (
      args.timeLostMinutes !== undefined &&
      (!Number.isFinite(args.timeLostMinutes) || args.timeLostMinutes < 0)
    )
      throw new Error("Time estimate must be a nonnegative finite number.");
    const id = await ctx.db.insert("entries", {
      ...args,
      at: Date.now(),
      reviewed: false,
    });
    const count = await ctx.db
      .query("causeCounts")
      .withIndex("by_cause", (q) => q.eq("cause", args.cause))
      .unique();
    if (count)
      await ctx.db.patch("causeCounts", count._id, { count: count.count + 1 });
    else
      await ctx.db.insert("causeCounts", {
        cause: args.cause,
        count: 1,
        reviewed: 0,
      });
    return id;
  },
});
export const list = query({
  args: {
    paginationOpts: paginationOptsValidator,
    cause: v.optional(causeValidator),
  },
  returns: paginationResultValidator(entryValidator),
  handler: async (ctx, args) => {
    const entries =
      args.cause === undefined
        ? ctx.db.query("entries").withIndex("by_at")
        : ctx.db
            .query("entries")
            .withIndex("by_cause_and_at", (q) => q.eq("cause", args.cause!));
    return await entries.order("desc").paginate(args.paginationOpts);
  },
});
export const counts = query({
  args: {},
  returns: countsValidator,
  handler: async (ctx) =>
    Promise.all(
      causes.map(async (cause) => {
        const row = await ctx.db
          .query("causeCounts")
          .withIndex("by_cause", (q) => q.eq("cause", cause))
          .unique();
        return {
          cause,
          count: row?.count ?? 0,
          reviewed: row?.reviewed ?? 0,
        };
      }),
    ),
});
export const resolve = mutation({
  args: {
    id: v.id("entries"),
    resolution: v.string(),
    evidence: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { id, ...update }) => {
    const entry = await ctx.db.get("entries", id);
    if (!entry) throw new Error("Entry not found.");
    await preserveCurrentResponse(ctx, id);
    await ctx.db.patch("entries", id, {
      ...update,
      revision: (entry.revision ?? 0) + 1,
      reviewResponse: undefined,
    });
    await setReviewed(ctx, id, false);
    return null;
  },
});
export const markReviewed = mutation({
  args: { id: v.id("entries"), reviewed: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, reviewed }) => {
    await setReviewed(ctx, id, reviewed);
    return null;
  },
});

/** Developer-only component API: changing the interpretation invalidates review. */
export const updateReviewPacket = mutation({
  args: {
    id: v.id("entries"),
    reviewPacket: reviewPacketValidator,
    cause: v.optional(causeValidator),
  },
  returns: v.null(),
  handler: async (ctx, { id, reviewPacket, cause }) => {
    const entry = await ctx.db.get("entries", id);
    if (!entry) throw new Error("Entry not found.");
    await preserveCurrentResponse(ctx, id);
    await setReviewed(ctx, id, false);
    if (cause !== undefined && cause !== entry.cause) {
      const previous = await ctx.db
        .query("causeCounts")
        .withIndex("by_cause", (q) => q.eq("cause", entry.cause))
        .unique();
      if (!previous) throw new Error("Cause counter not found.");
      const next = await ctx.db
        .query("causeCounts")
        .withIndex("by_cause", (q) => q.eq("cause", cause))
        .unique();
      await ctx.db.patch("causeCounts", previous._id, {
        count: previous.count - 1,
      });
      if (next)
        await ctx.db.patch("causeCounts", next._id, { count: next.count + 1 });
      else await ctx.db.insert("causeCounts", { cause, count: 1, reviewed: 0 });
    }
    await ctx.db.patch("entries", id, {
      reviewPacket,
      revision: (entry.revision ?? 0) + 1,
      reviewResponse: undefined,
      cause: cause ?? entry.cause,
    });
    return null;
  },
});

export const respond = mutation({
  args: {
    id: v.id("entries"),
    decision: reviewDecisionValidator,
    note: v.string(),
    expectedRevision: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, { id, decision, note, expectedRevision }) => {
    const entry = await ctx.db.get("entries", id);
    if (!entry) throw new Error("Entry not found.");
    if ((entry.revision ?? 0) !== expectedRevision)
      throw new Error(
        "This packet changed. Read the updated packet before saving.",
      );
    if (!entry.reviewPacket)
      throw new Error("A review packet is required before responding.");
    if (note.length > 2000)
      throw new Error("Keep your note under 2,000 characters.");
    await preserveCurrentResponse(ctx, id);
    const response = { decision, note: note.trim(), at: Date.now() };
    await ctx.db.insert("reviewHistory", {
      entryId: id,
      revision: expectedRevision,
      response,
      source: "submitted",
      recordedAt: Date.now(),
    });
    await setReviewed(ctx, id, decision === "clear-and-fair");
    await ctx.db.patch("entries", id, {
      reviewResponse: response,
    });
    return null;
  },
});
