import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export default defineSchema({
  owners: defineTable({ tokenIdentifier: v.string() }).index("by_identity", [
    "tokenIdentifier",
  ]),
});
