import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { questionFields, talkFields, voteFields } from "./lib/qaValidators";

export default defineSchema({
  users: defineTable({ owner: v.boolean() }),
  talks: defineTable(talkFields).index("by_code", ["code"]),
  questions: defineTable(questionFields).index("by_talk_and_status_and_votes", [
    "talkId",
    "status",
    "voteCount",
  ]),
  votes: defineTable(voteFields).index("by_question_and_voter", [
    "questionId",
    "voterId",
  ]),
});
