# Labs

Experiments built on top of the design system. They live here so they can use the system straight from the workspace, but they aren't part of it and nothing in `packages/design-system` depends on them.

| Folder                                               | What it is                                                                                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [`command-panel`](./command-panel/README.md)         | `@nikolayvalev/command-panel`, a chat-driven panel that generates dashboards from design system components. Workspace-only now; 1.0.0 is the last npm release. |
| [`command-panel-app`](./command-panel-app/README.md) | A small Vite app that hosts the command panel, used as its reference and test bed.                                            |

The command panel also uses `@repo/state` from [`platform/state`](../platform/state).
