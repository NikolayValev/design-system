---
"@nikolayvalev/design-system": patch
---

Fix touch sizing. On touch devices, `Input` and `Textarea` use `--vde-font-size-body` (16px or more), so iOS Safari no longer zooms in on focus, and `Button` gets a tap area of at least 44px without changing how it looks. `MarketingLandingPage` and `ProductShowcasePage` use `min-h-svh`, so they fit the screen while the mobile browser's toolbar is showing. Rendering with a mouse is unchanged.
