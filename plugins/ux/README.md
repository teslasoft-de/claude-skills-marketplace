# UX Plugin for Claude Code

A comprehensive UX design skills plugin covering all major competency areas.

## Skills

| Skill | Description |
|-------|-------------|
| **orchestration** | Main UX workflow orchestration and skill routing |
| **research** | User research, usability testing, synthesis |
| **information-architecture** | Sitemaps, taxonomy, navigation design |
| **interaction-design** | Wireframes, prototypes, user flows |
| **visual-design** | Design systems, typography, color |
| **strategy** | UX metrics, maturity, roadmaps |

## Installation

This plugin is installed in the Teslasoft Vault at `.claude/plugins/ux/`.

To sync to global locations, run:
```
/teslasoft update-plugins
```

## Usage

Skills are automatically invoked based on context. Example triggers:

- "Help me plan user research" → research skill
- "Create a sitemap" → information-architecture skill
- "Design wireframes for the dashboard" → interaction-design skill
- "Build a design system" → visual-design skill
- "Set up UX metrics" → strategy skill

## Structure

```
ux/
├── .claude-plugin/
│   └── plugin.json
├── skills/
│   ├── orchestration/
│   ├── research/
│   ├── information-architecture/
│   ├── interaction-design/
│   ├── visual-design/
│   └── strategy/
└── README.md
```

## Author

Teslasoft - https://teslasoft.de

## License

MIT
