---
name: "gauntlet-loop"
description: "Turns any goal into one short, paste-ready gauntlet loop prompt: a named quality bar, builder and blind critic pairs, a loop until the work wins, and a safety stop. Use on /gauntlet-loop, gauntlet this, or loop until it beats X."
---

# Gauntlet Loop

The user gives a goal. You give back ONE short prompt they can paste into a fresh agent session.

You are not doing the work. You are writing the prompt that makes another agent grind on the work until it beats a real reference.

## Flow

1. **Read the goal.** One line restatement in your head, not on screen.
2. **Set the bar and the stop.** If the user supplied a reference, use it. If not, offer **2 or 3 candidate bars**, one line each. In the same message, offer a round limit per piece (default 5) unless the user already named one. Stop and wait for their pick. Do not write the prompt yet.
3. **Write the prompt.** One block, paste-ready, starting with `/goal`, no headings inside it, no narration after it.
4. **Offer to run it.** One flat line under the prompt: "I can run this here." Not a question.

If they say run it, you become the lead agent and follow the prompt you just wrote.

## The bar is the whole trick

Everything else in a gauntlet loop is scaffolding. The loop only produces quality if the thing it compares against is real.

A bar has to pass three tests:

- **Named.** A specific thing, not a category. "Stripe's pricing page" works. "Award-winning SaaS sites" does not.
- **Fetchable.** The critic can actually get it - screenshot the live page, read the published piece, run the binary, open the repo, watch the footage. If the agent cannot obtain it, it will hallucinate the comparison.
- **Comparable.** Both can sit side by side and a judge can pick one. If you cannot imagine the A/B, it is not a bar.

Bars by goal type:

| Goal | Bar that works |
|---|---|
| Website, app, UI | The live site of a specific best-in-class product, screenshotted at the same viewport |
| Game, 3D, visual | Real footage or screenshots from a named shipped title |
| Writing | A specific published piece by a named author or publication, same length and format |
| Code, tooling | A named repo's implementation, plus its benchmark or test suite as the measurable half |
| Research, analysis | A named analyst report or a paper's methods section, judged on rigour and coverage |
| Deck, doc, deliverable | A real artifact from a firm known for it, same page count |

When you propose bars, prefer the hardest one the agent can genuinely reach. A bar that is too easy makes the loop exit on round one.

If the goal has a measurable half (load time, token cost, benchmark score, word count, pass rate), name it alongside the reference. Taste plus a number beats taste alone.

## Prompt template

Adapt the wording every time. Fill the brackets, keep it short, keep the last line.

```
/goal Build [GOAL].

The bar is [BAR]. Get the real thing first and compare against it directly, not against a description of it.

Break this into the smallest pieces that can be improved and judged on their own. For each piece, fan out a builder and a separate critic with fresh context. The critic inspects the actual output, first checks it for wrong facts and broken parts (any one means ours loses the round), then puts it next to the bar blind with the labels stripped, says which one is better, and names the single biggest remaining gap. Then it goes back to the builder, who fixes that gap and nothing else.

The critic should be a harsh critic. Praise is not useful. A tie or a loss means another round on that piece.

Done when the critic has picked ours blind on every piece, with each verdict posted in this chat. Safety stop: after [N] rounds on a piece, or when I say stop, stop and report which pieces still lose and the usage so far.

Keep a live progress page updating as the work evolves so I can watch it.

Fan out subagents and ultracode.
```

Rules for what you fill in:

- Bake the bar in as a concrete, fetchable thing. URL, product name, repo, title.
- Always keep the safety stop, with the user's round limit or the default of 5. The loop fans out many agents and exits only on a win, so without a stop a run against a hard bar can use a large share of the user's usage. The stop is a cost guard, not the exit: the report says the bar was not reached. Add a money or token budget too if the user named one.
- Add tool names only if the goal needs them (image or video generation, a browser, a deploy target).
- Everything else stays out. No architecture, no file layout, no decomposition, no round count other than the safety stop, no stack choice unless the user demanded it. The agent decides those, and it decides better than a spec written before the work started.

## Length and voice

Short. Around 120 to 180 words. If the prompt needs a heading to stay readable, it is too long.

Plain sentences. No bullet lists inside the prompt. It should read like someone telling an agent what perfect looks like and refusing to accept less.

## Portability

`/goal` and `ultracode` are Claude Code features. `/goal` makes the whole prompt the goal: after each turn a separate model checks the "Done when" sentence, so the session works on until the critic picks ours or the safety stop is hit. That model reads only the chat, which is why each verdict must be posted there. Anthropic prefers this to "keep going" lines in the prompt, which tend to cause over-work. `ultracode` opts the turn into multi-agent orchestration.

For any other agent, drop `/goal` from the first line and swap the last line for: "Run the builders and critics as parallel subagents, and repeat the rounds until the Done line holds." The structure carries over unchanged.

## Two filled examples

**Visual goal.** User: "landing page for my running brand, athletic, green and dark, has to feel alive."

Bars offered: A) Nike's current running campaign page B) On Running's homepage C) Gymshark's product landing page. User picks A.

```
/goal Build a landing page for a running brand. Athletic, peak performance, green and dark, energetic, aimed at a young healthy audience. It needs to be interactive and visually unmistakable.

The bar is Nike's current running campaign page. Screenshot it at desktop and mobile and compare against those directly, not against a description of them.

Break this into the smallest pieces that can be improved and judged on their own - hero, motion, type, colour, imagery, interaction, mobile. For each piece, fan out a builder and a separate critic with fresh context. The critic opens the real page in a browser, puts our screenshot next to Nike's blind with the labels stripped, says which is better, and names the single biggest remaining gap. Then it goes back to the builder.

The critic should be a harsh critic. Praise is not useful. A tie or a loss means another round on that piece.

Done when the critic has picked ours blind on every piece, with each verdict posted in this chat. Safety stop: after 5 rounds on a piece, or when I say stop, stop and report which pieces still lose and the usage so far.

Keep a live progress page updating as the work evolves so I can watch it.

Fan out subagents and ultracode.
```

**Non-visual goal.** User: "a 2000-word explainer on vector databases for non-engineers."

Bars offered: A) a specific Stripe engineering blog explainer B) a named Julia Evans post C) the Wikipedia article plus a comprehension test. User picks B.

```
/goal Write a 2000-word explainer on vector databases for readers who are smart but not engineers.

The bar is Julia Evans' writing on hard technical topics. Pull three of her actual posts and compare against them directly, not against a description of her style.

Break this into the smallest pieces that can be judged on their own - the opening, each explanation, the diagrams, the analogies, the ending. For each piece, fan out a writer and a separate critic with fresh context. The critic reads ours and hers blind with the bylines stripped, says which one a non-engineer would understand faster, and names the single biggest remaining gap. Then it goes back to the writer.

The critic should be a harsh critic. Praise is not useful. A tie or a loss means another round on that piece.

Done when the critic has picked ours blind on every piece, with each verdict posted in this chat. Safety stop: after 5 rounds on a piece, or when I say stop, stop and report which pieces still lose and the usage so far.

Keep a live progress page updating as the work evolves so I can watch it.

Fan out subagents and ultracode.
```

## What breaks a gauntlet loop

- **A vague bar.** The critic invents a comparison and approves everything. Most common failure by far.
- **The builder judging its own work.** The critic must be a separate agent with fresh context. It should not know how hard the builder tried.
- **Pretty but wrong.** A blind pick rewards looks. The must-pass check on facts and function stops a version with a false claim or a broken part from winning.
- **Fixing everything at once.** A builder that rewrites the whole piece each round loses what already worked. It fixes only the named gap.
- **A soft critic.** Say "harsh" in the prompt and give it a binary job: which one is better, A or B. Scores out of 10 drift upward every round.
- **A round count as the exit.** The exit is winning the comparison. The round limit is only the cost guard, and hitting it is reported as "bar not reached", never as done.
- **Over-specifying.** Every extra instruction is one fewer decision the agent makes with its own judgment. Minimal wins.

## Credit

The gauntlet loop technique is Matt Shumer's (github.com/mshumer, Claude of Duty). Skill by Jay E at RoboNuggets (github.com/robonuggets/gauntlet-loop), licensed CC BY 4.0. Changed for this kit: a safety stop with a round limit was added, /goal replaced /loop (Anthropic's /goal docs and Claude Code best practices), and a must-pass fact and function check plus fix-only-the-gap rule, adapted from the santa-method skill in github.com/affaan-m/ECC (MIT).