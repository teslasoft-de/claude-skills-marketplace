# IxD Principles Reference

Core principles and laws that govern effective interaction design.

---

## Nielsen's 10 Usability Heuristics

### 1. Visibility of System Status

Keep users informed through appropriate feedback within reasonable time.

**Examples:**
- Progress indicators during uploads
- Loading spinners with time estimates
- Form validation as user types
- Save confirmation messages

**Implementation:**
- Immediate feedback (<100ms) for direct manipulation
- Short delay (100-1000ms) shows processing indicator
- Extended (>1s) requires progress bar

### 2. Match Between System and Real World

Use familiar language, concepts, and conventions from the user's world.

**Examples:**
- Shopping cart metaphor in e-commerce
- Folder/file system in file managers
- Calendar grid for date pickers
- Physical button appearance for clickable elements

**Implementation:**
- Use natural language, not system jargon
- Follow real-world conventions (red = stop/error)
- Present information in logical order

### 3. User Control and Freedom

Provide clear exits and undo functionality.

**Examples:**
- Undo/redo in text editors
- Cancel button in dialogs
- Back button in wizards
- "Exit without saving" option

**Implementation:**
- Every destructive action should be reversible
- Clear escape routes from every state
- Support keyboard shortcuts (Ctrl+Z)

### 4. Consistency and Standards

Follow platform conventions and internal consistency.

**Examples:**
- Standard icons (hamburger menu, close X)
- Platform-specific patterns (iOS vs Android)
- Consistent button placement (primary on right)
- Same terminology throughout

**Implementation:**
- Use established design systems
- Follow platform HIG (Human Interface Guidelines)
- Document and enforce internal patterns

### 5. Error Prevention

Design to prevent errors before they occur.

**Examples:**
- Confirmation dialogs for destructive actions
- Inline validation before form submission
- Disabling invalid options
- Smart defaults based on context

**Implementation:**
- Eliminate error-prone conditions
- Check for errors and present confirmation
- Provide constraints (date pickers vs text input)

### 6. Recognition Rather Than Recall

Make options visible; minimize memory load.

**Examples:**
- Recently used items
- Autocomplete in search
- Visible navigation menu
- Contextual help and tooltips

**Implementation:**
- Show available actions clearly
- Reduce steps requiring memory
- Provide hints and examples

### 7. Flexibility and Efficiency of Use

Support both novice and expert users.

**Examples:**
- Keyboard shortcuts for experts
- Default settings for novices
- Customizable toolbars
- Power user modes

**Implementation:**
- Accelerators invisible to novice users
- Allow personalization
- Multiple paths to same outcome

### 8. Aesthetic and Minimalist Design

Show only relevant information.

**Examples:**
- Clean layouts with whitespace
- Progressive disclosure of details
- Focused single-purpose screens
- Hiding advanced options

**Implementation:**
- Every element must serve a purpose
- Remove decorative clutter
- Prioritize primary actions visually

### 9. Help Users Recognize, Diagnose, and Recover from Errors

Clear error messages with solutions.

**Examples:**
- "Email format invalid. Example: user@example.com"
- Highlighting the specific field with error
- Suggesting corrections
- Providing "Try again" with guidance

**Implementation:**
- Plain language (no error codes)
- Precisely indicate the problem
- Suggest a constructive solution

### 10. Help and Documentation

Provide searchable, task-focused help.

**Examples:**
- Contextual help tooltips
- Searchable knowledge base
- Interactive tutorials
- Keyboard shortcut overlays

**Implementation:**
- Easy to search
- Focused on user's task
- List concrete steps
- Not too large

---

## Fitts's Law

**Definition:** The time to acquire a target is a function of the distance to and size of the target.

### Formula

```
T = a + b * log2(D/W + 1)
```

Where:
- **T** = time to complete movement
- **D** = distance to target
- **W** = width/size of target
- **a, b** = empirical constants

### Design Implications

1. **Make frequently used elements larger**
   - Primary action buttons should be prominent
   - Common menu items need adequate hit areas

2. **Place related elements close together**
   - Group related actions
   - Reduce mouse travel between common actions

3. **Use screen edges and corners**
   - Edge targets have infinite depth
   - Corners are especially easy to hit (two infinite edges)

4. **Reduce distance for common actions**
   - Context menus near cursor
   - Toolbars near content
   - Floating action buttons

### Practical Targets

| Context | Minimum Size |
|---------|--------------|
| Desktop click targets | 44x44 px |
| Touch targets | 48x48 px (WCAG: 24x24 CSS min) |
| Toolbar buttons | 32x32 px minimum |

---

## Hick's Law

**Definition:** The time to make a decision increases logarithmically with the number of choices.

### Formula

```
T = b * log2(n + 1)
```

Where:
- **T** = decision time
- **n** = number of choices
- **b** = empirical constant

### Design Implications

1. **Limit choices when possible**
   - 7+/-2 items in navigation
   - 5 optimal buttons for quick replies
   - Single primary action per screen

2. **Use progressive disclosure**
   - Hide advanced options initially
   - Reveal complexity on demand
   - Nested menus for large option sets

3. **Group related options**
   - Categorical organization
   - Visual separation between groups
   - Semantic grouping

4. **Highlight recommended options**
   - Default selections
   - "Most popular" indicators
   - Visual emphasis on common choice

5. **Break complex decisions into steps**
   - Wizard flows
   - Multi-step forms
   - Decision trees

### Examples

| Choices | Decision Time Increase |
|---------|------------------------|
| 2 | 1.0x (baseline) |
| 4 | 1.6x |
| 8 | 2.0x |
| 16 | 2.3x |

---

## Feedback Loops

**Definition:** The system's response to user actions that confirms input was received and indicates current state.

### Types of Feedback

| Type | Description | Examples |
|------|-------------|----------|
| **Visual** | Color, animation, layout changes | Button color change, progress bar |
| **Auditory** | Sounds and alerts | Click sounds, notification tones |
| **Haptic** | Vibrations and force | Phone vibration, controller rumble |
| **Temporal** | Timing and duration | Immediate vs delayed response |

### Feedback Timing

| Timing | Use Case | Implementation |
|--------|----------|----------------|
| Immediate (<100ms) | Direct manipulation | Hover states, button press |
| Short (100-1000ms) | Processing actions | Spinner, pulse animation |
| Extended (>1s) | Long operations | Progress bar with percentage |

### Micro-Interaction Framework (Dan Saffer)

1. **Trigger** - What initiates the interaction
   - User action (click, swipe)
   - System event (notification, timer)

2. **Rules** - What happens during the interaction
   - State changes
   - Data transformations
   - Conditional logic

3. **Feedback** - How the system communicates
   - Visual confirmation
   - Sound effects
   - Haptic response

4. **Loops & Modes** - What happens over time
   - Repeated patterns
   - Different contexts
   - Learning adaptations

---

## Principle of Least Surprise

Design interactions to behave in ways users expect based on their mental models and prior experience.

### Guidelines

- Match platform conventions
- Use standard affordances
- Follow established patterns
- Test with real users for expectations

---

## Principle of Direct Manipulation

Allow users to interact directly with objects on screen rather than through abstract commands.

### Examples

- Drag-and-drop file management
- Pinch-to-zoom on images
- Drawing with a stylus
- Resizing by dragging corners

---

## Progressive Disclosure

Present only the information and options relevant to the current task, revealing complexity gradually.

### Levels

1. **Primary** - Always visible, most common actions
2. **Secondary** - On-demand, less common actions
3. **Tertiary** - Hidden, advanced/rare actions

### Implementation

- "Show more" links
- Expandable sections
- Tabbed interfaces
- Contextual menus

---

## Motion Design Principles

Motion is communication, not decoration.

### Timing Guidelines

- Micro-interactions: 100-300ms
- Page transitions: 200-500ms
- Complex animations: Max 700ms

### Motion Types

| Type | Purpose | Example |
|------|---------|---------|
| Entrance | Introduction | Fade in, slide up |
| Exit | Removal | Fade out, slide away |
| Emphasis | Attention | Pulse, shake |
| Feedback | Response | Scale, color change |
| Transition | Navigation | Crossfade, shared element |

### Accessibility

- Respect `prefers-reduced-motion`
- Essential animations (loading) can remain
- Provide motion toggle in settings
- No flashing >3 times/second (seizure prevention)

---

## Sources

- Nielsen Norman Group: https://www.nngroup.com/articles/ten-usability-heuristics/
- Laws of UX: https://lawsofux.com/
- Dan Saffer: "Microinteractions" (O'Reilly)
- Apple Human Interface Guidelines
- Material Design 3
