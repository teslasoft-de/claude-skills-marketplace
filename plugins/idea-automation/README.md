# idea-automation Plugin

High-level orchestration workflows for IntelliJ IDEA automation.

## Architecture

```
idea-tools (worker plugin)     idea-automation (orchestration plugin)
├── module-sync                 ├── maintenance-cycle
├── config-backup       ───►    ├── project-onboarding
├── changelist-mgmt             └── vault-structure-sync
└── assets/ (TypeScript)
         │
         └── Worker agents use directly (lightweight context)
```

**Key Principle:** idea-automation orchestrates idea-tools skills. Worker agents load idea-tools directly without idea-automation context.

## Skills

### maintenance-cycle

**Trigger:** `/idea maintenance`

Automated maintenance workflow:
1. Create safety backup
2. Sync modules with Git submodules
3. Generate/update scopes
4. Verify configuration
5. Generate status report

### project-onboarding

**Trigger:** `/idea onboard`

New project setup workflow:
1. Discover project structure
2. Create IDEA modules
3. Configure module groups
4. Create file scopes
5. Setup changelists
6. Create initial backup

### vault-structure-sync

**Trigger:** `/idea vault-sync`

PARA-specific synchronization for Obsidian vault projects:
1. Scan PARA folders (00-90)
2. Register as IDEA modules
3. Create category-based scopes
4. Configure VCS mappings

## Dependencies

This plugin depends on `idea-tools` for:
- `module-sync` - Module synchronization
- `config-backup` - Backup/restore operations
- `changelist-mgmt` - Changelist management

## Installation

This plugin is part of the claude-skills-marketplace. Ensure the marketplace submodule is updated:

```bash
git submodule update --init --recursive
```

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-01-31 | Initial release - migrated from idea-automation skill v1.1.0 |
