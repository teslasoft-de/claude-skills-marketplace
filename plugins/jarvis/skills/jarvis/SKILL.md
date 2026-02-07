---
name: jarvis
description: |
  AI assistant layer for the Teslasoft harness. Reads pre-collected state from
  the Drone sidecar, surfaces alerts, answers ad-hoc queries, and provides
  instant dashboard data.
triggers:
  - /jarvis
  - /jarvis status
  - /jarvis alerts
  - /jarvis query
  - /jarvis collect
  - /jarvis health
  - /jarvis dashboard
  - /jarvis monitor
  - /jarvis policies
negative_triggers:
  - git operations
  - project creation
  - real-time monitoring
---

# Jarvis

Nikola's AI assistant layer -- reads pre-collected state from the Drone sidecar,
surfaces alerts, answers ad-hoc queries, and provides instant dashboard data.

## When to Use

- Starting a session -- get instant status without manual file reads
- Checking service health, inbox count, or telemetry metrics
- Reviewing and resolving alerts (P0-P3 priority)
- Answering ad-hoc questions about vault state
- Dashboard Phase 1 data collection (replaces manual Ollama calls)
- Any role needing a quick system status brief

## When NOT to Use

- Creating or modifying projects/goals (use vault templates)
- Git operations (use collab skill)
- Real-time monitoring (use drone TUI directly)
- When drone sidecar is not running AND you need telemetry/thread data
  (direct tools fallback handles services/inbox/git only)

## Commands

| Command | Description | Roles |
|---------|-------------|-------|
| `/jarvis` | Brief status: services, inbox, branch, alerts | All |
| `/jarvis status` | Same as `/jarvis` | All |
| `/jarvis alerts` | List unresolved alerts by priority | All |
| `/jarvis alerts resolve <id>` | Mark alert resolved | All |
| `/jarvis query <question>` | Ad-hoc question answered from state + Ollama | All |
| `/jarvis collect` | Force immediate collection cycle | All |
| `/jarvis health` | Detailed service health breakdown | All |
| `/jarvis dashboard` | Full state for dashboard rendering (Nikola) | Nikola |
| `/jarvis monitor` | Check sidecar monitoring loop status | Nikola |
| `/jarvis policies` | Policy compliance report from telemetry | Nikola, Architect |

## Procedure

### For `/jarvis` or `/jarvis status`

1. **Read state file:** `coordination/jarvis/state.json`
   - If file exists AND `collected_at` < 2 minutes ago: use directly
   - If file missing or stale: call `POST http://localhost:3737/jarvis/collect`
   - If drone unreachable: use direct tools fallback (see Fallback section)

2. **Read alerts:** `GET http://localhost:3737/jarvis/alerts` or parse state `alerts` field

3. **Render brief:**
   ```markdown
   ### Jarvis Status

   | Services | Inbox | Branch | Telemetry | Alerts |
   |----------|-------|--------|-----------|--------|
   | [N]/3 up | [N] items | [branch] | [N] events | [summary] |

   > **[P0/P1 alerts shown here if any]**
   ```

### For `/jarvis alerts`

1. Fetch: `GET http://localhost:3737/jarvis/alerts`
2. If drone down: read `coordination/jarvis/alerts.jsonl`, filter `resolved: false`
3. Render table sorted by priority (P0 first):

   ```markdown
   | ID | Priority | Message | Suggested Fix | Age |
   |----|----------|---------|---------------|-----|
   ```

4. Offer resolution actions via AskUserQuestion

### For `/jarvis alerts resolve <id>`

1. Call: `POST http://localhost:3737/jarvis/alerts/<id>/resolve`
2. Confirm resolution to user

### For `/jarvis query <question>`

1. Read `coordination/jarvis/state.json` for context
2. If answer is in state data: respond directly from JSON (no Ollama needed)
3. If answer needs analysis: call drone's query endpoint
   `POST http://localhost:3737/jarvis/query` with `{ "question": "<question>" }`
4. If drone down: answer from state.json best-effort, note limitations

### For `/jarvis collect`

1. Call: `POST http://localhost:3737/jarvis/collect`
2. Wait for response (may take 7-30s depending on Ollama availability)
3. Render updated status brief

### For `/jarvis health`

1. Read state `services` field
2. For each service, show detailed info:
   - Drone: status, commit_organizer config, buffer size
   - RC Watcher: status, port check
   - Plugin: status, build info

### For `/jarvis dashboard` (Nikola only)

1. Read `coordination/jarvis/state.json`
2. Return full state object for dashboard rendering
3. Dashboard skill handles schema mapping and UI rendering
4. See references/state-schema.md for field documentation

### For `/jarvis monitor`

1. Call: `GET http://localhost:3737/jarvis/monitor`
2. Show: running status, interval, last collection time, collection duration

### For `/jarvis policies` (Nikola, Architect)

1. Read state `telemetry.policy_warnings` field
2. Show policy violation summary:
   - Warning count by policy_id
   - POLICY_BLOCK events (from telemetry event_counts)
   - Error rate

## Fallback Strategy

When the drone sidecar is unreachable:

```
1. Try: Read coordination/jarvis/state.json
   → If exists and < 5 min old: use (mark as "cached")
   → If exists and > 5 min old: use with warning "stale data"

2. Try: Direct tools fallback (no Ollama, no drone)
   → Services: curl health endpoints directly
   → Inbox: Glob 00_Inbox/**/*.md, count results
   → Git: Bash git branch + git status
   → Telemetry: NOT AVAILABLE (requires Ollama)
   → Threads: NOT AVAILABLE (requires Ollama parsing)
   → Agents: Read coordination/agent-state/*.md frontmatter

3. Render with limitations noted:
   "Drone offline -- showing direct checks only.
    Telemetry and thread data unavailable."
```

## Alert Priorities

| Priority | Action | Behavior |
|----------|--------|----------|
| **P0** | ESCALATE | Show immediately. Cannot be ignored. |
| **P1** | ACT | Propose fix on next status check. |
| **P2** | NOTIFY | Badge count only. No interruption. |
| **P3** | LOG | Silent. Visible in `/jarvis alerts` only. |

Escalation: P3 -> P2 (30 min) -> P1 (1 hour). P1 never auto-promotes to P0.

## Error Handling

| Failure | Fallback |
|---------|----------|
| Drone unreachable | Use cached state.json, then direct tools |
| state.json missing | Force collect, or direct tools |
| state.json malformed | Direct tools fallback |
| Ollama unavailable | state.json has partial data (no threads/agents/telemetry) |
| Alert endpoint fails | Read alerts.jsonl directly |
| Query endpoint fails | Answer from state.json best-effort |

## Security

- **Read-only by default** -- Jarvis reads state, never modifies vault content
- **Alert resolution** is the only write action (marks alerts resolved)
- **No secrets exposed** -- state.json contains no credentials or absolute paths
- **Role-restricted commands** -- `/jarvis dashboard`, `/jarvis monitor`, `/jarvis policies` are Nikola/Architect only

## References

- [Commands Reference](references/commands.md) -- Detailed command documentation
- [State Schema](references/state-schema.md) -- state.json field documentation

## Metadata

```yaml
author: Christian Kusmanow / Claude
version: 1.0.0
last_updated: 2026-02-07
source: docs/plans/2026-02-07-jarvis-agent-design.md
change_surface: references/ (command updates, schema changes)
extension_points: references/commands.md (new commands)
```
