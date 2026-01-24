# UX Competency Matrix

Overview of all UX competency areas and when to use each.

## The Five UX Competencies

```
+---------------------------------------------------------------+
|                         UX DESIGN                              |
|                                                                |
|   +-------------+  +-------------+  +-------------+            |
|   |     UX      |  | Information |  | Interaction |            |
|   |  Research   |  | Architecture|  |   Design    |            |
|   |             |  |             |  |             |            |
|   | Understand  |  |  Organize   |  |   Design    |            |
|   |   users     |  |   content   |  |    flows    |            |
|   +-------------+  +-------------+  +-------------+            |
|                                                                |
|   +-------------+  +-------------+                             |
|   |   Visual    |  |     UX      |                             |
|   |   Design    |  |  Strategy   |                             |
|   |             |  |             |                             |
|   |   Create    |  |   Align     |                             |
|   |     UI      |  |  business   |                             |
|   +-------------+  +-------------+                             |
|                                                                |
+---------------------------------------------------------------+
```

---

## Competency Comparison

| Aspect | UX Research | Information Architecture | Interaction Design | Visual Design | UX Strategy |
|--------|-------------|--------------------------|-------------------|---------------|-------------|
| **Focus** | Understanding users | Organizing content | Designing behavior | Creating appearance | Aligning business |
| **Key Question** | "What do users need?" | "How is it organized?" | "How does it work?" | "How does it look?" | "Why does it matter?" |
| **Primary Output** | Insights | Structure | Flows | Interface | Roadmap |
| **Time Horizon** | Discovery | Definition | Development | Development | All phases |
| **Stakeholders** | Users, PMs | Content owners, devs | Developers, PMs | Developers, brand | Leadership |

---

## When to Use Each Skill

### UX Research (`research`)

**Invoke when you need to:**
- Understand user needs, behaviors, motivations
- Validate assumptions about users
- Test designs for usability
- Measure user satisfaction
- Plan research studies

**Example prompts:**
- "Help me plan user interviews for our checkout flow"
- "Create a usability test script for the new dashboard"
- "Analyze these survey results and identify patterns"
- "What research method should I use to understand why users abandon signup?"

### Information Architecture (`architecture`)

**Invoke when you need to:**
- Organize content structure
- Design navigation systems
- Create taxonomies and categorization
- Plan site structure
- Model content for headless CMS

**Example prompts:**
- "Create a sitemap for an e-commerce site"
- "Design a taxonomy for our knowledge base"
- "What navigation pattern works best for this app?"
- "Help me structure content for a headless CMS"

### Interaction Design (`interaction`)

**Invoke when you need to:**
- Design user flows
- Create wireframes
- Specify component behaviors
- Design micro-interactions
- Build prototypes

**Example prompts:**
- "Design the user flow for password reset"
- "Create wireframes for a settings page"
- "What states should this button have?"
- "Design the onboarding flow for new users"

### Visual Design (`visual`)

**Invoke when you need to:**
- Create visual interfaces
- Build design systems
- Define typography scales
- Choose color palettes
- Design components

**Example prompts:**
- "Create a design token structure for our system"
- "What color palette works for an enterprise app?"
- "Design a typography scale using perfect fourth"
- "Help me create accessible color combinations"

### UX Strategy (`strategy`)

**Invoke when you need to:**
- Define UX metrics and OKRs
- Create UX roadmaps
- Assess UX maturity
- Align UX with business goals
- Build stakeholder buy-in

**Example prompts:**
- "Set up HEART metrics for our mobile app"
- "How do we measure the ROI of this UX improvement?"
- "Create a UX roadmap for the next quarter"
- "How do I get executive buy-in for UX investment?"

---

## Skill Routing Decision Tree

```
START: What's your UX task?
|
+---> Understanding users?
|     +---> Before design --> research (generative)
|     +---> Testing designs --> research (evaluative)
|
+---> Organizing information?
|     +---> Content structure --> architecture
|     +---> Navigation --> architecture
|     +---> Taxonomy --> architecture
|
+---> Designing interactions?
|     +---> User flows --> interaction
|     +---> Wireframes --> interaction
|     +---> Prototypes --> interaction
|     +---> State behaviors --> interaction
|
+---> Creating visuals?
|     +---> UI design --> visual
|     +---> Design system --> visual
|     +---> Tokens/variables --> visual
|     +---> Components --> visual
|
+---> Business alignment?
|     +---> Metrics --> strategy
|     +---> Roadmap --> strategy
|     +---> Maturity --> strategy
|     +---> Stakeholders --> strategy
|
+---> Multiple areas or unsure?
      +---> Start with orchestration (this skill)
```

---

## Skill Combinations

Common multi-skill scenarios:

### New Product Launch
```
1. strategy    --> Define metrics and constraints
2. research    --> Discovery research
3. architecture --> Content structure
4. interaction --> Flows and wireframes
5. visual      --> UI and design system
6. research    --> Usability testing
```

### Feature Enhancement
```
1. research    --> Understand current pain points
2. interaction --> Design improvements
3. visual      --> Update components
4. research    --> Validate improvements
```

### Design System Build
```
1. strategy    --> Define governance and principles
2. visual      --> Tokens and foundation
3. interaction --> Component behaviors
4. visual      --> Component visuals
```

### Redesign Project
```
1. research    --> Understand why current fails
2. architecture --> Rethink structure
3. interaction --> New flows
4. visual      --> New look
5. research    --> Compare old vs new
```

---

## Competency Depth Levels

Each competency has depth levels:

| Level | UX Research | Information Architecture | Interaction Design | Visual Design | UX Strategy |
|-------|-------------|--------------------------|-------------------|---------------|-------------|
| **Basic** | Interviews, surveys | Sitemaps, navigation | Wireframes, flows | Colors, typography | Metrics setup |
| **Intermediate** | Synthesis, personas | Taxonomies, search | Prototypes, states | Components, systems | Roadmaps, OKRs |
| **Advanced** | AI-assisted, ResearchOps | GraphRAG, omnichannel | Spatial, conversational | Tokens, OKLCH | DesignOps, maturity |

---

## Anti-Patterns

### Wrong Skill Selection

| Symptom | Wrong Choice | Correct Choice |
|---------|--------------|----------------|
| "I need to understand users" | interaction | research |
| "I need a navigation menu" | visual | architecture (then visual) |
| "I need a pretty button" | strategy | visual |
| "I need to convince my boss" | interaction | strategy |
| "I need to organize my content" | visual | architecture |

### Skipping Competencies

| Skip | Consequence |
|------|-------------|
| Research | Build wrong thing, costly rework |
| IA | Confusing navigation, findability issues |
| IxD | Unclear flows, usability problems |
| Visual | Inconsistent UI, brand damage |
| Strategy | Misaligned with business, no metrics |
