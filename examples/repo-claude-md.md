# Recipe App

Lifecycle (Claude Project Lifecycle page: https://example.com/sam/lifecycle)
- This project follows 8 steps: Start, Ask, Research, Decide, Design, Build, Check, Review. At the start of each session, tell me which step we are on.
- My facts and rules are in my Global Memory doc: https://example.com/sam/global-memory
- Rules: follow the rules in my Global Memory doc and in `~/.claude/CLAUDE.md` when it exists. In a cloud session that file is not there, so read the memory doc.
- Goal: a family recipe app: a shared recipe list first, then a weekly meal plan, then a shopping list.
- First deliverable: the shared recipe list, with add, edit and search.
- Research: when I ask you to research, check or compare something, start. When a question comes up on its own and the project notes cannot answer it, ask me first: "Research it, or do you know?"
- Project state: keep it in STATE.md in this folder. Update it at the end of each session.
- End of each long session: run the thread-review skill.
