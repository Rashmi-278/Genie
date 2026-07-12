/**
 * Routes. Deploy as Cloudflare Pages Functions:
 *   functions/api/wish.js    -> export onRequestPost from wishHandler
 *   functions/api/answer.js  -> export onRequestPost from answerHandler
 *   functions/api/checkin.js -> export onRequestPost from checkinHandler
 * Or paste into Next.js route handlers. Same bodies either way.
 */

import { step, checkIn } from './genie-agent.js';

export async function wishHandler(req) {
  const { wish, trelloToken } = await req.json();
  if (!wish) return json({ error: 'The Genie needs a wish.' }, 400);
  if (!trelloToken) return json({ error: 'The Genie needs your board.' }, 400);

  try {
    return json(await step({ wish, trelloToken }));
  } catch (e) {
    console.error(e);
    return json({ error: 'The lamp is cold. Try again.' }, 500);
  }
}

export async function answerHandler(req) {
  const { sessionId, answer } = await req.json();
  if (!sessionId || !answer) return json({ error: 'The Genie needs an answer.' }, 400);

  try {
    return json(await step({ sessionId, answer }));
  } catch (e) {
    console.error(e);
    return json({ error: 'The lamp is cold. Try again.' }, 500);
  }
}

export async function checkinHandler(req) {
  const { sessionId } = await req.json();
  if (!sessionId) return json({ error: 'Which wish?' }, 400);

  try {
    return json(await checkIn(sessionId));
  } catch (e) {
    console.error(e);
    return json({ error: 'The Genie could not read the board.' }, 500);
  }
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
