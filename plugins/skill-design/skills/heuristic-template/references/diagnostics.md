# Diagnostics (When Pipeline Fails)

Use this guide to diagnose and fix common pipeline failures.

## Quick Reference Table

| Symptom | Likely Cause | Quick Fix |
|---------|--------------|-----------|
| High iteration count | Rubric too strict, feedback too vague, template missing constraints | Analyze failing gate, review feedback->revision mapping, add template constraints |
| Oscillating quality | Conflicting criteria, feedback overload | Reduce to single highest-priority issue, check for criteria conflicts |
| False approvals | Lenient model-grading, missing mandatory criteria, threshold too low | Add deterministic guards, review approved docs manually, recalibrate |
| False rejections | Threshold too strict, criteria too narrow | Review rejected docs, raise threshold, broaden criteria |
| Slow convergence | Too many P2/P3 issues blocking P1 fixes | Strict priority ordering, fix P1 only until clear |
| Infinite loops | No iteration cap, circular dependencies | Add hard escalation, check for conflicting feedback |

---

## Symptom: High Iteration Count

**Definition:** Documents requiring >3 iterations to approve (or never approving).

### Diagnosis Steps

1. **Identify the blocking gate:**
   - Which gate fails most often?
   - Is it always the same gate, or different gates per document?

2. **Analyze feedback quality:**
   - Is feedback specific enough to action?
   - Can the model understand what to fix?

3. **Check template constraints:**
   - Does the template prevent bad structure?
   - Are constraints embedded in comments?

### Likely Causes and Fixes

| Cause | Diagnosis Sign | Fix |
|-------|----------------|-----|
| Rubric too strict | Good docs rejected | Lower thresholds, review with human raters |
| Feedback too vague | Same issues recur | Make feedback more specific with location + fix |
| Template gaps | Structural issues in generation | Add structural constraints to template |
| Prompt quality | Initial generation poor | Improve generation prompt with examples |

---

## Symptom: Oscillating Quality

**Definition:** Fixing one issue breaks another; score fluctuates across iterations.

### Diagnosis Steps

1. **Track per-criterion scores across iterations:**
   - Does criterion A improve while B degrades?
   - Is there a pattern?

2. **Review feedback volume:**
   - How many issues per iteration?
   - Are all issues being addressed at once?

3. **Check for criteria conflicts:**
   - Does "brevity" conflict with "completeness"?
   - Does "concrete details" conflict with "brevity"?

### Likely Causes and Fixes

| Cause | Diagnosis Sign | Fix |
|-------|----------------|-----|
| Conflicting criteria | A improves, B degrades | Clarify priority, allow trade-offs |
| Feedback overload | Many changes per iteration | Reduce to single highest-priority issue |
| Unclear priorities | Model doesn't know what matters most | Explicit priority ordering in feedback |

---

## Symptom: False Approvals

**Definition:** Documents approved that should have been rejected (human review catches issues).

### Diagnosis Steps

1. **Sample approved documents:**
   - Have humans re-evaluate
   - Identify which criteria failed

2. **Check mandatory criteria:**
   - Are there criteria that must pass regardless of score?
   - Are they actually enforced?

3. **Review model-graded prompts:**
   - Are prompts specific enough?
   - Could they be gamed?

### Likely Causes and Fixes

| Cause | Diagnosis Sign | Fix |
|-------|----------------|-----|
| Lenient model-grading | Scores consistently high | Add deterministic checks for critical criteria |
| Missing mandatory criteria | Score-passing but quality-failing | Add mandatory flags to key criteria |
| Threshold too low | Borderline docs approved | Raise threshold, recalibrate |
| Prompt gaming | Docs technically pass but miss intent | Rewrite grading prompts to be more specific |

---

## Symptom: False Rejections

**Definition:** Good documents rejected; human review would approve.

### Diagnosis Steps

1. **Sample rejected documents:**
   - Have humans re-evaluate
   - Identify which criteria caused rejection

2. **Analyze threshold calibration:**
   - When was threshold last calibrated?
   - Has document quality changed?

3. **Check criteria specificity:**
   - Are criteria too narrow?
   - Do they capture intent or just surface patterns?

### Likely Causes and Fixes

| Cause | Diagnosis Sign | Fix |
|-------|----------------|-----|
| Threshold too strict | Good docs fail narrowly | Raise threshold, recalibrate |
| Criteria too narrow | Valid variations rejected | Broaden criteria, add alternatives |
| Deterministic over-reach | Regex too strict | Loosen patterns, add more valid forms |
| Stale rubric | Quality improved, rubric didn't | Recalibrate with current samples |

---

## Symptom: Slow Convergence

**Definition:** Documents improve but take many iterations to reach approval.

### Diagnosis Steps

1. **Track issue priority per iteration:**
   - Are P1 issues fixed first?
   - Are P2/P3 issues blocking progress?

2. **Measure delta per iteration:**
   - Is each iteration making meaningful progress?
   - Are changes minimal or substantial?

3. **Check revision strategy:**
   - Is the model doing targeted fixes or full rewrites?
   - Is it addressing the right issues?

### Likely Causes and Fixes

| Cause | Diagnosis Sign | Fix |
|-------|----------------|-----|
| Priority violations | P2/P3 fixed before P1 | Strict priority enforcement in feedback |
| Over-revision | Too much change per iteration | Constrain to minimum viable fix |
| Unclear feedback | Model doesn't know what to fix | Add specific location + suggested fix |
| Missing early gates | Late gates catch early issues | Add earlier/cheaper gates |

---

## Symptom: Infinite Loops

**Definition:** Pipeline never terminates; iteration cap hit repeatedly.

### Diagnosis Steps

1. **Check iteration cap:**
   - Is there a hard cap?
   - Is escalation triggered?

2. **Trace feedback loops:**
   - Is feedback consistent across iterations?
   - Does fixing A create issue B, and fixing B create issue A?

3. **Review revision history:**
   - Are the same issues recurring?
   - Is the model undoing previous fixes?

### Likely Causes and Fixes

| Cause | Diagnosis Sign | Fix |
|-------|----------------|-----|
| No iteration cap | Counter keeps incrementing | Add hard cap with escalation |
| Circular dependencies | A->B->A pattern | Identify conflict, prioritize one |
| Inconsistent feedback | Different issues each time | Stabilize evaluation (same rubric, same model) |
| Conflicting criteria | Can't satisfy both | Clarify trade-offs, allow partial satisfaction |

---

## Diagnostic Checklist

When debugging a failing pipeline, work through this checklist:

- [ ] **Identify the symptom** from the table above
- [ ] **Collect data:** iteration counts, gate failure rates, sample docs
- [ ] **Isolate the cause:** which gate, which criterion, which iteration
- [ ] **Apply the fix** from the corresponding table
- [ ] **Re-run evaluation** on a sample
- [ ] **Document the change** in rubric version history
- [ ] **Monitor for regression** over next N documents

---

## Escalation Criteria

Escalate to human review when:

- Iteration cap reached (default: 3)
- Same issue recurs 2+ times
- Model expresses uncertainty about fix
- Document involves edge case not covered by rubric
- Conflicting criteria cannot be resolved automatically
