import type { StorybookConfig } from '@storybook/react-vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const storybookDir = dirname(fileURLToPath(import.meta.url));
const storybookRoot = resolve(storybookDir, '..');
const designSystemEntry = resolve(storybookDir, '../../../packages/design-system/src/index.ts');
const designSystemRoot = resolve(storybookDir, '../../../packages/design-system');

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-essentials', '@storybook/addon-interactions', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  docs: {
    autodocs: 'tag',
  },
  async viteFinal(config) {
    /*
     * Exact match only, so `@nikolayvalev/design-system` resolves to source
     * while subpaths such as `/styles/fonts/all.css` still resolve through the
     * package's exports to the built files.
     */
    const designSystemAlias = {
      find: /^@nikolayvalev\/design-system$/,
      replacement: designSystemEntry,
    };
    const existingAlias = config.resolve?.alias;
    const nextAlias = Array.isArray(existingAlias)
      ? [
          ...existingAlias.filter(alias => {
            if (typeof alias !== 'object' || !('find' in alias)) {
              return true;
            }
            return String(alias.find) !== String(designSystemAlias.find);
          }),
          designSystemAlias,
        ]
      : [
          ...Object.entries(existingAlias ?? {}).map(([find, replacement]) => ({
            find,
            replacement: String(replacement),
          })),
          designSystemAlias,
        ];

    const fsAllow = config.server?.fs?.allow ?? [];
    const optimizeDepsExclude = config.optimizeDeps?.exclude ?? [];

    return {
      ...config,
      resolve: {
        ...(config.resolve ?? {}),
        alias: nextAlias,
      },
      server: {
        ...(config.server ?? {}),
        fs: {
          ...(config.server?.fs ?? {}),
          allow: Array.from(new Set([...fsAllow, storybookRoot, designSystemRoot])),
        },
      },
      optimizeDeps: {
        ...(config.optimizeDeps ?? {}),
        exclude: Array.from(new Set([...optimizeDepsExclude, '@nikolayvalev/design-system'])),
      },
    };
  },
};

export default config;
