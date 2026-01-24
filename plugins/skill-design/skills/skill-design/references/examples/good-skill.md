# Good Skill Example: /changelog

A well-designed skill demonstrating SDL principles.

---

## Why This Skill Is Well-Designed

### 1. Clear Scope
- **Goal**: Generate changelog entries from git commits
- **Non-goals**: Does not publish releases, manage versions, or edit existing changelogs
- **Single responsibility**: Only changelog generation

### 2. Strong Matching Signals
- Name is action-oriented (`changelog`)
- Description includes trigger phrases users actually say
- Negative controls prevent confusion with release management

### 3. Progressive Disclosure
- SKILL.md: Quick procedure + guardrails
- references/: Conventional commits format, example outputs
- scripts/: Optional git log parsing

### 4. Security Posture
- Read-only by default (only reads git history)
- Write confirmation before modifying CHANGELOG.md
- No external API calls

---

## The Skill

```markdown
---
name: changelog
description: Generate changelog entries from git commit history. Use when preparing release notes, documenting changes, or creating version summaries. Follows Conventional Commits and Keep a Changelog format.
triggers:
  - /changelog
  - generate changelog
  - create release notes
  - document changes since
  - what changed since
---

# Changelog Generator

Generate structured changelog entries from git commit history.

## When to Use

- Preparing release notes for a new version
- Documenting changes since last release
- Creating human-readable change summaries

## When NOT to Use

- Publishing releases (use release management tools)
- Bumping version numbers (use semantic versioning tools)
- Editing existing changelog entries (edit manually)

---

## Quick Start

1. Determine version range (tag-to-tag or tag-to-HEAD)
2. Parse git log for conventional commits
3. Group by type (feat, fix, docs, etc.)
4. Format as Keep a Changelog entry
5. Present for review before writing

---

## Inputs

- **from_ref**: Starting git reference (tag, commit, branch)
- **to_ref**: Ending git reference (default: HEAD)
- **version**: Version label for the entry (e.g., "1.2.0")

## Outputs

- Formatted changelog entry in Keep a Changelog format
- Grouped by: Added, Changed, Deprecated, Removed, Fixed, Security

---

## Procedure

### Step 1: Identify Commit Range

```bash
git log --oneline <from_ref>..<to_ref>
```

Checkpoint: Verify commit range is correct before proceeding.

### Step 2: Parse Conventional Commits

Extract commit type and scope from messages:
- `feat(scope): message` → Added
- `fix(scope): message` → Fixed
- `docs(scope): message` → Changed (Documentation)
- `refactor(scope): message` → Changed
- `perf(scope): message` → Changed (Performance)
- `BREAKING CHANGE:` → Changed (with warning)

### Step 3: Group and Format

```markdown
## [1.2.0] - 2026-01-23

### Added
- New feature description (#123)

### Fixed
- Bug fix description (#124)

### Changed
- Refactoring description (#125)
```

### Step 4: Review and Confirm

Present formatted entry for user review.
**Confirmation required** before writing to CHANGELOG.md.

---

## Failure Modes

| Issue | Recovery |
|-------|----------|
| No conventional commits | Fall back to commit message summaries |
| Invalid git ref | Ask user to verify tag/commit exists |
| Empty commit range | Confirm range, suggest alternatives |

---

## Security & Permissions

- **Tools**: Read (git history), Write (CHANGELOG.md with confirmation)
- **Confirmations**: Before any file writes
- **Trust**: Git history treated as trusted source

---

## References

- [Conventional Commits Format](references/conventional-commits.md)
- [Keep a Changelog Format](references/keep-a-changelog.md)
- [Example Outputs](references/examples.md)

---

## Metadata

author: Example Author
version: 1.0.0
last_updated: 2026-01-23
```

---

## What Makes It Good

| SDL Step | Implementation |
|----------|----------------|
| **Step 0**: Uncertainty | Inputs clearly defined (refs, version) |
| **Step 1**: Skill Fit | Reusable across projects, needs bundled format knowledge |
| **Step 2**: Scope | Single job (generate), clear non-goals |
| **Step 3**: Contract | Definition of done = formatted entry |
| **Step 4**: Disclosure | Quick Start self-contained, formats in references/ |
| **Step 5**: Matching | Action verb + domain keywords |
| **Step 6**: Instructions | Checkpoints at each step |
| **Step 7**: Tooling | Read-only default, optional script |
| **Step 8**: Security | Confirmation before writes |
| **Step 9**: Spec | Valid frontmatter, proper structure |
| **Step 10**: Lifecycle | Metadata complete |
