# Migration to OKLCH Color System

## 3.3.1

### Patch Changes

- 1fe1261: `ImageGallery` shows the arrows on its previous and next buttons again in apps on Tailwind v4, where the button's own padding left them no room.

## 3.3.0

### Minor Changes

- af3e162: Add the `workbench` vision, and the components that came out of building nikolayvalev.com with it.
  - **`workbench`**, the 14th vision: black ink on warm paper, square corners, solid offset shadows and one yellow, in light and dark.
  - **New components, all experimental:** `LinkCard`, `LinkList` with `LinkListItem`, `FilterGroup`, `ImageGallery`, `FactList` and `MotionSafeImage`. The `useQueryParam` hook keeps a filter in the URL.
  - **New tokens** for how controls, headings and labels are drawn (`--vde-control-*`, `--vde-switch-*`, `--vde-link-card-shadow`, `--vde-heading-*`, `--vde-label-transform`). Their defaults match what the components did before, so the other 13 visions look the same.
  - `Button` now eases its 1px press instead of jumping, in every vision.
  - The DTCG export accepts shadows that reference a colour token.

### Patch Changes

- 8213433: Lead the npm README with an animation of all 13 visions, and widen the package description and keywords. No code or visual change.

## 3.2.1

### Patch Changes

- 8e030ac: Fix touch sizing. On touch devices, `Input` and `Textarea` use `--vde-font-size-body` (16px or more), so iOS Safari no longer zooms in on focus, and `Button` gets a tap area of at least 44px without changing how it looks. `MarketingLandingPage` and `ProductShowcasePage` use `min-h-svh`, so they fit the screen while the mobile browser's toolbar is showing. Rendering with a mouse is unchanged.

## 3.2.0

### Minor Changes

- f386a11: Add `componentStatus` and `getComponentStatus(name)`: every component is marked ready, experimental or deprecated. Core primitives and overlays are ready; charts, showcase components and section and page templates are experimental.
- 857a6cf: Add `Dialog` and `Popover`, built on Radix Primitives and styled with `--vde-*` tokens. Dialog traps focus, closes on Escape or an overlay click, hides the page behind it from assistive technology and returns focus to its trigger. Popover is a non-modal panel anchored to its trigger. Both take a `container` for visions scoped with `targetElement`. Adds `@radix-ui/react-dialog` and `@radix-ui/react-popover` as dependencies.
- c34c897: Export every vision as Design Tokens Community Group JSON (format 2025.10), one file per vision and mode, at `@nikolayvalev/design-system/tokens/<vision>.<mode>.tokens.json`, and add `visionToDTCG(vision, mode)` to build the same documents in code. Colours keep their OKLCH values with a hex fallback; typography, radii, border width, shadows and motion use their DTCG types.
- b40a893: GalleryStage, NavigationOrb and AtmosphereProvider no longer check the active vision's id. Their per-vision behavior now comes from four new tokens: `--vde-gallery-adaptive-background`, `--vde-nav-orb-open-scale`, `--vde-atmosphere-archive-layer` and `--vde-atmosphere-nexus-layer`, set in each vision. Rendering is unchanged for the built-in visions, and a custom vision can now choose these behaviors in its tokens.
- ca9aa0f: Add `Field`, `RadioGroup`/`Radio` and `Switch`. `Field` wires a label, hint and error message to one control through `aria-describedby` and sets `aria-invalid` on error. `RadioGroup` is a fieldset of native radios with a shared generated name. `Switch` is a button with `role="switch"` and `aria-checked`.
- 65227d9: Add `DropdownMenu` (items, checkbox and radio items, labels, separators, shortcut hints) and `Select` (a select-only combobox with groups, a placeholder and form submission), built on Radix Primitives and sharing one set of token-driven list styles. Adds `@radix-ui/react-dropdown-menu` and `@radix-ui/react-select` as dependencies.
- d7753e0: Add `Tabs` (`TabsList`, `TabsTrigger`, `TabsContent`) and `Accordion` (`AccordionItem`, `AccordionTrigger`, `AccordionContent`), hand-built to the WAI-ARIA tabs and accordion patterns: arrow-key, Home and End navigation, automatic or manual tab activation, horizontal or vertical tabs, single or multiple accordions with a configurable heading level.
- 10fa1a4: Add `Tooltip` and `Toast`, built on Radix Primitives and styled with `--vde-*` tokens, plus `Toaster` and `useToast` for showing toasts from anywhere with one call. Adds `@radix-ui/react-tooltip` and `@radix-ui/react-toast` as dependencies.
- 690ee35: Add `checkVisionFloors(vision)`, which runs the same floor checks as `pnpm validate` on any vision and says which pair or value fails and by how much, plus a vision template and a make-your-own-vision guide.

### Patch Changes

- d07ebcd: Mark every intent-recipe export `@deprecated` in its own JSDoc, so editors flag each call and say what to use instead. They still work and are removed in v4; MIGRATION.md has the mapping.
- d0ab137: Build one module per source file so bundlers can tree-shake the package. Importing only `Button` now adds about 1 kB gzipped instead of about 66 kB, because Radix, the charts and the visions are no longer pulled in with it. No API changes.

## 3.1.0

### Minor Changes

- 74a68ec: Export the contrast helpers the floor check uses: `measureVisionContrast`, `contrastRatio`, `parseFlatColor`, `FLOOR_TEXT_PAIRS` and `AA_NORMAL_TEXT`. `pnpm validate` now reads its contrast numbers from them, and so does the portal's new floor report. No change to rendering.

## 3.0.1

### Patch Changes

- ea2183e: Add a package README so the npm page describes the system, and update the package description, keywords and homepage. No change to code or rendering.
- 575fce4: Stop the spacing scale shadowing Tailwind's width utilities.

  v3 exposes the spacing scale to Tailwind as `--spacing-2xs` … `--spacing-3xl`, and
  Tailwind resolves `w-*`, `min-w-*`, `max-w-*` and `basis-*` against `--spacing-*`
  before `--container-*`. In every Tailwind v4 consumer, `max-w-3xl` compiled to 4rem
  instead of 48rem and `max-w-xl` to 2rem instead of 36rem, collapsing prose columns
  to a word per line.

  `global.css` now maps `--width-*`, `--min-width-*`, `--max-width-*` and
  `--flex-basis-*` back to the container scale for the eight shared names, so those
  utilities mean what they mean in stock Tailwind again. Named spacing utilities
  (`p-md`, `gap-lg`, `size-sm`) are unchanged. Consumers that worked around the bug
  with `max-w-(--container-3xl)` can keep it or revert to `max-w-3xl`; both now
  compile to the same value.

## 3.0.0

### Major Changes

- f128948: Give the system a floor, real scales, and fonts that actually load.

  The architecture was already right — `vde-core` owns the contract, `vde-themes` owns the
  values — so this changes values and closes machinery holes rather than restructuring anything.

  **Foundations.** A real seven-step type scale, resolved from each theme's multipliers and
  clamped so no theme can push interactive text below 14px or body copy below 16px. The 8-point
  spacing scale `ARCHITECTURE.md` documented but that never existed in code. A `--vde-measure`
  token for prose. `boundaryLogic.radius` split into `surface` / `control` / `pill`, because one
  radius for every element is why `clay_soft` rendered cards as capsules. Self-hosted fonts,
  emitted per vision — all 12 visions named ~19 families and loaded none of them.
  `prefers-reduced-motion` honoured, which nothing did.

  **An enforced floor.** `validate-design-floors.mjs` checks contrast, line-height, tracking,
  radius, edge redundancy and motion across every vision in both modes, and runs in
  `pnpm validate`; it found 17 WCAG AA failures on button fills, all fixed by darkening the fill.
  axe now asserts per story in the Storybook test runner. A new `no-raw-design-values` ESLint rule
  covers raw colours, off-scale sizes and `text-xs`.

  **Character kept.** Expressive visions keep their neon, chrome, mesh and spring. What went was
  the unconsidered default: purple-to-cyan `rgba` literals hardcoded as fallbacks inside four
  components, firing in every vision regardless of palette.

  **Components.** Section eyebrows are opt-in and no longer ship placeholder marketing copy.
  `FeatureTile`'s icon is inline with its heading. `NavigationOrb` gained focus styles, the 14px
  floor, `inert`, Escape and focus restoration. Charts require a `title`.

  Adds `quiet_workshop` as a thirteenth vision. Deprecates and freezes `src/intent/`.

  See `MIGRATION_V3.md`.

## 2.1.0

### Minor Changes

- d1a9488: Add dependency-free, themeable SVG chart primitives: `LineChart`, `BarChart`, `AreaChart`, and `Donut`. Series colors are token-driven (`var(--chart-1..5)`) and adapt to the active vision theme — no charting library and no new runtime dependency. Each ships with Storybook stories and is exported from the package root.

## 2.0.0

### Major Changes

- 2439c98: Remove the legacy token-profile system. `createTheme`, `applyTheme`,
  `createTailwindPreset`, `publicProfile`/`dashboardProfile`/`experimentalProfile`,
  the profile token types, the `./tailwind` and `./tokens` entry points, and the
  `public/dashboard/experimental.css` files are gone. The `@nikolayvalev/design-tokens`
  package is discontinued. Use `VisionProvider` + the vision themes; import per-vision
  CSS from `@nikolayvalev/design-system/styles/<visionId>.css`.

## 1.2.0

### Minor Changes

- 8a6c3aa: portal + cli + docs rollout

## 1.1.0

### Minor Changes

- 183fe0c: Add new Vision theme discovery helpers:
  - `getVisionThemeById(themeId)`
  - `getVisionThemeIds()`
  - `getVisionThemeNames()`
  - `isVisionThemeId(themeId)`

## 1.0.0

### Major Changes

- Release `@nikolayvalev/design-system` as `1.0.0`.

  This major marks the first stable line for the visual-first versioning policy and includes the new intent-driven styling API (`goal` / `feeling` / `purpose`) with expanded design modes (`lab`, `pop`, `zen`, `museum`, `brutal`, `immersive`).

## Summary

The design system has been updated to use OKLCH color space and Tailwind CSS v4 modern syntax, providing better perceptual uniformity and access to wider color gamuts.

## Key Changes

### 1. Color Space Migration: HSL → OKLCH

**Before (HSL):**

```css
--primary: hsl(221.2 83.2% 53.3%);
```

**After (OKLCH):**

```css
--primary: oklch(0.205 0 0);
```

**Benefits:**

- Perceptually uniform (equal numeric changes = equal visual changes)
- Wider color gamut (more vibrant colors available)
- Better color interpolation for gradients and transitions

### 2. New Token Categories

Added support for:

- **Chart colors**: `chartOne` through `chartFive` for data visualization (mapped to CSS variables like `--chart-1` through `--chart-5`)
- **Sidebar tokens**: Dedicated tokens for sidebar components
  - `sidebar`, `sidebarForeground`
  - `sidebarPrimary`, `sidebarPrimaryForeground`
  - `sidebarAccent`, `sidebarAccentForeground`
  - `sidebarBorder`, `sidebarRing`

### 3. Radius System Update

**Before:** Multiple fixed values

```ts
radius: {
  sm: '0.25rem',
  md: '0.5rem',
  lg: '0.75rem',
  xl: '1rem',
}
```

**After:** Base value with calculations

```ts
radius: {
  base: '0.625rem',
  sm: 'calc(var(--radius) - 4px)',
  md: 'calc(var(--radius) - 2px)',
  lg: 'var(--radius)',
  xl: 'calc(var(--radius) + 4px)',
}
```

### 4. Typography Update

**Font Family:** System fonts → Geist

```css
--font-family-sans: Geist, Geist Fallback;
--font-family-mono: Geist Mono, Geist Mono Fallback;
```

### 5. Tailwind CSS v4 Integration

**New global.css structure:**

```css
@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-primary: var(--primary);
  --radius-lg: var(--radius);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
}
```

### 6. Dark Mode Support

Public profile now includes automatic dark mode variant using `.dark` class:

```css
.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  /* ... */
}
```

## Updated Profiles

### Public Profile (Light + Dark)

- Light mode with dark variant
- OKLCH colors for better perceptual consistency
- Geist font family
- Base radius: 0.625rem

### Dashboard Profile (Dark-first)

- Optimized for prolonged use
- Dark OKLCH palette
- Compact density mode
- Chart colors optimized for dark backgrounds

### Experimental Profile

- High contrast OKLCH colors
- Sharp corners (0 radius)
- Bold color choices

## API Changes

### Token Overrides

**Before:**

```ts
tokens: {
  colors: {
    primary: "hsl(280 100% 70%)";
  }
}
```

**After:**

```ts
tokens: {
  colors: {
    primary: "oklch(0.6 0.25 280)";
  }
}
```

### Radius Configuration

**Before:**

```ts
radius: {
  lg: "2rem";
}
```

**After:**

```ts
radius: {
  base: "2rem"; // All variants calculated from base
}
```

## Breaking Changes

⚠️ **Version Bump Required:** This is a breaking change requiring a major version update

1. Color format changed from HSL to OKLCH
2. Radius structure changed (base + calculations)
3. Font family changed to Geist
4. New required tokens (chart, sidebar)
5. Global CSS structure updated for Tailwind v4

## Migration Guide

### For Consuming Projects

1. **Update imports** (no change needed)
2. **Update custom colors** to OKLCH format:

   ```ts
   // Before
   primary: "hsl(220 80% 50%)";

   // After
   primary: "oklch(0.55 0.18 250)";
   ```

3. **Update radius overrides** to use base:

   ```ts
   // Before
   radius: {
     lg: "1rem";
   }

   // After
   radius: {
     base: "1rem";
   }
   ```

4. **Add Geist fonts** (optional but recommended)

### Converting HSL to OKLCH

Quick reference for common conversions:

- HSL `hsl(220 80% 50%)` ≈ OKLCH `oklch(0.55 0.18 250)`
- HSL `hsl(0 70% 50%)` ≈ OKLCH `oklch(0.55 0.22 25)`
- Use online converters for precise values

## Files Modified

- `src/tokens/types.ts` - Added chart/sidebar tokens, updated radius
- `src/tokens/base.ts` - OKLCH colors, Geist fonts
- `src/tokens/profiles.ts` - Updated all profiles with OKLCH
- `src/styles/global.css` - Tailwind v4 syntax
- `src/tailwind/preset.ts` - Simplified for v4
- `src/theme.ts` - Updated CSS variable generation
- `scripts/build-css.js` - OKLCH support, dark mode generation
- Documentation updated

## Testing

Build verified successfully:

```bash
pnpm build
✅ CSS files built successfully
```

Generated files:

- `dist/styles/public.css` - Light + dark mode
- `dist/styles/dashboard.css` - Dark-first
- `dist/styles/experimental.css` - High contrast
- All TypeScript types and exports
