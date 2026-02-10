---
name: heuristic-template
description: >
  Design iterative document-generation pipelines with rubric-based evaluation.
  Quality gates, heuristic evaluation, and revision loops.

  Usage:
    /heuristic-template  - Start heuristic template design
    /iterative-doc-gen   - Alias for /heuristic-template
argument-hint: ""
examples:
  - /heuristic-template
  - /iterative-doc-gen
---

# /heuristic-template Command

Design iterative document-generation pipelines where AI agents produce content,
evaluate it against rubrics, and refine until approval. Applies the Principle
of Least Action to minimize iteration cost while maximizing quality.

## Usage

```
/heuristic-template        # Start heuristic template design
/iterative-doc-gen         # Alias
```

## Behavior

Guides pipeline design with:
1. Early rejection (cheap gates first)
2. Targeted feedback (one issue at a time)
3. Template constraints (prevent at generation, not evaluation)
4. Deterministic checks (regex before model-grading before human review)
