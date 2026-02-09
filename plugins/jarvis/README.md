# Jarvis

> Nikola's AI assistant layer — shared intelligence service for the Teslasoft harness.

Jarvis reads pre-collected state from the Drone sidecar, surfaces alerts, answers ad-hoc queries, and provides instant dashboard data. It replaces manual multi-file collection with a single JSON read (~88% token savings).

## Architecture

```
┌─────────────────────────────────┐
│ Jarvis Skill (Claude Plugin)    │
│ Commands: /jarvis, /jarvis      │
│   status, alerts, query,        │
│   collect, health, dashboard,   │
│   monitor, policies             │
│ Reads: state.json, SQLite DB    │
└──────────────┬──────────────────┘
               │ HTTP + File I/O
┌──────────────┴──────────────────┐
│ Jarvis Sidecar (Drone Module)   │
│ 60s collection loop             │
│ SQLite extraction (<10ms)       │
│ 16 alert rules (P0-P3)         │
│ Writes: state.json, SQLite DB  │
└─────────────────────────────────┘
```

## Commands

| Command | Description | Roles |
|---------|-------------|-------|
| `/jarvis` | Brief status: services, inbox, branch, alerts | All |
| `/jarvis status` | Same as `/jarvis` | All |
| `/jarvis alerts` | List unresolved alerts by priority | All |
| `/jarvis alerts resolve <id>` | Mark alert resolved | All |
| `/jarvis query <question>` | Ad-hoc question from state + Ollama | All |
| `/jarvis collect` | Force immediate collection cycle | All |
| `/jarvis health` | Detailed service health breakdown | All |
| `/jarvis dashboard` | Full state for dashboard rendering | Nikola |
| `/jarvis monitor` | Check sidecar monitoring loop status | Nikola |
| `/jarvis policies` | Policy compliance report from telemetry | Nikola, Architect |

## HTTP Endpoints

All served by the Drone sidecar at `http://localhost:3737`.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/jarvis/status` | GET | Latest state.json |
| `/jarvis/alerts` | GET | Unresolved alerts array |
| `/jarvis/alerts/:id/resolve` | POST | Mark alert resolved |
| `/jarvis/query` | POST | Ad-hoc question `{ question: "..." }` |
| `/jarvis/collect` | POST | Force collection cycle |
| `/jarvis/monitor` | GET | Monitor loop status |
| `/jarvis/monitor/start` | POST | Start monitoring loop |
| `/jarvis/monitor/stop` | POST | Stop monitoring loop |

## pnpm Scripts

```bash
pnpm jarvis:status      # GET /jarvis/status
pnpm jarvis:alerts      # GET /jarvis/alerts
pnpm jarvis:collect     # POST /jarvis/collect
pnpm jarvis:monitor     # GET /jarvis/monitor
```

## State File

`coordination/jarvis/state.json` — written every 60s by the Drone sidecar.

**Top-level fields:** `collected_at`, `services`, `inbox`, `git`, `telemetry`, `threads`, `agents`, `alerts`

See `skills/jarvis/references/state-schema.md` for full field documentation.

## Alert Priorities

| Priority | Action | Behavior |
|----------|--------|----------|
| **P0** | ESCALATE | Show immediately. Cannot be ignored. |
| **P1** | ACT | Propose fix on next status check. |
| **P2** | NOTIFY | Badge count only. No interruption. |
| **P3** | LOG | Silent. Visible in `/jarvis alerts` only. |

Escalation: P3 -> P2 (30 min) -> P1 (1 hour). P1 never auto-promotes to P0.

## Fallback Strategy

When the Drone sidecar is unreachable:

1. **Cached state:** Use `state.json` if < 5 min old (marked "stale")
2. **Direct tools:** Services via curl, inbox via Glob, git via Bash
3. **Unavailable:** Telemetry, threads, agents require Ollama — shown as "No LLM"

## Plugin Structure

```
jarvis/
├── .claude-plugin/
│   └── plugin.json          # Plugin manifest
├── README.md                # This file
└── skills/
    └── jarvis/
        ├── SKILL.md          # Main skill documentation
        └── references/
            ├── commands.md    # Detailed command reference
            └── state-schema.md # state.json field docs
```

## Testing

The Jarvis sidecar has comprehensive test coverage across three tiers:

| Tier | File | Tests | Description |
|------|------|-------|-------------|
| Unit | `coordination/drone/lib/jarvis/jarvis.test.js` | 40 | AlertEngine, OllamaTasks, JarvisCollector, HTTP endpoints |
| Unit (SQLite) | Same file, SQLite section | 10 | SQLite extraction, shape matching, fallback to Ollama |
| **Pipeline E2E** | `coordination/drone/lib/pipeline.e2e.test.js` | 6 | **Full integration:** file → event → Ollama → Jarvis state |

The **pipeline E2E test** is the only test that validates the complete event-driven flow end-to-end:

```
File creation → TOOL_POST event → Watcher → Commit Drone buffer
    → Ollama commit message → Jarvis collect → state.json persistence
```

Run: `pnpm test:pipeline` (requires Drone + Ollama running)

## Related

- `coordination/drone/lib/jarvis/` — Drone sidecar module (collector, alert engine, Ollama tasks)
- `coordination/drone/lib/pipeline.e2e.test.js` — Full pipeline E2E test
- `coordination/jarvis/state.json` — Pre-collected state (written by sidecar)
- `coordination/telemetry.db` — SQLite database (events, agents, threads, alerts)
- `.claude/skills/dashboard/` — Dashboard V2 skill (primary consumer)
- `docs/plans/2026-02-07-jarvis-agent-design.md` — Design document

## License

MIT — Teslasoft
