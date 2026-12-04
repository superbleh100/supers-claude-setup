---
name: "product-lens"
description: "Validate the why before building through four product diagnostics — a YC-style product diagnostic that produces PRODUCT-BRIEF.md with a go/no-go recommendation, a founder review scoring product-market-fit signals, a user journey audit measuring time-to-value, and ICE feature prioritization. Use when pressure-testing product direction, choosing between features, sanity-checking a launch, or converting a vague idea into a product brief."
license: MIT
metadata:
  source: "github.com/affaan-m/ECC commit 4adeee6 (original origin: ECC)"
  adapted: "2026-12-01 with Skill Creator Plus"
---

# Product Lens — Think Before You Build

This skill owns product diagnosis, not implementation-ready specification writing. After a "go", use `intent-driven-development` to turn the brief into acceptance criteria.

Label each claim about users, market or traction FACT, INFERENCE or GUESS. Use `market-research` when a claim needs outside evidence.

## When to Use

- Before starting any feature — validate the "why"
- Weekly product review — are we building the right thing?
- When stuck choosing between features
- Before a launch — sanity check the user journey
- When converting a vague idea into a product brief before engineering planning starts

## How It Works

### Mode 1: Product Diagnostic

Like YC office hours but automated. Asks the hard questions:

```
1. Who is this for? (specific person, not "developers")
2. What's the pain? (quantify: how often, how bad, what do they do today?)
3. Why now? (what changed that makes this possible/necessary?)
4. What's the 10-star version? (if money/time were unlimited)
5. What's the MVP? (smallest thing that proves the thesis)
6. What's the anti-goal? (what are you explicitly NOT building?)
7. How do you know it's working? (metric, not vibes)
```

Output: a product brief (a Claude Doc in chats, or `PRODUCT-BRIEF.md` in a code project) with answers, risks, and a go/no-go recommendation. For a close go/no-go call, run `council` on it.

If the result is "yes, build this," the next step is `intent-driven-development`, not more founder-theater.

### Mode 2: Founder Review

Reviews your current project through a founder lens:

```
1. Read README, CLAUDE.md, package.json, recent commits (in a chat, ask the user for the README or links instead)
2. Infer: what is this trying to be?
3. Score: product-market fit signals (0-10)
   - Usage growth trajectory
   - Retention indicators (repeat contributors, return users)
   - Revenue signals (pricing page, billing code, Stripe integration)
   - Competitive moat (what's hard to copy?)
4. Identify: the one thing that would 10x this
5. Flag: things you're building that don't matter
```

### Mode 3: User Journey Audit

Maps the actual user experience:

```
1. Use the product as a new user (in a chat: open public pages with web fetch, or ask the user for screenshots of each step)
2. Document every friction point (confusing steps, errors, missing docs)
3. Time each step
4. Compare to competitor onboarding
5. Score: time-to-value (how long until the user gets their first win?)
6. Recommend: top 3 fixes for onboarding
```

### Mode 4: Feature Prioritization

When you have 10 ideas and need to pick 2:

```
1. List all candidate features
2. Score each on: impact (1-5) × confidence (1-5) ÷ effort (1-5)
3. Rank by ICE score
4. Apply constraints: runway, team size, dependencies
5. Output: prioritized roadmap with rationale
```

## Output

All modes output actionable docs, not essays. Every recommendation has a specific next step.

When a mode ends in a recommendation between options (go or no-go, which feature, which fix), put the option table before it, with "do nothing" as one row:

| Option | Money | Can it be undone? | What it can show | What it cannot show |
|---|---|---|---|---|

Then recommend the cheapest option that gives the information the decision needs, because a dearer test is waste when a cheaper one answers the same question. If you recommend a dearer option, name the needed information that no cheaper option gives.

## Integration

Pair with:
- `market-research` for outside evidence on users, market and competitors
- `council` for a close go/no-go call
- `intent-driven-development` when a "go" needs acceptance criteria
- `make-interfaces-feel-better` for UI polish findings from the journey audit