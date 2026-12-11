import type { PaginationOptions } from "convex/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";

/** Use on both code creation and lookup. Reject Unicode lookalikes/expansions. */
export function normalizeJoinCode(input: string): string {
  const trimmed = input.trim();
  if (!/^[a-zA-Z0-9]{6}$/.test(trimmed)) {
    throw new Error("Join codes must contain six letters or numbers.");
  }
  return trimmed.toUpperCase();
}

// These helpers are not registered endpoints. Callers must enforce visibility
// and authorization before returning documents (especially hidden questions).
export async function findTalkByCode(ctx: Pick<QueryCtx, "db">, input: string) {
  const code = normalizeJoinCode(input);
  return await ctx.db
    .query("talks")
    .withIndex("by_code", (q) => q.eq("code", code))
    .unique();
}

export async function listQuestionsByStatus(
  ctx: Pick<QueryCtx, "db">,
  talkId: Id<"talks">,
  status: Doc<"questions">["status"],
  paginationOpts: PaginationOptions,
) {
  return await ctx.db
    .query("questions")
    .withIndex("by_talk_and_status_and_votes", (q) =>
      q.eq("talkId", talkId).eq("status", status),
    )
    .order("desc")
    .paginate(paginationOpts);
}

export async function findVoteByQuestionAndVoter(
  ctx: Pick<QueryCtx, "db">,
  questionId: Id<"questions">,
  voterId: string,
) {
  return await ctx.db
    .query("votes")
    .withIndex("by_question_and_voter", (q) =>
      q.eq("questionId", questionId).eq("voterId", voterId),
    )
    .unique();
}
