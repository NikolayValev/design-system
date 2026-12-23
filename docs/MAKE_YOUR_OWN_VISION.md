# Make your own vision

A vision is one object: colours for light and dark, plus five groups of
"artistic pillars" (type, surface, edges, light, motion). Every component reads
the `--vde-*` tokens a vision produces, so a new vision restyles the whole
library without touching a component.

The system lets a vision look like almost anything. What it doesn't let a
vision do is trade away legibility. Those limits are the floors, and the same
check that guards the 13 built-in visions will check yours.

## 1. Start from the template

Copy [`packages/design-system/templates/vision.template.ts`](../packages/design-system/templates/vision.template.ts)
into your app. It's a complete, passing vision called Harbor, with a comment on
each group saying what the floor for it is. Change the import at the top to:

```ts
import type { VisionTheme } from "@nikolayvalev/design-system";
```

Then rename `harborTheme`, set a new `id` (lowercase, underscores) and start
changing values. Every field is required, because every component reads every
token.

## 2. Check it against the floors

```ts
import { checkVisionFloors } from "@nikolayvalev/design-system";
import { myTheme } from "./my.theme";

const { violations, skipped } = checkVisionFloors(myTheme);
```

An empty `violations` list means it passes. Otherwise each entry has a `rule`
and a `message` that names the pair or value and how far off it is:

```text
contrast    light: accentForeground on accent is 3.12:1 (needs 4.5:1)
line-height body line-height is 1.3 (needs >= 1.5)
edge        1px border plus a 32px-blur ambient shadow; pick one device to define the edge
```

Put it in a unit test so a later tweak can't slip under the floor:

```ts
it("keeps the floors", () => {
  expect(checkVisionFloors(myTheme).violations).toEqual([]);
});
```

`skipped` lists colour pairs it couldn't measure because the slot holds a
gradient. Check those by eye, on the darkest stop.

## 3. What the floors are

| Rule        | What has to hold                                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| contrast    | Seven text pairs reach 4.5:1 (WCAG AA) in both modes: `foreground` and `mutedForeground` on `background`, `surfaceForeground` and `mutedForeground` on `surface`, and `accentForeground`, `secondaryForeground` and `dangerForeground` on their fills. |
| line-height | Body `lineHeight.normal` is 1.5 or more, and `relaxed` is at least `normal`.                                                                                                                                                                           |
| tracking    | Body `letterSpacing.normal` is no tighter than -0.006em.                                                                                                                                                                                               |
| radius      | `surface`, `control` and `pill` are all set, and `surface` isn't a pill (cards need corners content can sit inside).                                                                                                                                   |
| edge        | A visible border and an outer shadow blurred past 12px don't both draw the same edge. Inset shadows don't count.                                                                                                                                       |
| motion      | The `standard` easing doesn't overshoot, since it drives every control transition. Save springy curves for `emphatic`.                                                                                                                                 |

Contrast is where most first drafts fail. Colours are OKLCH, and lightness does
most of the work: keep text and its background about 0.45 apart in the first
number and you'll usually clear 4.5:1.

## 4. Use it in an app

A custom vision isn't in the prebuilt per-vision stylesheets, so import the base
styles and register it next to (or instead of) the built-in ones.
`VisionProvider` writes the vision's variables onto the page at runtime.

```tsx
import "@nikolayvalev/design-system/styles";
import {
  VisionProvider,
  VisionRegistry,
  visionThemes,
} from "@nikolayvalev/design-system";
import { myTheme } from "./my.theme";

const registry = new VisionRegistry([myTheme, ...visionThemes]);

export function App({ children }) {
  return (
    <VisionProvider registry={registry} defaultVisionId={myTheme.id}>
      {children}
    </VisionProvider>
  );
}
```

Load the fonts your `fontStack` names yourself; the package only ships fonts for
its own visions.

To avoid a flash before React mounts, write the variables into a stylesheet at
build time with `visionToCSSVariables(myTheme, "light")` (and `"dark"`), the
same helper the package uses for its own CSS files.

## 5. Adding a vision to this repo

To ship a vision with the package, rather than in your own app:

1. Add `src/vde-themes/<id>.theme.ts`, importing the type from `../vde-core`.
2. Add it to `visionThemes` in `src/vde-themes/catalog.ts`, in its family's
   group.
3. Run `pnpm validate` in `packages/design-system` (after a build). It runs `checkVisionFloors` over every vision and fails
   with the same messages as above.
4. Write its record in `docs/visions/<id>.md` (who it's for, what it refuses).
5. Run the "Update Visual Baselines" workflow so Storybook's screenshots
   include it. Don't regenerate baselines locally.

Components never branch on the vision id. If a vision needs something a token
can't express, add a token and give every vision a value for it.
