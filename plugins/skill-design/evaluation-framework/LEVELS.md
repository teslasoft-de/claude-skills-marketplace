# Evaluation Levels

Two complementary evaluation models used across skill-design and platform-plugin-engineering.

## L0-L4 Scale (Plugin Evaluation)

From `evaluator-agent` — used for assessing AI integration quality.

| Level | Label | Criteria |
|-------|-------|----------|
| **L0** | Does not work | Fails structural tests or breaks other plugins |
| **L1** | Makes sense | Passes structural tests, clear purpose, discoverable |
| **L2** | Works | Functions correctly, handles errors, verifiable outputs |
| **L3** | Works great | Quality score >=B, Strunk-compliant prose, full observability |
| **L4** | Measured business value | Quantified impact with metrics (time saved, errors prevented, decisions improved) |

### Pass/Fail Logic

- **L0**: Any structural test failure = L0
- **L1**: All L0 checks pass + valid metadata + discoverable
- **L2**: All L1 checks pass + functional tests pass + error handling
- **L3**: All L2 checks pass + quality gate >=B + observability events
- **L4**: All L3 checks pass + quantified business metrics

Each level is **blocking** — you cannot reach L3 without passing all L2 criteria.

---

## 4-Gate Sequential Model (Document Generation)

From `heuristic-template` — used for iterative document generation with quality gates.

| Gate | Purpose | Typical Threshold |
|------|---------|-------------------|
| **Gate 1: Topic Alignment** | Reject off-topic documents | >=70% confidence |
| **Gate 2: Structural Completeness** | Verify required sections present | All required sections |
| **Gate 3: Content Quality** | Assess subjective quality | >=7/8 score |
| **Gate 4: Language & Style** | Catch tone/style issues | >=7/9 rules pass |

### Pass/Fail Logic

Gates are evaluated **sequentially**. Failure at any gate stops evaluation.

```
Document → Gate 1 → Gate 2 → Gate 3 → Gate 4 → APPROVED
              ↓        ↓        ↓        ↓
           FAIL     FAIL     FAIL     FAIL
              ↓        ↓        ↓        ↓
         NEEDS_REVISION (with prioritized feedback)
```

**Priority Levels:**
- **Priority 1 (Blocking)**: Mandatory criteria failures
- **Priority 2 (Quality)**: Score-contributing criteria below threshold
- **Priority 3 (Polish)**: Minor style/tone issues

---

## When to Use Each

| Use Case | Model | Rationale |
|----------|-------|-----------|
| Plugin quality assessment | L0-L4 | Objective, measurable, supports trend analysis |
| Document generation loops | 4-Gate | Catches errors early, minimizes revision cost |
| Skill design iteration | Hybrid | L0-L2 for structural, Gates 3-4 for content |
| Business value proof | L4 only | Requires quantified metrics |

### Hybrid Usage Pattern

For **skill SKILL.md evaluation**:
1. **L0-L1**: Structural checks (frontmatter, file presence)
2. **L2**: Functional checks (skill loads, references resolve)
3. **Gates 3-4**: Content quality (clarity, completeness, tone)
4. **L3**: Overall quality gate (Strunk compliance, observability)
5. **L4**: Impact metrics (usage analytics, time saved)

---

## Escalation Thresholds

| Condition | Action |
|-----------|--------|
| Fails L0 | Block merge, require structural fix |
| Fails L1 | Request clarification, iterate |
| Fails L2 | Return to developer with test evidence |
| Fails Gate 1-2 | Automated revision (deterministic fixes) |
| Fails Gate 3-4 | Model-graded revision with feedback |
| Passes L3 | Approved for production |
| Passes L4 | Highlight as exemplar, extract patterns |

---

## Calibration

Both models require **threshold calibration**:

1. Collect 30-50 samples across quality spectrum
2. Have 2-3 humans independently rate
3. Compare automated scores to human judgments
4. Adjust thresholds to match human decisions
5. Document calibration and re-calibrate quarterly

See `RUBRIC-SCHEMA.md` for calibration checklist.
