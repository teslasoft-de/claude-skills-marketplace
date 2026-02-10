---
name: context-budget
description: >
  Manage context efficiently in long conversations using progressive disclosure
  and tiered loading. Use when hitting context limits or optimizing token usage.

  Usage:
    /context-budget      - Assess and manage current context budget
argument-hint: ""
examples:
  - /context-budget
---

# /context-budget Command

Strategies for managing limited context windows efficiently using progressive
disclosure and tiered loading.

## Usage

```
/context-budget            # Assess and manage current context budget
```

## Behavior

1. Assess current context usage and remaining budget
2. Tier information by relevance (core > domain > task > optional)
3. Summarize or evict low-priority context
4. Load new information only when needed
5. Monitor and rebalance as conversation evolves
