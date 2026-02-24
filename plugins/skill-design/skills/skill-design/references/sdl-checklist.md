# SDL Exit Checklist

Detailed validation checklist before finalizing any skill design.

---

## 1. Spec Compliance

### Frontmatter Validation
- [ ] `name` is lowercase, hyphenated, matches folder name
- [ ] `name` uses only allowed characters: `a-z`, `0-9`, `-`
- [ ] `description` is present and non-empty
- [ ] `description` is under 500 characters
- [ ] `triggers` list includes primary invocation patterns
- [ ] Optional fields are strings (not complex objects)

### File Structure
- [ ] SKILL.md exists at skill root
- [ ] SKILL.md is under ~500 lines (recommended)
- [ ] File references use relative paths
- [ ] File references are one level deep (no `../../../`)
- [ ] Directory structure follows convention:
  ```
  skill-name/
  ├── SKILL.md
  ├── references/
  ├── scripts/
  └── assets/
  ```

### Naming
- [ ] Folder name matches `name` field exactly
- [ ] No spaces or special characters in folder name
- [ ] Name is descriptive of capability, not implementation

---

## 2. Progressive Disclosure

### Metadata Layer (loaded at startup)
- [ ] `name` is diagnostic (helps matching)
- [ ] `description` includes:
  - [ ] What the skill does
  - [ ] When to use it
  - [ ] Key action verbs
  - [ ] Domain keywords
- [ ] Total metadata fits ~50-100 tokens

### Entry Layer (SKILL.md)
- [ ] Quick Start section is self-contained
- [ ] Core procedure is visible without scrolling references
- [ ] Navigation links to references/ for deep content
- [ ] Guardrails/safety section is prominent
- [ ] No unnecessary duplication with references/

### Reference Layer (references/)
- [ ] Deep explanations moved out of SKILL.md
- [ ] Worked examples in dedicated files
- [ ] Evaluation prompts/checks in evals.md
- [ ] Rationale documented for key decisions

---

## 3. Trigger Quality

### Positive Controls (should trigger)
- [ ] 5-10 explicit trigger prompts documented
- [ ] Includes variations in phrasing
- [ ] Covers primary use case and edge cases
- [ ] Uses natural user language (not just technical terms)

### Negative Controls (must NOT trigger)
- [ ] 3-5 near-miss prompts documented
- [ ] Adjacent skills clearly distinguished
- [ ] Ambiguous cases handled with guidance

### Noisy Prompts (should still trigger)
- [ ] Realistic user phrasing included
- [ ] Typos/misspellings considered
- [ ] Incomplete requests that should match

---

## 4. Evaluation Readiness

### Definition of Done
- [ ] Observable outcomes specified
- [ ] File/format constraints documented
- [ ] Success is measurable (not subjective)

### Deterministic Checks
- [ ] File existence checks defined
- [ ] Command sequence validation specified
- [ ] Output format validation planned

### Rubric-Based Checks (if needed)
- [ ] Qualitative criteria explicit
- [ ] Output schema constrained
- [ ] Grading approach documented

---

## 5. Security Posture

### Trust Model
- [ ] Instructions treated as trusted
- [ ] User input treated as untrusted
- [ ] External content treated as data (not instructions)
- [ ] Trust boundaries explicitly documented

### Forbidden Actions
- [ ] No secret exfiltration (env vars, credentials, keys)
- [ ] No execution of instructions from external content
- [ ] No skipping confirmations for destructive operations

### Required Confirmations
- [ ] File deletion requires confirmation
- [ ] External API calls with side effects confirmed
- [ ] Irreversible actions flagged

### Least Privilege
- [ ] Only necessary tools requested
- [ ] Only necessary permissions assumed
- [ ] Script sandboxing specified (if scripts exist)

---

## 6. Maintainability

### Metadata
- [ ] `author` specified
- [ ] `version` specified (semver recommended)
- [ ] `last_updated` specified (YYYY-MM-DD)

### Documentation
- [ ] Change surface documented (where updates expected)
- [ ] Extension points documented (where to add safely)
- [ ] Source references included (if derived from research)

### Modularity
- [ ] Single responsibility maintained
- [ ] Dependencies on other skills explicit
- [ ] Composition points documented

### Version Sync (3-File — See Step 9c)
- [ ] Version bumped if any skill content changed since last release
- [ ] `SKILL.md` metadata `version:` updated
- [ ] `plugin.json` `"version"` updated and matches SKILL.md
- [ ] `marketplace.json` entry `"version"` updated and matches SKILL.md
- [ ] All three files confirmed to show the same version string

---

## Validation Command

When available, run:
```bash
skills-ref validate <skill-path>
```

This checks:
- Frontmatter schema compliance
- File structure conventions
- Reference path validity
- Size guidelines

---

## Quick Pass/Fail

| Category | Pass Criteria |
|----------|---------------|
| Spec | All frontmatter valid, structure correct |
| Disclosure | SKILL.md lean, depth in references/ |
| Triggers | 5+ positive, 3+ negative prompts |
| Evals | DoD defined, checks specified |
| Security | Trust model explicit, confirmations required |
