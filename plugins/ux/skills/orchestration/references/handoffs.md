# UX Competency Handoffs

Detailed guidance for transitions between UX competency areas.

## Handoff Matrix

| From | To | Required Artifacts | Quality Gate |
|------|----|--------------------|--------------|
| research | architecture | Personas, mental models, card sort data | Insights validated with stakeholders |
| research | interaction | User flows, task analysis, pain points | Key tasks identified and prioritized |
| research | visual | Brand perception data, accessibility needs | User preferences documented |
| research | strategy | Research findings, opportunity map | Business impact quantified |
| architecture | interaction | Sitemap, taxonomy, navigation spec | IA validated via tree testing |
| interaction | visual | Wireframes, component list, specs | Flows validated via usability testing |
| strategy | All | OKRs, success metrics, constraints | Stakeholder alignment confirmed |

---

## Detailed Handoff Protocols

### Research --> Information Architecture

**Artifacts to provide:**
```yaml
required:
  - personas: "With mental models and vocabulary"
  - card_sort_results: "Similarity matrices, dendrograms"
  - content_inventory: "If existing product"
  - search_query_analysis: "Top queries and success rates"

optional:
  - competitor_ia_analysis: "Navigation patterns observed"
  - user_journey_maps: "Information needs by stage"
```

**Quality checklist:**
- [ ] Personas include how users think about content categories
- [ ] Card sort had minimum 15 participants
- [ ] Mental models documented with user quotes
- [ ] Content inventory tagged with user importance

### Research --> Interaction Design

**Artifacts to provide:**
```yaml
required:
  - task_flows: "Current state user flows"
  - pain_points: "Prioritized by severity and frequency"
  - user_goals: "Top jobs-to-be-done"
  - usability_benchmarks: "Current task success rates"

optional:
  - competitor_flows: "Best practices observed"
  - accessibility_needs: "Assistive technology usage"
```

**Quality checklist:**
- [ ] Top 5 user tasks identified
- [ ] Current task completion rates documented
- [ ] Error points identified with frequency
- [ ] User quotes for key pain points

### Information Architecture --> Interaction Design

**Artifacts to provide:**
```yaml
required:
  - sitemap: "Hierarchical content structure"
  - taxonomy: "Category definitions and relationships"
  - navigation_spec: "Global, local, contextual patterns"
  - labeling_system: "Controlled vocabulary"

optional:
  - tree_test_results: "Navigation success rates"
  - search_suggestions: "Autocomplete patterns"
```

**Quality checklist:**
- [ ] Sitemap reviewed by content owners
- [ ] Navigation validated via tree testing (>70% success)
- [ ] Labels tested with users (comprehension >80%)
- [ ] Mobile navigation pattern specified

### Interaction Design --> Visual Design

**Artifacts to provide:**
```yaml
required:
  - wireframes: "All key screens and states"
  - component_list: "UI components needed"
  - interaction_specs: "Hover, focus, active, error states"
  - responsive_breakpoints: "Behavior at each breakpoint"

optional:
  - animation_specs: "Timing and easing preferences"
  - prototype: "Interactive for reference"
```

**Quality checklist:**
- [ ] All user flows covered in wireframes
- [ ] Error states and empty states designed
- [ ] Accessibility annotations (focus order, ARIA)
- [ ] Component states documented (loading, disabled, etc.)

### Strategy --> All Competencies

**Artifacts to provide:**
```yaml
required:
  - okrs: "Measurable success criteria"
  - constraints: "Technical, business, time"
  - design_principles: "Guiding values"
  - metrics_framework: "HEART or CASTLE configured"

optional:
  - competitive_positioning: "Differentiation strategy"
  - roadmap_context: "Where this fits in product evolution"
```

**Quality checklist:**
- [ ] Metrics are measurable and baselined
- [ ] Constraints approved by stakeholders
- [ ] Design principles agreed by team
- [ ] Success threshold defined (what number = success)

---

## Handoff Formats

### Structured Handoff Document

```markdown
# Handoff: [From Competency] --> [To Competency]
**Date:** YYYY-MM-DD
**Project:** [Name]
**Prepared by:** [Agent/Person]

## Summary
[1-2 sentence overview of what's being handed off]

## Artifacts
| Artifact | Location | Status |
|----------|----------|--------|
| [Name] | [Path/Link] | [Complete/Draft] |

## Key Insights for Receiving Competency
1. [Insight that affects their work]
2. [Constraint they need to know]
3. [Opportunity they should consider]

## Open Questions
- [ ] [Question that needs resolution]

## Recommended Next Steps
1. [First thing to do with these artifacts]
2. [Second thing]
```

### Async Handoff Protocol

For parallel agent coordination:

1. **Producer** writes handoff doc to shared location
2. **Producer** signals completion (update status, notify)
3. **Consumer** reviews artifacts
4. **Consumer** flags any gaps or questions
5. **Orchestrator** resolves conflicts if needed
6. **Consumer** acknowledges receipt

---

## Common Handoff Failures

| Failure | Symptom | Prevention |
|---------|---------|------------|
| **Missing context** | "Why did we decide this?" | Include decision rationale |
| **Outdated artifacts** | Work based on old version | Version artifacts, timestamp |
| **Implicit assumptions** | Misaligned interpretations | Document assumptions explicitly |
| **Format mismatch** | Can't use received artifacts | Agree formats upfront |
| **Incomplete coverage** | Gaps in edge cases | Use checklists |

---

## Handoff Timing

### Early Handoff (Before Complete)

```
Producer progress: ########................ 40%
                          ^
                     Early handoff
                     (draft artifacts)

Consumer can start:  ......########..........
                           ^
                      Begin with caveats
```

**When to use:**
- Time pressure
- Consumer can work with drafts
- Low risk of major changes

### Complete Handoff (Recommended)

```
Producer progress: #################### 100%
                                       ^
                                  Full handoff
                                  (final artifacts)

Consumer can start:  ..................########
                                       ^
                                  Begin confidently
```

**When to use:**
- Standard projects
- Artifacts are foundational
- Changes would cause rework

### Rolling Handoff (Continuous)

```
Producer progress: ############################
Consumer progress: ....########################

Continuous small handoffs ^ ^ ^ ^ ^ ^ ^ ^ ^ ^
```

**When to use:**
- Agile/sprint environments
- Tight collaboration
- Continuous discovery
