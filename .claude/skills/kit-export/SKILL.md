---
name: kit-export
description: "Compares the user's live Claude setup (skills, rules, memory doc tables, tools) with their public setup repository, and brings the repository up to date with personal details removed. Use on /kit-export, 'check the repo for differences', 'update my public setup', or right after a System inventory row is added."
---

# Kit export

This skill keeps a public copy of the user's setup in step with the live setup. The live setup is the source; the repository is a cleaned copy. `scripts/export-diff.js` finds what changed since the last export and merges it in, and it holds back anything that could carry a personal detail. Full guide: `docs/export.md`.

Export list: {{EXPORT_LIST}}
Repository: {{EXPORT_REPO}}

If a line still shows a double-brace name, read `EXPORT_LIST` and `EXPORT_REPO` from `kit.config.json` instead. If a value is empty or says "not set up yet", stop and point the user to `docs/export.md`, "Set it up".

## Rules

1. **Nothing personal goes out.** A file goes into the repository only when the privacy scan passes. Never edit `privacy-words.txt` or the export list to make a scan pass; fix the text instead.
2. **New parts wait for the user.** A part with status NEW is never added until the user says include or exclude. Ask once per run, with all NEW parts in one list.
3. **Delivery follows the export list.** The `delivery` value in the export list says how a change reaches GitHub: `ask-push` (get everything ready, ask the user "Push this?" with the list of changes, push to the main branch on their yes), `pull-request` (open one, the user merges), or `report` (stop after the report). Never push without that value's rule being met.
4. **Report mode is safe to run any time.** It reads and changes nothing.

## Steps

Copy this checklist into the first reply, and show it again, ticked, in each later reply:

```text
Kit export progress:
- [ ] 1 Live sources collected
- [ ] 2 Report shown
- [ ] 3 Decisions made
- [ ] 4 Changes applied, held items resolved
- [ ] 5 Repository checks PASS
- [ ] 6 Delivered (asked to push, pull request, or report)
```

**1. Collect the live sources.** The export list names them. Two of them only Claude can write:
- **Rules:** write the personal preferences text from the start of this session, word for word, to the export list's rules file (`live/preferences.txt` by default). If this session has no preferences text, say so and leave the file as it is.
- **Global Memory doc tables:** read the doc, save the raw read result to a file, then run `node scripts/doc-sections.js <read file> <live folder> "6. System inventory" "7. Project standard"`.

Skills come from the account sync folder; other parts are folders and files the export list names. Done when the live files are fresh.

**2. Report.** Work in a copy of the repository named on the Repository line; clone it if this session has none. Run `node scripts/export-diff.js --list <export list>`. Show a short table: part, status, what changed, in one line each (for a table, say "row 59 added", not the whole row). If a changed line holds a personal detail (a name, a private link), say so now. If everything is SAME or EXCLUDED, say so in one line and stop.

| Status | Means | Needs the user? |
|---|---|---|
| SAME, EXCLUDED | Nothing to do | No |
| CHANGED | The live part changed since the last export | Only for a report-only part or a personal detail |
| NEW | In the account, not in the export list | Yes: include or exclude |
| ADD | Included, not in the repository yet | Yes: its domain |
| REMOVED | Included, gone from the account | Yes: delete from the repository? |
| NO SOURCE, NO SNAPSHOT | A live path is wrong, or the part has no snapshot yet | Fix the path, or run `--init` |

**3. Decide.** Ask only when a row in the table above needs the user; put every question in one message. If nothing needs the user, go on to step 4. For each NEW part, ask: include (and in which group, `core` or `borrowed`) or exclude (with a short reason). Suggest a domain from `setup/catalog.json` for each include and each ADD part; if none fits, propose a new domain and let the user decide. Write each answer into the export list. A borrowed part needs its LICENSE and a line in THIRD-PARTY-NOTICES.md. For each REMOVED part, ask before you delete it from the repository.

**4. Apply.** Run the same command with `--apply`. Then, for each HELD item, open the draft in the held folder and finish it by hand:
- a merge clash: keep both meanings, in the repository's wording;
- a personal detail: replace it with a placeholder (see `kit.config.example.json`) or a neutral example. If it is a private link that will come back (a page URL, a name in a fixed phrase), add a `replace` pair to the export list instead (the link → its placeholder name in double braces, adding the key to `kit.config.example.json` if missing) and run `--apply` again, so later runs need no hand fix;
- a report-only part (inventory, Project standard): bring the change into `setup/memory-doc-template.md` or `setup/rules.md` if it is a general practice.

After you deal with a part by hand, run `--mark-seen <part>` so the next run does not show it again. Done when the held list is empty or each item left is explained.

**5. Check the repository.** Add each new part to `setup/catalog.json`, then run:
1. `node scripts/build-docs.js`
2. `node scripts/check-kit.js` (it also checks the README counts: fix them if it fails)
3. `node scripts/privacy-scan.js --words <the export list's privacy words file>`

If a check fails, fix the cause and go back to step 5.1.

**6. Deliver.** Commit with a message that lists the changed parts. Then follow `delivery` from the export list. For `ask-push`, send one short message: the changed parts, anything held and why, the check results, and the question "Push this?". Push only after the user's yes in words; if they say no, keep the commit and stop. For `pull-request`, push a new branch and open the pull request. End with one short report and the link.
