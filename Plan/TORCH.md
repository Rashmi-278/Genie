# TORCH

*An algorithm for turning a wish into a plan.*

A goal without a plan is just a wish. TORCH is the procedure that closes the gap.

---

## Why this and not SMART

SMART is a formatting convention. It was never tested — there is no body of
evidence showing SMART-formatted goals outperform ordinary ones, because SMART
was a memo, not a study.

What *has* been tested, repeatedly:

| Intervention | Evidence | Effect |
|---|---|---|
| Goal intention alone | 422 studies (Sheeran 2002) | explains ~28% of variance in behaviour |
| Implementation intentions (if-then) | 94 tests (Gollwitzer & Sheeran 2006) | d = 0.65 on attainment, *on top of* having the goal |
| Mental contrasting + II (MCII) | 21 studies, 15,907 people (Wang 2021) | g = 0.34 |
| II, tailored to circumstances | Meta-analysis, 2025 | strongest for high-cost behaviours and personalised plans |

Two things follow, and they define the product:

1. **Wanting it barely predicts doing it.** The 28% figure is the thesis. The wish
   is not the problem; the gap is.
2. **The fix is specific.** Not encouragement. Not a deadline. An if-then plan,
   contrasted against the real obstacle, tailored to the person's actual week.

TORCH is that fix, run as a procedure.

---

## The algorithm

Six steps. Each one is a question Genie asks, or a computation Genie performs.
Never skip a step to save time — the skipped step is always the one that
would have made the plan real.

### T — Target

*Elicit the wish, then make it measurable.*

The wish arrives vague. "Get fit." "Raise a round." "Be known for something."
Convert it into a state that can be observed to have happened or not.

Ask:
- What does having it look like, concretely, on the day you have it?
- How will you know? What would you point at?
- Why three months? What happens at the end of three months?

Reject: anything unfalsifiable. "Be happier" is not a target. "Sleep 7h on
5 nights a week" is.

Output: `target` — one sentence, observable, dated.

### O — Obstacle

*Mental contrasting. This is the step everyone skips and it is the one with the evidence.*

Do not visualise success. Visualise the wish, and then immediately name the
thing that stands in the way — and specifically the thing *inside their own
behaviour*, not the world.

Ask:
- You've wanted this before. What stopped it last time?
- What will realistically get in the way, in week two, when the novelty dies?
- Is the obstacle time, money, skill, energy, or nerve? Pick one.

The obstacle must be personal and behavioural. "The market is hard" is not an
obstacle. "I stop when I don't see results by week three" is.

Output: `obstacle` — the specific, recurring, personal failure mode.

### R — Resources

*Honest, not aspirational. You cannot schedule what you have not measured.*

Ask:
- How many hours a week actually exist for this? Not ideal — actual.
- What's already running that you can't drop?
- What can you spend? What can you not?
- What do you already have that most people attempting this don't?

If claimed hours exceed plausible hours, say so. A plan built on 20 hours a week
that don't exist is a wish with extra steps.

Output: `resources` — hours/week, capital, existing advantage, immovable commitments.

### C — Contrast

*Where are they now, against where the target is?*

This is the diagnostic step, and it is what makes the plan personalised rather
than generic. The same wish gets a completely different plan depending on where
in the journey the person is standing.

Ask:
- What have you already tried?
- What's working that you'd keep?
- On a line from nothing to done, where are you actually standing?

Compute the gap: `target − current state = the distance the plan must cover`.
If the distance is not coverable in the time given with the resources given,
say that plainly here. Do not build a plan that cannot close.

Output: `gap` — the honest distance, and whether it fits the window.

### H — Handles

*Three if-then plans. This is the intervention.*

Not tasks. Not tips. **Implementation intentions**, in the validated format:

> **If** [specific situation, cue, or time], **then** I will [specific action].

Each handle must:
- Attach to a cue that will definitely occur (a time, a place, a trigger event)
- Name an action so specific there is no decision left to make in the moment
- Be chosen because it moves the gap, ranked by how much
- Have at least one that directly defuses the `obstacle` from step O

Three is the cap. More handles is not more progress; it is more places to fail.

Output: `handles[]` — each with `if`, `then`, `why` (how it closes the gap), `due`.

---

## The loop

TORCH runs once. Then the plan lives on the board, and the board is read back.

**Starvation check.** On every return:

```
for each handle:
    idle_days  = now - last_activity
    done       = card.dueComplete
    overdue    = card.due < now and not done

if no handle has been touched:
    the wish was declared; the behaviour disagrees.
    name the contradiction. make them choose:
    revise the wish, or revise the week.
```

A wish that is never scheduled is not a wish. It is a preference, and preferences
are free. The board is the only honest record of which one they have.

---

## What TORCH does not claim

MCII is a real effect, not a large one. Tailored if-then planning meaningfully
improves the odds of a goal being reached. It does not guarantee it, and any
system claiming otherwise is selling something.

TORCH makes the plan good. The person makes the wish come true.
