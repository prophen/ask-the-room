import { ConvexError } from "convex/values";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { findTalkByCode, normalizeJoinCode } from "./qa";

function randomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(
    { length: 6 },
    () => alphabet[Math.floor(Math.random() * alphabet.length)],
  ).join("");
}

// Candidate injection is server-only, for deterministic collision tests.
export async function insertTalk(
  ctx: MutationCtx,
  speakerId: Id<"users">,
  input: string,
  candidate = randomCode,
) {
  const title = input.trim();
  if (!title || title.length > 120)
    throw new ConvexError("Enter a talk title of 1–120 characters.");
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = normalizeJoinCode(candidate());
    if (await findTalkByCode(ctx, code)) continue;
    const now = Date.now();
    await ctx.db.insert("talks", {
      title,
      code,
      speakerId,
      intakeOpen: true,
      createdAt: now,
      updatedAt: now,
    });
    return code;
  }
  throw new ConvexError("Couldn’t reserve a join code. Please try again.");
}
