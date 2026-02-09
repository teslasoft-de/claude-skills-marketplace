# Branch Naming Conventions

## Obsidian Vaults (Knowledge Management)

```
<scope>/<id>/<segment>
```

### Scopes (matching PARA/GTD)

| Scope | Purpose | Example |
|-------|---------|---------|
| `goal/` | Quarterly OKR-level work | `goal/Q1-2026/review` |
| `project/` | Project-specific work | `project/P16/plan` |
| `agenda/` | Cross-project planning | `agenda/weekly-sync` |
| `science/` | Research explorations | `science/mcp-architecture` |
| `archive/` | Archival operations | `archive/Q4-2025-cleanup` |

### Segments (optional, within scope)

| Segment | Purpose |
|---------|---------|
| `/plan` | Planning phase |
| `/story` | User story implementation |
| `/usecase` | Specific use-case work |
| `/docs` | Documentation updates |
| `/e2e` | End-to-end testing |

### Vault Branch Examples

```
project/P16/plan          # P16 Licensing planning
project/P3/story/docs     # P3 documentation user story
goal/Q1-2026/review       # Q1 goal review
agenda/weekly-sync        # Cross-project weekly planning
science/mcp-architecture  # Research exploration
```

---

## Development Branch Strategy

Feature branches merge through a two-stage flow:

```
feature/P3/parser ──► development ──► master
project/P16/plan  ──┘   (stage)     (release)
```

### Branch Hierarchy

| Branch | Purpose | Lifetime |
|--------|---------|----------|
| `master` | Stable release branch | Permanent |
| `development` | Integration/staging branch | Permanent |
| Feature branches | Work-in-progress | Temporary (deleted after publish) |

### When to Use Development Branch

- **Default:** All `/collab publish` commands target `development`
- Feature branches accumulate in `development` until E2E validation passes
- `/collab promote` merges `development` → `master` after validation

### When to Skip Development

- Repos without a `development` branch: use `/collab publish --target master`
- Hotfixes that need immediate release: publish directly to master
- Single-developer repos where staging adds no value

### Key Rules

- The `development` branch is **persistent** — never deleted after promote
- Feature branches are deleted after publish (as before)
- Both `development` and `master` maintain **linear history** (fast-forward only)

---

## Merge Strategy: Fast-Forward Only

All branch integration uses **fast-forward merges exclusively**. No merge commits are ever created.

### Why Fast-Forward Only

- Linear history enables clean `git bisect`, blame, and log
- No merge commits cluttering the graph
- Consistent with GIT-001 (linear history policy) and MRG-001 (merge gates)
- Simpler CI/CD — every commit on master was tested on its source branch

### How to Fast-Forward

**Method 1: Remote-only push (preferred — no local checkout needed)**
```bash
REMOTE=$(git remote | head -1)
git push $REMOTE <source-branch>:<target-branch>
# Then update local ref:
git fetch $REMOTE <target-branch>:<target-branch>
```

**Method 2: Local branch ref update (when source is current branch)**
```bash
git branch -f <target-branch> <source-branch>
git push $REMOTE <target-branch>
```

**Never use:**
- `git merge` — creates merge commits with `--no-ff`, and even without it the hook fires unnecessarily
- `git checkout <target>` then merge — risks dirty working tree conflicts and interrupts live services (Drone, Jarvis)

### When Fast-Forward Fails

If the target branch has diverged (has commits not in the source), the push will reject:

```
! [rejected] source -> target (non-fast-forward)
```

**Resolution:** Rebase the source branch onto the target, then retry:
```bash
git fetch $REMOTE <target-branch>
git rebase $REMOTE/<target-branch>
git push $REMOTE <source-branch> --force-with-lease
# Then retry the fast-forward push
```

### Integration with MRG-001 Merge Gates

The `pre-merge-commit` hook (MRG-001) only fires on actual merge commits (`git merge`). Since fast-forward merges don't create merge commits, the hook acts as a **safety net** — it only triggers if someone accidentally uses `git merge --no-ff` or a non-fast-forward merge is forced. Normal workflow bypasses the hook entirely because tests are validated on the source branch before publishing.

---

## Source Code Repositories

```
<type>/<id>/<description>
```

### Types

| Type | Purpose | Example |
|------|---------|---------|
| `feature/` | New functionality | `feature/P3/knowledge-graph-parser` |
| `refactor/` | Code restructuring | `refactor/P12/database-object-orm` |
| `bug/` | Bug fixes | `bug/P1/header-navigation-fix` |
| `chore/` | Maintenance tasks | `chore/P5/dependency-updates` |
| `docs/` | Documentation only | `docs/P3/api-reference` |

### Code Branch Examples

```
feature/P3/knowledge-graph-parser
refactor/P12/database-object-orm
bug/P1/header-navigation-fix
docs/P9/mcp-server-setup
```

---

## Repository Configuration

### Primary Repositories

| Alias | Type | Path | Branch Style |
|-------|------|------|--------------|
| `vault` | Obsidian | `D:\TeamProjects\Teslasoft\Vault\Teslasoft` | `<scope>/<id>/<segment>` |
| `awesome` | Code | `D:\TeamProjects\AwesomeNodes` | `<type>/<id>/<description>` |
| `web` | Code | `D:\TeamProjects\Teslasoft\Web\Workspace` | `<type>/<id>/<description>` |
| `mycv` | Code | `D:\TeamProjects\Teslasoft\my-cv` | `<type>/<id>/<description>` |

### WSL Paths (for reference)

| Alias | WSL Path |
|-------|----------|
| `vault` | `/mnt/d/TeamProjects/Teslasoft/Vault/Teslasoft` |
| `awesome` | `/mnt/d/TeamProjects/AwesomeNodes` |
| `web` | `/mnt/d/TeamProjects/Teslasoft/Web/Workspace` |