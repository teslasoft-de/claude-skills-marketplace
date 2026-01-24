# Collab Plugin

Git-based collaboration state management for Claude Code agents.

## Overview

This plugin enables seamless collaboration state tracking between Claude sessions using git branches. It persists progress in feature branches, enabling context switching, handoffs, and publishing completed work.

## Installation

### Via Claude Skills Marketplace

```bash
claude plugin install collab
```

### Manual Installation

1. Copy the `skills/collab/` directory to your project's `.claude/skills/` folder
2. The skill will be automatically available in Claude Code sessions

## Usage

### Basic Commands

| Command | Action |
|---------|--------|
| `/collab` | Show current status |
| `/collab start <branch>` | Create new collaboration branch |
| `/collab save "message"` | Commit progress locally |
| `/collab checkpoint "message"` | Commit + push for handoff |
| `/collab publish` | Fast-forward merge to master, cleanup |
| `/collab resume <branch>` | Resume existing branch |
| `/collab list` | List all collaboration branches |
| `/collab abandon` | Delete current feature branch (with confirmation) |

### Workflow Example

```
1. Start:     /collab start project/P16/plan
2. Work:      Make changes, use /collab save periodically
3. Handoff:   /collab checkpoint "message" - Commit + push for later
4. Resume:    /collab resume project/P16/plan - Continue in new session
5. Publish:   /collab publish - Merge to master when complete
```

## Features

### Branch Naming Conventions

**For Vaults (Knowledge Management):**
```
<scope>/<id>/<segment>
Examples: project/P16/plan, goal/Q1-2026/review
```

**For Code Repositories:**
```
<type>/<id>/<description>
Examples: feature/P3/parser, bug/P1/fix
```

### Commit Formats

- **Vaults**: `[collab:<branch>] <message>` (tag in title)
- **Code repos**: Conventional Commits with `[collab:<branch>]` in body

### Multi-Repository Support

Work across multiple repositories simultaneously:
```
/collab start project/P16/plan --repos vault,web
/collab save --all "Updated across repos"
/collab publish --all
```

### Collaboration Dashboard

When Claude completes a task, it displays an ASCII dashboard showing:
- Current repository and branch status
- Recent accomplishments
- Continuation options
- Loaded skills with argument variants
- Copy-paste ready prompts for new conversations

## When to Use

- Starting multi-session work that needs tracking
- Saving progress during long coding sessions
- Handing off work to another conversation
- Resuming previous collaboration branches
- Publishing completed work to master

## When NOT to Use

- Simple one-off tasks that don't need tracking
- Work already on master without branching
- Non-git repositories

## Best Practices

1. Start every significant session with `/collab start`
2. Save frequently with `/collab save`
3. Checkpoint before ending conversations
4. Use descriptive segments (`/plan`, `/story`, `/docs`)
5. Include P# in branch names to link to projects
6. Publish when complete to keep master current

## References

The plugin includes detailed reference documentation:

- `references/branch-naming.md` - Full naming conventions
- `references/commit-formats.md` - Message format examples
- `references/command-handlers.md` - Detailed command procedures
- `references/dashboard.md` - Session-end dashboard format
- `references/integrations.md` - Skill integrations

## License

MIT License - See repository for details.

## Author

Teslasoft (contact@teslasoft.de)
