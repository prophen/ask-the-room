import { v } from "convex/values";
import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { mutation, query, type MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { reviewHistoryValidator, reviewResponseValidator } from "./validators";

// Lazy migration also runs before a response is replaced or invalidated.
export async function preserveCurrentResponse(
  ctx: MutationCtx,
  id: Id<"entries">,
) {
  const entry = await ctx.db.get("entries", id);
  if (!entry) throw new Error("Entry not found.");
  if (entry.reviewHistoryInitialized) return;
  if (entry.reviewResponse)
    await ctx.db.insert("reviewHistory", {
      entryId: id,
      revision: entry.revision ?? 0,
      response: entry.reviewResponse,
      source: "existing-response",
      recordedAt: Date.now(),
    });
  await ctx.db.patch("entries", id, { reviewHistoryInitialized: true });
}

export const list = query({
  args: { id: v.id("entries"), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(reviewHistoryValidator),
  handler: async (ctx, { id, paginationOpts }) =>
    await ctx.db
      .query("reviewHistory")
      .withIndex("by_entry_and_at", (q) => q.eq("entryId", id))
      .order("desc")
      .paginate(paginationOpts),
});

// Component-only maintenance APIs: no app mutation exposes either to browsers.
export const preserveCurrent = mutation({
  args: { id: v.id("entries") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await preserveCurrentResponse(ctx, id);
    return null;
  },
});
export const recover = mutation({
  args: {
    id: v.id("entries"),
    revision: v.number(),
    response: reviewResponseValidator,
    evidence: v.string(),
    recoveryKey: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, { id, revision, response, evidence, recoveryKey }) => {
    if (!evidence.trim() || !recoveryKey.trim())
      throw new Error("Recovery requires evidence and a stable key.");
    if (
      !Number.isSafeInteger(revision) ||
      revision < 0 ||
      !Number.isSafeInteger(response.at) ||
      response.at < 0 ||
      response.note.length > 2000
    )
      throw new Error("Invalid recovered response.");
    await preserveCurrentResponse(ctx, id);
    const existing = await ctx.db
      .query("reviewHistory")
      .withIndex("by_entry_and_key", (q) =>
        q.eq("entryId", id).eq("recoveryKey", recoveryKey),
      )
      .unique();
    if (existing) {
      if (
        existing.revision !== revision ||
        existing.response.at !== response.at ||
        existing.response.decision !== response.decision ||
        existing.response.note !== response.note ||
        existing.evidence !== evidence
      )
        throw new Error("Recovery key already contains different evidence.");
      return null;
    }
    await ctx.db.insert("reviewHistory", {
      entryId: id,
      revision,
      response,
      evidence,
      recoveryKey,
      source: "recovered",
      recordedAt: Date.now(),
    });
    return null;
  },
});
