import { step } from "../../lib/genie-agent.js";
import { json, bad, preflight } from "../_shared.js";

// POST /api/answer  { sessionId, answer } -> next question | the plan
export async function onRequestPost({ request, env }) {
  const { sessionId, answer } = await request.json();
  if (!sessionId || !answer) return bad("The Genie needs an answer.");

  try {
    return json(await step(env, { sessionId, answer }));
  } catch (e) {
    console.error(e);
    return bad("The lamp is cold. Try again.", 500);
  }
}

export const onRequestOptions = preflight;
