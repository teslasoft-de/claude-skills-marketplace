# UX Process - End to End

Detailed reference for the complete UX design process.

## The Double Diamond Model

The Double Diamond, developed by the UK Design Council, provides a framework for structured innovation:

```
        DIVERGE          CONVERGE         DIVERGE          CONVERGE
           /\               \/               /\               \/
          /  \               \/             /  \               \/
         /    \               \/           /    \               \/
        /      \               \/         /      \               \/
       /--------\               \/       /--------\               \/

      DISCOVER    DEFINE      DEVELOP    DELIVER

      Problem Space           Solution Space
```

### Diamond 1: Problem Space

**Discover (Diverge)**
- User research
- Stakeholder interviews
- Competitive analysis
- Data analysis
- Ethnographic observation

**Define (Converge)**
- Synthesize findings
- Create personas
- Map journeys
- Define problem statements
- Prioritize opportunities

### Diamond 2: Solution Space

**Develop (Diverge)**
- Ideation workshops
- Concept development
- Wireframing
- Prototyping
- Early testing

**Deliver (Converge)**
- Design refinement
- Visual design
- Specification
- Handoff
- Launch support

---

## Design Thinking Integration

Design Thinking (Stanford d.school) maps to UX competencies:

| Design Thinking Phase | UX Competency | Key Activities |
|----------------------|---------------|----------------|
| **Empathize** | research | Interviews, observation, immersion |
| **Define** | research + architecture | Synthesis, POV statements, problem framing |
| **Ideate** | interaction | Brainstorming, sketching, concept generation |
| **Prototype** | interaction + visual | Wireframes, mockups, interactive prototypes |
| **Test** | research | Usability testing, feedback collection |

---

## Agile UX Integration

### Dual-Track Agile

```
Discovery Track (continuous)
+-- Week 1: Research sprint
+-- Week 2: Synthesis + ideation
+-- Week 3: Prototype + test
+-- Week 4: Refine + handoff

Delivery Track (sprints)
+-- Sprint N: Build features from Discovery N-2
+-- Sprint N+1: Build features from Discovery N-1
+-- Sprint N+2: Build features from Discovery N
```

### Sprint 0 Activities

Before development sprints begin:
1. **research**: Foundational research
2. **architecture**: Core IA decisions
3. **interaction**: Key flow wireframes
4. **visual**: Design system foundation
5. **strategy**: Success metrics defined

### Per-Sprint UX Activities

| Sprint Phase | UX Activity | Competency |
|--------------|-------------|------------|
| Planning | Review research, clarify requirements | research |
| Early Sprint | Detailed wireframes for upcoming work | interaction |
| Mid Sprint | Visual design for current work | visual |
| Late Sprint | Usability testing of completed work | research |
| Review | Present designs, gather feedback | All |

---

## Lean UX

Lean UX emphasizes:
- Outcomes over deliverables
- Experiments over specifications
- Collaboration over documentation

### Build-Measure-Learn for UX

```
       +-------------------------------------+
       |                                     |
       v                                     |
    HYPOTHESIS                               |
       |                                     |
       v                                     |
    EXPERIMENT -----> MEASURE -----> LEARN --+
    (Prototype)       (Test)        (Iterate)
```

### Minimum Viable Design

| Fidelity | When to Use | Time Investment |
|----------|-------------|-----------------|
| Sketch | Early ideation, many options | Minutes |
| Lo-fi Wireframe | Flow validation, IA testing | Hours |
| Hi-fi Wireframe | Interaction validation | Hours-Days |
| Visual Mockup | Stakeholder buy-in, dev handoff | Days |
| Interactive Prototype | Usability testing | Days-Weeks |

---

## Research-Driven Process

### Continuous Discovery (Teresa Torres)

Weekly cadence:
- **Weekly customer touchpoint**: Interview or observation
- **Opportunity mapping**: Update opportunity solution tree
- **Assumption testing**: Run small experiments
- **Product trio collaboration**: PM + Designer + Engineer

### Research Throughout the Process

| Process Phase | Research Type | Purpose |
|--------------|---------------|---------|
| Discovery | Generative | Understand problem space |
| Definition | Evaluative | Validate problem framing |
| Development | Evaluative | Test solutions |
| Delivery | Summative | Measure success |
| Post-Launch | Continuous | Monitor and iterate |

---

## Process Selection Guide

| Project Type | Recommended Process | Rationale |
|--------------|--------------------|-----------|
| New product, high uncertainty | Double Diamond + Lean UX | Need divergent exploration |
| Feature enhancement | Agile UX, dual-track | Known context, iterative |
| Design system | Component-driven | Systematic, scalable |
| Redesign | Research-first, then parallel | Understand before changing |
| MVP | Lean UX | Speed to learning |
| Enterprise | Structured phases | Stakeholder alignment |

---

## Process Anti-Patterns

### Skip Research Syndrome
- **Problem**: Jump to solutions without understanding users
- **Solution**: Minimum viable research (5 interviews) before designing

### Waterfall Design
- **Problem**: Sequential handoffs without iteration
- **Solution**: Overlap phases, continuous feedback

### Design in a Vacuum
- **Problem**: Design without engineering input
- **Solution**: Product trio collaboration from start

### Perfection Paralysis
- **Problem**: Over-polishing before testing
- **Solution**: Test early with rough prototypes
