# Typography Reference

Deep reference for type scales, variable fonts, fluid typography, and web font best practices.

---

## Type Scale Ratios

Mathematical progressions for consistent sizing.

| Ratio | Name | Multiplier | Character |
|-------|------|------------|-----------|
| 1.067 | Minor Second | Subtle | Dense, compressed |
| 1.125 | Major Second | Gentle | Readable, calm |
| 1.200 | Minor Third | Moderate | Balanced |
| 1.250 | Major Third | Common | Versatile |
| 1.333 | Perfect Fourth | Strong | Clear hierarchy |
| 1.414 | Augmented Fourth | Bold | Dramatic |
| 1.500 | Perfect Fifth | Striking | High impact |
| 1.618 | Golden Ratio | Classical | Elegant |

### Perfect Fourth Scale (1.333) - Recommended

Base: 16px

| Step | Calc | Result | Token | Use |
|------|------|--------|-------|-----|
| -2 | 16 / 1.333^2 | 9px | `text-2xs` | Micro labels |
| -1 | 16 / 1.333 | 12px | `text-xs` | Captions |
| 0 | 16 | 16px | `text-base` | Body |
| 1 | 16 * 1.333 | 21px | `text-lg` | Lead |
| 2 | 16 * 1.333^2 | 28px | `text-xl` | H4 |
| 3 | 16 * 1.333^3 | 38px | `text-2xl` | H3 |
| 4 | 16 * 1.333^4 | 50px | `text-3xl` | H2 |
| 5 | 16 * 1.333^5 | 67px | `text-4xl` | H1 |

### Major Third Scale (1.250) - Compact

For dense interfaces with more levels needed.

| Step | Result | Use |
|------|--------|-----|
| -1 | 13px | Captions |
| 0 | 16px | Body |
| 1 | 20px | Lead |
| 2 | 25px | H4 |
| 3 | 31px | H3 |
| 4 | 39px | H2 |
| 5 | 49px | H1 |

---

## Type Style Definitions

### Heading Styles

```css
/* H1 - Page Title */
.heading-1 {
  font-size: 50px;      /* text-3xl */
  line-height: 1.1;     /* Tight for display */
  font-weight: 700;     /* Bold */
  letter-spacing: -0.02em; /* Slight tightening */
}

/* H2 - Section Title */
.heading-2 {
  font-size: 38px;      /* text-2xl */
  line-height: 1.2;
  font-weight: 600;     /* Semibold */
  letter-spacing: -0.01em;
}

/* H3 - Subsection */
.heading-3 {
  font-size: 28px;      /* text-xl */
  line-height: 1.3;
  font-weight: 600;
}

/* H4 - Card Title */
.heading-4 {
  font-size: 21px;      /* text-lg */
  line-height: 1.4;
  font-weight: 600;
}
```

### Body Styles

```css
/* Body Large - Lead paragraphs */
.body-lg {
  font-size: 18px;
  line-height: 1.6;
  font-weight: 400;
}

/* Body - Default text */
.body {
  font-size: 16px;      /* text-base */
  line-height: 1.5;     /* Optimal readability */
  font-weight: 400;
}

/* Body Small - Secondary text */
.body-sm {
  font-size: 14px;
  line-height: 1.5;
  font-weight: 400;
}
```

### Supporting Styles

```css
/* Caption - Labels, hints */
.caption {
  font-size: 12px;
  line-height: 1.4;
  font-weight: 400;
  color: var(--text-secondary);
}

/* Overline - Category labels */
.overline {
  font-size: 10px;
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

/* Code - Inline code */
.code {
  font-family: var(--font-mono);
  font-size: 14px;
  line-height: 1.5;
  background: var(--surface);
  padding: 0.1em 0.3em;
  border-radius: 4px;
}
```

---

## Line Height Guidelines

| Context | Line Height | When to Use |
|---------|-------------|-------------|
| 1.0-1.1 | Ultra tight | Display type, logos |
| 1.2-1.3 | Tight | Headings, short text |
| 1.4-1.5 | Normal | Body text, paragraphs |
| 1.6-1.8 | Relaxed | Long-form reading |
| 2.0+ | Loose | Special emphasis |

**Rule:** Smaller text needs more line height. Larger text needs less.

---

## Measure (Line Length)

Optimal characters per line for readability.

| Context | Characters | CSS |
|---------|------------|-----|
| Minimum | 45 | `max-width: 45ch` |
| Optimal | 66 | `max-width: 66ch` |
| Maximum | 75 | `max-width: 75ch` |

```css
.prose {
  max-width: 66ch;
  margin-inline: auto;
}
```

---

## Variable Fonts

Single font file with adjustable axes.

### Standard Axes

| Axis | Tag | Range | Purpose |
|------|-----|-------|---------|
| Weight | `wght` | 100-900 | Thin to Black |
| Width | `wdth` | 75-125 | Condensed to Extended |
| Slant | `slnt` | -12-0 | Upright to Oblique |
| Italic | `ital` | 0-1 | Roman to Italic |
| Optical Size | `opsz` | 8-144 | Text to Display |

### CSS Usage

```css
/* Variable font declaration */
@font-face {
  font-family: 'Inter';
  src: url('Inter-VariableFont.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}

/* Using variable axes */
.heading {
  font-family: 'Inter';
  font-weight: 700;
  font-variation-settings:
    'wght' 700,
    'opsz' 32;  /* Optical size for display */
}

/* Responsive weight */
.adaptive-heading {
  font-weight: clamp(400, 300 + 10vw, 700);
}
```

### Performance Benefits

| Approach | Files | Size |
|----------|-------|------|
| Static (4 weights) | 4 | 400-800KB |
| Variable (1 file) | 1 | 100-200KB |

**Savings:** 50-75% file size reduction

### Recommended Variable Fonts

| Font | Axes | Use Case |
|------|------|----------|
| Inter | wght, slnt | UI, body text |
| Roboto Flex | wght, wdth, opsz | Versatile |
| Source Sans 3 | wght, ital | Clean UI |
| IBM Plex Sans | wght, ital | Enterprise |
| JetBrains Mono | wght | Code |

---

## Fluid Typography

Viewport-responsive sizing using CSS `clamp()`.

### Basic Formula

```css
/* clamp(minimum, preferred, maximum) */
font-size: clamp(1rem, 0.5rem + 2vw, 2rem);
```

### Fluid Type Scale

```css
:root {
  /* Fluid scale - 16px to 24px base */
  --text-xs:   clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem);
  --text-sm:   clamp(0.875rem, 0.8rem + 0.375vw, 1rem);
  --text-base: clamp(1rem, 0.9rem + 0.5vw, 1.25rem);
  --text-lg:   clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem);
  --text-xl:   clamp(1.5rem, 1.25rem + 1.25vw, 2rem);
  --text-2xl:  clamp(2rem, 1.5rem + 2.5vw, 3rem);
  --text-3xl:  clamp(2.5rem, 1.75rem + 3.75vw, 4rem);
  --text-4xl:  clamp(3rem, 2rem + 5vw, 5rem);
}
```

### Calculation Guide

For a font that scales from `min` at viewport `minVW` to `max` at `maxVW`:

```
preferredSize = min + (max - min) * ((100vw - minVW) / (maxVW - minVW))
```

Simplified tool: https://utopia.fyi/type/calculator/

### Complete Fluid System

```css
:root {
  /* Fluid spacing too */
  --space-sm: clamp(0.5rem, 0.4rem + 0.5vw, 0.75rem);
  --space-md: clamp(1rem, 0.8rem + 1vw, 1.5rem);
  --space-lg: clamp(1.5rem, 1rem + 2.5vw, 3rem);
  --space-xl: clamp(2rem, 1.5rem + 2.5vw, 4rem);
}

/* Usage */
.section {
  padding: var(--space-lg);
}

.section-title {
  font-size: var(--text-2xl);
  margin-bottom: var(--space-md);
}
```

---

## Font Loading Strategy

### Critical Path

```html
<!-- Preload critical font -->
<link rel="preload" href="/fonts/Inter-Variable.woff2"
      as="font" type="font/woff2" crossorigin>
```

### Font Display Values

| Value | Behavior | Use Case |
|-------|----------|----------|
| `swap` | Show fallback, swap when ready | Body text |
| `optional` | Skip if slow | Non-critical |
| `fallback` | Brief block, then fallback | Balanced |
| `block` | Block rendering | Icons |

### System Font Stack Fallback

```css
:root {
  --font-sans: 'Inter', ui-sans-serif, system-ui, -apple-system,
               BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue',
               Arial, sans-serif;

  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular,
               Menlo, Monaco, Consolas, 'Liberation Mono',
               'Courier New', monospace;
}
```

### Subset Fonts for Performance

Include only needed characters:

```css
@font-face {
  font-family: 'Inter';
  src: url('Inter-subset.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153; /* Latin */
}
```

---

## Font Pairing Guidelines

### Principles

1. **Contrast** - Pair different styles (serif + sans-serif)
2. **Similarity** - Similar x-height and proportions
3. **Hierarchy** - Clear distinction between heading and body

### Safe Pairings

| Heading | Body | Character |
|---------|------|-----------|
| Playfair Display | Source Sans | Elegant editorial |
| Inter | Inter | Modern UI (weight contrast) |
| Roboto Slab | Roboto | Technical, readable |
| Poppins | Open Sans | Friendly, accessible |
| Space Grotesk | IBM Plex Sans | Tech-forward |

### Monospace for Code

| Font | Character |
|------|-----------|
| JetBrains Mono | Developer-focused, ligatures |
| Fira Code | Popular, extensive ligatures |
| Source Code Pro | Adobe, clean |
| IBM Plex Mono | Enterprise, accessible |
| Cascadia Code | Microsoft, Windows Terminal |

---

## Accessibility Checklist

- [ ] Base font size at least 16px
- [ ] Line height at least 1.5 for body text
- [ ] Measure (line length) under 80 characters
- [ ] Sufficient color contrast for text
- [ ] Text can scale to 200% without loss of functionality
- [ ] No critical information conveyed by text style alone
- [ ] Variable fonts gracefully degrade to system fonts
- [ ] Font loading doesn't cause layout shift (FOUT/FOIT handled)

---

## Tools

- Type Scale Calculator: https://typescale.com/
- Fluid Type Generator: https://utopia.fyi/type/calculator/
- Variable Fonts: https://v-fonts.com/
- Google Fonts: https://fonts.google.com/
- Fontshare: https://www.fontshare.com/
- Wakamai Fondue (font inspector): https://wakamaifondue.com/
