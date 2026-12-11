import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internalMutation, query } from "./_generated/server";
export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => await ctx.db.insert("users", { owner: false }),
});
export const viewer = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({ id: v.id("users"), owner: v.boolean() }),
  ),
  handler: async (ctx) => {
    const id = await getAuthUserId(ctx);
    if (!id) return null;
    const user = await ctx.db.get("users", id);
    return user ? { id: user._id, owner: user.owner } : null;
  },
});
// Only deployment administrators can assign/revoke the role. No public bootstrap race.
export const setOwner = internalMutation({
  args: { id: v.id("users"), owner: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, owner }) => {
    await ctx.db.patch("users", id, { owner });
    return null;
  },
});
