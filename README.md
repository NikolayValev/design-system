# Design System

**Many brands, one codebase.** A React component library with 14 complete visual identities. Switch the identity and the type, shape, depth, motion and color all change. Your markup doesn't.

[![npm](https://img.shields.io/npm/v/@nikolayvalev/design-system)](https://www.npmjs.com/package/@nikolayvalev/design-system)
[![CI](https://github.com/NikolayValev/design-system/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/NikolayValev/design-system/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[![One reading app screen switching through all 14 visions](docs/media/visions.gif)](https://designsystem.nikolayvalev.com/playground)

**[Try the playground](https://designsystem.nikolayvalev.com/playground)** · [Live site](https://designsystem.nikolayvalev.com/) · [Storybook](https://designsystem.nikolayvalev.com/storybook) · [Get started](https://designsystem.nikolayvalev.com/engineers) · [Make your own vision](docs/MAKE_YOUR_OWN_VISION.md)

Add a component with the shadcn CLI:

```bash
npx shadcn@latest add https://designsystem.nikolayvalev.com/r/dialog.json
```

Or connect an AI agent to the hosted MCP server at `https://designsystem.nikolayvalev.com/mcp` and ask it to install one. [Quick Start](#quick-start) has the full setup.

## 14 visions, each in light and dark

A _vision_ is one theme object. Components read its CSS variables and never check which vision is active, so every screen below comes from the same code.

[![All 14 visions, each shown half in light mode and half in dark](docs/media/visions-grid.jpg)](docs/visions/README.md)

**Want to add one?** Copy the [template](packages/design-system/templates/vision.template.ts), change the values, and run the same checks the built-in visions go through. The [guide](docs/MAKE_YOUR_OWN_VISION.md) covers each step, and you can [propose a vision](https://github.com/NikolayValev/design-system/issues/new?template=new-vision.yml) to ship it with the package.

## Highlights

- **Themes that go past color.** Each vision sets its own type, shape, depth, texture and motion, with self-hosted fonts. Apps can switch at runtime.
- **Built for AI agents.** A hosted MCP server lets Claude, Cursor and Windsurf browse components and install the source.
- **Fits a shadcn project.** Components install as source you own, and the tokens include shadcn-compatible aliases.
- **Checked in CI.** Token contrast, type size, bundle size, accessibility and visual regressions are all tested before a release.

## Packages

| Package                       | npm                                                                                                                           | Description                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `@nikolayvalev/design-system` | [![npm](https://img.shields.io/npm/v/@nikolayvalev/design-system)](https://www.npmjs.com/package/@nikolayvalev/design-system) | React components, vision themes, per-vision CSS, CLI |

The MCP server ships as a **hosted endpoint** (see below), not an npm package.

## Quick Start

```bash
npm install @nikolayvalev/design-system
```

### 1. Import one vision's styles

```tsx
// app/layout.tsx
import "@nikolayvalev/design-system/styles/editorial.css";
import "@nikolayvalev/design-system/styles/fonts/editorial.css";
```

### 2. Wrap the app in VisionProvider

```tsx
// app/layout.tsx
import {
  VisionProvider,
  defaultVisionRegistry,
} from "@nikolayvalev/design-system";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <VisionProvider
          registry={defaultVisionRegistry}
          defaultVisionId="editorial"
        >
          {children}
        </VisionProvider>
      </body>
    </html>
  );
}
```

### 3. Install and use components (source files)

Component source is installed via MCP `get_component_bundle` and committed into your repo (shadcn-style):

```tsx
// after MCP get_component_bundle(["Button", "Card"])
import { Button } from "@/design-system/components/Button";
import { Card } from "@/design-system/components/Card";

<Card>
  <Button variant="default">Click me</Button>
</Card>;
```

### Or install with the shadcn CLI

Every component is also an item in a [shadcn registry](https://designsystem.nikolayvalev.com/r/registry.json), built from the same bundles the MCP server serves, so both install the same files under `src/design-system/`:

```bash
npx shadcn@latest add https://designsystem.nikolayvalev.com/r/dialog.json
```

Item names are the component names in kebab case (`dropdown-menu`, `radio-group`). Each item lists `@nikolayvalev/design-system` as a dependency, for the vision CSS.

### Optional CLI scaffold

```bash
npx @nikolayvalev/design-system@latest init
```

The CLI offers an arrow-key selector (`themes`, `components`, `pages`) in TTY terminals; selecting `themes` opens a vision picker with color swatches and vibe descriptions for all 14 visions. You can also run it non-interactively:

```bash
npx @nikolayvalev/design-system@latest init --modules themes,components --vision editorial
```

By default it links your MCP client config to `https://designsystem.nikolayvalev.com/mcp`.

## MCP Server (AI-native tooling)

AI agents (Claude, Cursor, Windsurf) can browse components, fetch source, and install them directly.

**Hosted endpoint:** `https://designsystem.nikolayvalev.com/mcp`

Add to your MCP client config:

```json
{
  "mcpServers": {
    "design-system": {
      "url": "https://designsystem.nikolayvalev.com/mcp"
    }
  }
}
```

Or run it locally from source (clone this repo, then build and start the stdio server):

```bash
pnpm --filter @nikolayvalev/design-system-mcp build
DESIGN_SYSTEM_SRC_DIR=/path/to/packages/design-system/src \
  node packages/mcp-server/dist/index.js --transport stdio
```

## Consumption Model

- `@nikolayvalev/design-system`: the single runtime dependency — vision themes, per-vision CSS, `VisionProvider`, and component source templates.
- Components: installed as source files via MCP `get_component_bundle` and committed per consuming repo.

### Bundle size

The package builds one module per source file and marks only its CSS as having side effects, so an app's bundler drops whatever it doesn't import. CI bundles each entry below the way an app would (minified, tree-shaken, React left out) and fails if one grows past its budget in [`size-budget.json`](packages/design-system/size-budget.json):

| Import                                             | gzipped |
| -------------------------------------------------- | ------- |
| `Button`                                           | 1.2 kB  |
| `VisionProvider` and the registry (all 14 visions) | 12.8 kB |
| `Dialog` (with Radix)                              | 18.1 kB |
| `Field`, `Input` and `Select`                      | 35.7 kB |
| Everything                                         | 86.6 kB |
| One vision's CSS                                   | 4.5 kB  |

Run `pnpm --filter @nikolayvalev/design-system size` to measure, and `size:update` to reset the budgets when growth is deliberate.

## The floor

Every vision, without exception, and enforced rather than recommended:

- WCAG AA contrast on seven foreground/background pairs, in both modes, checked by `pnpm validate`.
- Body line-height at or above 1.5; interactive text at or above 14px, clamped in the token emitter so a theme cannot opt out.
- A visible `focus-visible` ring on every control, asserted by axe in the Storybook test runner.
- `prefers-reduced-motion` honoured — no vision expresses itself through motion a user cannot stop.
- Accessible names on graphics; charts require a `title`.

Range is the point of the system; the floor is what makes range safe. The
[floor report](https://designsystem.nikolayvalev.com/floor) lists every measured pair. See
[DESIGN.md](DESIGN.md) for the contract and the rules, and
[docs/visions/](docs/visions/) for each vision's full record — palettes in both
modes, type, shape, depth and motion, generated from the theme source so they
cannot drift from it.

## Architecture

```
packages/design-system/src/
|-- vde-core/            # The contract: VisionTheme types, schema, CSS emitter, VisionProvider
|-- vde-themes/          # The values: one file per vision (14 visions across 5 families)
|-- components/          # Token-driven primitives and atmosphere components
|-- charts/              # AreaChart, BarChart, LineChart, Donut
|-- sections/            # Section templates
|-- pages/               # Page templates
|-- styles/              # global.css; per-vision CSS is generated at build time
|-- cli/                 # `design-system init`
|-- intent/              # Deprecated since v3, frozen, removed in v4
```

## Key Features

### Design Tokens as Contract

Colors, spacing, typography, radii defined as semantic tokens using **OKLCH color space** for perceptual uniformity. Expressed as `--vde-*` CSS variables with shadcn-compatible aliases (`--primary`, `--background`, etc.).

### DTCG token export

Every vision is also exported in the [Design Tokens Community Group format](https://www.designtokens.org/tr/2025.10/format/) (2025.10), one file per vision and mode, for Tokens Studio, Style Dictionary, Terrazzo or Figma. All 28 files share the same token names, so a tool switches vision or mode by swapping the file. Colours keep their OKLCH values and carry a hex fallback.

- Download them from [designsystem.nikolayvalev.com/tokens](https://designsystem.nikolayvalev.com/tokens).
- Or take them from the package: `@nikolayvalev/design-system/tokens/zen.light.tokens.json`.
- Or build them yourself: `visionToDTCG(vision, "dark")`.

A test parses every file with Terrazzo's validator, so a token that doesn't match its DTCG type fails the build.

### Vision Themes

14 curated visions across five families. Import the vision's tokens and its faces, then wrap the tree in `VisionProvider`:

```tsx
import "@nikolayvalev/design-system/styles/synthwave.css";
import "@nikolayvalev/design-system/styles/fonts/synthwave.css";
import {
  VisionProvider,
  defaultVisionRegistry,
} from "@nikolayvalev/design-system";
```

Switch visions at runtime with `useVision().setVision(id)`.

### Runtime Vision Switching

```tsx
import { useVision } from "@nikolayvalev/design-system";

function VisionPicker() {
  const { setVision } = useVision();
  return <button onClick={() => setVision("noir")}>Switch to Noir</button>;
}
```

### Light & Dark Mode

Every vision ships a hand-tuned **light and dark** palette and declares a native `defaultMode`. The active mode resolves from: an explicit `mode` prop → a `defaultMode` prop → the browser's `prefers-color-scheme` (falling back to the vision's `defaultMode` during SSR). Toggle it at runtime:

```tsx
import { useVision } from "@nikolayvalev/design-system";

function ModeToggle() {
  const { mode, toggleMode } = useVision();
  return (
    <button onClick={toggleMode}>{mode === "dark" ? "Light" : "Dark"}</button>
  );
}
```

`VisionProvider` accepts `mode`, `defaultMode`, and `onModeChange`. The active mode is written to `data-vde-mode` on the target element, and each per-vision CSS file includes a default-mode `:root` block plus `[data-vde-mode="…"]` (and `.dark`/`.light`) overrides — so non-React consumers switch modes with the attribute or class.

### Modern CSS with Tailwind v4

Built on Tailwind CSS v4 with:

- `@import 'tailwindcss'` syntax
- `@theme inline` for CSS variable mapping
- `@custom-variant dark` for dark mode support
- OKLCH color space throughout

### Intent recipes (deprecated)

`getDesignStyle` and `getDesignStyleByIntent` are deprecated since v3 and will be removed in v4. They predate the token layer, don't respond to the active vision or mode, and don't meet the focus floor. Use the vision themes and `--vde-*` tokens instead. The [removal plan](docs/V4_INTENT_REMOVAL.md) maps each intent mode to a vision and each purpose style to a component.

### Semantic Tailwind Classes

```tsx
<div className="bg-background text-foreground">
  <button className="bg-primary text-primary-foreground">Submit</button>
</div>
```

No hardcoded colors. Styles adapt to the active vision.

## Components

Every component has a status, exported as `componentStatus` and shown in the Storybook sidebar:

- **Ready:** tested, keyboard and screen-reader checked, token-only, and its API only changes in a major version.
- **Experimental:** usable, but its API or look may change in a minor version.
- **Deprecated:** still works and is removed in the next major. Its entry says what to use instead.

Ready:

- `Button` - Variants: default, secondary, destructive, outline, ghost; sizes; `loading` state
- `Card` - Semantic container with CardHeader, CardTitle, CardContent
- `Input`, `Textarea`, `Checkbox`, `RadioGroup`, `Switch`, `Label`, `Field` - Form controls, with `Field` wiring label, hint and error
- `Dialog`, `Popover`, `DropdownMenu`, `Select`, `Tooltip`, `Toast` - Overlays built on Radix Primitives
- `Tabs`, `Accordion` - Disclosure
- `Badge` - Compact status label
- `Layout` - Token-driven section shell

Experimental:

- Charts (each requires a `title` for its accessible name): `AreaChart`, `BarChart`, `LineChart`, `Donut`
- Showcase components: `EditorialHeader`, `GalleryStage`, `MediaFrame`, `AtmosphereProvider`, `NavigationOrb`, `AestheticOrnaments`, `SectionShell`, `FeatureTile`, `StatChip`
- Section templates: `HeroSection`, `FeatureGridSection`, `MetricStripSection`
- Page templates: `MarketingLandingPage`, `ProductShowcasePage`

```ts
import { getComponentStatus } from "@nikolayvalev/design-system";

getComponentStatus("Dialog"); // { status: "ready", group: "core" }
```

All components read from CSS variables and update through `VisionProvider`/`useVision`.

## Vision Registry

The registry ships **14 curated visions** across five families — each with a full record in [docs/visions/](docs/visions/):

- **Editorial & Print** — `editorial`, `quiet_workshop`, `museum`
- **Minimal & Structured** — `swiss_international`, `zen`, `clay_soft`
- **Technical & Utility** — `terminal`, `brutalist`, `workbench`
- **Atmospheric & Luminous** — `immersive`, `synthwave`, `noir`
- **Expressive & Statement** — `solarpunk`, `y2k_chrome`

Each theme carries structured metadata — `family`, `tagline`, `summary`, `bestFor`, and `mood` — alongside its colors and artistic pillars. Family names and descriptions live in `themeFamilies`.

Runtime helpers:

```ts
import {
  getVisionThemeIds,
  getVisionThemeById,
  defaultVisionRegistry,
  themeFamilies,
  groupThemesByFamily,
  visionThemes,
} from "@nikolayvalev/design-system";

const allVisionIds = getVisionThemeIds();
const editorial = getVisionThemeById("editorial");
defaultVisionRegistry.get("terminal");
const byFamily = groupThemesByFamily(visionThemes);
```

## Extending Per Project

### Make your own vision

Copy the [vision template](packages/design-system/templates/vision.template.ts), change its values, and check it with `checkVisionFloors(myTheme)`, which says which pair or value misses the floor and by how much. The [make-your-own-vision guide](docs/MAKE_YOUR_OWN_VISION.md) walks through each group of tokens and how to register the result.

### Override CSS variables

After importing the per-vision CSS, override individual tokens in your own stylesheet:

```css
:root {
  --primary: oklch(0.6 0.25 280); /* project-level override */
  --radius: 1rem;
}
```

### Extend the Tailwind theme

The system is built on Tailwind CSS v4, so project additions go in CSS:

```css
@theme {
  --color-brand-coral: oklch(
    0.72 0.17 40
  ); /* adds bg-brand-coral, text-brand-coral, … */
}
```

Extensions don't break the base system.

## Supported Import Paths

All public API is accessed through these stable entrypoints:

```ts
// Vision API
import {
  VisionProvider,
  useVision,
  visionThemes,
  themeFamilies,
  getVisionThemeById,
  defaultVisionRegistry,
  groupThemesByFamily,
} from "@nikolayvalev/design-system";

// DTCG token export
import { visionToDTCG } from "@nikolayvalev/design-system";
import tokens from "@nikolayvalev/design-system/tokens/zen.light.tokens.json" with { type: "json" };

// Styles — import exactly one per-vision CSS file per app
import "@nikolayvalev/design-system/styles/editorial.css";
// or: quiet_workshop | museum | swiss_international | zen | clay_soft | terminal | brutalist | workbench
//     immersive | synthwave | noir | solarpunk | y2k_chrome

// Components - source-installed in your app/repo via MCP get_component_bundle
import { Button } from "@/design-system/components/Button";
import { Card } from "@/design-system/components/Card";
```

**Do NOT import from:**

- `@nikolayvalev/design-system/dist/*` (internals)
- `@nikolayvalev/design-system/src/*` (source files)
- Deep paths not listed above

## DO / DON'T

### DO

- **Use stable import paths** as documented above
- **Import exactly one per-vision CSS file** per application
- **Override CSS variables** after the vision import for per-project customization
- **Lock major version** in package.json to control visual updates
- **Use semantic classes** like `bg-primary` instead of hardcoded colors
- **Install components as source** via MCP `get_component_bundle` and commit them in each consuming repo

### DON'T

- **Deep import** from `dist` or `src` folders
- **Import multiple vision CSS files** in the same app (causes conflicts)
- **Hardcode OKLCH values** in your code — use CSS variables instead
- **Rely on CSS class names** as API (implementation detail)
- **Modify node_modules** — use CSS variable overrides instead
- **Assume monorepo paths** in your Tailwind content globs

## Versioning

Follows **strict semantic versioning** with a visual-first breaking change policy:

- **Major (x.0.0):** Any visual change (token values, component rendering, CSS output)
- **Minor (x.y.0):** New features, new components, new vision themes (backward compatible)
- **Patch (x.y.z):** Fixes with zero visual impact (types, docs, internal refactoring)

Lock to a major version to control when visual updates happen:

```json
{
  "dependencies": {
    "@nikolayvalev/design-system": "^3.0.0"
  }
}
```

See [MIGRATION.md](./packages/design-system/MIGRATION.md) for upgrade guides and [CONTRIBUTING.md](./CONTRIBUTING.md) for versioning details.

## Getting Started

- **Next.js App Router:** See [QUICKSTART.md](./QUICKSTART.md) for 5-minute setup
- **Detailed examples:** See [USAGE.md](./packages/design-system/USAGE.md)
- **Contributing:** See [CONTRIBUTING.md](./CONTRIBUTING.md)

## Repository layout

The design system is the main thing here. Two other folders sit beside it and are labeled for what they are:

| Folder                                                            | What it holds                                                                                                                      |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `packages/design-system`, `packages/mcp-server`, `apps/storybook` | The design system, its MCP server and portal, and its Storybook                                                                    |
| `packages/config`                                                 | Shared TypeScript settings for every workspace                                                                                     |
| [`labs/`](./labs/README.md)                                       | Experiments built on the design system, such as the command panel                                                                  |
| [`platform/`](./platform/README.md)                               | Shared tooling for my other apps: auth and state packages, API contracts, Terraform, and the checks that keep linked repos in sync |

More on the design system itself:

- **Pipeline and deploys:** [docs/PLATFORM_PIPELINE.md](./docs/PLATFORM_PIPELINE.md)
- **Public site routes:** [docs/PUBLIC_PORTAL.md](./docs/PUBLIC_PORTAL.md)
- **Component workbench:** [docs/STORYBOOK.md](./docs/STORYBOOK.md)
