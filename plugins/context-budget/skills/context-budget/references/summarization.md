# Summarization Techniques for Context Management

Methods for compressing context while preserving essential information.

---

## Why Summarize?

**The problem**: Conversations accumulate context faster than it can be evicted.

**The solution**: Compress completed threads into summaries that:
- Preserve key decisions and outcomes
- Retain action items and state changes
- Drop verbose discussion and exploration
- Maintain enough detail for future reference

---

## Summarization Patterns

### 1. Decision Summary

**Use when**: A discussion concluded with a decision.

**Format**:
```
DECIDED: [What was decided]
RATIONALE: [Why, in one sentence]
IMPACT: [What changed as a result]
```

**Example**:
```
BEFORE (800 tokens):
Long discussion about authentication approach, comparing JWT vs
sessions, considering security implications, discussing refresh
token strategies, evaluating library options...

AFTER (50 tokens):
DECIDED: Use JWT with refresh tokens
RATIONALE: Stateless scaling, better mobile support
IMPACT: Added @auth/jwt-tokens package, updated auth.ts
```

### 2. Action Summary

**Use when**: A task was completed.

**Format**:
```
COMPLETED: [What was done]
FILES: [Changed files]
RESULT: [Outcome or verification]
```

**Example**:
```
BEFORE (1200 tokens):
Step-by-step debugging of timeout issue, reading multiple files,
trying different fixes, running tests, iterating...

AFTER (60 tokens):
COMPLETED: Fixed auth timeout bug
FILES: auth.ts:45, auth.test.ts
RESULT: All 15 auth tests passing
```

### 3. Exploration Summary

**Use when**: Research or investigation was done.

**Format**:
```
EXPLORED: [What was investigated]
FINDINGS: [Key discoveries, bullets]
NEXT: [Recommended action or "No action needed"]
```

**Example**:
```
BEFORE (2000 tokens):
Searched for API usage patterns, read documentation, examined
example code, compared approaches, listed pros/cons...

AFTER (80 tokens):
EXPLORED: REST API pagination patterns
FINDINGS:
- Cursor-based preferred for large datasets
- Offset-based simpler for small sets
- Library supports both via options
NEXT: Implement cursor-based for user list endpoint
```

### 4. Error Summary

**Use when**: An error was encountered and handled.

**Format**:
```
ERROR: [What failed]
CAUSE: [Root cause]
FIX: [How it was resolved] OR WORKAROUND: [Temporary solution]
```

**Example**:
```
BEFORE (600 tokens):
Stack trace, investigation, multiple hypotheses, testing
different fixes, research, finally finding solution...

AFTER (40 tokens):
ERROR: Build failed on CI
CAUSE: Missing NODE_ENV in GitHub Actions
FIX: Added env var to workflow.yml
```

---

## When to Summarize

### Automatic Triggers
- Task completed successfully
- Error resolved
- Decision finalized
- Switching context (task/project)

### Manual Triggers
- Conversation getting long
- Approaching context limits
- User explicitly asks
- Before major context switch

### Skip Summarization When
- Information still actively needed
- Decision not yet finalized
- Ongoing debugging
- Recent content (may need to refer back)

---

## Summarization Depth

### Level 1: Headline Only
```
Fixed auth timeout bug in auth.ts
```
Use for: Completed minor tasks, low relevance

### Level 2: Headline + Key Details
```
Fixed auth timeout bug
- Root cause: JWT refresh race condition
- Changed: auth.ts:45-60
- Tests passing
```
Use for: Standard completed tasks

### Level 3: Full Summary
```
COMPLETED: Auth timeout bug fix
CONTEXT: Users reported random logouts after 1 hour
INVESTIGATION: Traced to JWT refresh logic
ROOT CAUSE: Race condition when multiple tabs refresh simultaneously
SOLUTION: Added mutex lock for refresh operation
FILES: auth.ts:45-60, auth.test.ts (new tests)
VERIFICATION: All 15 auth tests passing, QA confirmed fix
FOLLOW-UP: Monitor for edge cases in production
```
Use for: Important fixes, complex issues, knowledge preservation

---

## Preserving Context Across Sessions

### Session End Summary
When ending a session, create a summary for resumption:

```
SESSION SUMMARY: 2026-01-23
BRANCH: project/P18/plan
COMPLETED:
- Created /skill-design meta-skill
- Created /context-budget skill
IN PROGRESS:
- /auth-pattern skill (not started)
DECISIONS:
- Using SDL methodology for all skills
- Progressive disclosure as core pattern
NEXT SESSION:
- Complete /auth-pattern skill
- Run validation on all skills
```

### Checkpoint Files
For long-running work, persist summaries to files:

```markdown
# Checkpoint: P18 Skill Extraction
Date: 2026-01-23

## Completed
- [x] Repomix bundle generated
- [x] /skill-design skill created
- [x] /context-budget skill created

## In Progress
- [ ] /auth-pattern skill

## Key Decisions
1. SDL as meta-skill (enables creating other skills)
2. Progressive disclosure for context management
3. Defense-in-depth for security

## Files Created
- .claude/skills/skill-design/SKILL.md
- .claude/skills/context-budget/SKILL.md
- .repomix-bundles/vault-epistemic-extraction.xml
```

---

## Quality Checklist

Before finalizing a summary, verify:

- [ ] Key decision/outcome preserved
- [ ] Action items or state changes noted
- [ ] Enough detail to resume if needed
- [ ] Verbose discussion removed
- [ ] No loss of critical information
- [ ] Summary is significantly shorter than original
