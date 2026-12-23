import { defineConfig } from 'tsup';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/*
 * Every source file is its own entry, so dist/ keeps one module per file
 * (code splitting puts anything shared in chunks). With `sideEffects` limited
 * to CSS in package.json, an app's bundler can then drop every module it
 * doesn't import: `import { Button }` no longer ships Radix, the charts and
 * all 13 visions. Types are still one bundle from src/index.ts.
 * scripts/check-bundle-size.mjs measures this in CI.
 */
function sourceModules(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'cli' ? [] : sourceModules(path);
    return /\.tsx?$/.test(entry.name) && !/\.(test|stories|d)\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

const moduleEntries = sourceModules('src');

export default defineConfig([
  {
    entry: moduleEntries,
    outDir: 'dist',
    format: ['esm'],
    splitting: true,
    dts: { entry: { index: 'src/index.ts' } },
    clean: true,
    external: ['react', 'react-dom', 'tailwindcss'],
  },
  {
    entry: { 'cli/init': 'src/cli/init.ts' },
    outDir: 'dist',
    format: ['esm'],
    dts: false,
    clean: false,
    external: ['react', 'react-dom', 'tailwindcss'],
  },
]);
