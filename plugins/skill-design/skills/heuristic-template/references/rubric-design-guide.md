# Rubric Design Guide

This guide helps you design evaluation rubrics that maximize signal while minimizing cost.

## Core Principles

### 1. Gates Are Sequential Filters

Think of gates as increasingly fine sieves:

```
Gate 1: Coarse filter (is this even the right topic?)
Gate 2: Medium filter (does it have the right structure?)
Gate 3: Fine filter (is the content quality sufficient?)
Gate 4: Polish filter (is the language right?)
```

**Each gate should reject ~20-30% of what passed the previous gate.** If a gate passes everything, it's not adding value. If it rejects everything, it's too strict or ordered wrong.

### 2. Mandatory Criteria Are Non-Negotiable

Some criteria must pass regardless of total score:

```
Gate 3: Story Quality (8-point rubric, pass = >=7)
  - Criterion 1: Concrete details (MANDATORY)
  - Criterion 3: Conflict present (MANDATORY)
  - Criteria 2,4-8: Contribute to score
```

A document scoring 7/8 but missing a mandatory criterion still fails.

### 3. Prefer Deterministic Over Model-Graded

| Evaluator Type | Cost | Reliability | Use When |
|----------------|------|-------------|----------|
| Deterministic | Lowest | Highest | Pattern matching, presence checks, length |
| Model-graded | Medium | Medium | Subjective quality, semantic understanding |
| Human | Highest | Varies | Edge cases, final approval, calibration |

**Rule:** If you can write a regex or script for it, don't use a model.

### 4. Thresholds Should Be Calibrated

Don't guess thresholds. Calibrate with data:

1. Generate 20-50 sample documents
2. Have humans rate them
3. Set thresholds to match human accept/reject decisions
4. Periodically recalibrate as quality improves

---

## Gate Design Patterns

### Pattern: Topic Alignment Gate

**Purpose:** Reject documents that are fundamentally off-topic.

```yaml
gate:
  id: gate-1-topic-alignment
  name: Topic Alignment
  evaluationType: score
  threshold: 70  # percent confidence
  mandatory: true
  criteria:
    - id: topic-presence
      description: "Target topic explicitly mentioned"
      weight: 0.4
      evaluator: deterministic
      check:
        type: regex
        pattern: "{{TOPIC_KEYWORDS}}"
    - id: semantic-match
      description: "Content semantically related to topic"
      weight: 0.6
      evaluator: model-graded
      gradingPrompt: |
        Does this document primarily discuss {{TOPIC}}?
        Score 0-100. Consider: main theme, examples given, conclusions drawn.
```

### Pattern: Structural Completeness Gate

**Purpose:** Reject documents missing required sections.

```yaml
gate:
  id: gate-2-structure
  name: Structural Completeness
  evaluationType: checklist
  threshold: true  # all required must be present
  mandatory: true
  criteria:
    - id: has-introduction
      description: "Introduction section present"
      weight: 0.25
      mandatory: true
      evaluator: deterministic
      check:
        type: presence
        pattern: "## Introduction|# Introduction|## Einleitung"
    - id: has-body
      description: "Main content section present"
      weight: 0.5
      mandatory: true
      evaluator: deterministic
    - id: has-conclusion
      description: "Conclusion section present"
      weight: 0.25
      mandatory: true
      evaluator: deterministic
```

### Pattern: Content Quality Gate (Multi-Criterion Rubric)

**Purpose:** Assess subjective quality across multiple dimensions.

```yaml
gate:
  id: gate-3-content-quality
  name: Content Quality
  evaluationType: score
  threshold: 7  # out of 8
  mandatory: true
  criteria:
    - id: concrete-details
      description: "Includes specific, verifiable details"
      weight: 0.125
      mandatory: true  # MUST pass
      evaluator: model-graded
      gradingPrompt: |
        Does the content include concrete details (names, dates, numbers,
        specific examples) rather than vague generalities?
        Pass (1) or Fail (0).
    - id: logical-flow
      description: "Arguments flow logically"
      weight: 0.125
      evaluator: model-graded
    - id: evidence-backed
      description: "Claims supported by evidence"
      weight: 0.125
      evaluator: model-graded
    # ... 5 more criteria, each 0.125 weight
```

### Pattern: Language & Style Gate

**Purpose:** Catch tone, style, and language issues.

```yaml
gate:
  id: gate-4-language-style
  name: Language & Style
  evaluationType: checklist
  threshold: 7  # of 9 rules
  mandatory: true
  criteria:
    - id: no-buzzwords
      description: "No corporate buzzwords"
      evaluator: deterministic
      check:
        type: absence
        pattern: "synergy|leverage|paradigm|best-in-class|world-class"
    - id: active-voice
      description: "Primarily active voice"
      evaluator: model-graded
      mandatory: false  # nice to have
    - id: no-threats
      description: "No threatening language"
      evaluator: deterministic
      mandatory: true  # must pass
      check:
        type: absence
        pattern: "or else|consequences|you must|failure to"
```

---

## Threshold Calibration Process

### Step 1: Collect Samples

Generate or collect 30-50 documents spanning the quality spectrum:
- 10 clearly good (would approve)
- 10 clearly bad (would reject)
- 10-30 borderline (need judgment)

### Step 2: Human Annotation

Have 2-3 humans independently rate each document:
- Binary: Accept / Reject
- Rationale: Why?

Calculate inter-annotator agreement. If <80%, clarify criteria.

### Step 3: Run Automated Evaluation

Run your rubric against all samples. Compare:
- False positives: Rubric approved, humans rejected
- False negatives: Rubric rejected, humans approved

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
- Gate 3: 6/8 -> 7/8 (reduced false positives by 15%)
- Gate 4 buzzword list: Added "innovative", "cutting-edge"

### Next Calibration: 2024-04-15
```

---

## Common Rubric Mistakes

### Mistake: Too Many Criteria

**Problem:** >10 criteria per gate creates cognitive overload and dilutes signal.

**Fix:** Merge related criteria. Each criterion should be independently meaningful.

### Mistake: Overlapping Criteria

**Problem:** "Concrete details" and "Specific examples" measure the same thing.

**Fix:** Deduplicate. One criterion per concept.

### Mistake: Vague Grading Prompts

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

### Mistake: No Mandatory Criteria

**Problem:** A document can score 7/8 while missing the most important aspect.

**Fix:** Identify 1-2 criteria that must pass regardless of total score.

### Mistake: Uncalibrated Thresholds

**Problem:** Thresholds are arbitrary ("7/10 sounds good").

**Fix:** Calibrate with human judgments (see above).

---

## Rubric Versioning

Rubrics evolve. Track versions:

```markdown
## Rubric Version History

### v2.1 (2024-01-20)
- Added mandatory flag to criterion 3.1
- Raised gate-3 threshold from 6 to 7
- Reason: High false positive rate in production

### v2.0 (2024-01-01)
- Major restructure: 4 gates instead of 3
- Added gate-4 for language/style
- Reason: Style issues were causing rejections after approval

### v1.0 (2023-11-15)
- Initial rubric
```

When changing rubrics:
1. Document the change and rationale
2. Re-evaluate a sample of previously approved docs
3. Update any downstream systems that depend on the rubric
