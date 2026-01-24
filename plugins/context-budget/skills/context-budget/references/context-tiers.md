# Context Tiers: Deep Dive

Detailed explanation of the four-tier context hierarchy and how to apply it.

---

## The Hierarchy Principle

Context tiers are inspired by **memory hierarchies** in computer architecture:

```
CPU Registers  ←→  Core Context (always available, smallest)
L1/L2 Cache    ←→  Domain Context (fast access, moderate size)
RAM            ←→  Task Context (larger, load on demand)
Disk/SSD       ←→  Full Context (largest, slow to load)
```

Just as CPUs optimize by keeping frequently-used data close, agents should keep frequently-needed context loaded while deferring rarely-needed information.

---

## Tier 1: Core Context

### What Belongs Here
- Agent identity and role
- Critical constraints (safety, security)
- Session state (current branch, active task)
- Navigation pointers ("for X, see Y")

### Characteristics
- **Size**: ~500 tokens
- **Lifetime**: Entire session
- **Eviction**: Never
- **Loading**: Automatic at session start

### Examples
```markdown
# Core Context
- Working on: Teslasoft Vault
- Current branch: project/P18/plan
- Active skill: /context-budget
- Safety: Never exfiltrate secrets, confirm destructive actions
```

### Anti-patterns
- Putting full file contents in core
- Loading all project rules at startup
- Including verbose instructions that could be deferred

---

## Tier 2: Domain Context

### What Belongs Here
- Project-specific conventions (CLAUDE.md)
- Architecture patterns and decisions
- Naming conventions
- Key abstractions
- Team/org-specific rules

### Characteristics
- **Size**: ~2K tokens
- **Lifetime**: While working in domain
- **Eviction**: When switching domains/projects
- **Loading**: When entering project context

### Examples
```markdown
# Domain Context: @awesome-nodes
- Architecture: MVVM with DI
- Naming: PascalCase for classes, camelCase for methods
- Testing: Jest + Playwright, E2E in apps/home
- Build: npm run build, outputs to lib/ and lib-esm/
```

### Loading Triggers
- Opening files in a new project
- User mentions project name
- Git shows different repository

### Eviction Triggers
- Switching to different project
- User explicitly changes context
- Domain-specific task complete

---

## Tier 3: Task Context

### What Belongs Here
- Specific file contents being edited
- API documentation for current feature
- Related test files
- Error messages and stack traces
- Recent search results

### Characteristics
- **Size**: ~4K tokens
- **Lifetime**: Current task
- **Eviction**: When task changes
- **Loading**: When starting specific work

### Examples
```markdown
# Task Context: Fixing auth timeout
- auth.ts (lines 30-80): JWT refresh logic
- auth.test.ts: Related test cases
- Error: "TokenExpiredError at line 45"
- API doc: RefreshToken endpoint accepts {...}
```

### Loading Triggers
- User asks to edit specific file
- Error occurs requiring investigation
- Implementation needs API details

### Eviction Triggers
- Task marked complete
- Switching to different feature
- User explicitly closes topic

---

## Tier 4: Full Context

### What Belongs Here
- Complete file contents
- Full conversation history
- Extensive documentation
- Large codebase bundles (repomix)
- Historical context

### Characteristics
- **Size**: Remaining budget (can be 100K+)
- **Lifetime**: As needed
- **Eviction**: First to go when tight on space
- **Loading**: Explicit request or deep work

### Examples
```markdown
# Full Context: Complete codebase analysis
- repomix-bundle.xml (50K tokens)
- Full package.json with all dependencies
- Complete test suite output
- Historical PR discussions
```

### When to Load
- Major refactoring requiring broad understanding
- Architecture reviews
- Documentation generation
- Cross-cutting concerns analysis

### Eviction Priority
Always evict Tier 4 first when approaching limits.

---

## Tier Transitions

### Promoting Context (lower → higher tier)

When information becomes more critical:

```
Tier 4 → Tier 3: "This file is now being edited"
Tier 3 → Tier 2: "This pattern applies project-wide"
Tier 2 → Tier 1: "This rule applies to all future work"
```

### Demoting Context (higher → lower tier)

When information becomes less critical:

```
Tier 1 → Tier 2: "Session focus has changed"
Tier 2 → Tier 3: "Only relevant to current task"
Tier 3 → Tier 4: "Task complete, keep for reference"
Tier 4 → Evicted: "No longer relevant"
```

---

## Budget Allocation Strategy

### Conservative (prefer reliability)
```
Tier 1: 500 tokens (fixed)
Tier 2: 2,000 tokens
Tier 3: 4,000 tokens
Tier 4: Remaining (~143K for 200K model)
Reserve: 50K for responses
```

### Aggressive (maximize context)
```
Tier 1: 500 tokens (fixed)
Tier 2: 5,000 tokens
Tier 3: 10,000 tokens
Tier 4: Remaining (~134K)
Reserve: 50K for responses
```

### Dynamic (adapt to task)
```
Research phase: More Tier 4 (broad context)
Implementation: More Tier 3 (specific files)
Review: Balance Tier 2-4 (patterns + details)
```

---

## Practical Application

### Starting a New Task

1. **Keep**: Tier 1 (always)
2. **Load**: Tier 2 for project (if new project)
3. **Load**: Tier 3 for specific files needed
4. **Defer**: Tier 4 until explicitly needed

### Approaching Context Limit

1. **Evict**: Tier 4 exploration artifacts first
2. **Summarize**: Tier 4 → compressed summary
3. **Evict**: Completed Tier 3 task context
4. **Summarize**: Conversation history
5. **Last resort**: Evict Tier 2 domain context

### Switching Tasks (Same Project)

1. **Keep**: Tier 1 and Tier 2
2. **Summarize**: Current Tier 3 → checkpoint
3. **Evict**: Current Tier 3
4. **Load**: New Tier 3 for new task

### Switching Projects

1. **Keep**: Tier 1
2. **Summarize**: All project context → checkpoint
3. **Evict**: Tiers 2, 3, 4
4. **Load**: New project Tier 2
