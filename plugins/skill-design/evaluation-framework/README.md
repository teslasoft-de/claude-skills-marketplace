# Evaluation Framework

> Shared evaluation framework for skill and plugin quality assessment

## What This Is

This directory contains a portable, reusable framework for evaluating AI skills and plugins against a 5-level quality scale (L0-L4). The framework is referenced by:

- **skill-design** — SDL methodology for skill authoring
- **heuristic-template** — Iterative document generation with quality gates
- **platform-plugin-engineering** — Three agent classes (supervisor, evaluator, manager)

## File Index

| File | Purpose |
|------|---------|
| **LEVELS.md** | 5-level quality scale (L0: Does Not Work → L4: Measured Business Value) |
| **CONTRACTS.md** | Agent role contracts (supervisor, evaluator, manager) |
| **RUBRIC-SCHEMA.md** | Structured JSON schema for evaluation reports |
| **RUBRIC-DIMENSIONS.md** | 6 scoring dimensions (R1-R6) with weights and criteria |
| **GAP-PATTERNS.md** | Common quality gaps with diagnostic patterns |
| **PROSE-STANDARDS.md** | Writing quality standards (active voice, definite language) |

## Quick Start

To evaluate a skill or plugin:

1. **Start with LEVELS.md** — Understand the 5-level scale and what each level requires
2. **Apply RUBRIC-DIMENSIONS.md** — Score each of the 6 dimensions (R1-R6) from L0-L3
3. **Identify gaps using GAP-PATTERNS.md** — Match observed issues to diagnostic patterns
4. **Generate report using RUBRIC-SCHEMA.md** — Structure findings as JSON
5. **Apply prose standards from PROSE-STANDARDS.md** — Ensure writing quality meets L3

## When to Use Which File

| Scenario | File |
|----------|------|
| Need to understand quality levels | LEVELS.md |
| Scoring a skill across dimensions | RUBRIC-DIMENSIONS.md |
| Diagnosing why a score is low | GAP-PATTERNS.md |
| Structuring an evaluation report | RUBRIC-SCHEMA.md |
| Defining agent responsibilities | CONTRACTS.md |
| Improving prose quality | PROSE-STANDARDS.md |

## Cross-References

### From skill-design
- Uses LEVELS.md for SDL quality gates
- References PROSE-STANDARDS.md for SKILL.md writing guidelines

### From heuristic-template
- Uses RUBRIC-DIMENSIONS.md for iterative improvement scoring
- References PROSE-STANDARDS.md for L3 prose requirements

### From platform-plugin-engineering
- `evaluator-agent` implements LEVELS.md + RUBRIC-DIMENSIONS.md
- `supervisor-agent` uses GAP-PATTERNS.md to diagnose issues
- `manager-agent` coordinates using CONTRACTS.md
- `metrics-capture` persists reports matching RUBRIC-SCHEMA.md

## Design Philosophy

**Portable** — Framework files are self-contained and can be referenced by any skill

**Actionable** — Each level and dimension maps to concrete, verifiable criteria

**Measurable** — Scores are deterministic; two evaluators should reach similar conclusions

**Progressive** — Start with structural tests (L0-L1), build to business value (L4)
