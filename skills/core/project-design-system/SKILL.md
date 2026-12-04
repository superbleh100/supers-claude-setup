---
name: "project-design-system"
description: "Sets up one design system for a project (DESIGN.md, CLAUDE.md rule, Design System page, diagram profile, chart rule). Use when the user asks for a project's design system, palette or style guide."
---

# Project Design System

One source file, many outputs. DESIGN.md in the repo holds the tokens and the rules; every other place (site CSS, Design System page, diagram profile, charts) copies from it, so a color changes in one place first.

## Rules for every run

1. **Build from what exists.** Read the live CSS, logo and any past design decisions before proposing colors, because a palette the site already uses and the user already accepted is cheaper and safer than a new one. Propose new colors only for real gaps (for example one color per category or product line).
2. **Measure, do not guess.** Check every text color against its background in each theme (4.5:1 or more; 3:1 for non-text marks) and check that colors meant to be told apart are far enough apart (OKLab distance about 10 or more). Report the numbers.
3. **Propose before applying.** Show a proposal page and a decision card first. The palette is the user's call; changes to the live site and to skills need their yes.
4. **Do not edit files another thread is changing.** Site CSS changes wait until other open work on the same files merges.
5. **Honor the user's look rules.** No uppercase or letter-spaced labels, no pill buttons, no rounded cards, no slogan headlines, unless the user's own rules say otherwise.

## Workflow

Copy this checklist and tick it off:

```text
Progress:
- [ ] Step 1: Inventory skills and the current look
- [ ] Step 2: Proposal page and decision card
- [ ] Step 3: DESIGN.md and the CLAUDE.md rule (PR)
- [ ] Step 4: Design System page on claude.ai
- [ ] Step 5: Diagram profile and chart rule (PR, needs yes)
- [ ] Step 6: Site CSS tokens and their first use (PR)
- [ ] Step 7: Log and remember
```

**Step 1. Inventory.** Search the user's skills for design-system, token and palette skills, and read each one's SKILL.md. Extract the current colors, fonts, radii and spacing from the project's CSS. Done when you have a table of skills (role: source, output or not needed) and a list of current tokens.

**Step 2. Propose.** Publish one page: the answer first, a diagram of how DESIGN.md feeds each output, the skills table, swatches with measured contrast, any new colors with their distance check, and sources. Then post a decision card (for example: keep palette and add gaps; keep palette only; new palette). Done when the user picks.

**Step 3. Write DESIGN.md** in the repo root in the open DESIGN.md format (Google Labs): YAML front matter with `colors` (a `light` set too if documents or print need it), `typography`, `rounded`, `spacing`, `components`, then prose sections: feel, colors with usage, typography, shape and spacing, look rules, components, diagrams and charts. Add a CLAUDE.md "Design" section: read DESIGN.md before any visual work, use its tokens, add new tokens there first. Parse the YAML and re-measure contrast; if either check fails, return to Step 3. Open a PR. Done when the PR is open and checks pass.

**Step 4. Build the Design System page.** Create it from the claude.ai "Design System" Artifact type and follow that type's instructions: `tokens.json` (dark and light themes), a README brand book, 3 to 5 static component previews that show the real components, and the cover. Use only example values marked as samples. Link the page from DESIGN.md. Done when the page publishes and its tokens match DESIGN.md.

**Step 5. Diagrams and charts** (after the user's yes). Copy the diagram-design skill's `references/style-guide.md`, set its semantic roles, series palette, typography and radii from DESIGN.md, set sentence-case labels, and save it as a profile with the skill's profile header. Commit it as `design/diagram-design-<slug>.md` with a `.diagram-design` file (`profile: <slug>`), and copy it to `~/.diagram-design/profiles/`. In DESIGN.md and CLAUDE.md, say charts use DESIGN.md colors instead of the dataviz default palette. Do not edit skill files. Done when every text role clears 4.5:1 in both skins and the PR is open.

**Step 6. Site CSS.** Add any new tokens to the site's `:root` and give them one real use (for example a marker stripe). Build, run the repo's checks, and screenshot the changed pages. If a check fails or a screenshot looks wrong, return to the start of Step 6. Done when checks pass and the PR is open with screenshots.

**Step 7. Log and remember.** Add a row to the System inventory in the user's memory doc for each rule or setup change. Save a project memory note with the palette, the links and the open steps. Done when both exist.