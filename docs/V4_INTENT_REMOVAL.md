# Plan: remove the intent recipes in v4

Status: planned for the next major (4.0.0). Nothing is removed in 3.x.

## What goes

Everything exported from `packages/design-system/src/intent/`:

| Kind      | Exports                                                                                                                                                   |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Functions | `getDesignStyle`, `getDesignStyleByIntent`, `getDesignStylesForMode`, `getDesignVariant`, `resolveDesignMode`, `listDesignPurposes`, `listDesignVariants` |
| Data      | `designVariants`, `designPurposeOrder`                                                                                                                    |
| Types     | `DesignMode`, `DesignGoal`, `DesignFeeling`, `DesignPurpose`, `DesignIntent`, `DesignVariant`                                                             |

Also the two explorations it was copied from, `docs/DesignResearch1.tsx` and
`docs/EmotionalSystems.tsx`, and every exemption that exists only for it.

## Why

The intent recipes are a second design system inside the first. Their 84
purpose styles are Tailwind class strings built from about 55 raw hex values,
so they:

- ignore the active vision and light or dark mode;
- define no `focus-visible` style, so keyboard users get a 1px border change as
  their only focus cue;
- carry patterns the library has dropped (glassmorphism, a pulsing status dot,
  neon shadows);
- need their own exemptions from the token lint and the design detector.

`ARCHITECTURE.md` names "parallel token systems" as an anti-pattern. Keeping one
in the published API makes the token contract a suggestion rather than a rule.

## Who it affects

Nothing in this repo uses it: not the components, Storybook, the portal, the MCP
server or the labs. npm download counts can't show which exports outside users
call, so the plan assumes someone does and gives them one minor release with
editor warnings and a written migration before the major removes it.

## Migration

Each intent mode has a vision that keeps its character and meets the floors:

| Intent mode              | Vision       |
| ------------------------ | ------------ |
| `lab` (Laboratory)       | `terminal`   |
| `pop` (Playground)       | `y2k_chrome` |
| `zen` (Sanctuary)        | `zen`        |
| `museum` (Museumcore)    | `museum`     |
| `brutal` (Neo Brutalist) | `brutalist`  |
| `immersive`              | `immersive`  |

Each purpose style has a component or token that replaces it:

| Purpose                                 | Use instead                                                             |
| --------------------------------------- | ----------------------------------------------------------------------- |
| `theme-wrapper`                         | `VisionProvider` with the vision above                                  |
| `button-primary`, `button-secondary`    | `<Button>`, `<Button variant="secondary">`                              |
| `button-icon`                           | `<Button variant="ghost" size="sm">` with an `aria-label`               |
| `input-field`                           | `<Input>` inside a `<Field>`                                            |
| `input-range`                           | a native `<input type="range">` with `accent-[var(--vde-color-accent)]` |
| `label`                                 | `<Label>`                                                               |
| `status-indicator`                      | `<Badge>`                                                               |
| `card`, `surface`                       | `<Card>`                                                                |
| `nav-container`, `active-tab`           | `<Tabs>`                                                                |
| `layout-container`, `feature-container` | `<Layout>`, or `<SectionShell>` and `<FeatureTile>`                     |

## Steps

### Now, in a 3.x minor

1. Mark every intent export `@deprecated` in its own JSDoc, so editors strike
   through each call and show what to use instead. Until now only the module
   comment said so, which editors don't surface. Done in the PR that adds this
   plan.
2. Add the migration tables above to `packages/design-system/MIGRATION.md`
   under "Unreleased Breaking Changes". Done in the same PR.

No runtime warning: a `console.warn` would fire in every consumer's tests and
production logs for a frozen API that still works. The editor warning reaches
the person who can act on it.

### In the 4.0.0 PR

1. Delete `src/intent/` and `export * from './intent'` in `src/index.ts`.
2. Delete `docs/DesignResearch1.tsx` and `docs/EmotionalSystems.tsx`.
3. Drop the intent exemptions. The `eslint-disable` at the top of
   `variants.ts` goes with the file. Check that the design detector's output in
   CI no longer mentions `src/intent`, and lower the "Whole package" budget in
   `size-budget.json` if the bundle size check has landed.
4. Remove the "Intent recipes (deprecated)" section from the README, the line in
   `CLAUDE.md`, and the paragraph in `.github/copilot-instructions.md`.
5. Move the MIGRATION.md entry from "Unreleased Breaking Changes" into the 4.0.0
   section, and add a major changeset that links it.
6. Check: `pnpm turbo run build typecheck lint`, the package tests,
   `pnpm validate`, the MCP bundle check, and a search for `getDesignStyle`
   across the repo that comes back empty.
