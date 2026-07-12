import { signup } from "../lib/genie-agent.js";
import { handle, bad } from "./_lib.js";

// POST /api/signup  { email, name?, source? } -> { id, already }
export default handle(async ({ email, name, source }, env) => {
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    bad("The Genie needs a valid email.");
  }
  return signup(env, { email, name, source });
});
