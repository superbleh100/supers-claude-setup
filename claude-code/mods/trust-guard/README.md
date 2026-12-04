# Trust Guard

A Claude Code mod that enforces your "ask me first" layer of trust. Before Claude sends a message, posts, pays, changes a calendar or a scheduled task, deletes through a connector, pushes code or sends data to a website, Trust Guard stops the call and asks "Run it?" with Cancel and Proceed. Nothing runs without Proceed. It makes no network calls, writes no files and stores nothing. Plain file deletes in the shell are left to the Blast Radius mod.

Install for this session: claude --plugin-dir ./trust-guard
