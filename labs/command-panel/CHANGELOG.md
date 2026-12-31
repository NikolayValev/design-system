# @nikolayvalev/command-panel

## 5.0.0

### Patch Changes

- Updated dependencies [8213433]
- Updated dependencies [af3e162]
  - @nikolayvalev/design-system@3.3.0

## 4.0.0

### Patch Changes

- Updated dependencies [f386a11]
- Updated dependencies [857a6cf]
- Updated dependencies [c34c897]
- Updated dependencies [b40a893]
- Updated dependencies [ca9aa0f]
- Updated dependencies [d07ebcd]
- Updated dependencies [65227d9]
- Updated dependencies [d7753e0]
- Updated dependencies [10fa1a4]
- Updated dependencies [d0ab137]
- Updated dependencies [690ee35]
  - @nikolayvalev/design-system@3.2.0

## 3.0.0

### Patch Changes

- Updated dependencies [74a68ec]
  - @nikolayvalev/design-system@3.1.0

## 2.0.0

### Patch Changes

- Updated dependencies [f128948]
  - @nikolayvalev/design-system@3.0.0

## 1.0.0

### Minor Changes

- d1a9488: Initial release of `@nikolayvalev/command-panel` — a portable, constrained generative-UI command-panel engine.

  An LLM (Claude via the Vercel AI SDK) proposes widgets as JSX restricted to an allow-listed component vocabulary; every proposal is validated by an AST allow-list and rendered in a sandbox where `useMetric` is the only data channel. The package ships:
  - the two registries — a component vocabulary (design-system primitives + chart primitives by default, host-extendable) and a read-only data registry;
  - the `propose_widget` tool + a streaming generation handler, behind a `/server` entry so the AI SDK never reaches client bundles;
  - the safe-render sandbox (validate → transpile → evaluate against a frozen scope → error boundary);
  - the `CommandPanel` UI — chat with inline live widget previews and a `localStorage`-persisted pinned dashboard;
  - a web-standard route-handler factory (drop into a Next.js route or any web server) plus a client `useMetric` transport.

  Consumes `@nikolayvalev/design-system` as the source-of-truth component vocabulary (peer dependency).

### Patch Changes

- Updated dependencies [d1a9488]
  - @nikolayvalev/design-system@2.1.0
