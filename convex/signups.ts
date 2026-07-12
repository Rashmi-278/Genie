import { mutation } from "./_generated/server";
import { v } from "convex/values";

// Join the waitlist. Idempotent on email: a repeat signup returns the existing
// row instead of creating a duplicate.
export const create = mutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
    source: v.optional(v.string()),
  },
  handler: async (ctx, { email, name, source }) => {
    const clean = email.trim().toLowerCase();
    const existing = await ctx.db
      .query("signups")
      .withIndex("by_email", (q) => q.eq("email", clean))
      .unique();
    if (existing) return { id: existing._id, already: true };

    const id = await ctx.db.insert("signups", {
      email: clean,
      name,
      source,
      createdAt: Date.now(),
    });
    return { id, already: false };
  },
});
