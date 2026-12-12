import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import {
  entryFields,
  reviewHistoryFields,
  causeValidator,
  reviewResponseValidator,
} from "./validators";
export default defineSchema({
  entries: defineTable({
    ...entryFields,
    at: v.number(),
    reviewed: v.boolean(),
    reviewResponse: v.optional(reviewResponseValidator),
    revision: v.optional(v.number()),
    reviewHistoryInitialized: v.optional(v.boolean()),
  })
    .index("by_at", ["at"])
    .index("by_cause_and_at", ["cause", "at"])
    .index("by_reviewed_and_at", ["reviewed", "at"]),
  reviewHistory: defineTable(reviewHistoryFields)
    .index("by_entry_and_at", ["entryId", "response.at"])
    .index("by_entry_and_key", ["entryId", "recoveryKey"]),
  causeCounts: defineTable({
    cause: causeValidator,
    count: v.number(),
    // How many of `count` are reviewed. Missing on rows written before this
    // field existed, when nothing had been reviewed, so missing means 0.
    reviewed: v.optional(v.number()),
  }).index("by_cause", ["cause"]),
});
