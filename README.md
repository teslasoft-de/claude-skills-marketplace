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
| **skill-design** | 10-step Skill Design Loop (SDL) for creating agent skills |

### Developer Tools

| Plugin | Description |
|--------|-------------|
| **repomix** | Pack codebases into AI-friendly bundles for context loading |
| **idea** | JetBrains IDE integration via MCP server |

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
