# UX Metrics Reference

Deep reference for measuring user experience with industry-standard frameworks.

---

## HEART Framework (Google)

The HEART framework provides a comprehensive approach to measuring user experience for products where users have choice.

### Goals-Signals-Metrics Approach

For each HEART category, define:
1. **Goal** - What do we want to achieve?
2. **Signal** - What behavior indicates success?
3. **Metric** - How do we measure the signal?

### Detailed Category Breakdown

#### Happiness

**Definition:** User satisfaction, perceived ease of use, overall sentiment.

| Goal | Signal | Metric |
|------|--------|--------|
| Users find product delightful | Survey responses | NPS (Net Promoter Score) |
| Users perceive ease of use | Post-task ratings | CSAT (Customer Satisfaction) |
| Users recommend product | Referral behavior | SUS (System Usability Scale) |

**Measurement Methods:**
- In-app surveys (post-task or periodic)
- NPS surveys (quarterly or after key milestones)
- SUS questionnaire (10 items, standardized)
- UMUX-LITE (2 items, quick pulse)

**Benchmarks:**
- NPS: >50 is excellent, >70 is world-class
- SUS: >68 is above average, >80 is excellent
- CSAT: >80% satisfaction is healthy

#### Engagement

**Definition:** Depth of interaction, frequency of use, feature utilization.

| Goal | Signal | Metric |
|------|--------|--------|
| Users actively use core features | Feature clicks | DAU/MAU ratio |
| Users return frequently | Login frequency | Sessions per user/week |
| Users explore deeply | Page views | Pages per session |

**Measurement Methods:**
- Analytics tracking (events, sessions)
- Feature flags with usage counting
- Cohort analysis by user segment

**Benchmarks:**
- DAU/MAU: 20-25% is average, >50% is excellent
- Sessions/week: varies by product type
- Stickiness: high engagement + high retention = sticky product

#### Adoption

**Definition:** New user acquisition, feature uptake, successful onboarding.

| Goal | Signal | Metric |
|------|--------|--------|
| New users successfully onboard | Completing setup | Activation rate |
| Users discover new features | First feature use | Feature adoption rate |
| Free users convert | Upgrade action | Conversion rate |

**Measurement Methods:**
- Funnel analysis (onboarding steps)
- Feature release tracking
- Cohort analysis by sign-up date

**Key Metrics:**
- **Time to First Value (TTFV)** - Time from signup to first meaningful action
- **Activation Rate** - % of signups completing key actions within N days
- **Feature Adoption** - % of users using a specific feature

#### Retention

**Definition:** Return visits, continued usage, churn prevention.

| Goal | Signal | Metric |
|------|--------|--------|
| Users continue using product | Return visits | N-day retention |
| Users don't abandon | Account activity | Churn rate |
| Users increase usage | Usage frequency | Expansion rate |

**Retention Curves:**
```
100% |*
     | *
     |  *
     |   **
     |     ***
     |        *****
     |             **********
  0% +-------------------------> Days
     1  3  7    14    30    90
```

**Measurement Methods:**
- Cohort retention tables
- Churn analysis
- Resurrection tracking (returning churned users)

**Benchmarks:**
- Day 1 retention: 40-60% is typical
- Day 7 retention: 20-40% is typical
- Day 30 retention: 10-20% is typical
- Churn rate: <5% monthly is excellent for SaaS

#### Task Success

**Definition:** Ability to complete key workflows efficiently and correctly.

| Goal | Signal | Metric |
|------|--------|--------|
| Users complete workflows | Task completion | Success rate |
| Users complete quickly | Task timing | Time-on-task |
| Users avoid errors | Error recovery | Error rate |

**Measurement Methods:**
- Usability testing with task scenarios
- Analytics funnel completion
- Error logging and categorization

**Key Metrics:**
- **Task Success Rate** - % of users completing task without assistance
- **Time-on-Task** - Average time to complete key workflows
- **Error Rate** - Errors per task or per session
- **Lostness** - Navigation confusion (extra clicks, back buttons)

---

## CASTLE Framework (NN/g)

For workplace applications where users have no choice (enterprise software, intranets, healthcare systems, government tools), HEART's Engagement, Adoption, and Retention are less meaningful.

### When to Use CASTLE

- Enterprise software (ERP, CRM, HRIS)
- Internal tools (intranets, admin panels)
- Healthcare systems (EMR, clinical tools)
- Government applications
- Any "mandatory use" software

### CASTLE Dimensions

#### Cognitive Load

**Definition:** Mental effort required to complete tasks.

**Measurement:**
- NASA-TLX (Task Load Index) questionnaire
- Pupil dilation tracking (if available)
- Think-aloud protocol analysis

**Indicators:**
- Users needing to reference documentation
- Frequent errors or restarts
- "I need to think about this" verbalization

**Target:** Reduce cognitive load by 20-40% per major redesign.

#### Actionability

**Definition:** Ability to take efficient action within the system.

**Measurement:**
- Task completion with minimal steps
- "Dead ends" encountered
- Actions per goal completion

**Indicators:**
- Clear calls-to-action
- Obvious next steps
- Reduced decision points

#### Satisfaction

**Definition:** User contentment with the experience (despite mandatory use).

**Measurement:**
- Post-task satisfaction ratings
- Qualitative feedback themes
- Preference compared to alternatives

**Note:** Satisfaction in mandatory-use contexts often means "not frustrating" rather than "delightful."

#### Trust

**Definition:** Confidence in the system's reliability and accuracy.

**Measurement:**
- Verification behavior (double-checking results)
- Willingness to rely on system output
- Error recovery confidence

**Indicators:**
- Users trust system calculations
- Users accept system recommendations
- Users don't create shadow systems (spreadsheets)

#### Learnability

**Definition:** Ease of acquiring new skills within the system.

**Measurement:**
- Time to proficiency for new users
- Training requirements
- Self-service success rate

**Benchmarks:**
- Basic tasks: <1 hour to learn
- Intermediate: <1 day to competence
- Advanced: <1 week to proficiency

#### Efficiency

**Definition:** Speed and resource optimization for task completion.

**Measurement:**
- Time-on-task for common workflows
- Steps required vs. minimum possible
- System response time impact

**Target:** 30-50% efficiency improvement for key workflows.

---

## ROI Calculation

### UX ROI Formula

```
ROI = (Value of UX Improvements - Cost of UX Investment) / Cost of UX Investment * 100
```

### Value Components

#### Revenue Impact

| UX Improvement | Business Impact | Calculation |
|----------------|-----------------|-------------|
| +10% conversion rate | More sales | Revenue * 0.10 |
| -20% cart abandonment | Recovered sales | Lost revenue * 0.20 |
| +15% upsell acceptance | Higher ARPU | ARPU increase * users |

#### Cost Reduction

| UX Improvement | Business Impact | Calculation |
|----------------|-----------------|-------------|
| -30% support tickets | Lower support costs | Tickets * cost/ticket * 0.30 |
| -50% training time | Faster onboarding | Training cost * 0.50 |
| -20% development rework | Engineering efficiency | Rework hours * rate * 0.20 |

#### Customer Value

| UX Improvement | Business Impact | Calculation |
|----------------|-----------------|-------------|
| +5% retention | Higher LTV | LTV increase * customers |
| +10 NPS points | More referrals | CAC savings from referrals |
| -15% churn | Retained revenue | Churned revenue * 0.15 |

### Industry Benchmarks

**Return on UX Investment:**
- Forrester: **351% ROI** from UX optimization
- IBM: **301% ROI** from UX investments
- McKinsey: **32% faster revenue growth** for design leaders
- General: **$100 return per $1 spent** on UX (100x potential)

**Retention Impact:**
- Bain & Company: **5% retention improvement = 25% profit increase**
- Forrester TEI: **10.8% retention improvement** over 3 years with continuous UX research

**Conversion Impact:**
- Industry average: **+31% conversion** from UX redesigns
- Engagement: **+50% improvement** in engagement metrics

### ROI Presentation Template

```
Executive Summary: UX Investment ROI

Investment: $[X] over [timeframe]
Return: $[Y] in [revenue/savings/value]
ROI: [Y/X * 100]%

Key Improvements:
1. [Improvement 1]: $[value] impact
2. [Improvement 2]: $[value] impact
3. [Improvement 3]: $[value] impact

Methodology:
- [How improvements were measured]
- [Before/after comparison]
- [Statistical confidence if A/B tested]
```

---

## Short-Form Usability Scales

Quick reference for choosing measurement instruments.

| Scale | Items | Time | Best For |
|-------|-------|------|----------|
| SUS | 10 | 2 min | General usability benchmark |
| UMUX-LITE | 2 | 30 sec | Quick pulse checks |
| UEQ-S | 8 | 1.5 min | Broader UX quality |
| SEQ | 1 | 10 sec | Post-task ease rating |
| CES | 1 | 10 sec | Customer effort measurement |

### When to Use Each

- **SUS:** Industry-standard benchmark, compare across products
- **UMUX-LITE:** In-app surveys, minimal user burden
- **UEQ-S:** When hedonic quality matters (beyond usability)
- **SEQ:** After each task in usability testing
- **CES:** Support/service interactions

---

## Metrics Implementation Checklist

- [ ] Selected appropriate framework (HEART or CASTLE)
- [ ] Defined Goals-Signals-Metrics for each category
- [ ] Established baseline measurements
- [ ] Set target values with timeline
- [ ] Implemented tracking instrumentation
- [ ] Created reporting dashboard
- [ ] Scheduled regular review cadence

---

## Sources

- Google HEART Framework: https://research.google/pubs/pub36299/
- NN/g CASTLE Framework: https://www.nngroup.com/articles/castle-framework/
- MeasuringU HEART Analysis: https://measuringu.com/heart-framework/
- Forrester TEI Research: https://www.forrester.com/report/the-total-economic-impact-of-design/
- McKinsey Design Index: https://www.mckinsey.com/business-functions/mckinsey-design/our-insights/the-business-value-of-design
