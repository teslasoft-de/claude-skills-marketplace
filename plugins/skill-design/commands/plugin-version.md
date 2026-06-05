---
name: plugin-version
description: >
  Plugin version management — sync, bump, check, status, and content-change
  detection for all marketplace plugins. Keeps SKILL.md and plugin.json versions
  in sync, and auto-bumps when tracked plugin content changes since the last
  version bump. Auto-detects project root and marketplace directories.

  Usage:
    /plugin-version status                              - Show version table
    /plugin-version sync [--plugin <glob>]              - Sync plugin.json to SKILL.md
    /plugin-version check                               - Check for drift (CI mode)
    /plugin-version patch|minor|major [--plugin <glob>] - Bump versions
    /plugin-version detect                              - Report content drift (CI mode)
    /plugin-version detect --apply                      - Auto-bump content-drifted plugins
argument-hint: "<status|sync|check|patch|minor|major|detect> [--plugin <glob>] [--apply] [--as <level>] [--no-unify]"
examples:
  - /plugin-version status
  - /plugin-version minor --plugin fleet-hub
  - /plugin-version sync --plugin vault
  - /plugin-version check
  - /plugin-version detect
  - /plugin-version detect --apply --plugin skill-design
version: 1.4.1
last_updated: 2026-06-05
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
/plugin-version detect                                # CI mode — report content drift
/plugin-version detect --apply                        # Auto-bump every content-drifted plugin
/plugin-version detect --apply --plugin skill-design --as minor  # Per-plugin, minor level
```

## Options

| Option | Description |
|--------|-------------|
| `--plugin <glob>` | Filter to specific plugins. Supports wildcards: `fleet-*`, `*-hub`. Multiple allowed. |
| `--no-unify` | Only update plugin.json + primary SKILL.md. Skip secondary skills in multi-skill plugins. |
| `--apply` | (`detect` only) Perform the bumps. Without it, `detect` is a read-only CI report. |
| `--as <patch\|minor\|major>` | (`detect --apply` only) Bump level for the auto-bump. Default `patch`. No diff-size inference. |
| `--content-globs <g[,g]>` | (`detect` only) Narrow the content classes that count as drift. Default: every tracked file except auto-managed (`plugin.json`, `marketplace.json`, `package.json`). |
| `--date <YYYY-MM-DD>` | Pin the `last_updated` stamp (default: today). Also honours `SOURCE_DATE_EPOCH`. |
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

### detect
Content-change-aware version manager. For each plugin, computes the baseline as the commit where its `plugin.json` version last changed, then determines whether any tracked content (SKILL.md, `commands/*.md`, README, references — everything except auto-managed version files) changed since — across both committed history (`git diff baseline..HEAD`) and the uncommitted working tree (`git status --porcelain`).

- **`detect`** (read-only) — prints a table + JSON of each plugin's baseline, changed-file count, and action (`BUMP -> x.y.z` / `OK` / `UNKNOWN`). Exits 1 if any writable plugin has un-applied content drift (CI gate, like `check`). Read-only marketplaces are reported but never written.
- **`detect --apply`** — for each drifted plugin, bumps plugin.json + every SKILL.md (unify) + every versioned `commands/*.md` + marketplace.json + marketplace package.json, in one atomic pass, with `enabledPlugins` preserved. Default `patch`; `--as` overrides the level. Plugins with no baseline (`plugin.json` never committed) are reported `UNKNOWN` and skipped — never a fabricated bump.

The baseline is **git, not a sidecar manifest** — no new state file to keep in sync, and re-running `detect` after committing a bump is idempotent (the just-committed bump becomes the new baseline ⇒ zero drift). Command files that do NOT already carry a `version:` field are left untouched (no invented version fields).
