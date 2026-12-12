import { v } from "convex/values";

export const questionStatus = v.union(
  v.literal("unanswered"),
  v.literal("answered"),
  v.literal("hidden"),
);

export const talkFields = {
  sample: v.optional(v.literal("public-v1")),
  title: v.string(),
  speakerId: v.id("users"),
  code: v.string(),
  intakeOpen: v.boolean(),
  closesAt: v.optional(v.number()),
  closureRevision: v.optional(v.number()),
  closureJobId: v.optional(v.id("_scheduled_functions")),
  createdAt: v.number(),
  updatedAt: v.number(),
};

export const questionFields = {
  talkId: v.id("talks"),
  authorId: v.string(),
  body: v.string(),
  status: questionStatus,
  voteCount: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
};

export const voteFields = {
  questionId: v.id("questions"),
  voterId: v.string(),
  createdAt: v.number(),
};
