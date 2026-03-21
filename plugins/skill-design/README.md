# Skill Design Plugin

Design new agent skills using the 10-step Skill Design Loop (SDL).

## Overview

The Skill Design plugin provides a systematic methodology for designing production-grade agent skills that are maintainable, composable, and secure. It implements VOI-driven uncertainty management and defense-in-depth security hardening.

## When to Use

- Creating a new reusable agent capability
- Packaging repeated workflows into portable skills
- Teaching an agent specialized domain knowledge
- Building skills that need evaluation and security hardening

## When NOT to Use

- One-off guidance (use direct instructions instead)
- Project-specific rules (use CLAUDE.md or project instructions)
- Simple prompts without reuse potential

## Installation

### Claude Code CLI

```bash
claude plugins install teslasoft-de/claude-skills-marketplace/plugins/skill-design
```

### Manual Installation

Copy the `skills/skill-design/` directory to your `.claude/skills/` folder.

## Usage

Invoke the skill using any of these triggers:

- `/skill-design`
- `/design-skill`
- "create a new skill"
- "design an agent skill"
- "build a skill for"
- `/heuristic-template`
- `/iterative-doc-gen`
- "setup document generation"
- "create evaluation rubric"

## The 10-Step SDL

1. **Step 0: Uncertainty Ledger** - VOI-driven clarification
2. **Step 1: Skill Fit Decision** - Skill vs. other artifact
3. **Step 2: Scope and Modularity** - Define boundaries
4. **Step 3: Contract First** - Define success before writing
5. **Step 4: Progressive Disclosure** - Architecture design
6. **Step 5: Matching Signals** - Name + description optimization
7. **Step 6: Instruction Architecture** - Structured SKILL.md
8. **Step 7: Tooling Decision** - Scripts vs. instructions
9. **Step 8: Security Hardening** - Defense-in-depth
10. **Step 9-10: Validation & Lifecycle** - Spec compliance and packaging

## Key Principles

- **VOI (Value of Information)** - Ask only when expected value exceeds cost
- **Progressive Disclosure** - Metadata -> SKILL.md -> references/
- **Defense-in-Depth** - No single layer prevents all attacks
- **Contract-First** - Define success before writing instructions
- **Parnas Modularity** - One skill = one job-to-be-done

## Skills Included

| Skill | Description |
|-------|-------------|
| `skill-design` | Meta-skill for designing new agent skills |
| `heuristic-template` | Setup iterative document generation under rubric-based evaluation |

## Scripts

Plugin version management tools for keeping SKILL.md and plugin.json versions in sync.

| Command | Description |
|---------|-------------|
| `/plugin-version status` | Show version table for all plugins across all marketplaces |
| `/plugin-version sync [--plugin <glob>] [--no-unify]` | Sync plugin.json to SKILL.md version. Unifies all skills in a plugin by default |
| `/plugin-version check` | Check for version drift (exit 1 if drift found, JSON output for CI) |
| `/plugin-version patch\|minor\|major [--plugin <glob>] [--no-unify]` | Bump plugin versions atomically |

**Options:**
- `--plugin <glob>` — Filter to specific plugins (e.g., `--plugin fleet-hub`, `--plugin "dashboard-*"`)
- `--no-unify` — Only update plugin.json + primary SKILL.md (skip secondary skills)

**Examples:**
```bash
/plugin-version minor --plugin fleet-hub          # bump fleet-hub + unify all skills
/plugin-version sync --plugin vault               # sync + unify all vault skills
/plugin-version patch --plugin fleet-* --plugin cowork  # multiple filters
```

## References

The plugin includes comprehensive reference documentation:

- `references/sdl-rationale.md` - Research-backed justifications for each SDL step
- `references/sdl-checklist.md` - Detailed exit validation checklist
- `references/examples/good-skill.md` - Well-designed skill example
- `references/examples/anti-patterns.md` - Common mistakes to avoid

## Assets

- `assets/skill-template.md` - Starter template for new skills

## License

MIT License - See repository for details.

## Author

Teslasoft - contact@teslasoft.de
