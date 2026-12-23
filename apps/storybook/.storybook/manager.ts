import { createElement } from 'react';
import { addons } from '@storybook/manager-api';
import { visionaryTheme } from './theme';

/*
 * Each component story carries a status tag (ready, experimental, deprecated)
 * that matches componentStatus in the package; scripts/ci/check-story-status.mjs
 * keeps the two in step. A component node's tags are the ones all its stories
 * share, so the badge shows once on the component. Ready is the default and
 * gets no badge, so the ones that need care stand out. Colours come from the
 * Storybook chrome theme in theme.ts.
 */
const STATUS_BADGES: Record<string, { label: string; hint: string; color: string }> = {
  experimental: {
    label: 'Experimental',
    hint: 'Usable, but its API or look may change in a minor version',
    color: visionaryTheme.colorSecondary ?? 'currentColor',
  },
  deprecated: {
    label: 'Deprecated',
    hint: 'Still works, and will be removed in the next major version',
    color: visionaryTheme.textMutedColor ?? 'currentColor',
  },
};

interface SidebarItem {
  type: string;
  name: string;
  tags?: string[];
}

function renderLabel(item: SidebarItem) {
  if (item.type !== 'component') return undefined;
  const status = item.tags?.find(tag => tag in STATUS_BADGES);
  if (!status) return undefined;
  const badge = STATUS_BADGES[status];
  return createElement(
    'span',
    { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } },
    item.name,
    createElement(
      'span',
      {
        title: badge.hint,
        style: {
          fontSize: 10,
          lineHeight: '14px',
          padding: '0 5px',
          borderRadius: 3,
          border: `1px solid ${badge.color}`,
          color: badge.color,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        },
      },
      badge.label,
    ),
  );
}

addons.setConfig({
  theme: visionaryTheme,
  sidebar: {
    showRoots: true,
    renderLabel,
  },
});

if (typeof window !== 'undefined' && !new URLSearchParams(window.location.search).has('path')) {
  window.location.replace('/?path=/story/foundations-overview--welcome');
}
