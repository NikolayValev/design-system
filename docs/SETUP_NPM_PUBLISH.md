# NPM Publish Setup

One package is published to npm under `@nikolayvalev`:

| Package                       | npm                                           |
| ----------------------------- | --------------------------------------------- |
| `@nikolayvalev/design-system` | Components, CLI, VDE visions + per-vision CSS |

`@nikolayvalev/command-panel` is marked `private` and no longer published; 1.0.0 is its last
version on npm. It never had a trusted publisher, so every Release that reached it failed with
`E404 Not Found`. To publish it again, remove `private`, publish nothing by hand (1.0.0 already
exists), and do the one-time setup below for it.

The MCP server (`@nikolayvalev/design-system-mcp`) is **not** published to npm — it is marked `private` and ships as a hosted Vercel endpoint, so Changesets skips it.

Publishing is handled by [Changesets](https://github.com/changesets/changesets) via the `release.yml` GitHub Action, which runs on every push to `main`.

---

## How CI authenticates

`release.yml` uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers). The job
has `id-token: write`; at publish time npm exchanges GitHub's OIDC token for a short-lived
credential scoped to that one publish. There is no `NPM_TOKEN` secret, and nothing expires.
Every version published this way carries a provenance attestation.

We moved off tokens after 3.0.0 failed to publish: npm caps write tokens at 90 days, the
`NPM_TOKEN` secret expired, and npm reports a rejected token on publish as `E404 Not Found`.

Requirements the workflow already meets — keep them when editing it:

- `permissions: id-token: write`
- npm ≥ 11.5.1 on the runner (`changeset publish` → `pnpm publish` → `npm publish`)
- no `NPM_TOKEN` in the Changesets step's env — if it is set, `changesets/action` writes it
  to `.npmrc` and npm uses the token instead of OIDC
- each package's `repository.url` is exactly `https://github.com/NikolayValev/design-system`;
  npm checks it against the provenance and rejects a mismatch

## One-time setup (per package)

Do this on [npmjs.com](https://www.npmjs.com), as the account that owns the `@nikolayvalev`
scope, for **every** published package:

1. Package page → **Settings → Trusted Publisher → GitHub Actions**
2. Organization or user: `NikolayValev`
3. Repository: `design-system`
4. Workflow filename: `release.yml`
5. Environment: leave blank
6. Save

The package has to exist on npm before a trusted publisher can be attached. A **new**
package therefore needs its first version published by hand (see below), then this setup.

After the first CI publish succeeds, lock the package down: **Settings → Publishing access →
Require two-factor authentication and disallow tokens**. Trusted publishing keeps working;
tokens, including leaked ones, are refused.

---

## Creating a release

```bash
# 1. Stage your changes for release
pnpm changeset

# 2. Pick the packages affected and the bump type (patch / minor / major)
# Changesets writes a markdown file to .changeset/

# 3. Commit and push — the release workflow opens a "Version Packages" PR
git add .changeset && git commit -m "chore: add changeset"
git push

# 4. Merge the "Version Packages" PR → the workflow publishes to npm
```

---

## Manual publish (emergency, or a brand-new package)

Prefer re-running the **Release** workflow (`gh workflow run release.yml`). If CI genuinely
can't publish, publish from a clean checkout of `main` with your own interactive login —
packages set to "disallow tokens" refuse automation tokens:

```bash
npm login               # completes 2FA in the browser
pnpm install --frozen-lockfile
pnpm run release        # builds @nikolayvalev/* and runs changeset publish
```

---

## Verify published packages

```bash
npm info @nikolayvalev/design-system
# non-empty output = published through trusted publishing, with provenance
npm view @nikolayvalev/design-system@<version> dist.attestations
```
