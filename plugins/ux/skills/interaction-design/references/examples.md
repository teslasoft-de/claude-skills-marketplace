# IxD Examples Reference

Worked examples of user flows, state machines, and interaction patterns.

---

## User Flow Examples

### E-Commerce Checkout Flow

```mermaid
flowchart TD
    CART([View Cart]) --> REVIEW{Items OK?}

    REVIEW -->|No| EDIT[Edit Cart]
    EDIT --> CART
    REVIEW -->|Yes| CHECKOUT[Checkout]

    CHECKOUT --> AUTH{Logged In?}
    AUTH -->|No| LOGIN[Login/Register]
    LOGIN --> SHIPPING
    AUTH -->|Yes| SHIPPING

    SHIPPING[Shipping Info] --> ADDR{Saved Address?}
    ADDR -->|Yes| SELECT[Select Address]
    ADDR -->|No| NEW[Enter Address]
    SELECT --> PAYMENT
    NEW --> VALIDATE{Valid?}
    VALIDATE -->|No| NEW
    VALIDATE -->|Yes| PAYMENT

    PAYMENT[Payment Method] --> PAY{Payment Valid?}
    PAY -->|No| RETRY[Update Payment]
    RETRY --> PAYMENT
    PAY -->|Yes| CONFIRM[Order Confirmation]

    CONFIRM --> SUCCESS([Order Complete])
```

### Onboarding Flow with Progressive Disclosure

```mermaid
flowchart TD
    START([App First Launch]) --> WELCOME[Welcome Screen]
    WELCOME --> SIGNIN{Sign In Method}

    SIGNIN -->|Email| EMAIL[Email + Password]
    SIGNIN -->|Social| SOCIAL[OAuth Provider]
    SIGNIN -->|Skip| GUEST[Guest Mode]

    EMAIL --> VERIFY[Email Verification]
    SOCIAL --> PROFILE
    GUEST --> PROFILE
    VERIFY --> PROFILE

    PROFILE[Profile Setup] --> AVATAR{Add Photo?}
    AVATAR -->|Yes| PHOTO[Upload Photo]
    AVATAR -->|Skip| PREFS
    PHOTO --> PREFS

    PREFS[Preferences] --> NOTIF{Notifications?}
    NOTIF -->|Enable| PERMS[Request Permission]
    NOTIF -->|Skip| TUTORIAL
    PERMS --> TUTORIAL

    TUTORIAL[Feature Tutorial] --> MODE{Tutorial Type}
    MODE -->|Full| FULL[Step-by-Step]
    MODE -->|Quick| QUICK[Highlights Only]
    MODE -->|Skip| HOME

    FULL --> HOME([Home Screen])
    QUICK --> HOME
```

### Password Reset Flow

```mermaid
flowchart TD
    LOGIN([Login Screen]) --> FORGOT[Forgot Password]
    FORGOT --> EMAIL[Enter Email]

    EMAIL --> CHECK{Email Exists?}
    CHECK -->|No| NOTFOUND[Account Not Found]
    NOTFOUND --> EMAIL
    CHECK -->|Yes| SEND[Send Reset Email]

    SEND --> CONFIRM[Check Email Message]
    CONFIRM --> WAIT{User Action}

    WAIT -->|Opens Link| RESET[Reset Password Form]
    WAIT -->|Resend| SEND

    RESET --> VALIDATE{Password Valid?}
    VALIDATE -->|No| ERROR[Show Requirements]
    ERROR --> RESET
    VALIDATE -->|Yes| MATCH{Passwords Match?}

    MATCH -->|No| MISMATCH[Mismatch Error]
    MISMATCH --> RESET
    MATCH -->|Yes| SUCCESS[Password Updated]

    SUCCESS --> LOGIN2([Login with New Password])
```

---

## State Machine Examples

### Form Field States

```mermaid
stateDiagram-v2
    [*] --> Empty

    Empty --> Focused: click/tab
    Focused --> Empty: blur (no input)

    Focused --> Validating: input + blur
    Validating --> Valid: passes validation
    Validating --> Invalid: fails validation

    Valid --> Focused: click/tab
    Invalid --> Focused: click/tab

    Empty --> Disabled: setDisabled(true)
    Focused --> Disabled: setDisabled(true)
    Valid --> Disabled: setDisabled(true)
    Invalid --> Disabled: setDisabled(true)
    Disabled --> Empty: setDisabled(false)

    note right of Focused
        Show cursor
        Active border
    end note

    note right of Valid
        Green border
        Checkmark icon
    end note

    note right of Invalid
        Red border
        Error message
    end note
```

### Modal Dialog States

```mermaid
stateDiagram-v2
    [*] --> Closed

    Closed --> Opening: trigger action
    Opening --> Open: animation complete

    Open --> Closing: close action
    Closing --> Closed: animation complete

    Open --> Loading: async action
    Loading --> Open: action complete
    Loading --> Error: action failed

    Error --> Open: dismiss error
    Error --> Closing: close anyway

    note right of Opening
        Backdrop fade in
        Content slide/scale
    end note

    note right of Closing
        Content fade out
        Backdrop fade out
    end note
```

### Dropdown Menu States

```mermaid
stateDiagram-v2
    [*] --> Collapsed

    Collapsed --> Expanding: click trigger
    Expanding --> Expanded: animation done

    Expanded --> Collapsed: click outside
    Expanded --> Collapsed: select item
    Expanded --> Collapsed: escape key

    Expanded --> Hovering: hover item
    Hovering --> Expanded: leave item
    Hovering --> Collapsed: click item

    Collapsed --> Disabled: setDisabled(true)
    Disabled --> Collapsed: setDisabled(false)

    note right of Expanded
        Focus first item
        Trap keyboard focus
    end note
```

### File Upload States

```mermaid
stateDiagram-v2
    [*] --> Empty

    Empty --> Selecting: click upload
    Selecting --> Empty: cancel
    Selecting --> Selected: file chosen

    Empty --> DragOver: file dragged in
    DragOver --> Empty: drag leave
    DragOver --> Selected: drop file

    Selected --> Uploading: start upload
    Uploading --> Progress: upload started
    Progress --> Complete: 100%
    Progress --> Error: upload failed

    Complete --> Empty: remove file
    Error --> Uploading: retry
    Error --> Empty: remove

    Uploading --> Cancelled: cancel upload
    Cancelled --> Empty: reset

    note right of DragOver
        Highlight drop zone
        Show drop indicator
    end note

    note right of Progress
        Show percentage
        Show progress bar
    end note
```

---

## Micro-Interaction Examples

### Like/Heart Animation

```yaml
name: Like Button
trigger:
  type: user
  action: tap on heart icon

rules:
  - if not_liked:
      animate: scale up to 1.3x, then 1.0x
      change: fill from outline to solid red
      update: increment like count
      state: liked
  - if liked:
      animate: scale down to 0.9x, then 1.0x
      change: fill from solid to outline
      update: decrement like count
      state: not_liked

feedback:
  visual:
    - heart color change (outline <-> filled red)
    - scale bounce animation
    - count number update
    - particle burst on like
  haptic:
    - light tap on like
    - none on unlike
  timing:
    - color change: 150ms
    - scale bounce: 300ms
    - particles: 400ms

loops:
  - none (instant state change)
modes:
  - disabled: during API call, show pending state
```

### Pull-to-Refresh

```yaml
name: Pull to Refresh
trigger:
  type: user
  action: drag down from list top

rules:
  - phase: pulling
      threshold: 60px
      action: show indicator, scale with drag
  - phase: triggered
      condition: release past threshold
      action: lock indicator, start refresh
  - phase: refreshing
      action: spinner animation
      wait: API response
  - phase: complete
      action: hide indicator, show new content

feedback:
  visual:
    - circular indicator appears
    - indicator fills as pulled
    - spinner rotates during load
    - content slides down with new items
  haptic:
    - light tap at threshold
    - vibration on refresh complete
  timing:
    - indicator appear: 100ms
    - spinner rotation: continuous
    - hide on complete: 200ms

loops:
  - spinner loops until data loads
modes:
  - offline: show error, allow retry
```

### Toggle Switch

```yaml
name: Toggle Switch
trigger:
  type: user
  action: tap or drag switch

rules:
  - if off and tap:
      animate: thumb slides right
      change: track color to active
      state: on
  - if on and tap:
      animate: thumb slides left
      change: track color to inactive
      state: off
  - if dragging:
      follow: thumb follows finger
      snap: to nearest position on release

feedback:
  visual:
    - thumb position change
    - track color change
    - optional icon change in thumb
  haptic:
    - light tap on state change
  timing:
    - slide animation: 200ms
    - color transition: 200ms

accessibility:
  - role: switch
  - aria-checked: true/false
  - keyboard: space/enter toggles
```

---

## Transition Examples

### Page-to-Page Navigation

```yaml
name: Screen Transition
type: shared element transition

pattern:
  - identify shared elements (avatar, card, image)
  - calculate start/end positions
  - animate shared elements along path
  - fade out leaving screen
  - fade in entering screen

timing:
  shared_element: 400ms ease-out
  fade: 300ms ease-in-out
  stagger: 50ms between elements

code_example:
  css: |
    .page-enter {
      opacity: 0;
      transform: translateX(20px);
    }
    .page-enter-active {
      opacity: 1;
      transform: translateX(0);
      transition: all 300ms ease-out;
    }
    .page-exit {
      opacity: 1;
    }
    .page-exit-active {
      opacity: 0;
      transition: opacity 200ms ease-in;
    }
```

### Expandable Card

```yaml
name: Card Expansion
trigger: tap on card

animation_sequence:
  1. Card lifts (shadow increases)
  2. Card expands to fill viewport
  3. Content fades in as space available
  4. Close button appears

reverse_sequence:
  1. Content fades out
  2. Card shrinks to original size
  3. Shadow returns to normal
  4. Return to list position

timing:
  expand: 350ms ease-out
  content_fade: 200ms (delayed 150ms)
  collapse: 300ms ease-in

code_example:
  css: |
    .card {
      transition: all 350ms ease-out;
    }
    .card.expanded {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      box-shadow: 0 20px 40px rgba(0,0,0,0.3);
    }
```

---

## Pattern Library Template

Use this structure when documenting interaction patterns:

```yaml
name: [Pattern Name]
category: [navigation|feedback|input|animation|transition]

description: |
  Brief explanation of what this pattern does and when to use it.

trigger:
  type: user|system
  action: [specific trigger action]

states:
  - [state1]: [description]
  - [state2]: [description]

behavior:
  - [rule1]
  - [rule2]

feedback:
  visual: [list visual feedback]
  auditory: [optional sounds]
  haptic: [optional vibration]

timing:
  [element]: [duration] [easing]

accessibility:
  - [requirement1]
  - [requirement2]

examples:
  - [example implementation 1]
  - [example implementation 2]

related_patterns:
  - [related pattern 1]
  - [related pattern 2]
```

---

## Common Flow Patterns

### CRUD Operations

```
Create: Form -> Validate -> Submit -> Success/Error -> List
Read:   List -> Select -> Detail -> Back to List
Update: Detail -> Edit -> Validate -> Submit -> Success/Error -> Detail
Delete: Select -> Confirm -> Delete -> Success/Error -> List
```

### Authentication Patterns

```
Login:    Email/Password -> Validate -> [MFA] -> Session -> Home
OAuth:    Provider -> Authorize -> Callback -> Session -> Home
Register: Form -> Validate -> [Verify Email] -> Session -> Onboarding
Logout:   Confirm -> Clear Session -> Login
```

### Wizard/Multi-Step Patterns

```
Step 1 -> Step 2 -> Step 3 -> Review -> Confirm -> Success
         ^         v
         <- Back <- Skip ->
```

---

## Sources

- Figma Design Systems
- Material Design Components
- Apple Human Interface Guidelines
- Real-world product analysis
