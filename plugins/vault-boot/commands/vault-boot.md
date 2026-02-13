---
name: vault-boot
description: >
  Teslasoft Vault cold-start loader for Cowork sessions. Parallel-loads all
  critical context (TASKS, PROJECT_STATE, AGENTS, harness, policies, inbox)
  via Obsidian MCP, opens the dashboard, and renders a status briefing.

  Usage:
    /vault-boot          - Full context boot + dashboard + briefing
    /boot                - Alias for /vault-boot
    /status              - Alias for /vault-boot
argument-hint: ""
examples:
  - /vault-boot
  - /boot
  - /status
  - lade den vault
  - was steht an
---

# /vault-boot Command

Teslasoft Vault cold-start loader. Replaces 10+ sequential tool calls with
2 parallel batches for instant session context.

## Usage

```
/vault-boot              # Full context boot + dashboard + briefing
/boot                    # Alias
/status                  # Alias
```

## Behavior

When invoked, the command:
1. Loads 6 core files in parallel via Obsidian MCP (TASKS.md, PROJECT_STATE.md, AGENTS.md, harness-control.md, improvement-queue.md, policies.index.yaml)
2. Loads 4 extended context files in parallel (threads dir, agent-state dir, inbox dir, Dashboard.md)
3. Opens the dashboard via Windows Shell
4. Renders a structured status briefing

Falls back to Windows Shell reads if Obsidian MCP is unreachable.
