import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query, internalMutation } from "./_generated/server";
import { insertTalk } from "./lib/createTalk";
import { findTalkByCode } from "./lib/qa";
import { requireSpeaker } from "./lib/speaker";

export const setIntake = mutation({
  args: { code: v.string(), open: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { code, open }) => {
    const talk = await requireSpeaker(ctx, code);
    if (talk.closureJobId) await ctx.scheduler.cancel(talk.closureJobId);
    await ctx.db.patch("talks", talk._id, {
      closesAt: undefined,
      closureJobId: undefined,
      closureRevision: (talk.closureRevision ?? 0) + 1,
      intakeOpen: open,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const create = mutation({
  args: { title: v.string() },
  returns: v.string(),
  handler: async (ctx, { title }) => {
    const speakerId = await getAuthUserId(ctx);
    if (!speakerId || !(await ctx.db.get("users", speakerId))) {
      throw new ConvexError("Sign in to create a talk.");
    }
    return await insertTalk(ctx, speakerId, title);
  },
});

export const getByCode = query({
  args: { code: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      sample: v.optional(v.literal("public-v1")),
      code: v.string(),
      title: v.string(),
      intakeOpen: v.boolean(),
      isSpeaker: v.boolean(),
      closesAt: v.optional(v.number()),
    }),
  ),
  handler: async (ctx, { code }) => {
    if (!/^[a-zA-Z0-9]{6}$/.test(code.trim())) return null;
    const talk = await findTalkByCode(ctx, code);
    if (!talk) return null;
    const userId = await getAuthUserId(ctx);
    return {
      ...(talk.sample ? { sample: talk.sample } : {}),
      code: talk.code,
      title: talk.title,
      intakeOpen: talk.intakeOpen,
      isSpeaker: userId === talk.speakerId,
      ...(talk.closesAt === undefined ? {} : { closesAt: talk.closesAt }),
    };
  },
});

export const setClosingTime = mutation({
  args: { code: v.string(), closesAt: v.union(v.number(), v.null()) },
  returns: v.null(),
  handler: async (ctx, { code, closesAt }) => {
    const talk = await requireSpeaker(ctx, code);
    if (
      closesAt !== null &&
      (!Number.isSafeInteger(closesAt) ||
        closesAt <= Date.now() ||
        closesAt > Date.now() + 365 * 24 * 60 * 60 * 1000)
    ) {
      throw new ConvexError("Choose a future time within the next year.");
    }
    if (closesAt !== null && !talk.intakeOpen) {
      throw new ConvexError("Open questions before scheduling closure.");
    }
    if (talk.closureJobId) await ctx.scheduler.cancel(talk.closureJobId);
    const revision = (talk.closureRevision ?? 0) + 1;
    const jobId =
      closesAt === null
        ? undefined
        : await ctx.scheduler.runAt(closesAt, internal.talks.closeScheduled, {
            talkId: talk._id,
            revision,
          });
    await ctx.db.patch("talks", talk._id, {
      closesAt: closesAt ?? undefined,
      closureJobId: jobId,
      closureRevision: revision,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const closeScheduled = internalMutation({
  args: { talkId: v.id("talks"), revision: v.number() },
  returns: v.null(),
  handler: async (ctx, { talkId, revision }) => {
    const talk = await ctx.db.get("talks", talkId);
    // Cancellation is useful cleanup; this guard makes obsolete/repeated jobs harmless.
    if (
      !talk ||
      talk.closureRevision !== revision ||
      talk.closesAt === undefined ||
      talk.closesAt > Date.now()
    )
      return null;
    // Never cancel this executing mutation (Convex 1.50+ rejects self-cancellation).
    await ctx.db.patch("talks", talkId, {
      intakeOpen: false,
      closesAt: undefined,
      closureJobId: undefined,
      closureRevision: revision + 1,
      updatedAt: Date.now(),
    });
    return null;
  },
});
