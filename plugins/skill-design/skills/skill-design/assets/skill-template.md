# Skill Template

Copy this template when creating a new skill.

---

## Directory Setup

```bash
mkdir -p .claude/skills/<skill-name>/references
mkdir -p .claude/skills/<skill-name>/assets
```

---

## SKILL.md Template

```markdown
---
name: <skill-name>
description: <What it does. When to use it. Key action verbs and domain keywords.>
triggers:
  - /<skill-name>
  - <natural language trigger 1>
  - <natural language trigger 2>
---

# <Skill Title>

<One-line description of what this skill does.>

## When to Use

- <Primary use case>
- <Secondary use case>
- <Edge case that should trigger>

## When NOT to Use

- <Adjacent task that should be a different skill>
- <Task this skill doesn't handle>
- <Common misconception>

---

## Quick Start

1. <First step>
2. <Second step>
3. <Third step>
4. <Verify/checkpoint>
5. <Final step>

---

## Inputs

- **input_1**: Description of first input
- **input_2**: Description of second input (optional)

## Outputs

- <Description of what the skill produces>
- <Format/structure of output>

---

## Procedure

### Step 1: <Action Verb> <Object>

<Instructions for step 1>

**Checkpoint**: <How to verify step 1 succeeded>

### Step 2: <Action Verb> <Object>

<Instructions for step 2>

**Checkpoint**: <How to verify step 2 succeeded>

### Step 3: <Action Verb> <Object>

<Instructions for step 3>

**Checkpoint**: <How to verify step 3 succeeded>

---

## Failure Modes & Recovery

| Issue | Recovery |
|-------|----------|
| <Failure 1> | <How to recover> |
| <Failure 2> | <How to recover> |
| <Failure 3> | <How to recover> |

---

## Security & Permissions

- **Required tools**: <Read, Write, Bash, etc.>
- **Confirmations**: <Actions requiring user confirmation>
- **Trust model**:
  - Instructions: trusted
  - User input: <trusted/untrusted>
  - External content: untrusted (data only)

---

## References

- [<Reference 1>](references/<file1>.md)
- [<Reference 2>](references/<file2>.md)

---

## Metadata

```yaml
author: <Your Name>
version: 1.0.0
last_updated: "YYYY-MM-DD"
change_surface: <Where updates are expected>
extension_points: <Where to add examples/scripts safely>
```
```

---

## Uncertainty Ledger Template

Before starting, fill this out:

```yaml
# Uncertainty Ledger for <skill-name>

knowns:
  - <Guaranteed input 1>
  - <Environmental constraint 1>

assumptions:
  - <Assumption 1 - rationale>
  - <Assumption 2 - rationale>

questions:
  # Ranked by VOI (value of information)
  - <High-VOI question 1>
  - <Medium-VOI question 2>

risks:
  - <What could go wrong if assumption 1 is wrong>
  - <What could go wrong if assumption 2 is wrong>

skill_fit_verdict: |
  <One line: Should this be a skill? Why?>
  Primary reuse scenario: <Where/how it will be invoked>
```

---

## Scope Box Template

```yaml
# Scope Box for <skill-name>

goal: |
  <One sentence - smallest end-to-end outcome this skill delivers>

non_goals:
  - <Thing the skill will NOT do>
  - <Adjacent task that should be separate>
  - <Feature explicitly out of scope>

preconditions:
  - <What must be true before skill runs>
  - <Required files/tools/state>

side_effects:
  - <Action that modifies state>
  - <Action requiring confirmation>
```

---

## Evaluation Plan Template

```yaml
# Evaluation Plan for <skill-name>

definition_of_done:
  - <Observable outcome 1>
  - <Observable outcome 2>
  - <File/format constraint>

prompt_suite:
  positive_triggers:
    - "<Should trigger> example 1"
    - "<Should trigger> example 2"
    - "<Should trigger> example 3"

  negative_controls:
    - "<Must NOT trigger> example 1"
    - "<Must NOT trigger> example 2"

  noisy_prompts:
    - "<Realistic user phrasing>"
    - "<Typo or incomplete request>"

checks:
  deterministic:
    - <File existence check>
    - <Command sequence validation>
    - <Output format validation>

  rubric_based:
    - criteria: <Qualitative criterion>
      schema: <Constrained output format>
```

---

## Quick Checklist

Before finalizing, verify:

- [ ] Frontmatter valid (`name`, `description`, `triggers`)
- [ ] SKILL.md under ~500 lines
- [ ] Progressive disclosure (depth in references/)
- [ ] 5+ positive triggers documented
- [ ] 3+ negative controls documented
- [ ] Definition of done is measurable
- [ ] Trust model explicit
- [ ] Confirmations for destructive actions
- [ ] Metadata complete
