<!--
  GENERATED FILE — do not edit.
  Source: packages/design-system/src/vde-themes/workbench.theme.ts
  Regenerate: pnpm --filter @nikolayvalev/design-system build
-->

# Workbench

> Black ink on paper, with one yellow to point with.

**id** `workbench` · **family** Technical & Utility · **archetype** Paper and Ink · **default mode** light

Workbench draws everything as a flat block with a 2px ink rule and a hard shadow. Buttons press down onto that shadow and nothing else moves. Yellow marks the one thing to look at, so use it once per view.

**Mood:** plain, sturdy, direct

**Best for:** Portfolios · Project indexes · Small tools

## Import

```ts
import '@nikolayvalev/design-system/styles/workbench.css';
import '@nikolayvalev/design-system/styles/fonts/workbench.css';
```

## Colour

Both modes are hand-tuned; neither is derived from the other. Every pair that
carries text is contrast-checked at WCAG AA by `pnpm validate`.

| Token | Light | Dark |
| --- | --- | --- |
| `background` | `oklch(0.952 0.0083 91.5)` | `oklch(0.1871 0.0043 84.6)` |
| `foreground` | `oklch(0.1776 0 0)` | `oklch(0.9316 0.0128 86.8)` |
| `surface` | `oklch(1 0 0)` | `oklch(0.2307 0.0059 91.6)` |
| `surfaceForeground` | `oklch(0.1776 0 0)` | `oklch(0.9316 0.0128 86.8)` |
| `accent` | `oklch(0.8789 0.1617 90.9)` | `oklch(0.8789 0.1617 90.9)` |
| `accentForeground` | `oklch(0.1776 0 0)` | `oklch(0.1776 0 0)` |
| `secondary` | `oklch(0.9126 0.0125 91.5)` | `oklch(0.2805 0.0073 95.3)` |
| `secondaryForeground` | `oklch(0.1776 0 0)` | `oklch(0.9316 0.0128 86.8)` |
| `muted` | `oklch(0.9126 0.0125 91.5)` | `oklch(0.2805 0.0073 95.3)` |
| `mutedForeground` | `oklch(0.3985 0.0122 87.5)` | `oklch(0.7495 0.0169 82.8)` |
| `border` | `oklch(0.1776 0 0)` | `oklch(0.9316 0.0128 86.8)` |
| `input` | `oklch(0.1776 0 0)` | `oklch(0.9316 0.0128 86.8)` |
| `ring` | `oklch(0.1776 0 0)` | `oklch(0.9316 0.0128 86.8)` |
| `danger` | `oklch(0.5013 0.1783 28.7)` | `oklch(0.7582 0.1448 29)` |
| `dangerForeground` | `oklch(1 0 0)` | `oklch(0.1776 0 0)` |
| `chart1` | `oklch(0.52 0.17 258)` | `oklch(0.62 0.15 255)` |
| `chart2` | `oklch(0.64 0.18 45)` | `oklch(0.68 0.17 48)` |
| `chart3` | `oklch(0.62 0.115 165)` | `oklch(0.68 0.125 165)` |
| `chart4` | `oklch(0.45 0.18 355)` | `oklch(0.55 0.2 355)` |
| `chart5` | `oklch(0.66 0.13 90)` | `oklch(0.69 0.14 90)` |

## Type

| Property | Value |
| --- | --- |
| Body face | `"Space Grotesk", system-ui, sans-serif` |
| Display face | `"Archivo Black", "Arial Black", sans-serif` |
| Mono face | `"JetBrains Mono", "Consolas", monospace` |
| Scale multipliers | body `1` · display `0.8` |
| Line height | tight `1.1` · normal `1.5` · relaxed `1.6` |
| Letter spacing | tight `-0.01em` · normal `0em` · wide `0.02em` |

Sizes are the core scale multiplied by the values above and floored, so this
vision's interactive text is never below 14px and its body copy never below 16px
however it tunes the multipliers.

## Shape and depth

| Property | Value |
| --- | --- |
| Radius | surface `0px` · control `0px` · pill `0px` |
| Border weight | `2px` |
| Edge strategy | Seam — the hairline defines the edge; the ambient shadow is a seam, not a second edge. |
| Ambient shadow | `5px 5px 0 0 var(--vde-color-border)` |
| Hard shadow | `5px 5px 0 0 var(--vde-color-border)` |
| Glow | `0 0 0 rgba(0, 0, 0, 0)` |
| Surface blur | `0px` |
| Transparency | `1` |
| Grain | `0` |
| Ornaments | grain false · glow false · texture false |

## Motion

| Property | Value |
| --- | --- |
| Durations | fast `120ms` · normal `150ms` · slow `220ms` |
| Standard easing | `cubic-bezier(0, 0, 0.2, 1)` |
| Emphatic easing | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Physics | `press` |

All ambient and looping motion stops under `prefers-reduced-motion: reduce`.
