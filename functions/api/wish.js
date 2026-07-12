import { step } from "../../lib/genie-agent.js";
import { json, bad, preflight } from "../_shared.js";

// POST /api/wish  { wish, trelloToken } -> first question
export async function onRequestPost({ request, env }) {
  const { wish, trelloToken } = await request.json();
  if (!wish) return bad("The Genie needs a wish.");
  if (!trelloToken) return bad("The Genie needs your board.");

  try {
    return json(await step(env, { wish, trelloToken }));
  } catch (e) {
    console.error(e);
    return bad("The lamp is cold. Try again.", 500);
  }
}

export const onRequestOptions = preflight;
