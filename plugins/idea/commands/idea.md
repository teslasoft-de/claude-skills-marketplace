---
name: idea
description: >
  Control IntelliJ IDEA through MCP server and automation tools. File operations,
  editor control, run configs, VCS, modules, changelists, backups.

  Usage:
    /idea                - Show IDEA status and available commands
    /idea status         - IDE connection and project status
    /idea files          - File operations via MCP
    /idea vcs            - VCS status and operations
    /idea run            - Run configurations
    /idea scopes         - File scope management
    /idea sync-modules   - Sync modules with Git submodules
    /idea backup         - Configuration backup
    /idea changelist     - Changelist management
    /idea commit-bookmarks - Sync Commit Drone changelists to IDEA bookmarks
    /idea maintenance    - Full maintenance cycle
    /idea onboard        - New project setup
    /idea vault-sync     - PARA vault synchronization
argument-hint: "[status|files|vcs|run|scopes|sync-modules|backup|changelist|commit-bookmarks|maintenance|onboard|vault-sync]"
examples:
  - /idea
  - /idea status
  - /idea sync-modules
  - /idea backup
  - /idea changelist
  - /idea commit-bookmarks
  - /idea maintenance
  - /idea onboard
---

# /idea Command

Control and interact with JetBrains IntelliJ IDEA through MCP server integration,
module synchronization, configuration backups, and changelist management.

## Usage

```
/idea                      # Show IDEA status and available commands
/idea status               # IDE connection and project status
/idea files                # File operations via MCP
/idea vcs                  # VCS status and operations
/idea run                  # Run configurations
/idea scopes               # File scope management and creation
/idea sync-modules         # Sync IDEA modules with Git submodules
/idea sync                 # Alias for sync-modules
/idea create-scope         # Create file scope from modules
/idea backup               # Create rolling config backup
/idea restore              # Restore config from backup
/idea changelist           # Show changelist status
/idea changelist organize  # Organize by project/PARA structure
/idea changelist create    # Create named changelist
/idea changelist generate  # Generate commit messages
/idea changelist sync      # Sync with Git staging
/idea commit-bookmarks     # Sync Commit Drone changelists to .idea/bookmarks.json
/idea maintenance          # Full maintenance cycle (backup+sync+verify)
/idea maintain             # Alias for maintenance
/idea onboard              # New project IDEA setup
/idea setup                # Alias for onboard
/idea vault-sync           # PARA-specific IDEA synchronization
/idea para-sync            # Alias for vault-sync
```

## Arguments

- *(none)*: Show IDEA status and available actions
- `status`: Check IDE connection and project state
- `files`: File operations via MCP server
- `vcs`: Version control status and operations
- `run`: Manage and execute run configurations
- `scopes`: File scope creation and management
- `sync-modules`: Synchronize IDEA modules with Git submodules
- `backup`: Create or manage rolling configuration backups
- `changelist`: Changelist organization and commit message generation
- `commit-bookmarks`: Generate a Commit Drone preview and sync managed `[Commit] ...` groups into `.idea/bookmarks.json`
- `maintenance`: Run full maintenance cycle (backup, sync, scope, verify)
- `onboard`: Set up IDEA for a new project
- `vault-sync`: PARA-specific module and scope synchronization
