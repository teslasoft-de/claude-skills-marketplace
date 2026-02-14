# Gap Analysis Patterns

Five common improvement patterns with diagnosis procedures and supervisor instruction templates. Each pattern maps to R1-R6 dimensions scoring below L2.

## Pattern 1: Structural Repair (R1 < L2)

**Symptom:** Missing plugin.json fields, invalid meta.json, broken file references.

**Triggers when:**
- Structural tests fail (`bun test test/structural/`)
- JSON parsing errors
- References to non-existent files

**Diagnosis Procedure:**
1. Run `bun test test/structural/` — capture exact assertion failures
2. Validate plugin.json schema (name, version, description required)
3. Check all `references[]` in meta.json against filesystem
4. Verify marketplace.json contains plugin entry

**Supervisor Instruction Template:**
```
Fix structural issues in `{plugin}`:
- {List specific test failures from step 1}
- {Missing fields from step 2}
- {Broken references from step 3}

Deliverable: `bun test test/structural/` passes with zero failures.
Verification: Run tests before submitting PR.
```

**Priority:** P0 — Fix immediately (blocks all other work)

## Pattern 2: Content Gap (R2 < L2)

**Symptom:** SKILL.md stub, references contain boilerplate, templates aspirational.

**Triggers when:**
- SKILL.md < 1000 characters
- References contain "TODO" or placeholder text
- Templates lack concrete examples

**Diagnosis Procedure:**
1. Read SKILL.md — does it define purpose, when-to-use, when-NOT-to-use?
2. Read references/ — domain-specific content or generic placeholders?
3. Read templates/ — actionable for user without prior knowledge?
4. Check for error scenario documentation

**Supervisor Instruction Template:**
```
Populate `{skill}` content to L2 standard:
- SKILL.md: Add when-NOT-to-use section, concrete workflow example
- references/{file}: Replace "{specific placeholder}" with {domain content answering: {user question}}
- templates/{template}: Add {missing step}, include expected output for verification

Deliverable: Zero placeholder text in references/, one complete workflow example in SKILL.md.
Verification: Developer unfamiliar with domain can complete workflow without external help.
```

**Priority:** P1 — Address in next sprint (skill usable but suboptimal)

## Pattern 3: Dependency Orphan (R3 < L2)

**Symptom:** Skill exists but nothing depends on it and it depends on nothing.

**Triggers when:**
- meta.json has empty `dependsOn: []`
- No other plugin references this skill's ID
- Skill domain logically precedes or follows other skills

**Diagnosis Procedure:**
1. Search all meta.json files for this skill's ID
2. Identify domain position (foundational? specialized? terminal?)
3. Check if upstream skills exist (should this skill depend on them?)
4. Check if downstream skills could benefit (should they depend on this?)

**Supervisor Instruction Template:**
```
Connect `{skill}` to dependency graph:
- Add `dependsOn: [{upstream-skill-id}]` because {rationale: e.g., "this skill requires domain definitions from upstream"}
- OR update `{downstream-skill}` to depend on this skill because {rationale}
- Document dependency relationship in SKILL.md "Prerequisites" section

Deliverable: Skill has at least one graph connection (upstream or downstream).
Verification: `bun test test/graph/skill-ids.test.ts` confirms DAG structure.
```

**Priority:** P1 — Improves discoverability and onboarding flow

## Pattern 4: Prose Decay (R4 < L2)

**Symptom:** Passive voice, hedging language, filler words.

**Triggers when:**
- SKILL.md contains "can be used to", "it is recommended that"
- Hedging detected: "might", "could potentially", "it seems"
- Vague qualifiers: "various", "several", "a number of"

**Diagnosis Procedure:**
1. Extract first 500 words of SKILL.md
2. Flag passive constructions (search: "is used", "can be", "are provided")
3. Flag hedging words (search: "might", "could", "seems", "possibly")
4. Flag vague quantifiers (search: "various", "several", "some")

**Supervisor Instruction Template:**
```
Rewrite `{file}` for active voice and definite language:
- Replace "{passive example}" with "{active rewrite}"
- Remove all hedging: "{hedging phrase}" → "{definite alternative}"
- Specify vague terms: "{vague}" → "{concrete count/list}"

Target: Zero passive constructions in first 500 words, zero hedging in when-to-use section.
Verification: Run Hemingway Editor or equivalent, aim for Grade 8 readability.
```

**Priority:** P2 — Polish phase (functionality unaffected)

## Pattern 5: Regression (Any R{N} < Previous)

**Symptom:** A dimension scored lower than the previous evaluation.

**Triggers when:**
- Current report shows R{N} L{curr} < R{N} L{prev}
- Date range: {prev-eval-date} to {curr-eval-date}

**Diagnosis Procedure:**
1. Load both reports side-by-side (current vs previous)
2. `git diff {prev-commit} {curr-commit} -- plugins/{plugin}/`
3. Identify changed files between evaluations
4. Classify regression cause:
   - **Content degradation:** New content is lower quality than previous
   - **Raised standards:** Rubric criteria changed, bar is now higher
   - **Accidental deletion:** Files or sections removed unintentionally

**Supervisor Instruction Template:**
```
Investigate R{N} regression in `{plugin}`:
- Previous: L{prev} ({prev-eval-date})
- Current: L{curr} ({curr-eval-date})
- Changed files: {list from git diff}

Root cause: {content degradation | raised standards | accidental deletion}

Action:
- IF content degradation: Restore quality to {specific section}, criteria: {prev standard}
- IF raised standards: Explicitly upgrade to new bar, document in PR why old content insufficient
- IF accidental deletion: Restore from {prev-commit}, verify tests pass

Deliverable: R{N} score returns to L{prev} or higher.
Verification: Re-run evaluation, compare dimensions.
```

**Priority:** P0 — Regressions block release (investigate immediately)

## Priority Mapping

| Pattern | Typical Priority | Rationale |
|---------|------------------|-----------|
| Structural Repair | P0 | Broken structure blocks all other work |
| Regression | P0 | Quality should not degrade over time |
| Content Gap | P1 | Skill is usable but suboptimal for users |
| Dependency Orphan | P1 | Improves discoverability and learning path |
| Prose Decay | P2 | Cosmetic (clarity) but not functional |

**Exception:** If Content Gap prevents skill from functioning (e.g., references are entirely placeholder), escalate to P0.

## Using These Patterns

1. **Evaluator** detects gap (dimension < L2) and assigns pattern
2. **Improvement-planner** generates supervisor instruction from template
3. **Supervisor** customizes instruction with specifics, assigns to worker
4. **Worker** executes fix, submits for re-evaluation
5. **Metrics-capture** confirms dimension improvement, closes loop
