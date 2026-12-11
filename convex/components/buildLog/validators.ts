import { v } from "convex/values";
export const causes = [
  "docs-gap",
  "docs-unclear",
  "docs-outdated",
  "agent-ignored-docs",
  "product-bug",
  "missing-feature",
  "my-prompt",
  "tooling-or-env",
  "other",
] as const;
export const causeValidator = v.union(
  ...causes.map((cause) => v.literal(cause)),
);
export const reviewPacketValidator = v.object({
  whatHappened: v.string(),
  evidence: v.array(v.string()),
  interpretation: v.string(),
  uncertainty: v.string(),
});
export const reviewDecisionValidator = v.union(
  v.literal("clear-and-fair"),
  v.literal("explain-more"),
  v.literal("unresolved"),
);
export const reviewResponseValidator = v.object({
  decision: reviewDecisionValidator,
  note: v.string(),
  at: v.number(),
});
export const entryFields = {
  reviewPacket: v.optional(reviewPacketValidator),
  phase: v.union(
    v.literal("setup"),
    v.literal("schema"),
    v.literal("functions"),
    v.literal("auth"),
    v.literal("ui"),
    v.literal("deploy"),
    v.literal("tests"),
  ),
  feature: v.string(),
  whoHitIt: v.union(v.literal("agent"), v.literal("me")),
  task: v.string(),
  whatTried: v.string(),
  error: v.optional(v.string()),
  docsConsulted: v.array(v.string()),
  docsAnswered: v.union(
    v.literal("yes"),
    v.literal("partly"),
    v.literal("no"),
    v.literal("did-not-look"),
  ),
  cause: causeValidator,
  resolution: v.string(),
  suggestedFix: v.optional(v.string()),
  timeLostMinutes: v.optional(v.number()),
  evidence: v.optional(v.string()),
};
// Component IDs are strings at the application boundary.
export const entryValidator = v.object({
  ...entryFields,
  _id: v.string(),
  _creationTime: v.number(),
  at: v.number(),
  reviewed: v.boolean(),
  reviewResponse: v.optional(reviewResponseValidator),
  revision: v.optional(v.number()),
  reviewHistoryInitialized: v.optional(v.boolean()),
});
export const countsValidator = v.array(
  v.object({
    cause: causeValidator,
    count: v.number(),
    reviewed: v.number(),
  }),
);

export const reviewHistoryFields = {
  entryId: v.id("entries"),
  revision: v.number(),
  response: reviewResponseValidator,
  source: v.union(
    v.literal("submitted"),
    v.literal("existing-response"),
    v.literal("recovered"),
  ),
  recordedAt: v.number(),
  evidence: v.optional(v.string()),
  recoveryKey: v.optional(v.string()),
};
export const reviewHistoryValidator = v.object({
  ...reviewHistoryFields,
  // Component IDs are strings at the host boundary. Storage retains v.id.
  entryId: v.string(),
  _id: v.string(),
  _creationTime: v.number(),
});
