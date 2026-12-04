---
name: "designing-systems"
description: "Designs a system, pipeline, service or tool from a goal to a full, checked design with data proof, real diagrams, a visual page and a blind critic. Use when the user asks to design, architect or plan a system."
---

# Designing Systems

Turns a goal into a design the user can see, trust and build from. A design is done only when it proves the data and parts it relies on can deliver the goal, so start from the goal and the data, not from a favourite architecture.

## Rules for every run

1. **Goal and data before boxes.** No component, tool or storage choice until Steps 1 to 3 are done, because a design built on data that cannot answer the question fails late and costs the most.
2. **Label every claim.** FACT (two independent sources, or seen in the data itself), INFERENCE (one source or a pattern), GUESS (judgment). Name the source and its date. A wrong FACT does more harm than an honest GUESS.
3. **Every choice has a trade-off.** For each major choice say what it solves, what it makes worse and what would make you change it. Never name a tool without this.
4. **Real diagrams only.** Draw with the `diagram-design` skill, version 2.6 or newer (when it is not available, draw an SVG in the visual page and say why). Never ASCII art. Each diagram has a title, labels and 9 parts or fewer; if more, one overview plus detail diagrams.
5. **Fit the size.** Design for the real scale and the real owner. A weekly job on one computer does not need queues, clusters or cloud services; say so instead of adding them.
6. **The critic is someone else.** The session that wrote the design has argued itself into it, so a fresh reviewer grades it (Step 8).

## Workflow

Copy this checklist into the reply and tick it off:

```text
Design progress:
- [ ] 1 Goal framed: questions, users, constraints, out of scope
- [ ] 2 Data and inputs researched, each source labelled
- [ ] 3 Data sufficiency matrix: every question mapped to data, gaps named
- [ ] 4 Scale estimated
- [ ] 5 Components and data flow designed, diagrams drawn
- [ ] 6 Trade-offs and decision records written
- [ ] 7 Failure modes tested
- [ ] 8 Blind critic passed against the quality bar
- [ ] 9 Design doc and visual page delivered, check results shown
```

**1. Frame the goal.** Write the goal in one sentence, then the exact questions or outputs the system must produce, who uses them, constraints (budget, computer, schedule, skills, legal) and what is out of scope. If a key item is unknown, ask the user, one question at a time. Done when each output is concrete enough to test, for example "a list of library books overdue 30 days or more", not "find good deals".

**2. Research the data and inputs.** For each source: owner, link, fields, update rate, last update, coverage, licence or terms, access method, known quality problems. When the domain or the sources are new to the user, follow the `researching-new-fields` method (mixed source types, two sources or a label, open the page). Open or download a sample of each data source when you can, because documentation is often wrong. Done when each source has a row with labelled claims.

**3. Prove the data is enough.** Build the data sufficiency matrix (template under "Design doc template" below): one row for each question or rule from Step 1, the fields that answer it, how they join, the result (Enough, Partial, Missing) and the plan for each gap. Check join keys and date ranges on real samples. If a core question is Missing, stop and tell the user before you design further: the goal or the sources must change. Done when no row is blank.

**4. Estimate scale.** Rows, file sizes, run time, growth per year, cost. Rough numbers are fine; label them. Done when the numbers decide the size of the design (Rule 5).

**5. Design the parts.** Components, data flow from source to output, storage, schedule, interfaces, and how the user sees the output. Draw an overview diagram and a data flow diagram (Rule 4). Done when each output from Step 1 can be traced through the diagram back to a source.

**6. Weigh the trade-offs.** For each major choice, write a short decision record (format under "Design doc template" below) with at least two real options, and choose the cheapest option that gives what the design needs to know. Done when each tool or pattern named in Step 5 has a record.

**7. Test failure modes.** For each part ask: what if it is down, late, wrong, changes format, or grows 10 times? Include stale data and stale outputs (what triggers a rebuild, and how a reader sees that an output is old), schema changes, bad joins, partial runs and legal limits. Give detection and recovery for each. Done when no part lacks a failure row.

**8. Blind critic.** Give a fresh reviewer (a subagent with no part in the writing) the design and the "Quality bar" section below only, not your reasoning. It grades each bar item pass or fail with evidence and compares the doc with the named reference in that section. For each fail, return to the step that owns it (a fail on check c goes back to Step 3), fix it and grade again, up to 3 rounds; then show the user what still fails. This is the `gauntlet-loop` pattern used directly. If no subagent tool exists (a normal chat), ask the user to paste the design and the Quality bar into a new chat as the critic; if they cannot, do a second pass in a fresh context and label the grades "one-context review, not independent". Done when core checks a to d pass and the user accepts any other open fails.

**9. Deliver.** Write the design doc (a Claude Doc when that tool exists, otherwise a .md file) using the design doc template, and a visual page (an Artifact) that shows the goal, the diagrams, the sufficiency matrix with colours for Enough, Partial and Missing, the open risks and the next steps. End with the four core checks (a to d) as a table with the critic's grade and evidence for each, then the result of each step's "done when" check. If a check failed, return to that step.

## Design doc template

A sensible default. Keep the section order; adapt the depth to the system. Sections 3 and 4 are never left out, because they are the proof that the design can work.

### Doc sections

1. **Summary** - the goal in one sentence, the answer to "can the data do it?" (yes, partly, no), and the recommended design in three lines, then a short glossary of every special term the doc uses, because a reader new to the project stops at the first undefined word.
2. **Goal and scope** - questions or outputs, users, constraints, out of scope, success measure.
3. **Data available** - the data source table.
4. **Is the data enough?** - the data sufficiency matrix and the plan for each gap.
5. **Scale** - the estimates, labelled.
6. **Design** - overview diagram, data flow diagram, each component with its job, inputs, outputs and storage.
7. **Decisions** - one decision record for each major choice.
8. **Failure modes** - the failure mode table.
9. **Risks and open questions** - each with an owner and the next step.
10. **Next steps** - start with a backup step, then the build steps, each small enough for one change (one pull request or one sitting), with a two-line brief, its check and its own undo (one shared "restore the backup" line is not enough, because it hides the steps that change other places).

### Data source table

| Source | Owner and link | Key fields | Updated | Last update seen | Coverage | Terms | Access | Known problems | Label |
|---|---|---|---|---|---|---|---|---|---|

Example row: "Library loans | library open-data portal, link | book ID, due date, branch | daily | date seen on the page | one library system only | open data licence | CSV download | some book IDs lack a branch code | FACT (opened sample)".

### Data sufficiency matrix

| # | Question or rule | Fields that answer it | Join path | Result | Gap and plan | Label |
|---|---|---|---|---|---|---|

Result is one of **Enough**, **Partial** or **Missing**. Example: "Overdue 30 days or more | today minus due date; renewals not in any source | book ID across loans and renewals | Partial | renewals unknown, so name the result 'estimated overdue' and flag it | INFERENCE".

### Decision record

```markdown
### Decision: [title]
Status: Proposed | Accepted
Context: [the forces at play, in two or three lines]
Options:
| Option | Solves | Makes worse | Money | Can it be undone? | What it can show | What it cannot show | Fit for the real scale |
|---|---|---|---|---|---|---|---|
Decision: [the cheapest option that gives the needed information, and the main reason; for a dearer option, the needed information that no cheaper option gives]
Revisit when: [the change that would make us choose again]
```

### Failure mode table

| Part | Failure | How we detect it | What the system does | How we recover |
|---|---|---|---|---|

## Quality bar

The critic grades the design against every item below, pass or fail, with a quote or section as evidence. The design is not done until all four core checks (a to d) pass, because these are the user's own bar.

### Named reference

Compare the doc with "Design Docs at Google" by Malte Ubl (https://www.industrialempathy.com/posts/design-docs-at-google/): its sections on context and scope, goals and non-goals, the design, and alternatives considered. Say where this design is weaker than that standard and where it is as strong.

### Core checks (a to d)

a. **What we try to do.** The goal is one sentence, and each output or question can be checked as done or not done.
b. **What data is available.** Every source has owner, fields, update rate, last update, coverage and terms, from an opened page or sample. Key claims carry FACT, INFERENCE or GUESS and a source.
c. **The data is enough.** Every question has a matrix row with fields, a join path and a result. Each Partial or Missing row has a plan. A Missing core question goes to the user; it is not hidden.
d. **The user can see it all.** A visual page shows the goal, the diagrams, the matrix and the risks. A person new to the project can follow it.

### Further items

1. Each output traces through the diagrams back to a source.
2. Diagrams are real drawings, titled, labelled, 9 parts or fewer each. No ASCII art.
3. Each major choice has a decision record with at least two real options, a full option table, and the cheapest option that gives the needed information as the choice, or the reason for a dearer one.
4. The design fits the real scale and owner; no part exists only because large systems use it.
5. Every part has a failure row with detection and recovery, including stale data and format changes.
6. Risks and open questions each have a next step.
7. The doc uses plain words, defines each special term at first use, and gives the answer first.
8. Next steps are small build steps, each with a brief, a check and a way to undo it.

### Critic output

| Check | Item | Pass or fail | Evidence | Fix |
|---|---|---|---|---|

Then three lines: the biggest weakness, the comparison with the named reference, and the verdict (done or another round).