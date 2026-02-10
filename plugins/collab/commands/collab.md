---
name: collab
description: >
  Track collaboration state between Claude sessions using git branches.
  Enables seamless context switching by persisting progress in feature branches.

  Usage:
    /collab              - Show current collaboration status
    /collab start        - Start a new collaboration branch
    /collab save         - Save current progress
    /collab checkpoint   - Create a named checkpoint
    /collab publish      - Publish to development (or target)
    /collab promote      - Promote development to master
    /collab resume       - Resume a previous branch
    /collab list         - List collaboration branches
    /collab status       - Show detailed branch status
    /collab abandon      - Abandon current collaboration
argument-hint: "[start|save|checkpoint|publish|promote|resume|list|status|abandon]"
examples:
  - /collab
  - /collab start
  - /collab save
  - /collab publish
  - /collab promote
  - /collab resume
  - /collab list
---

# /collab Command

Track collaboration state between Claude sessions using git branches. Enables
seamless context switching between conversations by persisting progress in
feature branches.

## Usage

```
/collab                    # Show current collaboration status
/collab start              # Start a new collaboration branch
/collab save               # Save current progress (commit + push)
/collab checkpoint         # Create a named checkpoint
/collab publish            # Publish to development (default) or --target
/collab promote            # Promote development to master
/collab resume             # Resume a previous collaboration branch
/collab list               # List all collaboration branches
/collab status             # Detailed branch and diff status
/collab abandon            # Abandon current collaboration branch
```

## Arguments

- *(none)*: Show current collaboration status
- `start`: Create a new feature branch for collaboration
- `save`: Commit and push current progress
- `checkpoint`: Create a named save point
- `publish`: Merge to development branch (use `--target master` for direct)
- `promote`: Fast-forward merge development into master
- `resume`: Switch to and resume a previous collaboration branch
- `list`: Show all collaboration branches with last activity
- `status`: Detailed view of branch state, diffs, and remote tracking
- `abandon`: Clean up and delete the current collaboration branch
