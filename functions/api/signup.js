import { signup } from "../../lib/genie-agent.js";
import { json, bad, preflight } from "../_shared.js";

// POST /api/signup  { email, name?, source? } -> { id, already }
export async function onRequestPost({ request, env }) {
  const { email, name, source } = await request.json();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return bad("The Genie needs a valid email.");
  }

  try {
    return json(await signup(env, { email, name, source }));
  } catch (e) {
    console.error(e);
    return bad("The lamp is cold. Try again.", 500);
  }
}

export const onRequestOptions = preflight;
