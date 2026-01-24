# Context Budget Plugin

Manage context efficiently in long conversations using progressive disclosure and tiered loading.

## Overview

The Context Budget plugin provides strategies for managing limited context windows in AI agent conversations. It implements a four-tier hierarchy for context management, inspired by memory hierarchies in computer architecture.

## When to Use

- Conversation approaching context limits
- Working with large codebases or documentation
- Multi-turn interactions with accumulating context
- Need to balance breadth vs. depth of information
- Optimizing API costs (tokens = money)

## Installation

### Claude Code CLI

```bash
claude plugins install teslasoft-de/claude-skills-marketplace/plugins/context-budget
```

### Manual Installation

Copy the `skills/context-budget/` directory to your `.claude/skills/` folder.

## Usage

Invoke the skill using any of these triggers:

- `/context-budget`
- "manage context"
- "context too long"
- "hitting context limit"
- "optimize token usage"
- "too much context"

## Key Concepts

### The 4-Tier Hierarchy

1. **Tier 1: Core** (~500 tokens) - Always loaded, never evicted
   - Agent identity and constraints
   - Critical safety rules
   - Navigation hints

2. **Tier 2: Domain** (~2K tokens) - Project-specific context
   - CLAUDE.md / project rules
   - Architecture patterns
   - Naming conventions

3. **Tier 3: Task** (~4K tokens) - Current work context
   - Specific file contents
   - API documentation
   - Error messages

4. **Tier 4: Full** (remaining budget) - Deep context
   - Complete files
   - Full conversation history
   - Large documentation sets

### Strategies

- **Observation Masking** - Remove low-value observations
- **LLM Summarization** - Compress completed threads
- **Lazy Loading** - Load information only when needed
- **Tiered Eviction** - Remove lowest priority first
- **Context Checkpointing** - Save/restore for multi-branch work

## Skills Included

| Skill | Description |
|-------|-------------|
| `context-budget` | Main context management skill |

## References

The plugin includes detailed reference documentation:

- `references/context-tiers.md` - Deep dive on the tier hierarchy
- `references/summarization.md` - Summarization techniques

## License

MIT License - See repository for details.

## Author

Teslasoft - contact@teslasoft.de
