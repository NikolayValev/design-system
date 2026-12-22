---
"@nikolayvalev/design-system": minor
---

GalleryStage, NavigationOrb and AtmosphereProvider no longer check the active vision's id. Their per-vision behavior now comes from four new tokens: `--vde-gallery-adaptive-background`, `--vde-nav-orb-open-scale`, `--vde-atmosphere-archive-layer` and `--vde-atmosphere-nexus-layer`, set in each vision. Rendering is unchanged for the built-in visions, and a custom vision can now choose these behaviors in its tokens.
