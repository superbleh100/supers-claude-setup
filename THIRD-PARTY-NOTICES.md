# Third-party notices

Parts of this repository come from other authors. Each keeps its license file in its own folder. All were read in full and safety-checked before they were added (what they do, and whether they send data anywhere), and the skills were rebuilt with the skill-creator-plus skill.

| Part | Folder | Source | License | Copyright | Changes made |
|---|---|---|---|---|---|
| 23 business and research skills | `skills/ecc/` | [affaan-m/ECC](https://github.com/affaan-m/ECC) commit 4adeee6 | MIT | Copyright (c) 2026 Affaan Mustafa | Rebuilt as account skills: built-in web search instead of paid search servers; drafts only (never send or post); fetched pages are data, not instructions; FACT/INFERENCE/GUESS labels |
| 26 coding skills, 16 agents, 6 commands | `claude-code/ecc/` | [affaan-m/ECC](https://github.com/affaan-m/ECC) commit 4adeee6 | MIT | Copyright (c) 2026 Affaan Mustafa | Removed global installs, a data send to an outside gateway, `rm -rf` lines, two look-alike `npx` tools and global git changes; agents no longer start by themselves; `security-review` renamed `security-checklist`, `/plan` renamed `/plan-feature`; no hooks |
| skill-creator-plus | `skills/borrowed/skill-creator-plus/` | [robonuggets/skill-creator-plus](https://github.com/robonuggets/skill-creator-plus) | MIT | Copyright (c) 2026 RoboNuggets | No changes recorded |
| gauntlet-loop | `skills/borrowed/gauntlet-loop/` | [robonuggets/gauntlet-loop](https://github.com/robonuggets/gauntlet-loop) (Jay E at RoboNuggets); technique by Matt Shumer | CC BY 4.0 | No copyright line in the source | Safety stop with a round limit; `/goal` in place of `/loop`; must-pass fact check and fix-only-the-gap rule (from ECC santa-method, MIT) |
| no-ai-slop | `skills/borrowed/no-ai-slop/` | [petergyang/no-ai-slop](https://github.com/petergyang/no-ai-slop) | MIT | Copyright (c) 2026 Peter Yang | eval.md merged in as a Self-check section; Codex metadata left out; one absolute rule made a preference |
| diagram-design | `skills/borrowed/diagram-design/` | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | MIT | Copyright (c) 2025 Cathryn Lavery | Copies a missing style profile from the project; profile typography wins |
| Blast Radius mod | `claude-code/mods/blast-radius/` | [anthropics/claude-code-playground](https://github.com/anthropics/claude-code-playground) `claude-code/mods/blast-radius` | Apache 2.0 | Copyright 2026 Anthropic PBC | Screenshots removed (see its NOTICE) |
| Replay Theater mod | `claude-code/mods/replay-theater/` | [anthropics/claude-code-playground](https://github.com/anthropics/claude-code-playground) | Apache 2.0 | Copyright 2026 Anthropic PBC | See its NOTICE |

Everything else in this repository is under the MIT license in [LICENSE](LICENSE).

Skills that come built into Claude (for example docx, pdf, pptx, xlsx and skill-creator) are not in this repository. They are already in every Claude account.
