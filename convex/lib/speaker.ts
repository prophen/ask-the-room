import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import type { MutationCtx } from "../_generated/server";
import { findTalkByCode } from "./qa";

export async function requireSpeaker(ctx: MutationCtx, code: string) {
  const userId = await getAuthUserId(ctx);
  if (!userId || !(await ctx.db.get("users", userId)))
    throw new ConvexError("Sign in as this talk’s speaker to make changes.");
  const talk = /^[a-zA-Z0-9]{6}$/.test(code.trim())
    ? await findTalkByCode(ctx, code)
    : null;
  if (!talk || talk.speakerId !== userId)
    throw new ConvexError("Only this talk’s speaker can make changes.");
  return talk;
}
