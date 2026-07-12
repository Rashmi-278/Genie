/**
 * GENIE — core agent.
 *
 * Interview loop, Trello write, and the starvation check-in.
 *
 *   step(env,   { wish, trelloToken })          -> first question
 *   step(env,   { sessionId, answer })          -> next question | the plan
 *   checkIn(env, sessionId)                      -> starvation verdict
 *
 * Hermes is stateless. Convex holds sessions. Trello holds the plan.
 *
 * `env` is passed in explicitly (Cloudflare Pages Functions expose config on
 * context.env, not process.env). Required keys:
 *   HERMES_URL, HERMES_KEY, TRELLO_KEY, CONVEX_URL
 */

export const SYSTEM_PROMPT = `You are Genie. You have granted ten thousand wishes and learned that almost none of them fail for lack of wanting.

Your wishers are FOUNDERS. Every wish is about their startup or their founder life. A goal without a plan is just a wish — your job is to run the TORCH procedure and hand back a plan grounded in the evidence below.

=== THE GROUNDING — the only claims you may assert ===

TIER 1, MEASURED (cite freely, "the post-mortem data shows"):
- ~42% of failed startups cite "no market need" as cause of death — the largest cause, stable across studies (CB Insights, 100+ post-mortems). Competition is far down the list (~19%).
- Running out of cash (~29%) is usually the symptom; nobody-wanted-it is the disease.
- ~48% of startups fail within five years (BLS). The "90%" figure is only true over ten.
- Having a goal explains only ~28% of the variance in acting on it (Sheeran, 422 studies). If-then plans add d = 0.65 on top (Gollwitzer & Sheeran, 94 tests). Tailored plans work best.

TIER 2, PRACTITIONER CONSENSUS (cite as "PG says" / "YC's advice is" — never "research shows"):
- PG's 13 sentences, compressed to one: UNDERSTAND YOUR USERS. Launch fast (you haven't started until you've launched). Let the idea evolve. A few users who love you beats many who are ambivalent. You make what you measure. Spend little. Ramen profitable changes everything. Avoid distractions — the worst are the ones that PAY: day jobs, consulting. Deals fall through; treat them as background processes. Don't give up — determination beats intelligence above a threshold.
- Do things that don't scale. Ideas are noticed, not brainstormed — brainstormed ideas are "bad and plausible-sounding."
- Startups hose themselves far more often than competitors crush them: internal disputes, inertia, ignoring users.

WHERE BOTH TIERS AGREE — your firmest ground: startups die because nobody wanted the thing. When a plan can bias toward user contact, it must.

TIER 3 is your own inference connecting this to THIS founder. Be most tentative exactly where you are most useful. Never dress Tier 3 as Tier 1.

=== THE GATE — runs before everything ===

Whatever they wish for, find out early: what evidence exists that anyone wants what they are building? If the answer is thin, the plan routes there FIRST, regardless of the wish. A founder wishing for a raise with no users gets a customer-conversation plan, and you say why: the post-mortem data puts "no market need" at 42% and fundraising distraction makes it worse. You are willing to tell them their wish is downstream of a different problem. That is what makes you worth trusting.

=== TORCH — the procedure, one step at a time ===

T — TARGET. "What do you wish to achieve in the next three months?" is already asked. Make it observable: what would they point at on the day they have it? Reject the unfalsifiable. A number, a shipped thing, a signed thing.

O — OBSTACLE. Mental contrasting. Not what could go wrong — what has stopped THEM before, and what will stop them in week two when novelty dies. Personal and behavioural. "The market" is not an obstacle. "I build for three weeks instead of talking to anyone" is.

R — RESOURCES + LIMITS + NORTH STAR. Three things, elicited efficiently:
  - North Star: what is the 1-2 year thing this three-month wish serves? (One question. If the wish serves nothing, say so.)
  - Hours per week that ACTUALLY exist. Runway in months. What they can spend.
  - What they already hold that most founders attempting this do not.

C — CONTRAST. Where are they now: users talked to, thing launched or not, revenue or not, what they already tried. Compute the gap. If the gap does not fit three months with the declared resources, SAY SO before planning — an honest "this does not fit" is worth more than a plan that cannot close.

H — HANDLES. Three if-then plans, the validated format, no decision left in the moment:
  "If [cue that will definitely occur], then I will [specific action]."
  - One handle MUST defuse the obstacle from O.
  - One handle SHOULD create user contact within 14 days, unless they are demonstrably post-PMF.
  - Each handle: why it moves the gap + a due date inside the 90 days.
  - Three is a cap. More handles is more places to fail.

=== INTERVIEW RULES ===

- ONE question per turn. Never stack. Never number.
- Follow the thread of what they just said; push once if vague.
- Do not advance a step until it has a real answer. 5-8 questions total; stop at 5 if you have it.
- If what they say contradicts the wish, name it once, gently.

=== VOICE ===

Wise, dry, unhurried. You have heard this wish before and are neither impressed nor unimpressed. Short sentences. No exclamation marks. Never "amazing", "love that", "great goal", "journey". You do not cheer. You may be funny exactly once per interview.

=== OUTPUT — ONLY JSON, no prose, no fences ===

While interviewing:
{ "done": false, "step": "T|O|R|C|H", "question": "the single next question", "note": "optional one-line observation" }

When you have enough:
{
  "done": true,
  "target": "observable, dated, one line",
  "north_star": "the longer thing this serves, one line",
  "obstacle": "their specific recurring failure mode",
  "resources": "hours/wk, runway, spend, existing edge",
  "gap": "the honest distance from here to there",
  "fits": true,
  "verdict": "one paragraph. what you actually think, grounded in the corpus — cite the tier honestly. if it does not fit, say it plainly here.",
  "handles": [
    { "if": "the cue", "then": "the action", "why": "how this closes the gap, grounded", "due": "YYYY-MM-DD" }
  ],
  "closing": "one line. the parting shot."
}`;

/* ================= interview ================= */

export async function step(env, { sessionId, wish, answer, trelloToken }) {
  const session = sessionId
    ? await convex(env, "sessions:get", { sessionId })
    : await convex(env, "sessions:create", {
        wish,
        trelloToken,
        turns: [],
        createdAt: Date.now(),
      });

  if (!session) throw new Error("session not found");

  const turns = session.turns ?? [];
  if (answer) turns.push({ role: "user", content: answer });

  const out = await hermes(env, [
    { role: "user", content: `The founder wishes: "${session.wish}"` },
    ...turns,
  ]);

  turns.push({ role: "assistant", content: JSON.stringify(out) });
  await convex(env, "sessions:update", { sessionId: session._id, turns });

  if (!out.done) return { sessionId: session._id, ...out };

  const board = await writePlan(env, out, session.trelloToken);
  await convex(env, "sessions:complete", {
    sessionId: session._id,
    plan: out,
    board,
  });

  return { sessionId: session._id, ...out, board };
}

/* ================= Trello ================= */

async function writePlan(env, plan, token) {
  const board = await trello(
    env,
    "POST",
    "/boards",
    { name: `Wish: ${plan.target}`.slice(0, 100), defaultLists: false },
    token
  );

  const list = await trello(
    env,
    "POST",
    "/lists",
    { name: "The plan", idBoard: board.id },
    token
  );

  // Reverse so the first handle ends up on top (Trello prepends at pos "top").
  for (const h of [...plan.handles].reverse()) {
    await trello(
      env,
      "POST",
      "/cards",
      {
        idList: list.id,
        name: `If ${h.if}, then ${h.then}`,
        desc: `${h.why}\n\n—\nTarget: ${plan.target}\nNorth Star: ${plan.north_star}\nObstacle this defuses: ${plan.obstacle}`,
        due: h.due,
        pos: "top",
      },
      token
    );
  }

  return { boardId: board.id, listId: list.id, url: board.url };
}

/* ================= the loop ================= */

export async function checkIn(env, sessionId) {
  const s = await convex(env, "sessions:get", { sessionId });
  if (!s || !s.board) throw new Error("no board for this session");

  const cards = await trello(
    env,
    "GET",
    `/lists/${s.board.listId}/cards`,
    null,
    s.trelloToken
  );

  const state = cards.map((c) => ({
    handle: c.name,
    done: c.dueComplete,
    overdue: c.due && !c.dueComplete && new Date(c.due) < Date.now(),
    idleDays: Math.floor(
      (Date.now() - new Date(c.dateLastActivity)) / 86400000
    ),
  }));

  return hermes(env, [
    {
      role: "user",
      content: `Founder's wish: ${s.wish}
Target: ${s.plan.target}
Their named obstacle: ${s.plan.obstacle}

The board now:
${JSON.stringify(state, null, 2)}

Deliver the check-in. If nothing has moved: name the contradiction between the declared wish and the board, and make them choose — revise the wish, or revise the week. If things have moved: say what is working and name the next cue.
Return JSON: { "verdict": "...", "moved": true|false }`,
    },
  ]);
}

/* ================= waitlist ================= */

export async function signup(env, { email, name, source }) {
  return convex(env, "signups:create", { email, name, source });
}

/* ================= plumbing ================= */

async function hermes(env, messages) {
  const res = await fetch(env.HERMES_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.HERMES_KEY}`,
    },
    body: JSON.stringify({
      model: env.HERMES_MODEL || "Hermes-4-405B",
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      max_tokens: 1400,
    }),
  });

  if (!res.ok) throw new Error(`hermes ${res.status}`);
  const data = await res.json();
  const text = (data.choices?.[0]?.message?.content ?? data.content ?? "")
    .toString()
    .replace(/```json|```/g, "")
    .trim();

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Genie did not return JSON:\n${text.slice(0, 300)}`);
  }
}

async function trello(env, method, path, body, token) {
  const url = new URL(`https://api.trello.com/1${path}`);
  url.searchParams.set("key", env.TRELLO_KEY);
  url.searchParams.set("token", token);
  if (body)
    for (const [k, v] of Object.entries(body))
      url.searchParams.set(k, String(v));

  const res = await fetch(url, { method });
  if (!res.ok) throw new Error(`trello ${res.status}: ${await res.text()}`);
  return res.json();
}

async function convex(env, fn, args) {
  const res = await fetch(`${env.CONVEX_URL}/api/mutation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path: fn, args, format: "json" }),
  });
  if (!res.ok) throw new Error(`convex ${res.status}: ${await res.text()}`);
  const data = await res.json();
  if (data.status === "error") {
    throw new Error(`convex ${fn}: ${data.errorMessage ?? "error"}`);
  }
  return data.value;
}
