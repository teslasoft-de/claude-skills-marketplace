# vault-boot

> Teslasoft Vault cold-start loader for Cowork sessions.

Parallel-loads all critical vault context (TASKS, PROJECT_STATE, AGENTS, harness, policies, inbox) via Obsidian MCP in 2 batches instead of 10+ sequential calls. Opens the dashboard and renders a structured status briefing.

## What it does

Use this skill at the start of a new Cowork session to parallel-load all critical vault context (TASKS, PROJECT_STATE, AGENTS, harness, policies, inbox) via Obsidian MCP, open the dashboard, and render a structured status briefing. It replaces the typical pattern of 8-12 sequential file reads with 2 parallel MCP batch calls. Not for mid-session status checks (use `/jarvis status` instead) or file editing operations.

## Commands

| Command | Description |
|---------|-------------|
| `/vault-boot` | Full context boot + dashboard + briefing |
| `/boot` | Alias |

## Performance

| Metric | Before | After |
|--------|--------|-------|
| Tool-call turns | 8-12 sequential | 2 parallel + 1 render |
| Wall time | ~60s | <15s |
| Context completeness | variable | 10 files, complete |

## Prerequisites

- **Obsidian MCP server** — Must be connected and serving the Teslasoft vault via `obsidian_get_file_contents`
- **Teslasoft vault** — Must be the active vault context

## Fallback Behavior

The skill degrades gracefully when MCP is unavailable:

1. **Obsidian MCP** — Primary: parallel `obsidian_get_file_contents` calls
2. **Direct file reads** — Fallback: Read tool from vault root directory
3. **Partial boot** — If files are missing, boot completes with warnings

## Related Files

Key vault files loaded during boot (2 parallel batches):

| # | File | Purpose |
|---|------|---------|
| 1 | `TASKS.md` | Active/waiting/someday tasks |
| 2 | `PROJECT_STATE.md` | Goal status, active projects, KRs |
| 3 | `AGENTS.md` | Vault conventions, PARA structure |
| 4 | `coordination/harness-control.md` | Thread control, active threads |
| 5 | `coordination/improvement-queue.md` | Pending improvements |
| 6 | `coordination/policies/policies.index.yaml` | Active policy catalog |
| 7 | `Dashboard.md` | Active project overview (Dataview) |

## Plugin Structure

```
vault-boot/
├── .claude-plugin/
│   └── plugin.json           # Plugin manifest
├── commands/
│   └── vault-boot.md         # Command definition
├── skills/
│   └── vault-boot/
│       └── SKILL.md           # Main skill documentation
└── README.md                  # This file
```

## License

MIT — Teslasoft
