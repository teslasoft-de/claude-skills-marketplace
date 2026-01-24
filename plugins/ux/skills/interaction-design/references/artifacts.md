# IxD Artifacts Reference

Deliverables and documentation types in interaction design.

---

## User Flows

Visual representation of a user's path through an application to complete a task.

### Components

- **Entry points** - Where users begin (homepage, deep link, notification)
- **Exit points** - Where users end (success, cancel, error)
- **Decision branches** - User choices or system conditions
- **Actions** - Steps users take
- **Screens/States** - Views encountered

### Types of Paths

| Path Type | Description |
|-----------|-------------|
| **Happy path** | Ideal scenario, no errors |
| **Alternative paths** | Valid but non-primary routes |
| **Error paths** | Error states and recovery |
| **Edge cases** | Unusual but possible scenarios |

### Notation

```
[Rounded rectangle] = Entry/Exit point
{Diamond} = Decision
[Rectangle] = Action/Screen
--> = Flow direction
```

### Best Practices

1. Start with happy path
2. Add error states for each decision
3. Show recovery paths from errors
4. Include conditional branches (MFA, permissions)
5. Document edge cases separately if complex

---

## Wireframes

Low-fidelity visual representations of interface layouts.

### Fidelity Levels

#### Sketches
- Quick paper drawings
- 2-5 minutes per screen
- Disposable ideation
- No pixel precision

#### Low-Fi Wireframes
- Basic shapes only
- Grayscale (no colors)
- Placeholder text ("Lorem ipsum" or actual copy)
- No styling details

#### Mid-Fi Wireframes
- More layout detail
- Interaction annotations
- Content hierarchy visible
- Still grayscale

#### High-Fi Wireframes
- Near-final layout
- Real content (or realistic)
- Detailed annotations
- May include basic styling

### Annotations

Always document:
- Interaction behaviors
- State changes
- Error handling
- Edge cases
- Accessibility notes

### Tools

- Figma (industry standard)
- Sketch
- Balsamiq (low-fi focused)
- Whimsical (diagramming + wireframes)
- Paper and pen (fastest for ideation)

---

## Prototypes

Interactive simulations for testing design concepts.

### Types by Fidelity

| Type | Fidelity | Use Case | Tools |
|------|----------|----------|-------|
| **Paper** | Lowest | Early testing | Paper, scissors |
| **Clickable** | Low-Mid | Flow validation | Figma, InVision |
| **Interactive** | Mid-High | Interaction testing | ProtoPie, Framer |
| **Code** | Highest | Technical validation | HTML/CSS/JS, React |

### When to Use Each

**Paper Prototypes:**
- First week of design
- Testing information architecture
- Rapid iteration (5+ versions/hour)
- No digital tool learning curve

**Clickable Prototypes:**
- Flow validation
- Stakeholder presentations
- Remote user testing
- Linked static screens

**Interactive Prototypes:**
- Micro-interaction testing
- Complex gestures
- Animation validation
- Near-final user testing

**Code Prototypes:**
- Technical feasibility
- Performance testing
- Developer handoff
- Production integration

---

## Micro-Interactions

Small, single-purpose animations or feedback patterns.

### Dan Saffer's Framework

#### 1. Trigger
What initiates the interaction.

**User Triggers:**
- Click/tap
- Hover
- Swipe
- Long press
- Keyboard input
- Voice command

**System Triggers:**
- Notification
- Timer/scheduled event
- Data change
- Error condition
- Sync complete

#### 2. Rules
What happens during the interaction.

```yaml
example_toggle:
  trigger: user taps switch
  rules:
    - if off: animate to on, save state
    - if on: animate to off, save state
    - if loading: ignore input, show spinner
```

#### 3. Feedback
How the system communicates what's happening.

**Visual:**
- Color change
- Shape transformation
- Progress indication
- Animation

**Auditory:**
- Click/tap sounds
- Success/error tones
- Notification sounds

**Haptic:**
- Light tap
- Strong vibration
- Patterns (success vs error)

#### 4. Loops & Modes
What happens over time or in different contexts.

**Loops:**
- Repeating animations (loading spinner)
- Progressive changes (notifications getting more urgent)
- Adaptive behavior (learning user preferences)

**Modes:**
- First-time user vs returning
- Day mode vs night mode
- Online vs offline

### Common Micro-Interactions

| Pattern | Trigger | Feedback |
|---------|---------|----------|
| Button press | Click | Scale down, color change |
| Form validation | Input blur | Border color, error text |
| Pull-to-refresh | Drag down | Spinner, content update |
| Toggle switch | Tap | Slide animation, state change |
| Like/favorite | Tap | Heart animation, count update |
| Loading | Action start | Spinner, skeleton screen |

### Timing Guidelines

- **Instant feedback:** < 100ms
- **Micro-animations:** 100-300ms
- **Transitions:** 200-500ms
- **Complex sequences:** Max 700ms

---

## State Diagrams

Visual representations of all possible UI states and transitions.

### Common UI States

| State | Description | Visual Treatment |
|-------|-------------|------------------|
| **Default/Idle** | Resting state | Normal appearance |
| **Hover** | Mouse over (desktop) | Subtle highlight |
| **Focus** | Keyboard focus | Visible outline |
| **Active/Pressed** | During interaction | Pressed appearance |
| **Loading** | Async operation | Spinner, disabled |
| **Success** | Operation complete | Green, checkmark |
| **Error** | Operation failed | Red, error icon |
| **Disabled** | Not available | Grayed out, no pointer |

### State Machine Notation

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Hover: mouseenter
    Hover --> Idle: mouseleave
    Hover --> Active: click
    Active --> Loading: async
    Loading --> Success: resolve
    Loading --> Error: reject
```

### Form Field States

```yaml
states:
  - empty: No value, no interaction
  - focused: User is editing
  - filled: Has value, valid
  - invalid: Has value, failed validation
  - disabled: Cannot be edited
  - readonly: Can view, cannot edit

transitions:
  empty -> focused: click/tab
  focused -> filled: valid input + blur
  focused -> invalid: invalid input + blur
  invalid -> focused: click/tab
  any -> disabled: programmatic
```

### Component State Coverage

For every interactive component, document:

1. All possible states
2. Transitions between states (trigger + action)
3. Visual treatment per state
4. Accessibility requirements per state

---

## Mockups

High-fidelity static representations of final design.

### Characteristics

- Full visual design (colors, typography)
- Real or realistic content
- Pixel-perfect layouts
- Static (non-interactive)
- Used for design review and handoff

### When to Use

- Stakeholder sign-off
- Developer handoff
- Marketing materials
- Documentation

### vs Wireframes

| Aspect | Wireframe | Mockup |
|--------|-----------|--------|
| Fidelity | Low-Mid | High |
| Colors | Grayscale | Full color |
| Content | Placeholder | Real/realistic |
| Purpose | Structure | Final design |
| Speed | Fast | Slow |

---

## Design Specifications

Documentation for developer handoff.

### Include

- Component dimensions (px, rem)
- Spacing (padding, margins)
- Colors (hex, rgba)
- Typography (font, size, weight, line-height)
- States and transitions
- Interaction behaviors
- Responsive breakpoints
- Animation parameters

### Handoff Tools

- Figma Dev Mode
- Zeplin
- Avocode
- Storybook (with design tokens)

---

## Journey Maps

End-to-end visualization of user experience.

### Components

- **Phases** - Major stages of experience
- **Actions** - What user does
- **Thoughts** - What user thinks
- **Emotions** - How user feels
- **Touchpoints** - Where interaction happens
- **Pain Points** - Friction areas
- **Opportunities** - Improvement areas

### vs User Flows

| Aspect | User Flow | Journey Map |
|--------|-----------|-------------|
| Focus | Task completion | Emotional experience |
| Scope | Single feature | End-to-end journey |
| Detail | Screen-level | Phase-level |
| Emotion | Not included | Central element |

---

## Sources

- Dan Saffer: "Microinteractions" (O'Reilly)
- Kim Goodwin: "Designing for the Digital Age" (Wiley)
- Figma Documentation
- Nielsen Norman Group: Wireframing, Prototyping articles
