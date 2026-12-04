import type { Register } from 'claude-code'

// Trust Guard: the user's "ask me first" layer of trust, enforced in code.
// A rule that must hold every time belongs in a hook, not in prose: prose can be
// skipped or lost to compaction, a hook cannot.
//
// tool.call on every tool: if the call would send, post, pay, change a calendar
// or a schedule, delete through a connector, or push or publish from the shell,
// ask the user with the engine's own question dialog and run it only on Proceed.
// Plain rm in the shell is left to Blast Radius, which shows what it would delete.
// No network calls, no file writes, nothing stored.

// Verbs in an MCP tool's name that make it an ask-first action.
const RISKY_MCP = /(send|reply|forward|post|publish|tweet|share|invite|create_?event|update_?event|delete_?event|schedule|trigger|cron|pay|charge|refund|invoice|purchase|buy|order|transfer|checkout|subscribe|delete|remove|trash|archive|destroy)/i
// Words that mark an MCP tool as read-only even if a risky verb appears (list_scheduled_events).
const READ_ONLY_MCP = /(^|_)(get|list|search|read|find|fetch|query|lookup|describe|preview|draft)(_|$)/i

// Shell commands on the ask-first list, with the reason shown to the user.
const RISKY_BASH: ReadonlyArray<[RegExp, string]> = [
  [/\bgit\s+push\b/, 'push commits to a shared repository'],
  [/\b(npm|pnpm|yarn)\s+publish\b/, 'publish a package'],
  [/\bgh\s+(pr|issue|release)\s+(create|comment|merge|close)\b/, 'post or change something on GitHub'],
  [/\bgh\s+api\b.*-X\s*(POST|PUT|PATCH|DELETE)\b/i, 'send a write request to GitHub'],
  [/\bcurl\b.*(-X\s*(POST|PUT|PATCH|DELETE)\b|--data\b|\s-d\s|--form\b|\s-F\s)/i, 'send data to a website'],
  [/\b(sendmail|mailx?)\b/, 'send an email'],
  [/\bcrontab\b|\bschtasks\b|\bat\s+\d/, 'change a scheduled task'],
]

function reasonFor(tool: string, args: Record<string, unknown>): string | null {
  if (tool === 'Bash') {
    const command = String(args.command ?? '')
    for (const [pattern, reason] of RISKY_BASH) {
      if (pattern.test(command)) return `${reason}: ${command.slice(0, 160)}`
    }
    return null
  }
  if (tool.startsWith('mcp__')) {
    const name = tool.split('__').slice(2).join('__') || tool
    if (READ_ONLY_MCP.test(name) || !RISKY_MCP.test(name)) return null
    const server = tool.split('__')[1] ?? 'a connector'
    return `use ${name} on ${server}`
  }
  return null
}

function summarize(args: Record<string, unknown>): string {
  const parts: string[] = []
  for (const [key, value] of Object.entries(args)) {
    if (key === 'tool' || key === 'tool_use_id') continue
    const text = typeof value === 'string' ? value : JSON.stringify(value)
    if (text === undefined) continue
    parts.push(`${key}: ${text.length > 80 ? text.slice(0, 77) + '...' : text}`)
    if (parts.length === 4) break
  }
  return parts.join('; ')
}

export const register: Register = on => {
  on('tool.call', async ($, e, next) => {
    const args = e as unknown as Record<string, unknown>
    const reason = reasonFor(e.tool, args)
    if (reason === null) return next(e)

    const details = e.tool === 'Bash' ? '' : ` (${summarize(args)})`
    let answer = 'Cancel'
    try {
      answer = await $.ui.ask(`Trust Guard: Claude wants to ${reason}${details}. Run it?`, {
        options: ['Cancel', 'Proceed'],
        header: 'Ask first',
      })
    } catch {
      answer = 'Cancel' // dismissed, or nobody to ask: refuse
    }

    if (answer === 'Proceed') return next(e)
    return {
      deny: `Trust Guard held this action and did not run it: the user did not press Proceed. It would have: ${reason}. Do not retry it unless the user asks you to.`,
    }
  }).catch(($, e, next) =>
    next.called ? next(e) : { deny: 'Trust Guard: its check failed, so the action was not run. Ask the user.' },
  )
}
