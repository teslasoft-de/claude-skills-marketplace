# Clarification Protocol

Use this protocol when objectives are unclear. The goal is to extract minimum viable alignment with minimum questions.

## Question Hierarchy

Questions are ordered by information gain. Stop when you have enough to proceed.

### Tier 1: Must-Have (Always Ask)

These questions are blocking. Without answers, generation is undefined.

```markdown
1. **What is this document for?**
   "In one sentence, what should someone be able to do after reading this?"

2. **Who reads it?**
   "Describe the primary reader: role, expertise level, context"

3. **What's the source of truth?**
   "Where does the content come from? (uploaded doc, database, your knowledge, etc.)"
```

### Tier 2: Quality Calibration (Ask if Ambiguous)

These questions disambiguate quality expectations.

```markdown
4. **What makes it 'good enough'?**
   "Describe a version you'd approve vs. one you'd reject"

5. **Blocking vs. polish issues?**
   "What flaw would make you reject outright vs. what's nice-to-fix?"

6. **Example?**
   "Can you share a good example of this type of document?"
```

### Tier 3: Process Constraints (Ask if Complex)

These questions matter for multi-iteration pipelines.

```markdown
7. **Iteration budget?**
   "How many revision rounds are acceptable?"

8. **Human checkpoints?**
   "Do you want to review between iterations, or should I self-correct?"

9. **Approval threshold?**
   "Better to over-reject (miss some good ones) or over-approve (let some bad ones through)?"
```

### Tier 4: Deep Alignment (Ask if High-Stakes)

These questions matter for production systems.

```markdown
10. **Evidence requirements?**
    "Must claims be traceable to specific source passages?"

11. **Versioning?**
    "How do we handle changes to the source material or rubric?"

12. **Audit trail?**
    "Do we need to explain why something was approved/rejected?"
```

---

## Clarification Heuristics

### Principle: Infer Before Asking

Before asking a question, check if the answer is inferable from:
- The uploaded document structure
- The document type (e.g., "onboarding script" implies audience = new hires)
- Prior conversation context
- Common conventions for this document type

**Good:** "It looks like this is an onboarding script for new employees. Is that right?"
**Bad:** "Who is the target audience?"

### Principle: Batch Questions Strategically

Don't dump all questions at once. Use this pattern:

1. Ask Tier 1 questions (1-3)
2. Propose a draft spec based on inference
3. Ask clarifying questions only for gaps
4. Confirm and proceed

### Principle: Make Uncertainty Explicit

When proceeding with assumptions, document them:

```markdown
## Assumptions (unconfirmed)
- Audience: new hires (inferred from doc type)
- Length: 500-800 words (industry standard)
- Tone: professional but warm (inferred from existing content)

> Proceeding with these. Flag if incorrect.
```

---

## Output: GENERATION_SPEC.md Template

After clarification, produce a generation spec capturing:

- Document Intent (type, purpose, success criteria)
- Audience (role, technical level, language, decision context)
- Quality Priorities (ranked dimensions)
- Sources (primary source, evidence requirements)
- Constraints (length, structure, forbidden patterns, required elements)
- Iteration Budget (max iterations, human-in-loop, approval bias)
- Assumptions (unconfirmed)

See `../assets/generation-spec-template.md` for the full template.

---

## Anti-Patterns in Clarification

| Anti-Pattern | Problem | Fix |
|--------------|---------|-----|
| Question dump | Overwhelms user, gets shallow answers | Batch 2-3 at a time |
| Asking the obvious | Wastes user attention | Infer and confirm |
| Binary questions | Misses nuance | Use "describe" not "yes/no" |
| No examples | Abstract answers | Always ask for good/bad examples |
| No confirmation | Misalignment persists | Summarize and confirm spec |
| Over-clarifying | Analysis paralysis | Set a question budget (max 10) |

---

## When to Stop Clarifying

Stop when you can:

1. Write the first sentence of the document with confidence
2. Describe what would make it "rejected"
3. Point to where the content comes from
4. State the iteration budget

If all four: proceed to generation.
If any missing: ask the specific blocking question.
