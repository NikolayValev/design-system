# @nikolayvalev/design-system

**Many brands, one codebase.** A React component library with 14 complete visual identities, each in light and dark.

[![One reading app screen switching through all 14 visions](https://raw.githubusercontent.com/NikolayValev/design-system/main/docs/media/visions.gif)](https://designsystem.nikolayvalev.com/playground)

[Try the playground](https://designsystem.nikolayvalev.com/playground)

The core carries no look of its own. The identity lives in 14 named _visions_, each with a hand-tuned light and dark palette in OKLCH, its own type, shape, depth and motion, and self-hosted fonts. Components read `--vde-*` CSS variables and never branch on the active vision, so the same markup renders correctly in all of them.

Every vision is held to the same floor:

- WCAG AA contrast on seven foreground/background pairs, in both modes, checked on every build.
- Interactive text at 14px or larger and body line-height at 1.5 or more, clamped in the CSS emitter so a vision can't opt out.
- A visible `focus-visible` ring on every control.
- `prefers-reduced-motion` honoured.

## Install

```bash
npm install @nikolayvalev/design-system
```

Requires React 18 or 19.

## Use

Import one vision's tokens and fonts, then wrap the app in `VisionProvider`:

```tsx
import "@nikolayvalev/design-system/styles/quiet_workshop.css";
import "@nikolayvalev/design-system/styles/fonts/quiet_workshop.css";
import {
  VisionProvider,
  defaultVisionRegistry,
} from "@nikolayvalev/design-system";

export default function RootLayout({ children }) {
  return (
    <VisionProvider
      registry={defaultVisionRegistry}
      defaultVisionId="quiet_workshop"
    >
      {children}
    </VisionProvider>
  );
}
```

Switch vision or mode at runtime with `useVision()`:

```tsx
const { setVision, toggleMode } = useVision();
setVision("noir");
```

Components are installed as source into your repo, shadcn-style, through the hosted MCP server at `https://designsystem.nikolayvalev.com/mcp`, or scaffolded with:

```bash
npx @nikolayvalev/design-system@latest init
```

## Make your own vision

Start from the [vision template](https://github.com/NikolayValev/design-system/blob/main/packages/design-system/templates/vision.template.ts) and check it with `checkVisionFloors`, which says which pair or value misses a floor and by how much. The [guide](https://github.com/NikolayValev/design-system/blob/main/docs/MAKE_YOUR_OWN_VISION.md) covers each token group.

## Visions

| Family                 | Visions                                   |
| ---------------------- | ----------------------------------------- |
| Editorial & Print      | `editorial`, `quiet_workshop`, `museum`   |
| Minimal & Structured   | `swiss_international`, `zen`, `clay_soft` |
| Technical & Utility    | `terminal`, `brutalist`, `workbench`      |
| Atmospheric & Luminous | `immersive`, `synthwave`, `noir`          |
| Expressive & Statement | `solarpunk`, `y2k_chrome`                 |

## Design tokens

Each vision ships as [DTCG](https://www.designtokens.org/tr/2025.10/format/) token files, one per mode, under `@nikolayvalev/design-system/tokens/<vision>.<mode>.tokens.json`, for Tokens Studio, Style Dictionary or Terrazzo. `visionToDTCG(vision, mode)` builds the same JSON in code.

## Links

- [Storybook](https://designsystem.nikolayvalev.com/storybook)
- [Design tokens](https://designsystem.nikolayvalev.com/tokens)
- [Docs and MCP reference](https://designsystem.nikolayvalev.com/docs)
- [Source, DESIGN.md and the full README](https://github.com/NikolayValev/design-system)
- [Migration guide](https://github.com/NikolayValev/design-system/blob/main/packages/design-system/MIGRATION.md)

MIT licensed.
