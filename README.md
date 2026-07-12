# Genie

A goal without a plan is just a wish.

A founder scans a QR, makes one wish, and Genie runs the **TORCH** interview
(5–8 questions) grounded in startup post-mortem data and PG/YC consensus. It
returns a paper verdict plus three if-then handles, writes the plan to the
founder's own Trello board, and later reads the board back to name the gap
between the wish they declared and the week they actually lived.

    wish  ->  TORCH interview  ->  grounded verdict + 3 handles
          ->  plan written to their Trello board
          ->  Genie reads it back later (starvation check)

## Architecture

| Layer      | Tech                          | Role                                   |
|------------|-------------------------------|----------------------------------------|
| Page       | static `index.html`           | claim → ask → interview → verdict → keep |
| API        | Cloudflare Pages Functions    | three endpoints in `functions/api/`     |
| Core       | `lib/genie-agent.js`          | TORCH prompt, Trello write, check-in     |
| LLM        | Hermes (stateless)            | runs the interview, returns strict JSON  |
| Sessions   | Convex `sessions` table       | the memory Hermes doesn't keep           |
| Plan store | Trello board (the founder's)  | where the plan lives and is read back    |

## Layout

    index.html                 the page
    functions/
      _shared.js               json / bad / CORS helpers
      api/wish.js              POST /api/wish    -> first question
      api/answer.js            POST /api/answer  -> next question | the plan
      api/checkin.js           POST /api/checkin -> starvation verdict
    lib/genie-agent.js         step() + checkIn() + Hermes/Trello/Convex plumbing
    convex/
      schema.ts                sessions table
      sessions.ts              create / get / update / complete
    wrangler.toml              Pages config
    Plan/                      the source-of-truth design docs (TORCH, GROUNDING, BUILD)

## Endpoints

    POST /api/wish     { wish, trelloToken }   -> { sessionId, done:false, step, question, note? }
    POST /api/answer   { sessionId, answer }    -> next question, or the final plan (done:true)
    POST /api/checkin  { sessionId }            -> { verdict, moved }

The final plan payload (`done:true`) carries `target`, `north_star`, `obstacle`,
`resources`, `gap`, `fits`, `verdict`, `handles[]`, `closing`, and `board`.

## Setup

1. Install deps:

       npm install

2. Convex — creates the deployment and generates `convex/_generated/`:

       npx convex dev

   Copy the deployment URL it prints; that is your `CONVEX_URL`.

3. Trello — get an app key at https://trello.com/app-key. Put the **public**
   key into `index.html` (replace `YOUR_TRELLO_KEY`, the client.js `<script>`
   near the bottom) and the same value into `TRELLO_KEY` for the functions.

4. Local env — copy the template and fill it in:

       cp .dev.vars.example .dev.vars

   Required: `HERMES_URL`, `HERMES_KEY`, `TRELLO_KEY`, `CONVEX_URL`.

5. Run locally (Pages + Functions):

       npm run dev

## Deploy (Cloudflare Pages)

    npm run deploy         # wrangler pages deploy .

Set the four secrets in the Pages dashboard (Settings → Environment variables)
or via `npx wrangler pages secret put HERMES_KEY` (repeat per key). Deploy Convex
to production with `npx convex deploy`.

## Verify the loop

Once secrets are set, the whole loop is one wish:

1. Open the page, make a wish, authorize Trello (read+write).
2. Answer the interview. Watch the Genie's voice — if it ever says "great goal",
   tighten the prompt in `lib/genie-agent.js`.
3. Confirm a board appears with three cards, each an if-then handle with a due date.
4. Later, `POST /api/checkin { sessionId }` reads the board and delivers the verdict.

## The rule

One wish. One interview. One verdict. One board. One read-back.
Everything else is decoration.
