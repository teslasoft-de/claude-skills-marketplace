# Commit Message Formats

Commit message format differs between **Obsidian Vaults** and **Source Code Repositories**.

## Obsidian Vaults (Knowledge Management)

Vault commits use the **collab tag in the title**:

```
[collab:<branch-name>] <message>

<optional body with details>

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
```

### Examples

```
[collab:project/P16/plan] Add git history analysis results

Analyzed 10 packages across AwesomeNodes repositories.
Identified 4 different licensing states requiring resolution.

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
```

```
[collab:goal/Q1-2026/review] Update key results status

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
```

---

## Source Code Repositories (Conventional Commits)

Code repos use **Conventional Commits** style with the collab tag in the **body**:

```
<type>(<scope>): <description>

<optional body with details>

[collab:<branch-name>]

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
```

### Conventional Commit Types

| Type | Purpose |
|------|---------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, whitespace (no code change) |
| `refactor` | Code restructuring (no feature/fix) |
| `perf` | Performance improvement |
| `test` | Adding or updating tests |
| `build` | Build system, dependencies |
| `ci` | CI/CD configuration |
| `chore` | Maintenance, tooling |

**Scope:** Optional, indicates the affected area (e.g., `auth`, `api`, `docs`, `submodule`)

### Examples

```
feat(docs): add E2E tests to docs module

Add comprehensive E2E test suite for the DocsModule:
- 15 test cases covering navigation and content
- Integration with Playwright test runner

[collab:project/P3/docs]

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
```

```
chore(submodule): update home submodule with DocsModule

Update apps/home submodule reference to include the new DocsModule
for @awesome-nodes library documentation.

[collab:project/P3/docs]

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
```

```
refactor(orm): extract DatabaseObject base class

[collab:refactor/P12/database-object-orm]

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
```

---

## Commit Style by Repository

| Repository | Style | Tag Location |
|------------|-------|--------------|
| `vault` (Obsidian) | `[collab:branch] message` | Title |
| `web` (Workspace) | `type(scope): message` | Body |
| `awesome` (AwesomeNodes) | `type(scope): message` | Body |
| `mycv` (My CV) | `type(scope): message` | Body |