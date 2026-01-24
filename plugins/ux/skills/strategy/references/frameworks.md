# UX Strategy Frameworks Reference

Deep reference for North Star metrics, OKRs, and experience roadmapping.

---

## North Star Metric

A single, unifying metric that captures the core value delivered to users and correlates with long-term business success.

### Characteristics of a Good North Star

1. **Measures Value Delivered** - Not activity, but actual value to users
2. **Leading Indicator** - Predicts future revenue/growth
3. **Actionable** - Teams can influence it
4. **Simple** - Everyone understands it
5. **Unifying** - Aligns cross-functional teams

### North Star by Product Category

| Category | Example Companies | North Star Metric |
|----------|-------------------|-------------------|
| E-commerce | Amazon, Shopify | Weekly purchasing customers |
| SaaS | Slack, Notion | Weekly active teams |
| Media | Netflix, Spotify | Total watch/listen time |
| Marketplace | Airbnb, Uber | Transactions per week |
| Productivity | Figma, Miro | Weekly active documents |
| Social | Facebook, LinkedIn | Daily engaged users |
| Gaming | Activision, EA | Weekly engaged players |
| Fintech | Stripe, Square | Weekly payment volume |

### North Star Framework

```
                    North Star Metric
                          |
         +----------------+----------------+
         |                |                |
    Input Metric 1   Input Metric 2   Input Metric 3
         |                |                |
    (Team A owns)    (Team B owns)    (Team C owns)
```

**Example for SaaS (Weekly Active Teams):**

```
              Weekly Active Teams
                      |
      +---------------+---------------+
      |               |               |
 New Teams      Active Users    Feature Usage
   Created       per Team         Depth
      |               |               |
  (Growth)      (Engagement)    (Product)
```

### Defining Your North Star

**Step 1: Identify Core Value**
- What is the primary value users get from your product?
- What moment makes users say "this is worth it"?

**Step 2: Find the Measurable Proxy**
- How can we measure that value delivered?
- What behavior indicates value receipt?

**Step 3: Validate Correlation**
- Does this metric correlate with business success?
- Does improving it drive revenue/retention?

**Step 4: Ensure Actionability**
- Can teams influence this metric?
- Is it specific enough to guide decisions?

### Anti-Patterns

| Bad North Star | Why It's Bad | Better Alternative |
|----------------|--------------|-------------------|
| Revenue | Lagging, not value-focused | Transactions per week |
| MAU | Too broad, doesn't indicate value | Weekly active [value action] |
| NPS | Perception, not behavior | Task completion rate |
| Signups | Vanity metric | Activated users |

---

## OKRs for UX

Objectives and Key Results translate UX vision into measurable goals.

### OKR Structure

```
OBJECTIVE: [Qualitative, inspirational - what we want to achieve]

KEY RESULT 1: [Quantitative measure - how we know we achieved it]
KEY RESULT 2: [Quantitative measure]
KEY RESULT 3: [Quantitative measure]
```

### UX OKR Examples

#### Example 1: Onboarding Excellence

```yaml
Objective: Deliver a frictionless first-time user experience

Key Results:
  - KR1: Reduce time-to-first-value from 15 min to 5 min
  - KR2: Increase 7-day activation rate from 45% to 65%
  - KR3: Achieve onboarding NPS of 50+ (from current 32)
```

#### Example 2: Mobile Experience

```yaml
Objective: Make mobile the preferred way to use our product

Key Results:
  - KR1: Increase mobile DAU/MAU from 25% to 40%
  - KR2: Achieve mobile task success rate of 90% (parity with desktop)
  - KR3: Reduce mobile session bounce rate from 60% to 40%
```

#### Example 3: Accessibility

```yaml
Objective: Ensure our product is usable by everyone

Key Results:
  - KR1: Achieve WCAG 2.1 AA compliance on 100% of core journeys
  - KR2: Complete accessibility audit with 0 critical issues
  - KR3: Reduce accessibility support tickets by 50%
```

#### Example 4: Design System

```yaml
Objective: Accelerate delivery through design system maturity

Key Results:
  - KR1: Increase component adoption from 60% to 90%
  - KR2: Reduce design-to-dev handoff time by 40%
  - KR3: Achieve 95% consistency score in UI audit
```

### Connecting UX OKRs to Business OKRs

```
BUSINESS OKR                    UX OKR (Supporting)
-------------                   -------------------
Increase conversion by 20%  --> Reduce checkout friction
                               (Task success 70% -> 90%)

Reduce churn by 15%         --> Improve onboarding experience
                               (Activation 45% -> 65%)

Grow mobile revenue 30%     --> Mobile experience parity
                               (Mobile NPS 30 -> 50)
```

### OKR Best Practices for UX

1. **Outcome-focused, not output-focused**
   - Bad: "Launch 5 new features"
   - Good: "Increase feature adoption by 30%"

2. **Measurable with current tools**
   - Don't set KRs you can't measure
   - Establish baseline before setting targets

3. **Ambitious but achievable**
   - 70% completion is success for OKRs
   - Set stretch goals, not sandbagged ones

4. **Connected to business outcomes**
   - Every UX OKR should ladder to business goal
   - Make the connection explicit

5. **Limited in number**
   - 1-3 objectives per quarter
   - 2-4 key results per objective

---

## Experience Roadmapping

Strategic design roadmaps sequence initiatives for maximum impact.

### Roadmap Types

#### Outcome Roadmap (Recommended)

Focus on user/business outcomes, not features.

```
Q1 2026                 Q2 2026                 Q3 2026
-----------------------------------------------------------------
OUTCOME: Fast Signup    OUTCOME: Easy Config    OUTCOME: Power Users
- Reduce signup         - Simplify settings     - Advanced workflows
  time by 50%             complexity              for experts
- 65% activation        - 80% self-service      - 40% feature depth
  rate                    success                 increase
```

#### Journey Roadmap

Organized by user journey stages.

```
Journey Stage    Now              Next             Later
-----------------------------------------------------------------
Discovery       SEO optimization  Content strategy  Brand awareness
Onboarding      Quick start flow  Tutorial videos   Personalization
Core Usage      Error reduction   Performance       Advanced features
Support         Help center       Chatbot           Proactive help
```

#### Theme Roadmap

Organized by strategic themes.

```
Theme           Q1              Q2              Q3              Q4
-----------------------------------------------------------------
Performance     Mobile speed    API latency     Offline mode    -
Trust           Auth redesign   Privacy center  Security audit  -
Delight         Micro-anims     Personalization Celebrations    -
```

### Prioritization Framework

#### Impact vs. Effort Matrix

```
              High Impact
                  |
    Quick Wins    |    Strategic Bets
    (Do First)    |    (Plan Carefully)
                  |
  Low Effort -----+------ High Effort
                  |
    Fill-ins      |    Big Rocks
    (Backlog)     |    (Defer or Split)
                  |
              Low Impact
```

#### RICE Scoring

| Factor | Weight | Description |
|--------|--------|-------------|
| Reach | 1-10 | How many users affected? |
| Impact | 1-10 | How much will it improve experience? |
| Confidence | 0.5-1.0 | How confident are we in estimates? |
| Effort | 1-10 | How much work required? |

**Score = (Reach * Impact * Confidence) / Effort**

#### Value vs. Effort with Confidence

```
Initiative          Reach   Impact  Confidence  Effort  Score
-----------------------------------------------------------------
Checkout redesign   8       9       0.8         5       11.5
Mobile nav          10      6       0.9         3       18.0
Search improvement  5       7       0.6         8       2.6
Onboarding flow     10      8       0.7         6       9.3
```

### Roadmap Components

1. **Strategic Context**
   - North Star metric connection
   - Business goals alignment
   - UX vision reference

2. **Time Horizons**
   - Now (current quarter, high confidence)
   - Next (next quarter, medium confidence)
   - Later (future, low confidence, flexible)

3. **Success Metrics**
   - Per-initiative success criteria
   - Leading indicators
   - Measurement plan

4. **Dependencies**
   - Technical dependencies (API, platform)
   - Research dependencies (user insights)
   - Team dependencies (resources, skills)

5. **Risks and Mitigations**
   - Identified risks per initiative
   - Mitigation strategies
   - Contingency plans

### Experience Canvas Template

Single-page strategic planning tool:

```
+------------------------------------------------------------------+
|                     EXPERIENCE CANVAS                             |
+------------------------------------------------------------------+
| USER SEGMENTS           | USER NEEDS                              |
| Who are we designing    | What problems do they have?             |
| for?                    |                                         |
|                         |                                         |
+-------------------------+-----------------------------------------+
| EXPERIENCE VISION       | VALUE PROPOSITION                       |
| What is our aspiration- | Why choose our experience?              |
| al end-state?           |                                         |
|                         |                                         |
+-------------------------+-----------------------------------------+
| KEY JOURNEYS            | SUCCESS METRICS                         |
| What are the critical   | How do we measure success?              |
| user flows?             |                                         |
|                         |                                         |
+-------------------------+-----------------------------------------+
| DESIGN PRINCIPLES       | DIFFERENTIATION                         |
| What guides our         | How are we unique?                      |
| decisions?              |                                         |
|                         |                                         |
+------------------------------------------------------------------+
```

---

## Design Sprint Framework

5-day process for rapid strategic validation.

### Sprint Structure

```
Day 1: MAP
- Understand the problem
- Define sprint goal
- Map the challenge
- Pick a target

Day 2: SKETCH
- Review inspiration
- Generate solutions (individually)
- Sketch concepts
- Share and critique

Day 3: DECIDE
- Vote on solutions
- Select winner
- Create storyboard
- Plan prototype

Day 4: PROTOTYPE
- Assign roles
- Build realistic facade
- Stitch together flow
- Trial run

Day 5: TEST
- Conduct 5 user interviews
- Take notes
- Identify patterns
- Decide next steps
```

### When to Use Design Sprints

**Good For:**
- High-stakes strategic decisions
- New product concepts
- Major feature redesigns
- Cross-functional alignment

**Not Good For:**
- Small UI tweaks
- Well-understood problems
- When research already exists
- When time isn't compressed

### Sprint Outputs

1. **Validated prototype** - Tested with 5 users
2. **User insights** - Specific feedback and patterns
3. **Decision** - Clear go/no-go/pivot
4. **Alignment** - Team shared understanding

---

## UX Vision Statement

### Components

1. **Timeframe** - When will this be realized?
2. **User Focus** - Who benefits?
3. **Aspiration** - What's the ideal experience?
4. **Measurable Element** - How will we know?
5. **Business Connection** - Why does this matter?

### Template

```
Within [timeframe], [user segment] will experience [aspiration],
resulting in [measurable outcome] and [business impact].
```

### Examples

**E-commerce:**
"Within 2 years, our customers will discover products as effortlessly as browsing a friend's recommendations, with 50% of purchases coming from personalized suggestions and industry-leading repeat purchase rates."

**SaaS:**
"By 2027, teams will collaborate in our platform as naturally as in person, reducing meeting time by 30% and making remote work indistinguishable from co-located teams."

**Healthcare:**
"Within 18 months, patients will manage their health journey with confidence and clarity, understanding their conditions and treatment options without needing to call the office, improving adherence by 40%."

---

## Sources

- Amplitude North Star Framework: https://amplitude.com/north-star
- John Doerr - Measure What Matters (OKRs)
- Jake Knapp - Sprint (Design Sprints)
- Marty Cagan - Inspired (Product Discovery)
- Nielsen Norman Group - UX Roadmaps: https://www.nngroup.com/articles/roadmaps/
