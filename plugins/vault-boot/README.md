# vault-boot

Teslasoft Vault cold-start loader for Cowork sessions.

## What it does

Parallel-loads all critical vault context (TASKS, PROJECT_STATE, AGENTS, harness, policies, inbox) via Obsidian MCP in 2 batches instead of 10+ sequential calls. Opens the dashboard and renders a structured status briefing.

## Commands

| Command | Description |
|---------|-------------|
| `/vault-boot` | Full context boot + dashboard + briefing |
| `/boot` | Alias |
| `/status` | Alias |

## Performance

| Metric | Before | After |
|--------|--------|-------|
| Tool-call turns | 8-12 sequential | 2 parallel + 1 render |
| Wall time | ~60s | <15s |
| Context completeness | variable | 10 files, complete |
