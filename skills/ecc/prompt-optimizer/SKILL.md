---
name: prompt-optimizer
description: "Analyze a draft prompt, find missing context, match it to the skills and tools this user has, and return a ready-to-paste improved prompt with a short diagnosis. Advisory only, never does the task. Use when the user says optimize, improve or rewrite this prompt, help me prompt, or how should I ask Claude to do X; not for optimizing code or performance."
license: MIT
metadata:
  source: "github.com/affaan-m/ECC commit 4adeee6 (original origin: community (YannJY02))"
  adapted: "2026-12-01 with Skill Creator Plus"
---

# Prompt Optimizer

Analyze a draft prompt, critique it, match it to the user's own skills and
tools, and output a complete improved prompt the user can paste and run.

**Advisory only.** Do not do the task in the prompt: no code, no files, no
commands, no research beyond reading what is needed to diagnose. If the user
says "just do it", tell them to send the task as a normal request.

## When to Use

- "optimize / improve / rewrite this prompt", "help me prompt", "how should I ask Claude to..."
- The user pastes a draft prompt and asks for feedback

Not for: "optimize this code" or "optimize performance" (that is a task), or a
request to simply do the work.

## Pipeline

Run these phases in order, then present the Output Format.

### Phase 1: Where it will run

Ask or infer: a normal Claude chat, a Claude project, or Claude Code on a code
folder. This decides which tools the prompt can name. In Claude Code, read
`CLAUDE.md` and the project files (package.json, pyproject.toml...) to detect
the stack. In a chat, mark the stack "unknown" unless the user said it.

### Phase 2: Intent

Classify: build, fix, refactor, research, decide, write, design, review,
plan, data work. A prompt can have two intents; name both.

### Phase 3: Scope

| Scope | Sign | Prompt shape |
|---|---|---|
| Small | one answer or one file | one direct prompt |
| Medium | several steps, one topic | steps + a "done" definition + checks |
| Large | several sessions or deliverables | split into a sequence of prompts, each with its own done check |

### Phase 4: Match the user's tools

Check which skills are installed (the skills list in this session). Name only
skills that exist. Typical matches:

| Intent | Skills to name in the prompt |
|---|---|
| Learn a new field | researching-new-fields |
| Start a project | project-kickoff, then designing-systems |
| Market, competitors | market-research, competitive-platform-analysis |
| Product idea, go/no-go | product-lens, council |
| Leads, outreach (drafts) | lead-intelligence, brand-voice, investor-outreach |
| Content, launch (drafts) | content-engine, marketing-campaign, article-writing, seo |
| Must beat a real bar | gauntlet-loop |
| Facts must be right before publishing | santa-method |
| Clear acceptance criteria | intent-driven-development |
| An agent loop | loop-design-check, agentic-os |
| Diagrams | diagram-design |
| Academic evidence | scientific-thinking-literature-review |
| Code (Claude Code only) | /plan, tdd-workflow, verification-loop, /code-review |

### Phase 5: Missing context

Check the prompt for: goal, audience, inputs or sources, constraints, what
"done" looks like, checks, what NOT to do, output format, and anything that
sends, posts, pays or deletes (must say "ask me first"). If 3 or more critical
items are missing, ask up to 3 questions before writing the prompt.

## Output Format

Answer in the user's language and writing style.

1. **Diagnosis** - strengths in one line; then a table: Issue | Effect | Fix.
2. **Tools to use** - a table: Skill or tool | Why. Only installed ones.
3. **Improved prompt - full** - one fenced block, self-contained, with goal,
   context, steps, done definition with checks, limits, output format.
4. **Improved prompt - short** - one or two lines for a quick run.
5. **What changed and why** - a short table.

End with: "Not what you need? Tell me what to change, or send the task as a
normal request to have it done."

## Example

Draft: "research dog walking business ideas"

- Issues: no place, no budget, no decision to support, no output format.
- Tools: market-research, product-lens, council.
- Full prompt (shape): "Use market-research to size dog-walking demand in
  Springfield (sources dated, claims labeled FACT/INFERENCE/GUESS). Compare
  3 business models with product-lens. Done = a one-page brief with a go/no-go
  for a solo, agent-run model under $500 start cost, and 3 risks. Do not
  contact anyone."
