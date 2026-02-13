---
name: vault-boot
description: >
  This skill should be used at the start of a new Cowork session involving the
  Teslasoft vault to parallel-load all critical context via Obsidian MCP, open
  the dashboard, and render a structured status briefing. Not for mid-session
  status checks (use /jarvis status instead) or file editing operations.

  Usage:
    /vault-boot          - Full context boot + dashboard + briefing
    /boot                - Alias for /vault-boot
argument-hint: ""
examples:
  - /vault-boot
  - /boot
---

# /vault-boot Command

Teslasoft Vault cold-start loader. Replaces 10+ sequential tool calls with
2 parallel batches for instant session context.

## Usage

```
/vault-boot              # Full context boot + dashboard + briefing
/boot                    # Alias
```

## Behavior

When invoked, the command:
1. Loads 6 core files in parallel via Obsidian MCP (TASKS.md, PROJECT_STATE.md, AGENTS.md, harness-control.md, improvement-queue.md, policies.index.yaml)
2. Loads 4 extended context files in parallel (threads dir, agent-state dir, inbox dir, Dashboard.md)
3. Opens the dashboard (cross-platform)
4. Renders a structured status briefing

Falls back to direct file reads if Obsidian MCP is unreachable.
