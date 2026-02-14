# Rubric Dimensions (R1-R6)

Structured scoring dimensions for skill/plugin quality evaluation. Each dimension maps to L0-L4 levels with weighted contribution to overall score.

## Dimension Weights

| Dimension | Weight | Scope |
|-----------|--------|-------|
| R1: Structural Integrity | 20% | Critical foundation — must pass L1 |
| R2: Skill Content Quality | 25% | Highest weight — core user value |
| R3: Dependency Health | 15% | Graph integrity and discoverability |
| R4: Prose Clarity | 15% | Communication effectiveness |
| R5: AgentSkills Compliance | 15% | SDK contract adherence |
| R6: Actionability | 10% | Practical usability |

**Total:** 100% — aggregate to determine overall level (L0-L4)

## R1: Structural Integrity (20%)

**What it measures:** Files present, JSON valid, references resolve, no broken links.

### Level Mapping

| Level | Criteria |
|-------|----------|
| L0 | plugin.json malformed, missing files, errors in other plugins |
| L1 | plugin.json valid, meta.json parses, appears in marketplace.json, no broken file references |
| L2 | All `dependsOn` references resolve, no orphan files in directories |
| L3 | Full graph integration verified, quality-gate.sh passes structural checks |
| L4 | Structural tests contribute to regression monitoring (metrics tracked) |

**When this applies:** Every evaluation. L0-L1 block all other work.

## R2: Skill Content Quality (25%)

**What it measures:** SKILL.md depth, references populated, templates actionable.

### Level Mapping

| Level | Criteria |
|-------|----------|
| L0 | SKILL.md missing or empty |
| L1 | SKILL.md has frontmatter (name, description), communicates clear purpose |
| L2 | References contain domain-specific content (no placeholders), templates produce actionable output |
| L3 | References comprehensive and well-organized, templates are copy-paste ready, error scenarios documented |
| L4 | Before/after metrics prove content improves user outcomes (time saved, errors prevented) |

**When this applies:** All skill evaluations. References/ may be empty for structural-only plugins (low R2 score acceptable).

## R3: Dependency Health (15%)

**What it measures:** `dependsOn` resolves, no orphans, DAG documented.

### Level Mapping

| Level | Criteria |
|-------|----------|
| L0 | dependsOn references non-existent skills, circular dependencies |
| L1 | All dependsOn IDs resolve to real skills |
| L2 | Skill connected to graph (either has dependsOn or is depended upon), DAG structure clear |
| L3 | Dependency rationale documented, upstream/downstream relationships align with domain flow |
| L4 | Dependency graph contributes to discoverability metrics (usage correlation data) |

**When this applies:** Multi-skill plugins. Single-skill plugins score L1-L2 max (no upstream/downstream).

## R4: Prose Clarity (15%)

**What it measures:** Active voice, definite language, Strunk-compliant.

### Level Mapping

| Level | Criteria |
|-------|----------|
| L0 | Incomprehensible, contradictory, or misleading instructions |
| L1 | Passive voice acceptable, hedging minimal, purpose communicates |
| L2 | Mostly active voice, definite language in key sections (when-to-use, workflow) |
| L3 | Zero passive constructions in first 500 words, no hedging ("might", "could potentially"), Strunk-compliant |
| L4 | Prose quality contributes to faster task completion (measured via user feedback) |

**When this applies:** All evaluations. Critical for SKILL.md, less critical for code comments.

## R5: AgentSkills Compliance (15%)

**What it measures:** Frontmatter present, <5000 tokens, progressive disclosure.

### Level Mapping

| Level | Criteria |
|-------|----------|
| L0 | Missing YAML frontmatter, malformed structure |
| L1 | Frontmatter present with name/description, SKILL.md under 10000 tokens |
| L2 | SKILL.md under 5000 tokens, references separated from main doc (progressive disclosure) |
| L3 | meta.json defines observability events, token budget verified in CI |
| L4 | Token budget compliance contributes to context window efficiency metrics |

**When this applies:** All AgentSkills-based plugins. Non-AgentSkills plugins (e.g., MCP-only) score N/A.

## R6: Actionability (10%)

**What it measures:** Workflows defined, CLI commands documented, copy-paste ready.

### Level Mapping

| Level | Criteria |
|-------|----------|
| L0 | No workflows, missing examples, user cannot execute without guessing |
| L1 | Basic workflow described, at least one example provided |
| L2 | Complete workflows with CLI commands, error scenarios handled, verification steps included |
| L3 | All templates copy-paste ready, CLI commands include expected outputs, troubleshooting section present |
| L4 | Actionability measured: user completes task without external help (success rate data) |

**When this applies:** Workflow-heavy skills (lifecycle, deployment). Reference-only skills (domain definitions) score lower naturally.

## Scoring Strategy

1. **Score each dimension L0-L4** based on criteria above
2. **Multiply by weight** (e.g., R2 L3 × 25% = 0.75)
3. **Aggregate weighted scores** to determine overall level:
   - L0: Any dimension at L0, or aggregate <0.5
   - L1: Aggregate ≥0.5, no L0 dimensions
   - L2: Aggregate ≥1.5
   - L3: Aggregate ≥2.5
   - L4: Aggregate ≥3.5 AND business value metrics present

## Dimension Applicability

Not all dimensions apply to every evaluation:

| Plugin Type | R1 | R2 | R3 | R4 | R5 | R6 |
|-------------|----|----|----|----|----|----|
| Multi-skill workflow | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Single skill reference | ✓ | ✓ | △ | ✓ | ✓ | △ |
| Structural-only (no SKILL.md) | ✓ | △ | △ | △ | N/A | △ |
| MCP-only (no AgentSkills) | ✓ | ✓ | N/A | ✓ | N/A | ✓ |

**Legend:** ✓ = Always applies, △ = Partial (lower weight), N/A = Not applicable (exclude from aggregate)
