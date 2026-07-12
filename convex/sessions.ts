import { mutation } from "./_generated/server";
import { v } from "convex/values";

const turnValidator = v.array(
  v.object({ role: v.string(), content: v.string() })
);

// New wish. Returns the full row so the agent can read _id immediately.
export const create = mutation({
  args: {
    wish: v.string(),
    trelloToken: v.string(),
    turns: turnValidator,
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("sessions", args);
    return await ctx.db.get(id);
  },
});

// Fetch a session. A mutation (not a query) on purpose: the agent's HTTP
// helper posts everything to /api/mutation, so get must live there too.
export const get = mutation({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, { sessionId }) => {
    return await ctx.db.get(sessionId);
  },
});

// Persist the growing interview transcript after each turn.
export const update = mutation({
  args: { sessionId: v.id("sessions"), turns: turnValidator },
  handler: async (ctx, { sessionId, turns }) => {
    await ctx.db.patch(sessionId, { turns });
  },
});

// Interview finished: store the plan and the Trello board it was written to.
export const complete = mutation({
  args: {
    sessionId: v.id("sessions"),
    plan: v.any(),
    board: v.object({
      boardId: v.string(),
      listId: v.string(),
      url: v.string(),
    }),
  },
  handler: async (ctx, { sessionId, plan, board }) => {
    await ctx.db.patch(sessionId, { plan, board, completedAt: Date.now() });
  },
});
