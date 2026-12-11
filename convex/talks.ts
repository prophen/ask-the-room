import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { insertTalk } from "./lib/createTalk";
import { findTalkByCode } from "./lib/qa";
import { requireSpeaker } from "./lib/speaker";

export const setIntake = mutation({
  args: { code: v.string(), open: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { code, open }) => {
    const talk = await requireSpeaker(ctx, code);
    await ctx.db.patch("talks", talk._id, {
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
      code: v.string(),
      title: v.string(),
      intakeOpen: v.boolean(),
      isSpeaker: v.boolean(),
    }),
  ),
  handler: async (ctx, { code }) => {
    if (!/^[a-zA-Z0-9]{6}$/.test(code.trim())) return null;
    const talk = await findTalkByCode(ctx, code);
    if (!talk) return null;
    const userId = await getAuthUserId(ctx);
    return {
      code: talk.code,
      title: talk.title,
      intakeOpen: talk.intakeOpen,
      isSpeaker: userId === talk.speakerId,
    };
  },
});
