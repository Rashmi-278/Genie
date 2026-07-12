import { checkIn } from "../../lib/genie-agent.js";
import { json, bad, preflight } from "../_shared.js";

// POST /api/checkin  { sessionId } -> starvation verdict
export async function onRequestPost({ request, env }) {
  const { sessionId } = await request.json();
  if (!sessionId) return bad("Which wish?");

  try {
    return json(await checkIn(env, sessionId));
  } catch (e) {
    console.error(e);
    return bad("The Genie could not read the board.", 500);
  }
}

export const onRequestOptions = preflight;
