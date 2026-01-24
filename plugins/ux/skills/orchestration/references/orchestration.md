# UX Orchestration Patterns

Patterns for coordinating work across UX competency areas, especially for parallel agent execution.

## Thread Types for UX Work

| Thread Type | Description | UX Use Case |
|-------------|-------------|-------------|
| **Base** | Single task, single review | One competency task |
| **P-thread** | Parallel threads (sectioning) | Multiple competencies simultaneously |
| **C-thread** | Chained phases with checkpoints | Sequential UX phases |
| **F-thread** | Fusion of multiple attempts | Design exploration/voting |

---

## Parallel Execution Patterns

### Pattern A: Full Parallel (High Risk, Fast)

```
Time --------------------------------------------->

Research    ######################################
IA          ######################################
IxD         ######################################
Visual      ######################################
Strategy    ######################################

Fusion Point: ------------------------------------X
```

**When to use:**
- Time pressure is extreme
- Team has strong domain knowledge
- Willing to accept rework

**Risks:**
- Misalignment between competencies
- Wasted work on wrong assumptions

### Pattern B: Staggered Start (Balanced)

```
Time --------------------------------------------->

Strategy    ########............................
Research    ..############......................
IA          ......############..................
IxD         ..........############..............
Visual      ..............############..........

Checkpoints:  ^         ^         ^         ^
```

**When to use:**
- Standard projects
- Need some parallel benefit
- Can accept short waits for dependencies

### Pattern C: Discovery-First, Then Parallel (Recommended)

```
Time --------------------------------------------->

Phase 1: Discovery (Sequential)
Strategy    ########............................
Research    ############........................
            ^ Checkpoint: Insights ready

Phase 2: Design (Parallel)
IA          ..........############..............
IxD         ..........############..............
Visual      ..........################..........

Phase 3: Validate (Sequential)
Testing     ..........................########..
```

**When to use:**
- New projects with uncertainty
- When wrong assumptions are costly
- Best for most situations

---

## Agent Coordination Protocol

### Pre-Flight Checklist

Before launching parallel UX agents:

1. **Define shared context**
   - Project goals and constraints
   - User research summary
   - Design principles/brand
   - Technical constraints

2. **Establish boundaries**
   - What each agent owns
   - Where overlap is allowed
   - Conflict resolution protocol

3. **Set checkpoint artifacts**
   - What format for handoffs
   - Where to store outputs
   - How to signal completion

### Communication Protocol

```yaml
agent_brief_template:
  context:
    project_goals: "..."
    user_summary: "..."
    constraints: "..."

  your_scope:
    owns: ["..."]
    consumes_from: ["..."]
    produces_for: ["..."]

  checkpoints:
    - milestone: "..."
      output: "..."
      format: "..."

  conflict_resolution:
    - if: "overlap detected"
      then: "flag and continue, resolve at fusion"
```

### Fusion Protocol

When parallel work completes:

1. **Collect outputs** from all agents
2. **Detect conflicts** (inconsistent decisions, overlapping work)
3. **Resolve conflicts** by:
   - Preferring research-backed decisions
   - Choosing higher-fidelity version
   - Escalating to orchestrator if unclear
4. **Integrate** into coherent whole
5. **Validate** integrated output

---

## Competency Dependency Graph

```mermaid
graph TD
    S[strategy] --> R[research]
    S --> IA[architecture]
    S --> IxD[interaction]
    S --> VD[visual]

    R --> IA
    R --> IxD

    IA --> IxD

    IxD --> VD

    R -.-> VD

    style S fill:#fff3e0
    style R fill:#e3f2fd
    style IA fill:#f3e5f5
    style IxD fill:#e8f5e9
    style VD fill:#fce4ec
```

**Solid arrows**: Strong dependency (must wait)
**Dashed arrows**: Weak dependency (can proceed with assumptions)

---

## Practical Patterns

### Pattern: Research Spike

Quick research to unblock other competencies:

```
Day 1: 5 user interviews (research)
Day 2: Synthesis + persona draft
Day 3: Share insights --> unblock IA, IxD, Visual
```

### Pattern: Design Sprint

One week, all competencies:

| Day | Focus | Lead Competency |
|-----|-------|-----------------|
| Mon | Understand | research, strategy |
| Tue | Diverge | interaction |
| Wed | Decide | All (voting) |
| Thu | Prototype | interaction, visual |
| Fri | Test | research |

### Pattern: Component Storm

Parallel component design:

```
Setup: Design tokens defined (visual)
       Component list finalized (interaction)

Parallel Agents:
+-- Agent 1: Form components
+-- Agent 2: Navigation components
+-- Agent 3: Card components
+-- Agent 4: Modal components

Fusion: Consistency review, token alignment
```

---

## Metrics for Orchestration

Track these to improve parallel UX work:

| Metric | Target | Why |
|--------|--------|-----|
| Conflict rate | <10% | Measures boundary clarity |
| Rework rate | <15% | Measures checkpoint quality |
| Fusion time | <20% of parallel time | Measures integration overhead |
| Agent utilization | >70% | Measures parallelization efficiency |
