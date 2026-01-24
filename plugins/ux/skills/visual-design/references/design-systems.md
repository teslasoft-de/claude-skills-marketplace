# Design Systems Reference

Deep reference for design tokens, component architecture, and documentation practices.

---

## Design Token Hierarchy

### Tier 1: Primitives

Raw values without semantic meaning.

```json
{
  "$name": "Primitives",
  "color": {
    "blue": {
      "50":  { "$value": "#EFF6FF", "$type": "color" },
      "100": { "$value": "#DBEAFE", "$type": "color" },
      "500": { "$value": "#3B82F6", "$type": "color" },
      "900": { "$value": "#1E3A8A", "$type": "color" }
    },
    "gray": {
      "50":  { "$value": "#F9FAFB", "$type": "color" },
      "900": { "$value": "#111827", "$type": "color" }
    }
  },
  "space": {
    "1": { "$value": "4px", "$type": "dimension" },
    "2": { "$value": "8px", "$type": "dimension" },
    "4": { "$value": "16px", "$type": "dimension" },
    "8": { "$value": "32px", "$type": "dimension" }
  },
  "font": {
    "sans": { "$value": "Inter, system-ui, sans-serif", "$type": "fontFamily" },
    "mono": { "$value": "JetBrains Mono, monospace", "$type": "fontFamily" }
  },
  "radius": {
    "sm": { "$value": "4px", "$type": "dimension" },
    "md": { "$value": "8px", "$type": "dimension" },
    "lg": { "$value": "16px", "$type": "dimension" },
    "full": { "$value": "9999px", "$type": "dimension" }
  }
}
```

### Tier 2: Semantic Tokens

Purpose-driven references to primitives.

```json
{
  "$name": "Semantic",
  "color": {
    "primary": { "$value": "{color.blue.500}", "$type": "color" },
    "primary-hover": { "$value": "{color.blue.600}", "$type": "color" },
    "secondary": { "$value": "{color.gray.500}", "$type": "color" },
    "success": { "$value": "{color.green.500}", "$type": "color" },
    "warning": { "$value": "{color.yellow.500}", "$type": "color" },
    "error": { "$value": "{color.red.500}", "$type": "color" },
    "surface": { "$value": "{color.gray.50}", "$type": "color" },
    "surface-elevated": { "$value": "#FFFFFF", "$type": "color" },
    "text-primary": { "$value": "{color.gray.900}", "$type": "color" },
    "text-secondary": { "$value": "{color.gray.600}", "$type": "color" },
    "text-muted": { "$value": "{color.gray.400}", "$type": "color" }
  },
  "spacing": {
    "gap-xs": { "$value": "{space.1}", "$type": "dimension" },
    "gap-sm": { "$value": "{space.2}", "$type": "dimension" },
    "gap-md": { "$value": "{space.4}", "$type": "dimension" },
    "gap-lg": { "$value": "{space.8}", "$type": "dimension" },
    "padding-sm": { "$value": "{space.2}", "$type": "dimension" },
    "padding-md": { "$value": "{space.4}", "$type": "dimension" },
    "padding-lg": { "$value": "{space.8}", "$type": "dimension" }
  }
}
```

### Tier 3: Component Tokens

Specific to individual components.

```json
{
  "$name": "Components",
  "button": {
    "primary": {
      "bg": { "$value": "{color.primary}", "$type": "color" },
      "bg-hover": { "$value": "{color.primary-hover}", "$type": "color" },
      "text": { "$value": "#FFFFFF", "$type": "color" },
      "padding-x": { "$value": "{spacing.padding-md}", "$type": "dimension" },
      "padding-y": { "$value": "{spacing.padding-sm}", "$type": "dimension" },
      "radius": { "$value": "{radius.md}", "$type": "dimension" },
      "font-weight": { "$value": "600", "$type": "fontWeight" }
    },
    "secondary": {
      "bg": { "$value": "transparent", "$type": "color" },
      "border": { "$value": "{color.gray.300}", "$type": "color" },
      "text": { "$value": "{color.text-primary}", "$type": "color" }
    }
  },
  "input": {
    "bg": { "$value": "{color.surface}", "$type": "color" },
    "border": { "$value": "{color.gray.300}", "$type": "color" },
    "border-focus": { "$value": "{color.primary}", "$type": "color" },
    "text": { "$value": "{color.text-primary}", "$type": "color" },
    "placeholder": { "$value": "{color.text-muted}", "$type": "color" },
    "padding": { "$value": "{spacing.padding-sm} {spacing.padding-md}", "$type": "dimension" },
    "radius": { "$value": "{radius.md}", "$type": "dimension" }
  }
}
```

---

## W3C DTCG Specification (2025.10)

The W3C Design Tokens Community Group released the first stable specification in October 2025.

### File Format

- MIME type: `application/design-tokens+json`
- Extensions: `.tokens` or `.tokens.json`
- Encoding: UTF-8

### Token Structure

```json
{
  "$name": "Optional group name",
  "$description": "Optional description",
  "token-name": {
    "$value": "the-value",
    "$type": "color | dimension | fontFamily | fontWeight | duration | cubicBezier",
    "$description": "Optional token description"
  }
}
```

### Supported Types

| Type | Example |
|------|---------|
| `color` | `#3B82F6`, `oklch(60% 0.15 250)` |
| `dimension` | `16px`, `1.5rem`, `2em` |
| `fontFamily` | `"Inter, sans-serif"` |
| `fontWeight` | `400`, `"bold"` |
| `duration` | `200ms`, `0.3s` |
| `cubicBezier` | `[0.4, 0, 0.2, 1]` |

### Reference Syntax

Use curly braces to reference other tokens:

```json
{
  "color": {
    "primary": { "$value": "{color.blue.500}" }
  }
}
```

---

## Atomic Design Methodology

### Atoms

Smallest, indivisible UI elements.

| Atom | Description | States |
|------|-------------|--------|
| Button | Clickable action element | default, hover, active, disabled, focus |
| Input | Text entry field | default, focus, error, disabled |
| Icon | SVG symbol | default, active |
| Badge | Status indicator | info, success, warning, error |
| Avatar | User/entity image | image, initials, placeholder |
| Label | Text descriptor | default, required |
| Checkbox | Boolean toggle | unchecked, checked, indeterminate, disabled |
| Radio | Single selection | unselected, selected, disabled |

### Molecules

Simple combinations of atoms.

| Molecule | Composition |
|----------|-------------|
| Form Field | Label + Input + Help Text + Error |
| Search Bar | Input + Icon + Button |
| Menu Item | Icon + Label + Badge + Chevron |
| User Chip | Avatar + Name Label + Close Button |
| Card Header | Title + Subtitle + Action Button |
| Pagination | Prev Button + Page Numbers + Next Button |

### Organisms

Complex, distinct sections of UI.

| Organism | Purpose |
|----------|---------|
| Header | Navigation, branding, user actions |
| Sidebar | Secondary navigation, filters |
| Data Table | Tabular data with sorting, pagination |
| Card | Contained content unit |
| Form | Multiple form fields with actions |
| Modal | Overlay dialog |
| Toast | Temporary notification |

### Templates

Page-level structures defining layout.

| Template | Structure |
|----------|-----------|
| Dashboard | Header + Sidebar + Content Grid |
| List Page | Header + Filters + Table + Pagination |
| Detail Page | Header + Hero + Content + Related Items |
| Settings | Header + Navigation Tabs + Form |
| Auth Page | Centered Card + Logo + Form |

---

## Component Documentation Format

For each component, document:

### Anatomy

```
┌────────────────────────────────┐
│  [Icon]  Label Text   [Badge]  │
│                        →       │
└────────────────────────────────┘
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `variant` | `'primary' \| 'secondary'` | `'primary'` | Visual style |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size variant |
| `disabled` | `boolean` | `false` | Disabled state |
| `loading` | `boolean` | `false` | Loading state |

### States

| State | Visual Treatment |
|-------|------------------|
| Default | Base styling |
| Hover | Background lightens, cursor pointer |
| Active | Background darkens, slight scale |
| Focus | 2px ring with offset |
| Disabled | 50% opacity, cursor not-allowed |

### Do's and Don'ts

**Do:**
- Use primary button for main CTA
- Provide clear, action-oriented labels
- Include loading state for async actions

**Don't:**
- Use multiple primary buttons in same view
- Use vague labels like "Click here"
- Disable without explanation

### Accessibility

- Role: `button`
- Keyboard: `Enter` or `Space` to activate
- Focus: Visible focus ring required
- Screen reader: Label must be announced

### Code Example

```tsx
<Button
  variant="primary"
  size="md"
  onClick={handleSubmit}
  loading={isSubmitting}
>
  Submit Form
</Button>
```

---

## Tooling Ecosystem

### Token Management

| Tool | Purpose | DTCG Support |
|------|---------|--------------|
| Style Dictionary v4 | Token transformation | Full |
| Tokens Studio | Figma plugin | Full |
| Terrazzo | CLI for tokens | Full |
| Theo | Salesforce token tool | Partial |

### Design Tools

| Tool | Strengths |
|------|-----------|
| Figma | Industry standard, Variables, Dev Mode |
| Penpot | Open source alternative |
| Sketch | macOS native |

### Documentation

| Tool | Purpose |
|------|---------|
| Storybook | Component explorer |
| Chromatic | Visual regression testing |
| zeroheight | Design system docs |

### AI-Assisted Tools (2026)

| Tool | Capability |
|------|------------|
| Figma MCP | Design system context for LLMs |
| V0 | Natural language to React components |
| Bolt.new | Full-stack prototyping |
| Lovable | MVP generation |

---

## Version Control

### Semantic Versioning for Design Systems

- **MAJOR** (1.0.0): Breaking visual changes, removed tokens
- **MINOR** (0.1.0): New tokens, components, additive changes
- **PATCH** (0.0.1): Bug fixes, documentation updates

### Changelog Format

```markdown
## [1.2.0] - 2026-01-24

### Added
- New `Badge` component with info, success, warning, error variants
- Dark mode support for all semantic tokens

### Changed
- Primary color updated from blue-500 to blue-600 for better contrast

### Deprecated
- `Button` size="xs" - use size="sm" instead

### Removed
- Legacy color tokens (color.brand-*)

### Fixed
- Input focus ring now visible in high contrast mode
```

---

## References

- W3C DTCG Spec: https://www.designtokens.org/
- Atomic Design: https://bradfrost.com/blog/post/atomic-web-design/
- Style Dictionary: https://styledictionary.com/
- Figma Variables: https://help.figma.com/hc/en-us/articles/15339657135383
