---
name: vault-boot
description: |
  Load vault context for role sessions (developer, architect, researcher, etc.).
  Replaces 10+ sequential tool calls with 2 parallel batches. Use at session start
  or after context recovery. Not for Nikola (/dashboard) or Cowork (/cowork).
triggers:
  - vault boot
  - vault context
  - load vault
  - session start
  - was steht an
negative_triggers:
  - dashboard
  - cowork
  - nikola
version: 2.0.0
author: Christian Kusmanow / Claude
last_updated: 2026-02-16
review_status: reviewed
reviewed_at: "2026-02-16T15:10:00.000Z"
---

# Vault Boot — Generic Session Loader

Loads vault context for role sessions (developer, architect, researcher, e2e-tester,
doc-specialist, housekeeper). Replaces 10+ sequential tool calls with 2 parallel batches.

## When to Use

- **Role session start**: After `/role <name>` when vault context is needed
- **Context recovery**: After context window rotation or long pause
- **Orientation**: When user asks "was steht an?" outside Nikola/Cowork

## When NOT to Use

- **Nikola sessions**: Use `/dashboard` (Jarvis-powered, 6 modes)
- **Cowork sessions**: Use `/cowork` (delegation-focused, .memory-based)
- Mid-session when context is already loaded
- For Jarvis-specific commands (use `/jarvis` skill)

## Complementary Tools

| Tool | Actor | Use |
|------|-------|-----|
| `/vault` (this) | Role sessions | Generic vault context loader |
| `/dashboard` | Nikola (Claude Code) | Interactive command center, orchestration |
| `/cowork` | Cowork (Claude Desktop) | Delegation-focused briefing, decisions |
| `00_Dashboard/dashboard.html` | Human (browser) | Visual Kanban, zero AI cost |

## Procedure

### Step 1 — Parallel Core Load

Fire ALL of these in one parallel batch (Obsidian MCP or direct reads):

| # | File | Purpose |
|---|------|---------|
| 1 | `TASKS.md` | Active/waiting/someday tasks |
| 2 | `PROJECT_STATE.md` | Goal status, active projects, KRs, constraints |
| 3 | `AGENTS.md` | Vault conventions, PARA structure, edit rules |
| 4 | `coordination/harness-control.md` | Thread control, active threads |
| 5 | `coordination/improvement-queue.md` | Pending improvements |
| 6 | `coordination/policies/policies.index.yaml` | Active policy catalog |

6 parallel calls in a single message — replaces 6 sequential round-trips.

### Step 2 — Parallel Extended Load

After Step 1, fire these in parallel:

| # | Call | Purpose |
|---|------|---------|
| 7 | List `coordination/threads/` | Active thread specs |
| 8 | List `coordination/agent-state/` | Agent state files |
| 9 | List `00_Inbox/` | Inbox item count |

### Step 3 — Service Check (optional)

If drone is likely running (Claude Code session), check health:

```bash
pnpm health
```

Skip in environments where drone is unavailable (Cowork, standalone).

### Step 4 — Render Status Briefing

```markdown
## Vault Status — {date}

**Goal Q1 2026:** {goal_description}
| KR | Status | Project |
|----|--------|---------|
| {kr} | {status} | {project_link} |

**Active Tasks:** {bullet list from TASKS.md}
**Blocked:** {list with reasons}
**Inbox:** {N} items
**Threads:** {N} active
**Services:** {drone: up/down, rc_watcher: up/down, plugin: up/down}
```

### Step 5 — Ready Prompt

End in user's language (German for Christian):

> Kontext geladen. Womit moechtest du weitermachen?

Surface P0/P1 alerts prominently before the ready prompt if they exist.

## MCP Integration

The vault-boot skill supports **three data sources** with automatic fallback:

1. **Obsidian MCP** (preferred for live vault): Uses `obsidian_get_file_contents` when Obsidian is running — provides live view of current vault state
2. **Vault MCP** (preferred for automation): Uses `vault_read`, `vault_list` via vault-mcp server with dual-transport support:
   - **HTTP** (port 3838): Available in Claude Code sessions; requires `pnpm mcp:bg` to start the server
   - **Stdio** (WSL bun): Available in Claude Desktop sessions via `coordination/vault-mcp/src/stdio.ts`; automatically configured in `claude_desktop_config.json`
3. **Direct filesystem** (fallback): Standard Read/Glob tools with absolute paths

**Note for Cowork sessions:** Claude Desktop uses stdio transport — no HTTP server startup needed. The stdio connection is independent and automatically configured.

**Server health verification:** Use `server_health` MCP tool to verify vault-mcp server availability before attempting vault operations. This is particularly useful in Cowork sessions running in Claude Desktop (Hyper-V VM) where filesystem access is unavailable.

## Fallback Strategy

1. **Try Obsidian MCP first**: `obsidian_get_file_contents` calls (requires Obsidian running)
2. **Try Vault MCP**: `vault_read` calls via vault-mcp server (port 3838, filesystem-based, no Obsidian needed)
3. **Fall back to direct reads**: Read from vault root with 10s timeout
4. **Partial boot**: Render what loaded, note missing sections
5. **Never block**: Partial briefing > no briefing

## Performance Target

2 tool-call turns (parallel batches) + 1 rendering turn. Target: < 15 seconds.

## Vault Structure Reference

- **PARA**: 00_Inbox, 10_Goals, 20_Projects, 30_Areas, 40_Resources, 50_Collab, 60_Science, 70_Skills, 90_Archive
- **Language**: Goal/project names German, technical content English
- **Scripts**: Use `pnpm <script>` commands (VOP-001), see package.json
- **Services**: drone (3737), vault-mcp (3838), rc_watcher (27141), plugin (esbuild watch)
