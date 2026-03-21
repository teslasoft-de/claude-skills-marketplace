---
name: plugin-version
description: >
  Plugin version management — sync, bump, check, and status for all
  marketplace plugins. Keeps SKILL.md and plugin.json versions in sync.
  Auto-detects project root and marketplace directories.

  Usage:
    /plugin-version status                              - Show version table
    /plugin-version sync [--plugin <glob>]              - Sync plugin.json to SKILL.md
    /plugin-version check                               - Check for drift (CI mode)
    /plugin-version patch|minor|major [--plugin <glob>] - Bump versions
argument-hint: "<status|sync|check|patch|minor|major> [--plugin <glob>] [--no-unify]"
examples:
  - /plugin-version status
  - /plugin-version minor --plugin fleet-hub
  - /plugin-version sync --plugin vault
  - /plugin-version check
version: 1.0.0
last_updated: 2026-03-21
---

# /plugin-version Command

Plugin version management for Claude Code marketplace plugins. Keeps SKILL.md
frontmatter versions in sync with `.claude-plugin/plugin.json` — the cache key
Claude Code uses to invalidate plugin content.

## Usage

```
/plugin-version status                                # Show all plugin versions
/plugin-version sync                                  # Sync all plugin.json to SKILL.md
/plugin-version sync --plugin vault                   # Sync only vault plugin
/plugin-version check                                 # CI mode — exit 1 on drift
/plugin-version minor --plugin fleet-hub              # Bump fleet-hub minor
/plugin-version patch --plugin "dashboard-*"          # Bump all dashboard plugins
/plugin-version major --plugin vault --no-unify       # Bump primary SKILL.md only
```

## Options

| Option | Description |
|--------|-------------|
| `--plugin <glob>` | Filter to specific plugins. Supports wildcards: `fleet-*`, `*-hub`. Multiple allowed. |
| `--no-unify` | Only update plugin.json + primary SKILL.md. Skip secondary skills in multi-skill plugins. |
| `--root <path>` | Explicit project root (overrides auto-detection). |

## Behavior

1. **Auto-detects project root** — walks up from CWD looking for `.claude/`, `pnpm-workspace.yaml`, or `.git` + `package.json`. Also reads `CLAUDE_PROJECT_DIR` env var.
2. **Discovers marketplaces** — reads `.claude/settings.json` `extraKnownMarketplaces`, falls back to scanning `.claude/plugins/marketplaces/` directories.
3. **Multi-skill unification** — when a plugin has multiple SKILL.md files (e.g., fleet-hub has fleet-hub + fleet-hub-client), `sync` and `bump` align all to the same version.
4. **Marketplace package.json** — automatically bumps the marketplace's own `package.json` version when plugins are bumped.

## Commands

### status
Show a table of all plugins across all marketplaces with version match status.

### sync
Read each plugin's primary SKILL.md version and write it to plugin.json. With `--no-unify` skipped, also aligns secondary SKILL.md files to the primary version.

### check
Compare versions across all plugins. Outputs JSON. Exits with code 1 if any drift detected. Designed for CI and Jarvis scanner integration.

### patch | minor | major
Bump plugin versions atomically. Updates SKILL.md frontmatter (`version` + `last_updated`), plugin.json, and marketplace.json in one operation.
