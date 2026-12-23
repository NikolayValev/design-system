---
"@nikolayvalev/design-system": minor
---

Export every vision as Design Tokens Community Group JSON (format 2025.10), one file per vision and mode, at `@nikolayvalev/design-system/tokens/<vision>.<mode>.tokens.json`, and add `visionToDTCG(vision, mode)` to build the same documents in code. Colours keep their OKLCH values with a hex fallback; typography, radii, border width, shadows and motion use their DTCG types.
