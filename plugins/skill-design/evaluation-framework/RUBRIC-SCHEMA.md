# Rubric Design Patterns

Guidelines for designing effective evaluation rubrics with minimal cost and maximal signal.

---

## Core Principles

### 1. Gates Are Sequential Filters

Each gate should reject ~20-30% of what passed the previous gate.

```
Gate 1 (Coarse): Is this the right topic?
Gate 2 (Medium): Does it have the right structure?
Gate 3 (Fine): Is the content quality sufficient?
Gate 4 (Polish): Is the language appropriate?
```

If a gate passes everything → not adding value. If it rejects everything → too strict or ordered wrong.

### 2. Mandatory Criteria Are Non-Negotiable

Example: A document scoring 7/8 but missing a mandatory criterion still fails.

```yaml
gate-3-content-quality:
  threshold: 7  # out of 8
  criteria:
    - id: concrete-details
      mandatory: true          # MUST pass
    - id: logical-flow
      mandatory: false         # Contributes to score
```

### 3. Prefer Deterministic Over Model-Graded

| Evaluator Type | Cost | Reliability | Use When |
|----------------|------|-------------|----------|
| Deterministic | Lowest | Highest | Pattern matching, presence checks, length |
| Model-graded | Medium | Medium | Subjective quality, semantic understanding |
| Human | Highest | Varies | Edge cases, final approval, calibration |

**Rule:** If you can write a regex or script, don't use a model.

### 4. Thresholds Must Be Calibrated

Don't guess. Calibrate with data (see Calibration Process below).

---

## Standard Gate Patterns

### Pattern 1: Topic Alignment

**Purpose:** Reject off-topic documents early.

```yaml
gate-1-topic-alignment:
  evaluationType: score
  threshold: 70  # percent confidence
  mandatory: true
  criteria:
    - id: topic-presence
      weight: 0.4
      evaluator: deterministic
      check:
        type: regex
        pattern: "{{TOPIC_KEYWORDS}}"
    - id: semantic-match
      weight: 0.6
      evaluator: model-graded
      gradingPrompt: |
        Does this document primarily discuss {{TOPIC}}?
        Score 0-100. Consider: main theme, examples, conclusions.
```

### Pattern 2: Structural Completeness

**Purpose:** Verify required sections are present.

```yaml
gate-2-structure:
  evaluationType: checklist
  threshold: true  # all required must be present
  mandatory: true
  criteria:
    - id: has-introduction
      mandatory: true
      evaluator: deterministic
      check:
        type: presence
        pattern: "^##? (Introduction|Einleitung)"
    - id: has-body
      mandatory: true
      evaluator: deterministic
    - id: has-conclusion
      mandatory: true
      evaluator: deterministic
```

### Pattern 3: Content Quality (Multi-Criterion Rubric)

**Purpose:** Assess subjective quality across dimensions.

```yaml
gate-3-content-quality:
  evaluationType: score
  threshold: 7  # out of 8
  mandatory: true
  criteria:
    - id: concrete-details
      weight: 0.125
      mandatory: true          # MUST pass
      evaluator: model-graded
      gradingPrompt: |
        Does the content include at least 3 specific, verifiable details
        (names, dates, numbers, places)? Pass (1) or Fail (0).
    - id: logical-flow
      weight: 0.125
      evaluator: model-graded
    # ... 6 more criteria, each 0.125 weight
```

### Pattern 4: Language & Style

**Purpose:** Catch tone, style, and language issues.

```yaml
gate-4-language-style:
  evaluationType: checklist
  threshold: 7  # of 9 rules
  mandatory: true
  criteria:
    - id: no-buzzwords
      evaluator: deterministic
      check:
        type: absence
        pattern: "synergy|leverage|paradigm|best-in-class"
    - id: no-threats
      mandatory: true          # MUST pass
      evaluator: deterministic
      check:
        type: absence
        pattern: "or else|consequences|you must|failure to"
```

---

## Evaluation Type Guidelines

### When to Use Each

| Type | Use Case | Threshold Format | Example |
|------|----------|------------------|---------|
| **binary** | Single pass/fail decision | `true` | "Frontmatter valid" |
| **score** | Weighted criteria, need flexibility | Number (e.g., `7` means >=7) | "Content quality 7/8" |
| **checklist** | Multiple required elements | Number or `true` | "7 of 9 rules pass" |

### Binary Example

```yaml
evaluationType: binary
threshold: true
criteria:
  - id: valid-json
    mandatory: true
    evaluator: deterministic
    check:
      type: custom
      script: "scripts/validate_json.sh"
```

### Score Example

```yaml
evaluationType: score
threshold: 7  # >=7 out of 8
criteria:
  - id: criterion-1
    weight: 0.125
  # ... 8 total criteria
```

### Checklist Example

```yaml
evaluationType: checklist
threshold: 5  # at least 5 of 7
criteria:
  - id: rule-1
  - id: rule-2
  # ... 7 total rules
```

---

## Threshold Calibration Process

### Step 1: Collect Samples (30-50 documents)

- 10 clearly good (would approve)
- 10 clearly bad (would reject)
- 10-30 borderline (need judgment)

### Step 2: Human Annotation

- 2-3 humans independently rate each
- Binary: Accept / Reject
- Rationale: Why?
- Calculate inter-annotator agreement (target: >=80%)

### Step 3: Run Automated Evaluation

Compare automated rubric scores to human judgments:
- **False positives**: Rubric approved, humans rejected
- **False negatives**: Rubric rejected, humans approved

### Step 4: Adjust Thresholds

```
If false_positive_rate > 10%:
  Lower threshold (be stricter)

If false_negative_rate > 20%:
  Raise threshold (be more lenient)

If both high:
  Rubric design is flawed, revisit criteria
```

### Step 5: Document Calibration

```markdown
## Calibration Record

Date: 2024-01-15
Samples: 42 documents
Annotators: 3 (Alice, Bob, Carol)
Agreement: 87%

### Threshold Changes
- Gate 3: 6/8 → 7/8 (reduced false positives by 15%)
- Gate 4 buzzword list: Added "innovative", "cutting-edge"

### Next Calibration: 2024-04-15
```

---

## Common Anti-Patterns

### Anti-Pattern 1: Too Many Criteria

**Problem:** >10 criteria per gate creates cognitive overload.

**Fix:** Merge related criteria. Each should be independently meaningful.

### Anti-Pattern 2: Overlapping Criteria

**Problem:** "Concrete details" and "Specific examples" measure the same thing.

**Fix:** Deduplicate. One criterion per concept.

### Anti-Pattern 3: Vague Grading Prompts

**Bad:**
```
Is the content good quality?
```

**Good:**
```
Does the content include at least 3 specific, verifiable details
(names, dates, numbers, places) that support the main claim?
Pass (1) if yes, Fail (0) if no.
```

### Anti-Pattern 4: No Mandatory Criteria

**Problem:** A document can score 7/8 while missing the most important aspect.

**Fix:** Identify 1-2 criteria that must pass regardless of total score.

### Anti-Pattern 5: Uncalibrated Thresholds

**Problem:** Thresholds are arbitrary ("7/10 sounds good").

**Fix:** Calibrate with human judgments (see above).

---

## Calibration Log Template

```markdown
## Calibration Log

| Date | Samples | Annotators | Changes Made |
|------|---------|------------|--------------|
| 2024-01-15 | 42 | Alice, Bob, Carol | Initial calibration: Gate 3 threshold 6→7 |
| 2024-04-15 | 35 | Alice, Bob | Added "innovative" to buzzword list |

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2023-11-15 | Initial rubric |
| 2.0 | 2024-01-01 | Major restructure: 4 gates instead of 3 |
| 2.1 | 2024-01-20 | Added mandatory flag to criterion 3.1 |
```

When changing rubrics:
1. Document the change and rationale
2. Re-evaluate a sample of previously approved docs
3. Update downstream systems that depend on the rubric
