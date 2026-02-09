# Jarvis State Schema

## File Location

`coordination/jarvis/state.json`

Written by the Drone sidecar every 60 seconds. Atomic write (write to .tmp, rename).

## Top-Level Fields

| Field | Type | Description |
|-------|------|-------------|
| `collected_at` | ISO 8601 | Timestamp of last collection |
| `collection_duration_ms` | number | How long collection took |
| `services` | object | Service health status |
| `inbox` | object | Inbox item count |
| `git` | object | Current git state |
| `telemetry` | object | Telemetry event summary (requires Ollama) |
| `threads` | object | Thread status summary (requires Ollama) |
| `agents` | array | Agent state summaries (requires Ollama) |
| `alerts` | object | Alert summary |

## services

```json
{
  "drone": {
    "status": "up",
    "commit_organizer": {
      "enabled": true,
      "autoStage": true,
      "bufferSize": 24,
      "lastEvent": "2026-02-07T09:57:27Z",
      "lastPreview": null,
      "ollamaHost": "http://host.docker.internal:11434"
    }
  },
  "rc_watcher": { "status": "down" },
  "plugin": { "status": "built" }
}
```

**Status values:** `up`, `down`, `built`, `missing`, `unknown`

- `drone`: Checked via internal healthCheck function (or HTTP /health fallback)
- `rc_watcher`: Checked via `curl http://localhost:27141/health`
- `plugin`: Checked for existence of `.obsidian/plugins/harness-telemetry/main.js`

## inbox

```json
{ "count": 14 }
```

Count of `.md` files in `00_Inbox/` (non-recursive, top-level only).

## git

```json
{
  "branch": "project/P31-vault-starter",
  "dirty": true,
  "uncommitted_count": 4
}
```

From `git branch --show-current`, `git status --porcelain`.

## telemetry

**Requires Ollama** -- null/empty when Ollama unavailable.

```json
{
  "total_events": 127,
  "recent_events": 127,
  "event_counts": {
    "USER_QUESTION": 24,
    "TOOL_PRE": 44,
    "TOOL_POST": 44,
    "SESSION_END": 6,
    "SESSION_START": 3,
    "AGENT_SPAWN": 6,
    "POLICY_BLOCK": 1,
    "POLICY_WARN": 12
  },
  "policy_warnings": [
    { "policy_id": "VOP-001", "tool": "Bash", "count": 12 }
  ],
  "error_rate": 0.0079,
  "last_activity": "2026-02-07T09:47:38Z"
}
```

Extracted by Ollama qwen3:8b from last 200 lines of `coordination/state.jsonl`.

## threads

**Requires Ollama** -- empty arrays when unavailable.

```json
{
  "active": [
    { "thread_id": "T-P30-VC-1", "status": "running", "progress": null }
  ],
  "completed_sessions": [
    { "name": "P31 Commit Drone", "thread_count": 9, "date": "2026-02-07" }
  ],
  "ci_queue_pending": 3
}
```

Extracted by Ollama from `coordination/harness-control.md`.

## agents

**Requires Ollama** -- empty array when unavailable.

```json
[
  {
    "agent_id": "nikola",
    "status": "running",
    "current_task": "P31 Session 2",
    "progress": 60
  }
]
```

Extracted by Ollama from `coordination/agent-state/agent-*.md` files.

## alerts

```json
{
  "unread_count": 1,
  "by_priority": { "P0": 0, "P1": 1, "P2": 0, "P3": 0 },
  "latest": "RC Watcher is down"
}
```

Summary of unresolved alerts. Full alert data available via `/jarvis/alerts` endpoint
or SQLite `alerts` table in `coordination/telemetry.db`.

## Dashboard Schema Mapping

When the dashboard skill reads state.json, it maps fields as follows:

| Dashboard field | Jarvis state source | Notes |
|----------------|-------------------|-------|
| `services` | `state.services` | Direct map |
| `threads` | `state.threads.active` | Map from Ollama extraction |
| `agents` | `state.agents` | Map from Ollama extraction |
| `telemetry` | `state.telemetry` | Direct map |
| `inbox` | `state.inbox` | Direct map |
| `scripts` | — | Dashboard collects (package.json) |
| `collab` | — | Dashboard collects (git log) |
| `session` | — | Dashboard reads session-context.json |

**Coverage:** Jarvis provides ~60% of dashboard data. Remaining 40% stays dashboard-collected.

## Freshness Rules

| Consumer | Max Age | Action if Stale |
|----------|---------|-----------------|
| `/jarvis status` | 2 minutes | Force collect |
| `/jarvis dashboard` | 2 minutes | Force collect |
| Dashboard skill | 2 minutes | Force collect, fallback to Tier 2/3 |
| Fallback (drone down) | 5 minutes | Use with "stale" warning |
| Fallback (drone down) | > 5 minutes | Direct tools only |
