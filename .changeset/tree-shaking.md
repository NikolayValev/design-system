---
"@nikolayvalev/design-system": patch
---

Build one module per source file so bundlers can tree-shake the package. Importing only `Button` now adds about 1 kB gzipped instead of about 66 kB, because Radix, the charts and the visions are no longer pulled in with it. No API changes.
