---
name: re-evaluating-projects
description: "Re-evaluates a running project and gives a one-page verdict (continue, change the rules, or pause) from a full fact table, a product diagnostic, a four-voice council, an architecture and plan review, and blind critics. Use when the user asks to re-evaluate, re-assess or sanity-check a project, asks if a project should continue, pivot, change its rules, pause or stop, or says a project is stuck."
---

# Re-evaluating Projects

Answers one question about a project that already has a record: continue, change the rules, or pause. The output is a one-page verdict the owner can act on. A re-evaluation is only as good as its facts, so every step draws from one checked fact table, and a reviewer who did not write the work grades it.

## Rules for every run

1. **Fact table before any writing.** Read every record, not a sample, because counts taken from a sample are wrong and each later step repeats them. Say "read N of N" for each kind of record.
2. **The evidence answer first, the preference second.** State the answer the evidence supports, even when it is only "not this option". Label any preference beyond it GUESS.
3. **Compare like with like.** Before you compare figures made under different rule sets, definitions or prompts, restate them under the current rule set. If you cannot, write "not comparable" and do not name a cause for the difference.
4. **An unreliable estimate stays unreliable.** After you argue that a figure cannot be trusted, use it only as a condition ("if the cost estimate is near right, then ..."), never as a fact.
5. **Cheapest information first.** Before each recommendation between options, write the option table (below) and recommend the cheapest option that gives the information the decision needs.
6. **Name the rule change.** For each step of a recommended plan, write "Rule change needed:" with the document and section, or "none". The project's rule set (a mandate, a brief, CLAUDE.md) belongs to the owner: quote it, never edit it.
7. **Read only.** The run changes no code and no rule text, opens each database in read-only mode, and spends no project money without the owner's yes.

## Workflow

Copy this checklist into the reply and tick it off:

```text
Re-evaluation progress:
- [ ] 1 Framed: question, options, records, bar for the verdict
- [ ] 2 Fact table built from every record
- [ ] 3 Product diagnostic written
- [ ] 4 Council run on checked facts
- [ ] 5 Architecture and plan review written
- [ ] 6 Blind critic passed on the review, or open fails shown
- [ ] 7 One-page verdict with diagram, graded against the bar
- [ ] 8 Delivered, check results shown
```

**1. Frame.** Write the question in one sentence, the options (default: continue, change the rules, pause), the constraints, and a list of the records: state files, rule set, roadmap, logs, digests or reports, grades, cost ledger, code. Ask the user for the bar the verdict must meet. If they have none, offer two or three named, fetchable references, as `gauntlet-loop` does, and wait for the pick. Done when the user has confirmed the question and the bar.

**2. Build the fact table.** One row for each fact a later step may use: fact, value, source file, label (FACT, INFERENCE or GUESS), and the rule set it was made under. Count things from the files themselves; do not copy a count from a summary. Read whole each record that can decide the question: results, grades, the ledger, the rule set, the state files. Supporting records (code, traces, specs) may be "listed N of N, not read", and each is then a named limit. When two sources disagree, the primary record wins over a summary, and the table shows both values. An earlier verdict or review is a claim to recount, not a fact. Done when each kind of record has a "read N of N" or "listed N of N" line and N equals N.

**3. Product diagnostic.** Run `product-lens` Mode 1 with the project as the product and its owner as the customer. Figures come from the fact table only. Apply Rule 2 to its lean. Done when the brief exists and each figure in it matches a table row.

**4. Council.** Run `council`. Build the context block from fact-table rows with their labels, so no voice repeats an unchecked claim as a fact. Record the four positions, the strongest dissent and the limits. Done when the council record exists.

**5. Review the architecture and the plan.** Keep this order, because a sound design on data that cannot answer the question still fails:
   1. Goal and data sufficiency: use Steps 1 to 3 of `designing-systems` as a review lens. One row for each question the plan asks: the data that answers it, and Enough, Partial or Missing.
   2. Failures in the record, each a FACT with its source.
   3. Failures expected in stages not built yet, each an INFERENCE. Keep the two lists apart, because the first is evidence and the second is a forecast.
   4. Alternative structures, with "pause" as one of them, then the option table.
   5. The recommendation, in steps (Rule 6). If the project has an agent loop, check it with `loop-design-check`.
   Done when the recommendation contradicts no earlier section.

**6. Blind critic on the review.** Give a fresh subagent, read-only, the review and the records, not your reasoning. It does two jobs: verify each load-bearing fact against the files, and argue the strongest case against the recommendation, which includes a search for a cheaper option that gives the same information. For each fault, return to the step that owns it, fix it and send the new text to a new critic, up to 3 rounds. Write each round's result into the review. If the final text was not graded, say so in the review. If no subagent tool exists, use the fallback in `designing-systems` Step 8. Done when a critic accepts, or the user has seen what still fails.

**7. Write the verdict.** One page, from the template below, with one diagram of the recommended order of work drawn with `diagram-design` (9 parts or fewer). A fresh critic grades it against the bar from Step 1, up to 3 rounds. Done when it wins against the bar, or the user accepts the open fails.

**8. Deliver.** In a code project, write `PRODUCT-BRIEF.md`, `COUNCIL.md`, `ARCHITECTURE-REVIEW.md` and `VERDICT.md` in the folder the user names (default `docs/reevaluation/`); in a chat, use Claude Docs. When a later step corrected a fact, correct the fact table and each earlier document that used it, and say so in that document. End with the checklist as a table: step, check, result. If a check failed, return to Step 2 when a fact was wrong, or to the step that owns the fault.

## Option table

One row for each option, with "do nothing" or "pause" always a row. Money is a cap or a measured cost; label an estimate.

| Option | Money | Can it be undone? | What it can show | What it cannot show |
|---|---|---|---|---|

Example row: "Build only, nothing public | up to $300 | the money, no; nothing else is committed | if the agents can build a product, and the real build cost | anything about customers".

Recommend the cheapest row that can show what the decision needs. If you recommend a dearer row, name the needed information that no cheaper row can show.

## Verdict template

A sensible default; keep it to one page.

```markdown
# Re-evaluation verdict: [project]
[date]. For [owner]. This page changes no code and no rule text.

## Verdict: [continue | change the rules | pause]
[Two lines: what changes and what stays. Link to the diagram. Define each special term.]

## Why
[Three to five numbered reasons, each labelled FACT or INFERENCE.]
**Why not [each other option]:** [one or two lines each]

## The new order
| Step | What happens | Money | Ends when |

## Decisions only the owner can make
[Numbered. Each names the rule text it changes, and the step that needs it.]

## Limits
[What this verdict does not show, and which evidence was not used.]

## Next action
[One action, one owner.]
```
