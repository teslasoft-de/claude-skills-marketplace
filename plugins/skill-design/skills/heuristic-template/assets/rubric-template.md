# Evaluation Rubric

> Define your evaluation gates and criteria here.
> See `../references/rubric-design-guide.md` for design principles.

## Rubric Metadata

- **ID:** [rubric-v1.0]
- **Document Type:** [what this rubric evaluates]
- **Created:** [YYYY-MM-DD]
- **Last Calibrated:** [YYYY-MM-DD]
- **Calibration Samples:** [N documents, M annotators]

---

## Gate 1: Topic Alignment

**Purpose:** Verify the document addresses the intended topic.

| Field | Value |
|-------|-------|
| Evaluation Type | score |
| Threshold | >=70% confidence |
| Mandatory | Yes (blocks all downstream) |

### Criteria

| ID | Description | Weight | Mandatory | Evaluator |
|----|-------------|--------|-----------|-----------|
| 1.1 | Target topic explicitly mentioned | 0.4 | No | deterministic |
| 1.2 | Content semantically aligned | 0.6 | No | model-graded |

### Deterministic Checks

**Criterion 1.1:**
```yaml
check:
  type: regex
  pattern: "{{TOPIC_KEYWORDS}}"  # Replace with actual keywords
```

### Model Grading Prompts

**Criterion 1.2:**
```
Is this document primarily about {{TOPIC}}?

Consider:
- Main theme and focus
- Examples and evidence used
- Conclusions drawn

Score: 0-100 (0 = completely off-topic, 100 = perfectly aligned)
```

---

## Gate 2: Structural Completeness

**Purpose:** Verify all required sections are present and properly ordered.

| Field | Value |
|-------|-------|
| Evaluation Type | checklist |
| Threshold | All required sections present |
| Mandatory | Yes |

### Criteria

| ID | Description | Weight | Mandatory | Evaluator |
|----|-------------|--------|-----------|-----------|
| 2.1 | Introduction present | 0.25 | Yes | deterministic |
| 2.2 | Main body present | 0.50 | Yes | deterministic |
| 2.3 | Conclusion present | 0.25 | Yes | deterministic |

### Deterministic Checks

**Criterion 2.1:**
```yaml
check:
  type: presence
  pattern: "^##? (Introduction|Einleitung|Overview)"
```

**Criterion 2.2:**
```yaml
check:
  type: custom
  script: "scripts/check_body_sections.sh"
```

**Criterion 2.3:**
```yaml
check:
  type: presence
  pattern: "^##? (Conclusion|Fazit|Summary|Zusammenfassung)"
```

---

## Gate 3: Content Quality

**Purpose:** Assess the quality of the content across multiple dimensions.

| Field | Value |
|-------|-------|
| Evaluation Type | score |
| Threshold | >=7 out of 8 |
| Mandatory | Yes |

### Criteria

| ID | Description | Weight | Mandatory | Evaluator |
|----|-------------|--------|-----------|-----------|
| 3.1 | Concrete details | 0.125 | **Yes** | model-graded |
| 3.2 | Logical flow | 0.125 | No | model-graded |
| 3.3 | Conflict/tension present | 0.125 | **Yes** | model-graded |
| 3.4 | Clear decision/resolution | 0.125 | No | model-graded |
| 3.5 | Meaningful outcome | 0.125 | No | model-graded |
| 3.6 | Emotional resonance | 0.125 | No | model-graded |
| 3.7 | Value demonstrated | 0.125 | No | model-graded |
| 3.8 | Transferable lesson | 0.125 | No | model-graded |

### Model Grading Prompts

**Criterion 3.1 (MANDATORY):**
```
Does the content include specific, verifiable details?

Look for:
- Names of people, places, or things
- Dates, times, or durations
- Numbers, quantities, or measurements
- Specific examples (not generic illustrations)

Pass (1): At least 3 concrete details present
Fail (0): Fewer than 3 concrete details, or details are vague
```

**Criterion 3.3 (MANDATORY):**
```
Is there a clear conflict, tension, or challenge?

A good conflict:
- Presents a genuine dilemma or obstacle
- Creates stakes (something could be lost)
- Requires a decision or action to resolve

Pass (1): Clear conflict that drives the narrative
Fail (0): No conflict, or conflict is trivial/manufactured
```

**[Add prompts for criteria 3.2, 3.4-3.8]**

---

## Gate 4: Language & Style

**Purpose:** Ensure appropriate tone, voice, and language quality.

| Field | Value |
|-------|-------|
| Evaluation Type | checklist |
| Threshold | >=7 of 9 rules pass |
| Mandatory | Yes |

### Criteria

| ID | Description | Weight | Mandatory | Evaluator |
|----|-------------|--------|-----------|-----------|
| 4.1 | Direct address (you/we) | 0.11 | No | deterministic |
| 4.2 | Active voice dominant | 0.11 | No | model-graded |
| 4.3 | No hedge words | 0.11 | No | deterministic |
| 4.4 | No preaching/lecturing | 0.11 | **Yes** | model-graded |
| 4.5 | Concrete language | 0.11 | No | model-graded |
| 4.6 | Balanced framing | 0.11 | **Yes** | model-graded |
| 4.7 | Anticipates skepticism | 0.11 | No | model-graded |
| 4.8 | No threats/ultimatums | 0.11 | **Yes** | deterministic |
| 4.9 | Understandable vocabulary | 0.12 | No | deterministic |

### Deterministic Checks

**Criterion 4.1:**
```yaml
check:
  type: regex
  pattern: "\\b(you|your|we|our|du|dein|wir|unser)\\b"
  minimum: 5  # At least 5 occurrences
```

**Criterion 4.3:**
```yaml
check:
  type: absence
  pattern: "\\b(maybe|perhaps|possibly|might|could be|vielleicht|möglicherweise)\\b"
```

**Criterion 4.8:**
```yaml
check:
  type: absence
  pattern: "\\b(or else|must|failure to|consequences|you will be|sonst|müssen|Konsequenzen)\\b"
```

**Criterion 4.9:**
```yaml
check:
  type: custom
  script: "scripts/check_readability.sh"  # Flesch-Kincaid or equivalent
  threshold: 60  # Readable by average adult
```

### Model Grading Prompts

**Criterion 4.4 (MANDATORY):**
```
Does the text avoid preaching or lecturing?

Signs of preaching:
- "You should..." / "You must..." directives
- Moral superiority tone
- Repeated emphasis on obligations
- Condescending explanations of obvious things

Pass (1): Conversational, peer-to-peer tone
Fail (0): Preachy, directive, or condescending
```

**Criterion 4.6 (MANDATORY):**
```
Is effort/sacrifice balanced with benefit?

Good balance:
- Acknowledges what's asked of the reader
- Shows clear benefit to the reader (not just the organization)
- Doesn't minimize difficulty or oversell benefits

Pass (1): Honest balance of effort and benefit
Fail (0): One-sided (all demand, no benefit OR unrealistic promises)
```

---

## Decision Logic

```
Gate 1: PASS (>=70%)
  |
Gate 2: PASS (all required sections)
  |
Gate 3: PASS (>=7/8 AND all mandatory criteria)
  |
Gate 4: PASS (>=7/9 AND all mandatory rules)
  |
APPROVED
```

**Any gate failure:**
- Priority 1 (blocking): Criteria marked mandatory
- Priority 2 (quality): Score-contributing criteria below threshold
- Priority 3 (polish): Minor style/tone issues

---

## Calibration Log

| Date | Samples | Annotators | Changes Made |
|------|---------|------------|--------------|
| [date] | [N] | [names] | Initial calibration |

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | [date] | Initial rubric |
