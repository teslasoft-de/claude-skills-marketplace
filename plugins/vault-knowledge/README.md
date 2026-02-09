# vault-knowledge

Obsidian vault domain knowledge for the Teslasoft PARA-based knowledge management system. Extracted from CLAUDE.md to enable lazy-loading — vault knowledge is only loaded when relevant operations are requested.

## Skills

| Skill | Purpose | Triggers |
|-------|---------|----------|
| **vault-notes** | PARA structure, 7 note types, working with notes, common tasks | "create note", "add project", "archive", "link area", PARA |
| **vault-templates** | All 12 template specifications, Templater syntax | "use template", "apply template", "template for goal" |
| **vault-metadata** | Frontmatter schemas, status/type/horizon values, Dataview queries | "metadata", "frontmatter", "dataview query", "status values" |

## When to Use

- Creating or modifying vault notes (goals, projects, areas, resources, etc.)
- Applying templates to new notes
- Querying vault metadata with Dataview
- Understanding the PARA folder structure

## When NOT to Use

- Git operations, CI/CD, deployment
- Plugin/skill development (use skill-design)
- Jarvis/Drone operations (use jarvis skill)

## Installation

Add to `.claude/settings.json` → `plugins.local`:

```json
".claude/plugins/marketplaces/claude-skills-marketplace/plugins/vault-knowledge"
```

## License

MIT
