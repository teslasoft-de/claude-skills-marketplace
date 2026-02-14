# Prose Standards

> Writing quality standards for SKILL.md files and skill documentation

## Active Voice Rules

Use active voice for all instructional and descriptive content.

**Pattern:** Subject performs action directly

### Examples

| ❌ Passive/Hedging | ✅ Active/Definite |
|-------------------|-------------------|
| This skill can be used to create notes | Create notes using this skill |
| It is recommended that you verify tests | Verify tests before committing |
| The file might need to be updated | Update the file when dependencies change |
| Various tools are available | Use Read, Edit, or Write |
| Several options could potentially work | Choose Read for viewing, Edit for changes |

## Hedging Language Blacklist

Avoid hedging and filler language that weakens prose clarity.

### Prohibited Patterns

| Pattern | Why Avoid | Replacement |
|---------|-----------|-------------|
| might | Uncertainty without value | Specify conditions or omit |
| could potentially | Double hedging | Use definite verb |
| it is recommended that | Passive construction | Use imperative: "Recommend X" or "Use X" |
| this skill can be used to | Passive + hedging | Direct verb: "Use this skill to..." |
| various | Vague quantifier | Name specific items or omit |
| several | Vague quantifier | Use exact count or "multiple" |
| a number of | Vague quantifier | Use exact count |
| it seems | Weak observation | State fact or remove |

## Definite Language Patterns

Prefer direct, imperative instructions over conditional suggestions.

### Patterns

| Context | Weak | Strong |
|---------|------|--------|
| Instructions | You might want to use Read | Use Read to view file contents |
| Guidance | It could be helpful to check | Check the file before editing |
| Requirements | It is necessary to verify | Verify the schema before saving |
| Recommendations | Consider using templates | Use templates for consistency |

## Strunk-Compliant Prose Checklist

Based on *The Elements of Style* (Strunk & White).

### Rule 13: Omit Needless Words

- ❌ "In order to verify" → ✅ "To verify"
- ❌ "For the purpose of testing" → ✅ "To test"
- ❌ "In the event that" → ✅ "If"
- ❌ "Due to the fact that" → ✅ "Because"

### Rule 14: Use the Active Voice

- ❌ "The file was read by the tool" → ✅ "The tool read the file"
- ❌ "Tests are run by the evaluator" → ✅ "The evaluator runs tests"

### Rule 15: Put Statements in Positive Form

- ❌ "Do not forget to verify" → ✅ "Remember to verify" or "Verify"
- ❌ "Not uncommon" → ✅ "Common"

### Rule 16: Use Definite, Specific, Concrete Language

- ❌ "A period of unfavorable weather" → ✅ "A rainstorm"
- ❌ "Various plugins" → ✅ "Read, Edit, and Write tools"

## Second vs Third Person Convention

### SKILL.md Files: Second Person Imperative

Use second person ("you") for instructions directed at the agent executing the skill.

**Rationale:** Skills are procedural — they guide agent behavior

**Pattern:**
```markdown
When you encounter missing files:
1. Check the file path
2. Verify permissions
3. Report errors to the user
```

### Reference Files: Third Person Descriptive

Use third person for conceptual or reference content not procedurally executed.

**Rationale:** References explain concepts, not agent actions

**Pattern:**
```markdown
The evaluator assesses quality using six dimensions.
Each dimension scores from L0 (Does Not Work) to L3 (Works Great).
```

### Mixed Content

When SKILL.md contains both procedural steps and conceptual background:
- Use second person for steps ("Read the file", "Apply the rubric")
- Use third person for background ("The framework defines six dimensions")

## L3 Prose Requirements

To meet Level 3 (Works Great) quality standards:

### Requirements

1. **Zero passive constructions** in the first 500 words
2. **No hedging language** from the blacklist (entire document)
3. **Active voice** for all instructions and requirements
4. **Definite language** — no vague quantifiers ("various", "several")
5. **Strunk-compliant** — omit needless words, use concrete language
6. **Token budget** — SKILL.md < 5000 tokens (measured via tokenizer)
7. **Second person** for procedural content, third person for reference content

### Verification

Run automated prose checks:
```bash
bash scripts/quality-gate.sh
```

Checks for:
- Passive voice patterns
- Hedging language from blacklist
- Word count and token budget
- Strunk violations

## Common Violations

### Pattern: Passive + Hedging

❌ "This approach might be used to handle errors"

**Issues:** Passive voice ("might be used") + hedging ("might")

✅ "Use this approach to handle errors"

### Pattern: Vague Quantifier

❌ "Various tools are available for file operations"

**Issues:** Vague ("various") + passive ("are available")

✅ "Use Read, Edit, or Write for file operations"

### Pattern: Unnecessary Qualification

❌ "It is generally recommended that you verify tests before committing"

**Issues:** Passive ("is recommended") + hedging ("generally") + wordy

✅ "Verify tests before committing"

## Related

- **GAP-PATTERNS.md** — Prose Decay pattern (R4 < L2)
- **RUBRIC-DIMENSIONS.md** — R4: Prose Clarity dimension
- **LEVELS.md** — L3 requirements include Strunk-compliant prose
