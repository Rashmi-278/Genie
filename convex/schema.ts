import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Genie holds one row per wish. Hermes is stateless; this table is the memory.
// genie-agent.js reads: _id, wish, trelloToken, turns, board, plan.
export default defineSchema({
  sessions: defineTable({
    wish: v.string(),
    trelloToken: v.string(),
    // Interview transcript: [{ role: "user" | "assistant", content: string }]
    turns: v.array(
      v.object({ role: v.string(), content: v.string() })
    ),
    createdAt: v.number(),
    // Set once the interview is done and the plan is written to Trello.
    plan: v.optional(v.any()),
    board: v.optional(
      v.object({ boardId: v.string(), listId: v.string(), url: v.string() })
    ),
    completedAt: v.optional(v.number()),
  }),

  // The waitlist. One row per signup; email is the dedupe key.
  signups: defineTable({
    email: v.string(),
    name: v.optional(v.string()),
    source: v.optional(v.string()), // e.g. "twitter", "landing"
    createdAt: v.number(),
  }).index("by_email", ["email"]),
});
