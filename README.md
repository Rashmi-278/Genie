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
| API        | Serverless functions          | three endpoints — Cloudflare `functions/api/` **and** Vercel `api/` |
| Core       | `lib/genie-agent.js`          | TORCH prompt, Trello write, check-in     |
| LLM        | Hermes (stateless)            | runs the interview, returns strict JSON  |
| Sessions   | Convex `sessions` table       | the memory Hermes doesn't keep           |
| Plan store | Trello board (the founder's)  | where the plan lives and is read back    |

The core (`lib/genie-agent.js`) takes `env` explicitly, so it runs unchanged on
either platform — Cloudflare passes `context.env`, Vercel passes `process.env`.

## Layout

    index.html                 the page
    functions/                 Cloudflare Pages Functions
      _shared.js               json / bad / CORS helpers
      api/wish.js              POST /api/wish    -> first question
      api/answer.js            POST /api/answer  -> next question | the plan
      api/checkin.js           POST /api/checkin -> starvation verdict
    api/                       Vercel Serverless Functions (same three routes)
      _lib.js                  body-parse / CORS / error-envelope wrapper
      wish.js  answer.js  checkin.js
    lib/genie-agent.js         step() + checkIn() + Hermes/Trello/Convex plumbing
    convex/
      schema.ts                sessions table
      sessions.ts              create / get / update / complete
    wrangler.toml              Cloudflare Pages config
    vercel.json                Vercel config (cleanUrls; api/ auto-detected)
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

## Deploy — Cloudflare Pages

    npm run deploy         # wrangler pages deploy .

Set the four secrets in the Pages dashboard (Settings → Environment variables)
or via `npx wrangler pages secret put HERMES_KEY` (repeat per key). Deploy Convex
to production with `npx convex deploy`.

## Deploy — Vercel

The repo is Vercel-ready with no legacy config: `index.html` is served as a
static asset and `api/*.js` are auto-detected as serverless functions. `vercel.json`
only sets `cleanUrls`.

1. Push to GitHub (done), then in the Vercel dashboard: **Add New → Project →
   import `Rashmi-278/Genie`**. Framework preset: **Other**. No build command,
   output dir is the repo root — accept the defaults.
2. Add the four env vars in **Settings → Environment Variables** (Production +
   Preview): `HERMES_URL`, `HERMES_KEY`, `TRELLO_KEY`, `CONVEX_URL`.
3. Deploy. Every subsequent `git push` to `main` auto-deploys.

CLI alternative:

    npx vercel            # first run links the project
    npx vercel --prod     # promote to production

Note: Vercel and Cloudflare serve the *same* `/api/wish|answer|checkin` routes,
so `index.html` needs no changes to switch platforms. Deploy Convex once with
`npx convex deploy` regardless of which host you pick.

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
