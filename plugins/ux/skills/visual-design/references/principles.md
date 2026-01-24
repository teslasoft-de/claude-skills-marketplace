# Design Principles Reference

Deep reference for Gestalt principles, visual hierarchy, and consistency patterns.

---

## Gestalt Principles

Humans perceive visual elements as unified wholes rather than individual parts.

### Proximity

**Principle:** Objects near each other are perceived as related.

**Application:**
- Group related form fields together
- Separate unrelated sections with whitespace
- Navigation items in the same area are a "menu"

**Example:**
```
┌─────────────────────────────────┐
│ First Name: [___________]       │
│ Last Name:  [___________]       │  <- Related (Name)
│                                 │
│ Email:      [___________]       │  <- Separate group (Contact)
│ Phone:      [___________]       │
└─────────────────────────────────┘
```

**Spacing guideline:** Related items = 8-16px gap; unrelated = 24-48px gap.

### Similarity

**Principle:** Similar elements are perceived as belonging together.

**Application:**
- Consistent button styles for same action types
- Same text style for list items
- Icons from the same family

**Example:**
```
[Primary Action]  [Primary Action]  <- Same = related actions
[Secondary]  [Secondary]           <- Same = related actions
```

**Traits that create similarity:** Color, size, shape, orientation, texture.

### Continuity

**Principle:** Eye follows smooth paths and continuous lines.

**Application:**
- Progress indicators
- Navigation breadcrumbs
- Timeline components
- Aligned elements

**Example:**
```
Step 1 ──────● Step 2 ──────○ Step 3 ──────○ Step 4
  ✓           (current)      (pending)      (pending)
```

**Guideline:** Don't break visual lines; maintain alignment across components.

### Closure

**Principle:** Mind completes incomplete shapes.

**Application:**
- Simplified icons and logos
- Loading indicators
- Card edges bleeding off screen

**Example:**
```
╭───────────────╮
│  Card that    │
│  extends      │
│  beyond the   │    <- Brain assumes card continues
│  visible      │
                     <- Edge cut off
```

**Caution:** Requires enough visual information to imply the complete shape.

### Figure-Ground

**Principle:** We distinguish foreground from background.

**Application:**
- Modal overlays with dimmed backgrounds
- Card shadows creating depth
- Focus states highlighting active elements

**Example:**
```
┌────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ░░░░┌─────────────────┐░░░░░░░░░░░ │
│ ░░░░│   Modal Dialog  │░░░░░░░░░░░ │  <- Modal (figure) on dimmed (ground)
│ ░░░░│   [Confirm]     │░░░░░░░░░░░ │
│ ░░░░└─────────────────┘░░░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
└────────────────────────────────────┘
```

**Implementation:** Use shadows, overlays, contrast to separate layers.

### Common Region

**Principle:** Elements in the same bounded area are perceived as grouped.

**Application:**
- Cards containing related content
- Sections with borders or backgrounds
- Sidebar panels

**Example:**
```
┌─────────────────────┐  ┌─────────────────────┐
│ ┌─────┐             │  │ ┌─────┐             │
│ │ IMG │ Product A   │  │ │ IMG │ Product B   │
│ └─────┘             │  │ └─────┘             │
│ $29.99  [Add]       │  │ $39.99  [Add]       │
└─────────────────────┘  └─────────────────────┘
```

**Implementation:** Cards, panels, containers, background changes.

### Common Fate

**Principle:** Elements moving in the same direction are perceived as related.

**Application:**
- Drag-and-drop multi-select
- Carousel items
- Synchronized animations

**Guideline:** Animate related elements together with consistent timing.

---

## Visual Hierarchy

### Size & Scale

**Principle:** Larger elements are perceived as more important.

**Application:**
```
# Page Title (32-48px)

## Section Header (24-32px)

### Subsection (18-24px)

Body text at 16px for reading.

Caption text at 12-14px for secondary info.
```

**Ratio guidance:** Maintain consistent ratio between levels (1.2-1.5x).

### Weight

**Principle:** Bolder text draws attention before lighter text.

**Application:**
```
Bold 700: Primary labels, CTAs
Semibold 600: Section headers, emphasis
Medium 500: Subheadings, important text
Regular 400: Body text, descriptions
Light 300: Secondary, de-emphasized
```

**Contrast guideline:** At least 200 weight difference for clear hierarchy.

### Color & Contrast

**Principle:** High-saturation and high-contrast colors attract the eye.

**Application:**
```
┌────────────────────────────────┐
│  [Save Changes]  <- Primary    │  High contrast, brand color
│                                │
│  [Cancel]        <- Secondary  │  Low contrast, neutral
└────────────────────────────────┘
```

**Order of attention:**
1. Bright/saturated colors
2. High contrast elements
3. Colored elements
4. Neutral elements

### Position

**Principle:** Top-left (in LTR languages) is scanned first.

**Patterns:**

**F-Pattern** (text-heavy pages):
```
────────────────────
────────────────
────────────
────────
```

**Z-Pattern** (sparse, marketing pages):
```
→ → → → → → → → → ↘
                   ↓
↙ ← ← ← ← ← ← ← ←
↓
→ → → → → → → → → →
```

**Placement guidance:**
- Critical info: Top-left quadrant
- Primary CTA: End of natural reading path
- Secondary actions: Lower prominence positions

### Density & Isolation

**Principle:** Isolated elements stand out from dense areas.

**Application:**
```
┌────────────────────────────────────────┐
│ Nav | Nav | Nav | Nav        [Button]  │
└────────────────────────────────────────┘
```
The isolated button draws attention.

**Whitespace is a feature:** Don't fill every pixel.

### Depth & Elevation

**Principle:** Shadows and layering create perceived importance.

**Elevation scale:**
```
Level 0: Flat, inline (inputs, text)
Level 1: Slight raise (cards, containers)
Level 2: Moderate elevation (dropdowns, popovers)
Level 3: High elevation (modals, dialogs)
Level 4: Maximum (toast notifications)
```

**Shadow progression:**
```css
--shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
--shadow-md: 0 4px 6px rgba(0,0,0,0.1);
--shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
--shadow-xl: 0 20px 25px rgba(0,0,0,0.15);
```

---

## Consistency Principles

### Internal Consistency

**Definition:** Same patterns within the same product.

**Rules:**
- Same action = same color (e.g., all delete buttons are red)
- Same component = same behavior (e.g., all modals close with X)
- Same terminology (don't mix "Save" and "Submit")

**Audit checklist:**
- [ ] All primary buttons same style
- [ ] All form fields same height/styling
- [ ] All icons from same family
- [ ] All spacing follows same scale

### External Consistency

**Definition:** Alignment with platform conventions.

**Platform expectations:**
| Platform | Convention |
|----------|------------|
| iOS | Back in top-left, swipe to go back |
| Android | Navigation drawer, FAB |
| Windows | Menu bar, minimize/maximize/close |
| Web | Underlined links, form patterns |

**When to break:** Only with clear user benefit and gradual introduction.

### Temporal Consistency

**Definition:** Consistent behavior over time and versions.

**Guidelines:**
- Don't move primary actions between updates
- Maintain keyboard shortcuts
- Preserve user mental models
- Deprecate gradually with warnings

### Semantic Consistency

**Definition:** Same visual treatment for same meaning.

**Color meanings:**
```
Red     = Error, danger, delete, negative
Green   = Success, positive, confirm
Yellow  = Warning, caution, attention
Blue    = Info, primary action, links
Gray    = Disabled, secondary, neutral
```

**Icon meanings:**
```
Trash   = Delete
Pencil  = Edit
Plus    = Add/Create
X       = Close/Cancel
Check   = Confirm/Done
```

**Rule:** Once established, never repurpose a semantic signal.

---

## Design Affordances

### Visual Affordances

**Definition:** Visual cues that suggest how to interact.

| Element | Affordance | Visual Cue |
|---------|------------|------------|
| Button | Clickable | Raised, colored, cursor: pointer |
| Link | Clickable | Underline, blue color |
| Input | Editable | Border, placeholder text |
| Slider | Draggable | Track, thumb, horizontal line |
| Checkbox | Toggleable | Square box, checkmark state |

### Signifiers

**Definition:** Explicit signals that communicate purpose.

**Examples:**
- Labels on buttons ("Submit", "Cancel")
- Icons with text ("+ Add Item")
- Placeholder text in inputs
- Tooltips on hover

**Guideline:** When in doubt, add a label.

### Feedback Affordances

**Definition:** Responses that confirm user actions.

| Action | Feedback |
|--------|----------|
| Hover | Color change, cursor change |
| Click | Button depression, ripple |
| Submit | Loading state, success message |
| Error | Red border, error message |
| Focus | Ring, outline, highlight |

**Timing:**
- Immediate: Hover, click, focus (< 100ms)
- Short: Transitions, loading (100-300ms)
- Long: Form submission, save (show progress)

---

## Information Hierarchy in Forms

### Required vs Optional

```
┌────────────────────────────────┐
│ Name *                         │
│ [_____________________________]│
│                                │
│ Email *                        │
│ [_____________________________]│
│                                │
│ Phone (optional)               │
│ [_____________________________]│
└────────────────────────────────┘
```

**Pattern options:**
1. Mark required with asterisk (*)
2. Mark optional explicitly ("optional")
3. Show only required, reveal optional on request

### Error States

```
┌────────────────────────────────┐
│ Email *                        │
│ [invalid-email_______________] │
│ ⚠ Please enter a valid email   │
└────────────────────────────────┘
```

**Guidelines:**
- Red border on invalid field
- Error message below field
- Specific, actionable message
- Don't clear user input on error

### Grouping Related Fields

```
┌────────────────────────────────┐
│ SHIPPING ADDRESS               │
│ ┌────────────────────────────┐ │
│ │ Street                     │ │
│ │ [________________________] │ │
│ │                            │ │
│ │ City            State  Zip │ │
│ │ [__________] [____] [____] │ │
│ └────────────────────────────┘ │
│                                │
│ BILLING ADDRESS                │
│ ☐ Same as shipping             │
└────────────────────────────────┘
```

**Grouping signals:** Common region, labels, horizontal rules.

---

## Responsive Hierarchy Adaptation

### Desktop to Mobile

| Desktop | Mobile |
|---------|--------|
| Horizontal nav | Hamburger menu |
| Multi-column | Single column |
| Hover states | Touch feedback |
| Sidebars | Collapsible panels |
| Large type scale | Compressed scale |

### Priority Shifting

```
Desktop:          Mobile:
┌─────┬─────┐     ┌───────┐
│  A  │  B  │     │   A   │  <- Primary stays prominent
├─────┴─────┤     ├───────┤
│     C     │     │   C   │  <- Secondary moves below
└───────────┘     ├───────┤
                  │   B   │  <- Tertiary at bottom
                  └───────┘
```

**Mobile-first approach:** Design for constrained space, then expand.

---

## Anti-Patterns to Avoid

### Hierarchy Problems

| Problem | Issue | Fix |
|---------|-------|-----|
| Everything bold | No hierarchy | Use one bold level |
| Too many colors | Visual noise | Limit to 3-5 colors |
| Competing CTAs | User confusion | One primary action |
| Inconsistent spacing | Chaotic feel | Follow spacing scale |

### Consistency Breaks

| Problem | Issue | Fix |
|---------|-------|-----|
| Mixed icon styles | Unprofessional | Use one icon family |
| Inconsistent buttons | Brand damage | Standardize styles |
| Different error patterns | User confusion | Unified error handling |
| Varying terminology | Cognitive load | Create copy guidelines |

### Accessibility Failures

| Problem | Issue | Fix |
|---------|-------|-----|
| Color only feedback | Excludes colorblind | Add icons/text |
| Low contrast | Hard to read | Meet WCAG ratios |
| Tiny targets | Hard to tap | Minimum 44x44px |
| Missing focus states | Keyboard inaccessible | Add visible focus |

---

## Quick Reference: Hierarchy Checklist

- [ ] One clear focal point per view
- [ ] Type scale has at least 3 clear levels
- [ ] Primary action is most prominent
- [ ] Related items are visually grouped
- [ ] Sufficient whitespace between groups
- [ ] Consistent colors for consistent meanings
- [ ] Interactive elements have clear affordances
- [ ] Feedback for all user actions
- [ ] Works without color (patterns, labels)
- [ ] Responsive adaptation maintains priorities
