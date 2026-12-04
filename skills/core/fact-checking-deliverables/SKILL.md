---
name: fact-checking-deliverables
description: "Checks every claim and number in a finished page, document, deck or infographic against the project's data files and research, using a separate agent that did not write it, and returns a verdict table with must-fix and should-fix lists. Use when the user asks to fact-check, verify or check the numbers in a deliverable, or when a deliverable is about to be shown as done."
---

# Fact Checking Deliverables

A design critic judges how a deliverable reads. It does not catch a wrong number that reads well. This skill adds the missing check: each claim in the finished work is compared with the source of truth before the user accepts it.

## Rules for every run

1. **The checker did not write it.** The author has already argued itself into each sentence, so a separate agent with fresh context does the check. Hand it the deliverable and the sources, not your reasons. If no agent tool is available, do a second pass in a fresh context and tell the user it was not independent.
2. **Check what the reader sees.** Include text made by scripts: captions, feedback lines, closed boxes, alt text, footers. Errors hide in generated text because nobody reads it in the source.
3. **A weak source is a finding.** A claim that rests on an INFERENCE, on one source, or on a difference inside the error of a simulation is OVERSTATED, even when the number is right.
4. **Report, then fix.** The checker edits nothing except its report. The author fixes, and corrects the research files that carry the same error, so the next deliverable does not copy it.

## Workflow

Copy this checklist and tick it off:

```text
Progress:
- [ ] Step 1: Sources of truth ranked
- [ ] Step 2: Separate checker run
- [ ] Step 3: Findings verified and fixed
- [ ] Step 4: Result shown to the user
```

**Step 1. Rank the sources of truth.** List them in order: (1) data files that a saved script produced, (2) research documents with labelled claims, where a corrections section overrules the body, (3) arithmetic the checker can run. If the deliverable has no saved sources, say so and ask the user whether to check against the open web instead. Done when each source has a path and a one-line description.

**Step 2. Run the checker.** Give the separate agent the deliverable's path, the ranked sources, and this task:
- List every factual claim and every number in the visible and generated text.
- Give each one a verdict: SUPPORTED, WRONG, OVERSTATED or UNSUPPORTED (no source found), with the file and value it was checked against.
- Look hard at: dates and names; "always", "never", "first", "only", "most"; rounding and numbers rounded twice; ranges stated as general; rankings decided by a small margin; data embedded in the deliverable against the source files; text outside the project's scope; advice the project must not give.
- Write the table to one report file in the project, with a "Must fix" list (wrong, or misleading to the reader) and a "Should fix" list.
- Be strict. Do not give the deliverable the benefit of the doubt.

Done when the report file exists and every claim has a verdict.

**Step 3. Verify and fix.** The checker can be wrong too. For each must-fix item, confirm it against the source yourself, and re-run any number the checker computed that is not saved in the project. Then fix the deliverable and the research files, or record why an item is left. Rebuild and re-run the project's tests. If a fix adds a new claim, return to Step 2 for that claim.

**Step 4. Show the result.** Give the user the counts for each verdict, each must-fix item with its correction, the items left on purpose with the reason, the checker's findings you did not accept with the evidence, and what was not checked.

## Example

A page said a plan "saves from 20% to 30%". The data file held five cases in that range, so a first read passes it. The checker computed a sixth case at 12.0%: verdict OVERSTATED, must fix. The author confirmed 12.0% with the project's own script, changed the sentence to "in these five cases", and corrected the same line in the research summary.
