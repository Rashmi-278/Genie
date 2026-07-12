import { step } from "../lib/genie-agent.js";
import { handle, bad } from "./_lib.js";

// POST /api/answer  { sessionId, answer } -> next question | the plan
export default handle(async ({ sessionId, answer }, env) => {
  if (!sessionId || !answer) bad("The Genie needs an answer.");
  return step(env, { sessionId, answer });
});
