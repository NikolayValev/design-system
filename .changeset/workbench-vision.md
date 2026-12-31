---
"@nikolayvalev/design-system": minor
---

Add the `workbench` vision, and the components that came out of building nikolayvalev.com with it.

- **`workbench`**, the 14th vision: black ink on warm paper, square corners, solid offset shadows and one yellow, in light and dark.
- **New components, all experimental:** `LinkCard`, `LinkList` with `LinkListItem`, `FilterGroup`, `ImageGallery`, `FactList` and `MotionSafeImage`. The `useQueryParam` hook keeps a filter in the URL.
- **New tokens** for how controls, headings and labels are drawn (`--vde-control-*`, `--vde-switch-*`, `--vde-link-card-shadow`, `--vde-heading-*`, `--vde-label-transform`). Their defaults match what the components did before, so the other 13 visions look the same.
- `Button` now eases its 1px press instead of jumping, in every vision.
- The DTCG export accepts shadows that reference a colour token.
