# Color Reference

Deep reference for OKLCH color space, accessibility compliance, and systematic color palettes.

---

## OKLCH Color Space

Perceptually uniform color model for modern design systems.

### Why OKLCH over HSL/RGB

| Problem with HSL | OKLCH Solution |
|------------------|----------------|
| Equal L values look different | L = perceived brightness |
| Saturated colors appear brighter | Chroma independent of lightness |
| Gradients have muddy midtones | Smooth perceptual gradients |
| Limited to sRGB gamut | Supports P3 and Rec.2020 |

### OKLCH Components

```
oklch(L C H)
       │ │ │
       │ │ └─ Hue: 0-360 (color wheel position)
       │ └─── Chroma: 0-0.4+ (saturation intensity)
       └───── Lightness: 0%-100% (perceived brightness)
```

### Hue Mapping

| Hue | Color |
|-----|-------|
| 0-30 | Red-Pink |
| 30-60 | Orange |
| 60-110 | Yellow |
| 110-150 | Yellow-Green |
| 150-180 | Green |
| 180-220 | Cyan |
| 220-270 | Blue |
| 270-310 | Purple |
| 310-360 | Magenta-Pink |

### Chroma Guidelines

| Chroma | Effect |
|--------|--------|
| 0.00 | Grayscale |
| 0.02-0.04 | Subtle tint |
| 0.08-0.12 | Moderate saturation |
| 0.15-0.20 | Vibrant |
| 0.25+ | Maximum saturation |

---

## OKLCH Palette Generation

### Building a Color Scale

Keep hue constant, vary lightness systematically:

```css
:root {
  /* Primary Blue - Hue 250 */
  --primary-50:  oklch(97% 0.02 250);  /* Near white */
  --primary-100: oklch(94% 0.04 250);
  --primary-200: oklch(88% 0.08 250);
  --primary-300: oklch(78% 0.12 250);
  --primary-400: oklch(68% 0.15 250);
  --primary-500: oklch(58% 0.18 250);  /* Base color */
  --primary-600: oklch(48% 0.16 250);
  --primary-700: oklch(38% 0.14 250);
  --primary-800: oklch(28% 0.10 250);
  --primary-900: oklch(18% 0.06 250);  /* Near black */
}
```

### Neutral Gray Scale

Use very low chroma with a subtle hue:

```css
:root {
  /* Neutral with slight warm tint - Hue 80 */
  --gray-50:  oklch(98% 0.005 80);
  --gray-100: oklch(96% 0.005 80);
  --gray-200: oklch(90% 0.005 80);
  --gray-300: oklch(82% 0.005 80);
  --gray-400: oklch(70% 0.005 80);
  --gray-500: oklch(55% 0.005 80);
  --gray-600: oklch(45% 0.005 80);
  --gray-700: oklch(35% 0.005 80);
  --gray-800: oklch(25% 0.005 80);
  --gray-900: oklch(15% 0.005 80);
}
```

### Semantic Color Set

```css
:root {
  /* Success - Green Hue ~145 */
  --success-light: oklch(90% 0.10 145);
  --success:       oklch(55% 0.18 145);
  --success-dark:  oklch(35% 0.12 145);

  /* Warning - Yellow/Orange Hue ~85 */
  --warning-light: oklch(92% 0.10 85);
  --warning:       oklch(75% 0.18 85);
  --warning-dark:  oklch(45% 0.12 85);

  /* Error - Red Hue ~25 */
  --error-light: oklch(90% 0.10 25);
  --error:       oklch(55% 0.20 25);
  --error-dark:  oklch(35% 0.15 25);

  /* Info - Cyan Hue ~220 */
  --info-light: oklch(92% 0.08 220);
  --info:       oklch(60% 0.15 220);
  --info-dark:  oklch(40% 0.12 220);
}
```

---

## Color Contrast and Accessibility

### WCAG Requirements

| Criterion | AA | AAA |
|-----------|----|----|
| Normal text (< 18px) | 4.5:1 | 7:1 |
| Large text (>= 18px bold or >= 24px) | 3:1 | 4.5:1 |
| UI components & graphics | 3:1 | N/A |
| Focus indicators | 3:1 | Enhanced |

### Contrast Calculation in OKLCH

**Key insight:** If two colors have the same hue, the contrast is primarily determined by the difference in Lightness (L).

Approximate contrast ratios by L difference:

| L Difference | Approximate Ratio |
|--------------|-------------------|
| 30% | ~3:1 |
| 45% | ~4.5:1 |
| 55% | ~7:1 |
| 70%+ | ~10:1+ |

### Accessible Pairing Examples

```css
/* AA compliant text on background */
.card {
  /* L=97% background with L=35% text = 62% difference ≈ 8:1 */
  background: oklch(97% 0.02 250);
  color: oklch(35% 0.14 250);
}

/* AAA compliant */
.high-contrast {
  /* L=98% background with L=25% text = 73% difference ≈ 12:1 */
  background: oklch(98% 0.01 250);
  color: oklch(25% 0.08 250);
}

/* Primary button - white text on colored background */
.button-primary {
  /* L=50% background with L=98% text = 48% difference ≈ 5:1 */
  background: oklch(50% 0.18 250);
  color: oklch(98% 0.00 0);
}
```

---

## Dark Mode Design

### Approach 1: Inverted Lightness

Flip the lightness scale for dark mode:

```css
/* Light mode */
:root {
  --surface:     oklch(98% 0.005 250);
  --surface-alt: oklch(95% 0.01 250);
  --text:        oklch(20% 0.00 250);
  --text-muted:  oklch(45% 0.00 250);
}

/* Dark mode - invert L values */
:root.dark {
  --surface:     oklch(15% 0.01 250);
  --surface-alt: oklch(20% 0.015 250);
  --text:        oklch(92% 0.00 250);
  --text-muted:  oklch(65% 0.00 250);
}
```

### Approach 2: Semantic Swapping

Define surface/on-surface pairs:

```css
:root {
  /* Light mode surfaces */
  --surface-default: oklch(98% 0.005 250);
  --on-surface-default: oklch(20% 0.00 250);

  --surface-elevated: oklch(100% 0.00 0);
  --on-surface-elevated: oklch(15% 0.00 250);
}

:root.dark {
  /* Dark mode - swap surfaces */
  --surface-default: oklch(18% 0.01 250);
  --on-surface-default: oklch(92% 0.00 250);

  --surface-elevated: oklch(25% 0.015 250);
  --on-surface-elevated: oklch(95% 0.00 250);
}
```

### Dark Mode Best Practices

1. **Don't use pure black** - Use L=12-18% for softer contrast
2. **Reduce saturation** - Lower chroma for dark backgrounds
3. **Increase elevation contrast** - Lighter = more elevated
4. **Check inverted contrast** - Verify ratios still pass WCAG
5. **Test with real content** - Images and UI together

---

## Color System Organization

### Primitive Layer

Raw color values, no semantic meaning:

```css
:root {
  /* Blue palette */
  --blue-50: oklch(97% 0.02 250);
  --blue-500: oklch(58% 0.18 250);
  --blue-900: oklch(18% 0.06 250);

  /* Add red, green, yellow, gray... */
}
```

### Semantic Layer

Purpose-driven colors:

```css
:root {
  /* Brand */
  --color-primary: var(--blue-500);
  --color-primary-hover: var(--blue-600);
  --color-secondary: var(--gray-500);

  /* Feedback */
  --color-success: var(--green-500);
  --color-warning: var(--yellow-500);
  --color-error: var(--red-500);
  --color-info: var(--blue-400);

  /* Surface */
  --color-background: var(--gray-50);
  --color-surface: white;
  --color-surface-elevated: white;

  /* Text */
  --color-text-primary: var(--gray-900);
  --color-text-secondary: var(--gray-600);
  --color-text-muted: var(--gray-400);
  --color-text-inverse: white;

  /* Border */
  --color-border: var(--gray-200);
  --color-border-strong: var(--gray-400);
}
```

### Component Layer

Component-specific tokens:

```css
:root {
  /* Button */
  --button-primary-bg: var(--color-primary);
  --button-primary-text: var(--color-text-inverse);
  --button-primary-hover: var(--color-primary-hover);

  /* Input */
  --input-bg: var(--color-surface);
  --input-border: var(--color-border);
  --input-border-focus: var(--color-primary);
  --input-text: var(--color-text-primary);
  --input-placeholder: var(--color-text-muted);

  /* Card */
  --card-bg: var(--color-surface-elevated);
  --card-border: var(--color-border);
}
```

---

## Color Harmonies

### Complementary

Colors opposite on the wheel (180 degrees apart):

```css
/* Blue + Orange */
--primary: oklch(55% 0.18 250);
--accent:  oklch(55% 0.18 70);  /* 250 + 180 = 430 - 360 = 70 */
```

### Analogous

Colors adjacent on the wheel (30 degrees apart):

```css
/* Blue range */
--color-1: oklch(55% 0.15 220);
--color-2: oklch(55% 0.18 250);
--color-3: oklch(55% 0.15 280);
```

### Triadic

Three colors equally spaced (120 degrees apart):

```css
/* Primary triad */
--primary:   oklch(55% 0.18 250);  /* Blue */
--secondary: oklch(55% 0.18 10);   /* Red-Orange */
--tertiary:  oklch(55% 0.18 130);  /* Green */
```

### Split-Complementary

Primary + two colors adjacent to complement:

```css
/* Blue with warm accents */
--primary:  oklch(55% 0.18 250);  /* Blue */
--accent-1: oklch(55% 0.15 40);   /* Orange (complement - 30) */
--accent-2: oklch(55% 0.15 100);  /* Yellow-Green (complement + 30) */
```

---

## Wide Gamut Colors

### P3 Color Space

Wider than sRGB, supported in modern browsers:

```css
/* With fallback */
.hero {
  background: oklch(50% 0.25 250);  /* Browsers clamp if needed */
}

/* Explicit P3 */
@supports (color: color(display-p3 1 0 0)) {
  .vibrant {
    background: color(display-p3 0 0.5 1);
  }
}
```

### Color Gamut Detection

```css
/* Standard sRGB */
.element {
  background: oklch(55% 0.18 250);
}

/* Enhanced for P3 displays */
@media (color-gamut: p3) {
  .element {
    background: oklch(55% 0.25 250);  /* Higher chroma */
  }
}
```

---

## Color Blindness Considerations

### Types and Prevalence

| Type | Affected | Prevalence |
|------|----------|------------|
| Protanopia | Red | ~1% male |
| Deuteranopia | Green | ~5% male |
| Tritanopia | Blue | ~0.01% |
| Achromatopsia | All color | ~0.003% |

### Design Guidelines

1. **Don't rely on color alone** - Use icons, patterns, labels
2. **Avoid problematic pairs** - Red/Green, Blue/Purple
3. **Use high lightness contrast** - Distinguishable without hue
4. **Test with simulators** - Chrome DevTools, Stark plugin

### Safe Palette Approach

Ensure colors are distinguishable by lightness alone:

```css
/* Good: Different lightness values */
--success: oklch(55% 0.18 145);  /* L=55% */
--warning: oklch(75% 0.18 85);   /* L=75% */
--error:   oklch(45% 0.20 25);   /* L=45% */

/* These remain distinguishable even without hue perception */
```

---

## Tools

- OKLCH Picker: https://oklch.org/
- Realtime Colors: https://www.realtimecolors.com/
- Contrast Checker: https://webaim.org/resources/contrastchecker/
- APCA Contrast: https://www.myndex.com/APCA/
- Color Blindness Simulator: https://www.color-blindness.com/coblis-color-blindness-simulator/
- Coolors: https://coolors.co/
- Adobe Color: https://color.adobe.com/
- Huemint (AI palette): https://huemint.com/
