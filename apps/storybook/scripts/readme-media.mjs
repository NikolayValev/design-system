/*
 * Builds the pictures used outside the site from the "Showcase/Reference
 * screen" story, so they show the real library and can be rebuilt when a
 * vision changes:
 *
 *   docs/media/visions.gif                      the README animation
 *   docs/media/visions-grid.jpg                 every vision, light and dark
 *   packages/mcp-server/showcase/social-card.jpg  the link preview image
 *
 * Needs ffmpeg, a built package and Storybook on port 6006:
 *
 *   pnpm storybook:build
 *   pnpm --filter @apps/storybook serve:storybook
 *   pnpm --filter @apps/storybook readme:media
 *
 * CHROME_PATH picks a browser other than the one Playwright installed.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { getVisionThemeById, getVisionThemeIds } from '@nikolayvalev/design-system';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const MEDIA = join(ROOT, 'docs/media');
const CARD = join(ROOT, 'packages/mcp-server/showcase/social-card.jpg');
const STORYBOOK = process.env.STORYBOOK_URL ?? 'http://127.0.0.1:6006';
const STORY = 'showcase-reference-screen--default';
const SECONDS_PER_VISION = 1.3;

// The animation alternates light and dark, and puts unlike visions side by side.
const DARK = new Set(['synthwave', 'noir', 'terminal', 'immersive', 'museum']);
const ORDER = [
  'quiet_workshop', 'synthwave', 'workbench', 'noir', 'clay_soft', 'terminal', 'solarpunk',
  'brutalist', 'immersive', 'editorial', 'y2k_chrome', 'swiss_international', 'museum', 'zen',
];
// The link preview cuts one screen into these bands.
const BANDS = [
  ['quiet_workshop', 'light'], ['synthwave', 'dark'], ['brutalist', 'light'],
  ['terminal', 'dark'], ['solarpunk', 'light'], ['noir', 'dark'],
];

const ids = getVisionThemeIds();
// A vision added later still gets a frame, at the end.
const order = [...ORDER.filter(id => ids.includes(id)), ...ids.filter(id => !ORDER.includes(id))];

const work = mkdtempSync(join(tmpdir(), 'readme-media-'));
mkdirSync(MEDIA, { recursive: true });
// Theme names such as "Clay_Soft" read better with a space.
const displayName = id => getVisionThemeById(id).name.replaceAll('_', ' ');
const shot = (id, mode) => join(work, `${id}-${mode}.png`);
const src = (id, mode) => `data:image/png;base64,${readFileSync(shot(id, mode)).toString('base64')}`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

async function capture() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  for (const id of ids) {
    for (const mode of ['light', 'dark']) {
      await page.goto(`${STORYBOOK}/iframe.html?id=${STORY}&viewMode=story&globals=vision:${id};mode:${mode}`, {
        waitUntil: 'networkidle',
      });
      await page.waitForSelector('#storybook-root > *');
      await page.addStyleTag({
        content: '*, *::before, *::after { animation: none !important; transition: none !important; }',
      });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await page.screenshot({ path: shot(id, mode) });
    }
  }
  await page.close();
}

async function render({ width, height, scale = 1, body, css, path, quality }) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent(`<!doctype html><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: ${width}px; height: ${height}px; overflow: hidden; background: #111; color: #fff;
      font-family: Inter, "Helvetica Neue", Arial, "Liberation Sans", sans-serif; }
    img { display: block; }
    ${css}</style>${body}`);
  await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())));
  await page.screenshot(quality ? { path, type: 'jpeg', quality } : { path });
  await page.close();
}

async function buildAnimation() {
  for (const [index, id] of order.entries()) {
    const mode = DARK.has(id) ? 'dark' : 'light';
    await render({
      width: 960,
      height: 652,
      path: join(work, `frame-${String(index).padStart(2, '0')}.png`),
      css: `
        .bar { height: 52px; padding: 0 22px; display: flex; align-items: center; justify-content: space-between; font-size: 18px; }
        .bar span { color: #b9b9b9; font-size: 16px; }
        img { width: 960px; height: 600px; }`,
      body: `<div class="bar"><b>${displayName(id)}</b><span>${mode} · ${index + 1} of ${order.length}</span></div>
        <img src="${src(id, mode)}">`,
    });
  }
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-framerate', String(1 / SECONDS_PER_VISION),
    '-i', join(work, 'frame-%02d.png'),
    '-filter_complex', 'split[a][b];[a]palettegen=stats_mode=single[p];[b][p]paletteuse=new=1:dither=sierra2_4a',
    '-loop', '0', join(MEDIA, 'visions.gif'),
  ]);
}

async function buildGrid() {
  const columns = 4;
  const rows = Math.ceil((ids.length + 1) / columns);
  const cells = order
    .map(id => `<figure><div class="pair"><img src="${src(id, 'light')}"><img class="dark" src="${src(id, 'dark')}"></div>
      <figcaption>${displayName(id)}</figcaption></figure>`)
    .join('');
  const spare = rows * columns - ids.length;
  await render({
    width: 1600,
    height: 26 + rows * 282,
    path: join(MEDIA, 'visions-grid.jpg'),
    quality: 84,
    css: `
      body { padding: 24px; display: grid; grid-template-columns: repeat(${columns}, 1fr); gap: 16px 18px; align-content: start; }
      .pair { position: relative; aspect-ratio: 8 / 5; border-radius: 8px; overflow: hidden; }
      .pair img { position: absolute; inset: 0; width: 100%; height: 100%; }
      .dark { clip-path: polygon(62% 0, 100% 0, 100% 100%, 38% 100%); }
      figcaption { font-size: 18px; font-weight: 600; padding-top: 8px; height: 32px; }
      .yours { grid-column: span ${spare}; aspect-ratio: auto; height: 236px; border: 2px dashed #777; border-radius: 8px;
        display: flex; flex-direction: column; justify-content: center; padding: 0 40px; gap: 10px; }
      .yours b { font-size: 34px; } .yours span { font-size: 21px; color: #c4c4c4; }`,
    body: `${cells}<div class="yours"><b>Your vision</b><span>Fill in one theme file. The same checks tell you if it passes.</span></div>`,
  });
}

async function buildSocialCard() {
  const lean = 5;
  const step = 100 / BANDS.length;
  const bands = BANDS.map(([id, mode], index) => {
    const left = index === 0 ? -lean : index * step;
    const right = index === BANDS.length - 1 ? 100 + lean : (index + 1) * step;
    return `<img src="${src(id, mode)}" style="clip-path: polygon(${left + lean / 2}% 0, ${right + lean / 2}% 0, ${right - lean / 2}% 100%, ${left - lean / 2}% 100%)">`;
  }).join('');
  await render({
    width: 1280,
    height: 640,
    path: CARD,
    quality: 86,
    css: `
      .screen { position: relative; height: 470px; overflow: hidden; }
      .screen img { position: absolute; top: 0; left: 0; width: 1280px; height: 800px; }
      .title { height: 170px; padding: 0 48px; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
      .title b { font-size: 54px; letter-spacing: -0.02em; } .title span { font-size: 27px; color: #c4c4c4; }`,
    body: `<div class="screen">${bands}</div>
      <div class="title"><b>Many brands, one codebase.</b><span>A React design system with ${ids.length} visual identities, light and dark</span></div>`,
  });
}

try {
  await capture();
  await buildAnimation();
  await buildGrid();
  await buildSocialCard();
} finally {
  await browser.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(`Wrote docs/media and the social card for ${ids.length} visions.`);
