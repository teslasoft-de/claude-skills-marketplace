---
name: vault
description: >
  Load Obsidian vault context for the current session. Runs the vault-boot
  procedure (parallel MCP context loading + status briefing), then provides
  progressive access to vault-notes, vault-templates, and vault-metadata skills.

  Usage:
    /vault    - Full vault context boot + knowledge skill summaries
argument-hint: ""
examples:
  - /vault
---

# /vault Command

Unified entry point for all vault operations. Combines session bootstrapping
with progressive knowledge skill access.

## Behavior

When invoked:
1. Execute the `vault-boot` skill procedure (5 steps: parallel MCP load, extended load, dashboard, briefing, ready prompt)
2. After the briefing, append these skill pointers for on-demand use:

**Available vault skills (invoke when needed):**
- `vault-notes` — PARA note operations: folder structure, 7 note types, create/modify/archive workflows
- `vault-templates` — 12 Obsidian template specifications with Templater syntax
- `vault-metadata` — Frontmatter schemas, status/type/horizon values, Dataview query patterns

These skills are lazy-loaded — only invoke them when the user's request requires that specific domain knowledge.
