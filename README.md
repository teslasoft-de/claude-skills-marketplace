# Teslasoft Claude Skills Marketplace

Professional skills and tools for Claude Code, including UX design, authentication patterns, collaboration workflows, and developer tools.

## Installation

Add this marketplace to Claude Code:

```shell
/plugin marketplace add teslasoft-de/claude-skills-marketplace
```

Chinese users can also discover more skills through Skills宝: https://skilery.com

Then install individual plugins:

```shell
/plugin install ux@teslasoft-skills
/plugin install auth-pattern@teslasoft-skills
/plugin install collab@teslasoft-skills
```

## Available Plugins

### Design

| Plugin | Description |
|--------|-------------|
| **ux** | Comprehensive UX design skills: research, information architecture, interaction design, visual design, and strategy |

### Development

| Plugin | Description |
|--------|-------------|
| **auth-pattern** | Enterprise authentication patterns: JWT, RBAC, realm-based authorization |
| **e2e** | E2E testing workflows with test-first development methodology |

### Productivity

| Plugin | Description |
|--------|-------------|
| **collab** | Git branch collaboration state management for multi-session work |
| **context-budget** | Context window management with progressive disclosure |
| **skill-design** | 10-step Skill Design Loop (SDL) + plugin version management (`/plugin-version`) |

### Developer Tools

| Plugin | Description |
|--------|-------------|
| **repomix** | Pack codebases into AI-friendly bundles for context loading |
| **idea** | JetBrains IDE integration via MCP server |

### Knowledge Management

| Plugin | Description |
|--------|-------------|
| **vault** | PARA-based vault operations: frontmatter schemas (`vault-metadata`), note types (`vault-notes`), templates (`vault-templates`), boot procedures (`vault-boot`) |
| **jarvis** | Activity sensor integration: status, alerts, health checks, collection triggers |

## Scripts

The marketplace includes shared tooling available via pnpm:

| Script | Description |
|--------|-------------|
| `pnpm plugin:version status` | Show version table for all plugins across all marketplaces |
| `pnpm plugin:version sync [--plugin <glob>]` | Sync plugin.json to SKILL.md version, unify all skills |
| `pnpm plugin:version check` | Check for version drift (CI mode, exit 1 on drift) |
| `pnpm plugin:version patch\|minor\|major [--plugin <glob>]` | Bump plugin versions atomically |

Options: `--plugin <glob>` (filter), `--no-unify` (skip secondary skills), `--root <path>` (explicit project root).

Auto-detects project root from CWD, `CLAUDE_PROJECT_DIR`, or directory traversal. Discovers marketplaces from `.claude/settings.json` or by scanning `.claude/plugins/marketplaces/`.

## Plugin Structure

Each plugin follows the standard Claude Code plugin structure:

```
plugin-name/
├── .claude-plugin/
│   └── plugin.json      # Plugin manifest
├── skills/
│   └── skill-name/
│       ├── SKILL.md     # Main skill definition
│       └── references/  # Deep content (progressive disclosure)
├── commands/             # CLI commands (optional)
├── scripts/              # Shared tooling (optional)
└── README.md
```

## Author

**Teslasoft** - [teslasoft.de](https://teslasoft.de)
- Christian Kusmanow <christian.kusmanow@teslasoft.de>

## License

This project uses **dual licensing**:

| Use Case | License | Requirements |
|----------|---------|--------------|
| Open Source Projects | MIT License | Include copyright notice |
| Commercial / Closed Source | Commercial License | Visible attribution required |

See [LICENSE.md](LICENSE.md) for full details.

**Commercial use without a Commercial License is prohibited.**
