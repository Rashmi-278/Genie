import { step } from "../lib/genie-agent.js";
import { handle, bad } from "./_lib.js";

// POST /api/wish  { wish, trelloToken } -> first question
export default handle(async ({ wish, trelloToken }, env) => {
  if (!wish) bad("The Genie needs a wish.");
  if (!trelloToken) bad("The Genie needs your board.");
  return step(env, { wish, trelloToken });
});
