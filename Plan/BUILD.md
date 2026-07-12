# Genie — build order

Product: founder scans QR -> wishes -> TORCH interview (5-8 questions) ->
paper verdict + 3 if-then handles -> plan written to THEIR Trello board ->
Genie reads the board later and names the gap.

## Hour-by-hour

1. Deploy static index.html to Cloudflare Pages. Analytics snippet in FIRST
   (Datafast/Plausible) — without read-only access, visitors caps at L2.
2. Replace YOUR_TRELLO_KEY in index.html with your app key.
3. Wire routes.js as Pages Functions. Env: HERMES_URL, HERMES_KEY,
   TRELLO_KEY, CONVEX_URL.
4. Convex: one table `sessions` with create/get/update/complete mutations.
5. Test the full loop with YOUR wish. Fix the Genie's voice before anything
   else — if it says "great goal" once, tighten the prompt.
6. Seed a demo board with an ignored plan (for the starvation beat on stage).
7. Print wish tickets (QR to the site). Film.
8. Submit BEFORE the window closes. Keep Hermes session receipts open.

## Power-up checklist
- [ ] Wispr Flow: dictate 500+ words while building, screenshot stats  (+25)
- [ ] Convex: sessions table = live signup DB                           (+25)
- [ ] Cloudflare: Pages + Functions                                     (+25)
- [ ] Linkup: wire into hermes() tools for grounded claims              (+25)
- [ ] ElevenLabs: Genie speaks the verdict — add ONLY if ahead at hr 6  (+25)

## Files
- index.html      the page: claim -> ask -> interview -> paper verdict -> keep
- genie-agent.js  TORCH + PG/YC grounding in one prompt; Trello write; check-in
- routes.js       three endpoints
- TORCH.md        the framework (show the mentor)
- GROUNDING.md    the corpus + evidence tiers (show the mentor)

## The rule
One wish. One interview. One verdict. One board. One read-back.
Everything else is decoration.
