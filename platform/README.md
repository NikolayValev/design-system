# Platform

Shared tooling for my other apps (Second Brain, Mandate Zero and others). It sits in this repo so those apps can validate against one source, but none of it is part of the design system, and `packages/design-system` depends on none of it.

| Folder                                                   | What it holds                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------ |
| [`auth`](./auth), [`state`](./state), [`utils`](./utils) | Private workspace packages (`@repo/auth`, `@repo/state`, `@repo/utils`)  |
| [`contracts`](./contracts)                               | The shared error-envelope schema and a sample                            |
| [`openapi`](./openapi/README.md)                         | Where synced backend OpenAPI snapshots go, for drift checks              |
| [`infra`](./infra/terraform/README.md)                   | Terraform modules for Vercel frontends and FastAPI on App Runner         |
| [`scripts`](./scripts)                                   | App scaffolding and the contract and linked-repo checks that CI runs     |
| [`docs`](./docs)                                         | Architecture decisions, the roadmap, and the contract specs and runbooks |

The linked repos themselves are listed in [`.github/dependent-apps.json`](../.github/dependent-apps.json). Run the checks from the repo root:

```bash
pnpm validate:platform-contracts:local   # contract fixtures in this repo
pnpm validate:linked-contracts           # manifests and OpenAPI in linked repos
```
