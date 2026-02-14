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

## Collaboration Tags

All collaboration commits use a **tag prefix** to identify the session context:

| Tag | Source | Usage |
|-----|--------|-------|
| `[collab:<branch>]` | Claude Code (human-driven) | Feature branch work orchestrated by user |
| `[ai:role@branch]` | Claude Code (sub-agent) | Autonomous work by a delegated role |
| `[ai:housekeeper@branch]` | Claude Code (housekeeper) | Autonomous vault maintenance by CI-001 loop agent |
| `[ai:cowork]` | Claude Desktop / Cowork | High-level changes from parallel Cowork sessions |

### `[ai:housekeeper@branch]` Tag

Used when the **housekeeper role** performs autonomous vault maintenance via the CI-001 loop.
The housekeeper scans for drift, auto-executes low-risk fixes, and creates proposals for
medium/high-risk items. Commits use the standard `[ai:role@branch]` format with `housekeeper`
as the role identifier.

```
[ai:housekeeper@project/P40-housekeeper] chore(P40): S69 verification cycle — VOP-002 drift fix + cycle report
[ai:housekeeper@master] fix: auto-resolve VOP-002 drift — 3 scripts added to VAULT.md
```

The housekeeper is typically spawned by Nikola as a background subagent when
`state.json.housekeeping.pending_count > 0`. It can also run standalone via `/role housekeeper`.

### `[ai:cowork]` Tag

Used when changes originate from a **Cowork session** (Claude Desktop or similar parallel AI interface). Cowork sessions handle high-level organization — skill creation, inbox triage, agenda updates — while Claude Code sessions handle implementation.

```
[ai:cowork] feat(vault-boot): cold-start loader for Cowork sessions
[ai:cowork] chore: update agenda and inbox items
[ai:cowork] feat(P3): bootstrap productivity memory + task tracking
```

The `[ai:cowork]` tag does NOT require a feature branch — it commits directly to `development` (or the current working branch).

---

## Commit Style by Repository

| Repository | Style | Tag Location |
|------------|-------|--------------|
| `vault` (Obsidian) | `[collab:branch] message` | Title |
| `vault` (Cowork) | `[ai:cowork] type(scope): message` | Title |
| `web` (Workspace) | `type(scope): message` | Body |
| `awesome` (AwesomeNodes) | `type(scope): message` | Body |
| `mycv` (My CV) | `type(scope): message` | Body |