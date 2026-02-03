# Document Template

> This template defines the structural invariants for the generated document.
> Constraints embedded in comments survive generation and guide revision.

---

## Template Metadata

- **Document Type:** [e.g., onboarding script, technical report]
- **Template Version:** [1.0]
- **Last Updated:** [YYYY-MM-DD]

---

## Structural Invariants

These rules are **non-negotiable** across iterations:

| Invariant | Rule |
|-----------|------|
| Section Order | [A, B, C, D, E] (in this order) |
| Required Sections | [A, C, E] (must be present) |
| Optional Sections | [B, D] (include if relevant) |
| Max Total Length | [N] words |
| Min Total Length | [M] words |

---

## Forbidden Patterns

These patterns trigger automatic rejection:

- [ ] Bullet points in narrative sections
- [ ] Corporate buzzwords: "synergy, leverage, paradigm, world-class"
- [ ] Absolute statements: "always, never, all, none"
- [ ] Threatening language: "or else, must, failure to comply"
- [ ] [Add domain-specific forbidden patterns]

---

## Required Elements

These elements must appear in the final document:

- [ ] Document title containing [{{TOPIC}}]
- [ ] Author/speaker identification
- [ ] Clear call-to-action or takeaway
- [ ] [Add domain-specific required elements]

---

# [Document Title: {{TOPIC}}]

<!--
TEMPLATE INSTRUCTIONS:
- Replace {{PLACEHOLDERS}} with actual content
- Follow constraints in HTML comments
- Delete instruction comments in final output
-->

## Section A: Introduction
<!--
CONSTRAINT: 50-100 words
MUST CONTAIN: Speaker introduction, topic statement
MUST NOT CONTAIN: Conclusions or calls-to-action
ORDER: 1. Greeting, 2. Self-identification, 3. Topic preview
-->

[Introduction content here]

{{SPEAKER_GREETING}}

{{SPEAKER_INTRODUCTION}}

{{TOPIC_PREVIEW}}

---

## Section B: Context (Optional)
<!--
CONSTRAINT: 0-150 words (omit if not needed)
PURPOSE: Provide background necessary for understanding
MUST NOT: Repeat introduction content
-->

[Background context here, if needed]

---

## Section C: Main Content
<!--
CONSTRAINT: 200-400 words
MUST CONTAIN:
  - At least 1 concrete example with specific details
  - Clear connection to {{TOPIC}}
  - Conflict/challenge and resolution
STRUCTURE: Narrative flow, not bullet points
-->

### The Story
<!--
REQUIRED ELEMENTS:
1. Setting (where/when)
2. Characters (who was involved)
3. Conflict (what was at stake)
4. Decision (what choice was made)
5. Outcome (what resulted)
-->

[Main narrative content here]

### The Lesson
<!--
CONSTRAINT: 50-100 words
PURPOSE: Extract transferable insight
TONE: Reflective, not preachy
-->

[Lesson/insight extracted from story]

---

## Section D: Practical Application (Optional)
<!--
CONSTRAINT: 0-100 words
PURPOSE: Help reader apply the lesson
FORMAT: Examples of behaviors, not rules
-->

[Practical examples here, if included]

---

## Section E: Conclusion
<!--
CONSTRAINT: 50-100 words
MUST CONTAIN:
  - Restatement of key message (not word-for-word)
  - Call-to-action or invitation
  - Personal sign-off from speaker
MUST NOT CONTAIN: New information
-->

{{KEY_MESSAGE_RESTATEMENT}}

{{CALL_TO_ACTION}}

{{PERSONAL_SIGNOFF}}

---

## Placeholder Reference

| Placeholder | Description | Source |
|-------------|-------------|--------|
| `{{TOPIC}}` | Main topic/value | Generation spec |
| `{{SPEAKER_GREETING}}` | Opening greeting | Voice guide |
| `{{SPEAKER_INTRODUCTION}}` | Speaker self-intro | Input data |
| `{{TOPIC_PREVIEW}}` | What we'll cover | Derived |
| `{{KEY_MESSAGE_RESTATEMENT}}` | Core takeaway | Derived from main content |
| `{{CALL_TO_ACTION}}` | What reader should do | Generation spec |
| `{{PERSONAL_SIGNOFF}}` | Closing from speaker | Voice guide |

---

## Voice & Tone Guidance

- **Person:** First person (I/we) for speaker, second person (you) for audience
- **Formality:** Professional but warm
- **Complexity:** Accessible to {{AUDIENCE_LEVEL}} readers
- **Length:** Sentences average 15-20 words

---

## Validation Checklist (Pre-Submission)

Before submitting for evaluation, verify:

- [ ] All required sections present
- [ ] All placeholders replaced
- [ ] Word count within bounds
- [ ] No forbidden patterns
- [ ] All required elements present
- [ ] Constraint comments removed from final output
