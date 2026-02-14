# vault-boot

> Teslasoft Vault cold-start loader for Cowork sessions.

Parallel-loads all critical vault context (TASKS, PROJECT_STATE, AGENTS, harness, policies, inbox) via Obsidian MCP in 2 batches instead of 10+ sequential calls. Opens the dashboard and renders a structured status briefing.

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

- **Obsidian MCP server** — Must be connected and serving the Teslasoft vault via `obsidian_get_file_contents`. The MCP tools plugin (`mcp-tools` v0.2.27) must be installed and enabled in Obsidian with the Local REST API (`obsidian-local-rest-api` v3.4.2) running.
- **Teslasoft vault** — Must be the active vault context. The boot procedure reads 10 files and 3 directories from the vault root; all paths are resolved relative to the working directory.
- **Dashboard HTML** — `00_Dashboard/dashboard.html` must exist for Step 3 (browser open). If missing, the step is skipped with a warning.

If prerequisites are not met, the skill falls back automatically (see Fallback Strategy below).

## Boot Procedure

The skill executes a 5-step procedure:

1. **Parallel Core Load** — 6 files via `obsidian_get_file_contents` in a single tool-call turn
2. **Parallel Extended Load** — 3 directory listings + 1 file in a single tool-call turn
3. **Open Dashboard** — Platform-conditional browser open (WSL `cmd.exe`, PowerShell, or manual path)
4. **Render Status Briefing** — Structured markdown template with goals, KRs, tasks, harness state
5. **Ready Prompt** — German-language ready message with any active alerts surfaced

## Fallback Strategy

The skill degrades gracefully through three tiers when components are unavailable:

| Tier | Condition | Behavior |
|------|-----------|----------|
| **Primary** | Obsidian MCP connected | Parallel `obsidian_get_file_contents` calls (fastest) |
| **Fallback** | MCP unreachable or timing out | Direct file reads via Read tool from vault root (10s timeout per file) |
| **Partial boot** | Some files fail in either tier | Render available sections, list missing sections with warnings, offer to retry |

Key principle: **never block**. A partial briefing is always better than no briefing. The status template marks unavailable sections rather than failing the entire boot.

## Loaded Files

Key vault files loaded during boot (2 parallel batches):

**Batch 1 — Core (6 files):**

| # | File | Purpose |
|---|------|---------|
| 1 | `TASKS.md` | Active/waiting/someday tasks |
| 2 | `PROJECT_STATE.md` | Goal status, active projects, KRs |
| 3 | `AGENTS.md` | Vault conventions, PARA structure |
| 4 | `coordination/harness-control.md` | Thread control, active threads |
| 5 | `coordination/improvement-queue.md` | Pending improvements |
| 6 | `coordination/policies/policies.index.yaml` | Active policy catalog |

**Batch 2 — Extended (4 calls):**

| # | Call | Purpose |
|---|------|---------|
| 7 | `list_files_in_dir("coordination/threads")` | Active thread specs |
| 8 | `list_files_in_dir("coordination/agent-state")` | Agent state files |
| 9 | `list_files_in_dir("00_Inbox")` | Inbox item count |
| 10 | `get_file_contents("Dashboard.md")` | Dataview queries reference |

## Plugin Structure

```
vault-boot/
├── .claude-plugin/
│   └── plugin.json          # Plugin manifest (name, version, keywords)
├── commands/
│   └── vault-boot.md        # Command definition (/vault-boot, /boot aliases)
├── skills/
│   └── vault-boot/
│       └── SKILL.md          # Full skill procedure (5 steps, fallback, internals)
└── README.md                 # This file
```

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| MCP calls return errors | Obsidian not running or REST API plugin disabled | Start Obsidian, enable `obsidian-local-rest-api`, verify connection |
| Dashboard does not open | `00_Dashboard/dashboard.html` missing or shell command fails | Verify file exists; open manually in browser |
| Partial briefing rendered | One or more vault files missing or unreadable | Check file paths in vault root; WSL users may need `pnpm wsl:fix` for phantom file issues |
| Boot takes >15s | MCP latency or large file sizes | Check Obsidian REST API health; consider restarting Obsidian |
| Wrong vault loaded | Multiple vaults open in Obsidian | Ensure the Teslasoft vault is the active vault in Obsidian settings |

## Related

- `TASKS.md` — Primary task list (loaded in Batch 1)
- `PROJECT_STATE.md` — Goal/KR/project state (loaded in Batch 1)
- `00_Dashboard/dashboard.html` — Browser dashboard (opened in Step 3)
- `.claude/skills/dashboard/` — Dashboard V2 skill (alternative for mid-session use)
- `.claude/plugins/marketplaces/claude-skills-marketplace/plugins/jarvis/` — Jarvis plugin (use `/jarvis status` for mid-session checks)

## License

MIT — Teslasoft
