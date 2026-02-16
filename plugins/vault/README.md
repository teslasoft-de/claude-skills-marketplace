# vault

> Obsidian vault operations for the Teslasoft PARA-based knowledge management system.

Unified plugin combining session bootstrapping with vault domain knowledge. Replaces the former `vault-boot` and `vault-knowledge` plugins.

## Commands

| Command | Description |
|---------|-------------|
| `/vault` | Full vault context boot + progressive knowledge skill access |

## Skills

| Skill | Purpose | Triggers |
|-------|---------|----------|
| **vault-boot** | Session cold-start context loader | `/vault`, session start, context recovery |
| **vault-notes** | PARA note operations, 7 note types | "create note", "add project", "archive", PARA |
| **vault-templates** | 12 Obsidian template specifications | "use template", "apply template", "template for" |
| **vault-metadata** | Frontmatter schemas, Dataview queries | "frontmatter", "metadata", "dataview query" |

## Boot Procedure

The vault-boot skill executes a 5-step procedure:

1. **Parallel Core Load** — 6 files via Obsidian MCP in a single tool-call turn
2. **Parallel Extended Load** — 3 directory listings + 1 file in a single tool-call turn
3. **Open Dashboard** — Platform-conditional browser open (WSL, PowerShell, or manual)
4. **Render Status Briefing** — Structured markdown with goals, KRs, tasks, harness state
5. **Ready Prompt** — German-language ready message with active alerts surfaced

### Performance

| Metric | Before | After |
|--------|--------|-------|
| Tool-call turns | 8-12 sequential | 2 parallel + 1 render |
| Wall time | ~60s | <15s |
| Context completeness | variable | 10 files, complete |

## Fallback Strategy

| Tier | Condition | Behavior |
|------|-----------|----------|
| **Primary** | Obsidian MCP connected | Parallel MCP calls (fastest) |
| **Secondary** | Vault MCP running (port 3838) | `vault_read` calls via Streamable HTTP (no Obsidian needed) |
| **Fallback** | Both MCP unreachable | Direct file reads via Read tool (10s timeout) |
| **Partial** | Some files fail | Render available sections, list missing with warnings |

## Prerequisites

- **Obsidian MCP server** — Connected and serving the Teslasoft vault (primary)
- **Vault MCP server** — `pnpm mcp:start` on port 3838, filesystem-based (secondary, no Obsidian needed)
- **Teslasoft vault** — Active vault context with PARA folder structure
- **Dashboard HTML** — `00_Dashboard/dashboard.html` for browser open step

## Plugin Structure

```
vault/
├── .claude-plugin/
│   └── plugin.json          # Plugin manifest
├── commands/
│   └── vault.md             # /vault command definition
├── skills/
│   ├── vault-boot/
│   │   └── SKILL.md         # Session bootstrapping procedure
│   ├── vault-notes/
│   │   └── SKILL.md         # PARA note operations
│   ├── vault-templates/
│   │   └── SKILL.md         # Obsidian template specifications
│   └── vault-metadata/
│       └── SKILL.md         # Frontmatter schemas + Dataview
└── README.md                # This file
```

## Usage Examples

### Session Start

```
User: /vault
Agent: [Executes vault-boot: loads 10 files in 2 parallel batches, opens dashboard, renders briefing]

## Teslasoft Vault — Status (2026-02-14)

**Goal Q1 2026:** Teslasoft Portfolio fertigstellen
| KR | Status | Project |
|----|--------|---------|
| KR1.1 | ✅ done | P35 |
| KR1.2 | 🔄 active | P38 |
| KR1.3 | ⏸️ paused | P40 |

**Active Tasks:**
- [ ] Vault plugin consolidation (S72)
- [ ] Harness telemetry improvements

**Harness:** on, 3 active threads, 28 archived
**Inbox:** 2 items
**Dashboard:** Opened in browser

Kontext geladen. Womit moechtest du weitermachen?
```

### Mid-Session Note Creation

```
User: Create a new project note for P41
Agent: [Invokes vault-notes skill for PARA structure + templates]
       [Creates 20_Projects/P41-project-name.md with proper frontmatter]
```

### Template Usage

```
User: What template should I use for a new resource?
Agent: [Invokes vault-templates skill]
       Use the Resource template (.obsidian/templates/Resource.md)...
```

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| MCP calls return errors | Obsidian not running or REST API disabled | Start Obsidian, enable obsidian-local-rest-api plugin |
| Dashboard does not open | File missing or shell command fails | Verify `00_Dashboard/dashboard.html` exists; open manually if needed |
| Partial briefing | One or more vault files unreadable | Check file paths; WSL users run `pnpm wsl:fix` from `coordination/drone/` |
| Boot takes >15s | MCP latency or network issues | Check REST API health (http://localhost:27123); restart Obsidian |
| Wrong vault loaded | Multiple vaults open in Obsidian | Ensure Teslasoft vault is the active vault |
| Phantom file errors (WSL) | WSL2 DrvFs cache stale | Run `pnpm wsl:fix` or `wsl --shutdown` from PowerShell |

## Design Philosophy

### Progressive Disclosure

The vault plugin uses a progressive disclosure pattern:

1. **Command layer** (`/vault`) — Entry point, executes boot + shows skill menu
2. **Boot skill** (`vault-boot`) — Loads session context efficiently
3. **Knowledge skills** (`vault-notes`, `vault-templates`, `vault-metadata`) — Lazy-loaded domain expertise

This prevents context pollution while keeping full vault knowledge available on demand.

### Performance-First

- **Parallel MCP calls** — 6+4 files loaded in 2 turns instead of 10 sequential
- **Cached dashboard** — Pre-built HTML, no runtime Dataview execution
- **Selective loading** — Knowledge skills loaded only when needed

### Fault Tolerance

- **Graceful degradation** — MCP → Read tool → partial briefing
- **Missing file handling** — Render available sections, warn about gaps
- **Platform adaptation** — WSL/Windows/manual dashboard opening

## Related

- **TASKS.md** — Primary task list (loaded in boot Batch 1)
- **PROJECT_STATE.md** — Goal/KR/project state (loaded in boot Batch 1)
- **00_Dashboard/dashboard.html** — Browser dashboard (opened in Step 3)
- **.claude/skills/dashboard/** — Dashboard V2 skill (mid-session alternative)
- **jarvis plugin** — Use `/jarvis status` for mid-session state checks

## Migration Notes

This plugin consolidates two former plugins:

- `vault-boot` (session bootstrapping) → now `vault:vault-boot` skill
- `vault-knowledge` (3 domain skills) → now `vault:vault-{notes,templates,metadata}` skills

The `/vault` command provides backward-compatible behavior: boot + knowledge skill menu.

## License

MIT — Teslasoft
