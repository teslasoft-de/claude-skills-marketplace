# SDL Rationale: Why Each Step Matters

Research-backed justifications for the Skill Design Loop methodology.

---

## Step 0: Uncertainty Ledger

**Why VOI-driven clarification?**

Decision theory (Raiffa & Schlaifer, 1961) formalizes that information gathering has cost and should be guided by expected decision value. In agent skill design:

- Asking increases alignment but adds latency
- Assuming enables progress but increases mismatch risk
- **Ask only when the assumption materially changes the design**

**Evidence**: Environment assumptions are a common failure mode in LLM-agent contexts—tools unavailable, wrong package manager, wrong directory state. Explicit surfacing of assumptions is prerequisite for testability.

---

## Step 1: Skill Fit Decision

**Why distinguish skills from other artifacts?**

Skills are discovered via metadata and loaded on-demand via progressive disclosure. They shine when:
- Reusable workflows needed without permanently inflating context
- Bundled resources/scripts/templates required
- Cross-project consistency matters

**Alternative artifacts**:
- **Global rules**: Better for always-on consistency (coding standards)
- **One-off prompts**: Better for single-use guidance
- **Project instructions**: Better for project-specific constraints

---

## Step 2: Scope and Modularity

**Why Parnas modularity?**

David Parnas (1972) demonstrated that good decomposition improves flexibility and comprehensibility, and reduces change surface. Applied to skills:

- One skill = one coherent capability
- Minimal coupling between skills
- Volatility isolated within skill boundaries

**Trade-off**: Narrow skills have better matching and maintainability but more orchestration overhead. Broad skills are fewer artifacts but higher cognitive load.

---

## Step 3: Contract First

**Why define success before writing instructions?**

OpenAI's evals guide (2025) recommends treating skills like prompts: define success first, then use deterministic checks plus rubric grading to detect regressions.

**Without evals**: Prompt/skill iteration devolves into "vibes"—no way to measure improvement or catch regressions.

**Evaluation types**:
- **Deterministic**: File existence, command sequence, format validation
- **Rubric-based**: Qualitative criteria with constrained output schemas

---

## Step 4: Progressive Disclosure

**Why this architecture?**

Three research foundations:

1. **Cognitive Load Theory** (Sweller, 1988): Working memory is limited; reducing extraneous load improves performance. Minimize irrelevant detail in activation context.

2. **Nielsen Norman Group**: Progressive disclosure is established HCI pattern for reducing complexity by deferring advanced details.

3. **Agent Skills Spec**: Explicitly relies on progressive disclosure—only metadata loaded early, full instructions/resources loaded later.

**Context efficiency**: Keep SKILL.md concise; heavy content in references/; avoid deep reference chains.

---

## Step 5: Matching Signal Design

**Why optimize name + description?**

The Agent Skills spec makes `name`/`description` the core metadata for selection. Real-world guidance:

- Descriptions should include keywords for agent matching
- Vague or overloaded metadata causes unreliable triggering
- Description ≈ 50-100 tokens in startup context budget

**Testing**: Use positive + negative + noisy prompts to tune precision/recall systematically.

---

## Step 6: Instruction Architecture

**Why structured sections?**

Multiple research foundations:

1. **Worked Examples** (Cognitive Load Theory): Reduce load by providing concrete examples rather than abstract rules alone.

2. **Checklists** (Gawande, 2010): Reduce omission errors in complex tasks by offloading memory demands.

3. **Nielsen Usability Heuristics**: Consistency, error prevention, recognition over recall—all transfer to instruction design.

4. **ReAct Pattern** (Yao et al., 2022): Interleaving reasoning and acting improves robustness via iterative observation and correction.

---

## Step 7: Tooling Decision

**Why prefer instruction-only?**

Agent Skills integration guidance warns that script execution introduces security risk. Recommended mitigations:
- Sandboxing
- Allowlisting
- Confirmation prompts
- Audit logging

**Script trade-offs**:
- More deterministic and faster
- But increases dependency surface
- And expands attack surface for prompt injection

---

## Step 8: Security Hardening

**Why defense-in-depth?**

Research (Nasr et al., 2025) examined 12 published defenses against prompt injection and found all could be bypassed with adaptive attacks (>50% success rate, some >90%).

**No single defense is reliable.** Required approach:
- Explicit trust boundaries
- Treat external content as data, not instructions
- Confirmations for destructive operations
- Least privilege for tool access

**OWASP LLM05**: Treat LLM responses as user input; apply sanitization appropriate for consumption context.

---

## Step 9: Spec Compliance

**Why validate structure?**

The Agent Skills specification provides:
- Portability across platforms (Claude, OpenAI Codex, etc.)
- Consistent discovery and loading behavior
- Community tooling (`skills-ref validate`)

**Breaking the spec** = breaking portability and predictable behavior.

---

## Step 10: Lifecycle Packaging

**Why version and document change surface?**

Skills evolve. Without explicit lifecycle management:
- Updates break dependent workflows
- No audit trail for changes
- Extension points unclear

**Minimal metadata**: author, version, last_updated, change_surface, extension_points.

---

## Sources

1. Raiffa, H. & Schlaifer, R. (1961). *Applied Statistical Decision Theory*
2. Parnas, D. (1972). "On the Criteria To Be Used in Decomposing Systems into Modules"
3. Sweller, J. (1988). "Cognitive Load During Problem Solving"
4. Nielsen Norman Group. "Progressive Disclosure"
5. Gawande, A. (2010). *The Checklist Manifesto*
6. Yao, S. et al. (2022). "ReAct: Synergizing Reasoning and Acting in Language Models"
7. OpenAI. (2025). "Testing Agent Skills Systematically with Evals"
8. Nasr, M. et al. (2025). "The Attacker Moves Second" (Anthropic/OpenAI/DeepMind)
9. OWASP. (2025). "LLM01-LLM10: Top 10 for LLM Applications"
10. Agent Skills Specification. https://agentskills.io/specification
