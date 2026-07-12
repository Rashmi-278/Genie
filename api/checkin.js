import { checkIn } from "../lib/genie-agent.js";
import { handle, bad } from "./_lib.js";

// POST /api/checkin  { sessionId } -> starvation verdict
export default handle(async ({ sessionId }, env) => {
  if (!sessionId) bad("Which wish?");
  return checkIn(env, sessionId);
});
