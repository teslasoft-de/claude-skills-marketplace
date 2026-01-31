# IDEA Tools Plugin

Advanced IntelliJ IDEA automation tools for Claude Code.

## Skills

### 1. Changelist Management (`/idea changelist`)

Organize VCS changelists by project/task ID (P1-P24) and PARA structure (10_Goals, 20_Projects, etc.).

**Features:**
- Scan untracked/modified files and group by project
- Create named changelists with pre-filled commit messages
- Generate structured conventional commit messages
- Integrate with `/collab` for IDE context awareness
- Support both project-based and PARA-based organization

### 2. Module Sync (`/idea sync-modules`)

Synchronize IDEA modules with Git submodules and PARA folders.

**Features:**
- Recursive submodule discovery
- Auto-grouping by category
- Java-free view configuration
- Blacklist irrelevant directories

### 3. Config Backup (`/idea backup`)

Create and restore rolling backups of `.idea` configuration.

**Features:**
- Timestamped ZIP backups
- XML-tracked backup log
- ID-based restoration
- Rolling backup management

## Installation

This plugin is part of the Teslasoft Skills Marketplace.

```bash
claude plugin add teslasoft-skills/idea-tools
```

## Integration

The changelist skill integrates with:
- **collab skill**: Provides IDE context for collaboration branches
- **workspace.xml**: Directly manipulates ChangeListManager component

## Author

Teslasoft - contact@teslasoft.de

## License

MIT
