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