import { getVisionThemeById, getVisionThemeIds } from '@nikolayvalev/design-system';
import { escapeHtml } from './site.js';

/*
 * The device showcase on the home page: one screen of a small reading app,
 * built only from the library, shown on a laptop and a phone in each vision.
 * The images are screenshots of the "Showcase/Reference screen" story, made
 * by the "Update Visual Baselines" workflow and served from /showcase.
 *
 * Without script the first vision shows. With script, the picker swaps the
 * images, and the showcase steps through the visions on its own until the
 * reader picks one, unless they prefer reduced motion.
 */
const FIRST = 'quiet_workshop';

type Entry = { id: string; name: string; tagline: string };

function entries(): Entry[] {
  const ids = getVisionThemeIds();
  const ordered = [FIRST, ...ids.filter(id => id !== FIRST)];
  return ordered.map(id => {
    const vision = getVisionThemeById(id);
    return { id, name: (vision?.name ?? id).replace(/_/g, ' '), tagline: vision?.tagline ?? '' };
  });
}

const alt = (entry: Entry, device: string) =>
  `A reading app screen in the ${entry.name} vision on a ${device}`;

export const SHOWCASE_STYLES = `
  .showcase { margin: 40px 0 0; }
  .devices { position: relative; padding: 0 14% 5% 0; margin: 0 auto; max-width: 980px; }
  .device-laptop, .device-phone { margin: 0; }
  .laptop-screen {
    padding: 1.6%;
    background: oklch(0.2 0.01 265);
    border-radius: 16px 16px 4px 4px;
    box-shadow: 0 30px 60px -30px oklch(0.2 0.02 265 / 0.45);
  }
  .laptop-base {
    position: relative;
    height: clamp(10px, 1.6vw, 16px);
    margin: 0 -6%;
    background: linear-gradient(oklch(0.86 0.005 265), oklch(0.72 0.008 265));
    border-radius: 0 0 16px 16px;
  }
  .laptop-base::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 0;
    width: 14%;
    height: 40%;
    transform: translateX(-50%);
    background: oklch(0.66 0.008 265);
    border-radius: 0 0 8px 8px;
  }
  .device-phone {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 23%;
    padding: 1.1%;
    background: oklch(0.2 0.01 265);
    border-radius: 14% / 6.5%;
    box-shadow: 0 24px 50px -20px oklch(0.2 0.02 265 / 0.55);
  }
  .devices img { display: block; width: 100%; height: auto; background: var(--panel-alt); }
  .laptop-screen img { border-radius: 3px; }
  .device-phone img { border-radius: 12% / 5.6%; }
  .showcase-caption { margin: 24px 0 12px; font-size: 16px; color: var(--text-muted); }
  .showcase-caption strong { color: var(--text); }
  .vision-picker { display: flex; flex-wrap: wrap; gap: 8px; }
  .vision-chip {
    font: inherit;
    font-size: 14px;
    padding: 7px 14px;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--panel);
    color: var(--text-muted);
    cursor: pointer;
  }
  .vision-chip:hover { color: var(--text); border-color: var(--text-muted); }
  .vision-chip[aria-pressed="true"] {
    background: var(--brand);
    border-color: var(--brand);
    color: var(--vde-color-accent-foreground);
  }
  .vision-chip:focus-visible { outline: 2px solid var(--vde-color-ring); outline-offset: 2px; }
  @media (max-width: 640px) {
    .devices { padding-right: 18%; }
    .device-phone { width: 30%; }
  }
`;

export function renderShowcase(): string {
  const list = entries();
  const first = list[0];
  const chips = list
    .map(
      (entry, index) =>
        `<button type="button" class="vision-chip" data-vision="${escapeHtml(entry.id)}" aria-pressed="${index === 0}">${escapeHtml(entry.name)}</button>`,
    )
    .join('');

  return `
    <section class="showcase" aria-labelledby="showcase-title">
      <h2 id="showcase-title" class="sr-only">The same screen in every vision</h2>
      <div class="devices">
        <figure class="device-laptop">
          <div class="laptop-screen">
            <img data-device="laptop" src="/showcase/${first.id}-laptop.jpg" width="1280" height="800" alt="${escapeHtml(alt(first, 'laptop'))}" />
          </div>
          <div class="laptop-base" aria-hidden="true"></div>
        </figure>
        <figure class="device-phone">
          <img data-device="phone" src="/showcase/${first.id}-phone.jpg" width="780" height="1688" alt="${escapeHtml(alt(first, 'phone'))}" />
        </figure>
      </div>
      <p class="showcase-caption" aria-live="polite">
        <strong data-caption-name>${escapeHtml(first.name)}</strong>
        <span data-caption-tagline>${escapeHtml(first.tagline)}</span>
      </p>
      <div class="vision-picker" role="group" aria-label="Show the screen in a vision">${chips}</div>
    </section>
    <script>
      (() => {
        const visions = ${JSON.stringify(list).replace(/</g, '\\u003c')};
        const root = document.querySelector('.showcase');
        if (!root) return;
        const imgs = root.querySelectorAll('img[data-device]');
        const chips = [...root.querySelectorAll('.vision-chip')];
        const nameEl = root.querySelector('[data-caption-name]');
        const taglineEl = root.querySelector('[data-caption-tagline]');
        let index = 0;
        let timer = null;

        const preload = (entry) => {
          for (const device of ['laptop', 'phone']) {
            const img = new Image();
            img.src = '/showcase/' + entry.id + '-' + device + '.jpg';
          }
        };

        const show = (next) => {
          index = (next + visions.length) % visions.length;
          const entry = visions[index];
          imgs.forEach((img) => {
            const device = img.dataset.device;
            img.src = '/showcase/' + entry.id + '-' + device + '.jpg';
            img.alt = 'A reading app screen in the ' + entry.name + ' vision on a ' + device;
          });
          nameEl.textContent = entry.name;
          taglineEl.textContent = entry.tagline;
          chips.forEach((chip, i) => chip.setAttribute('aria-pressed', String(i === index)));
          preload(visions[(index + 1) % visions.length]);
        };

        const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

        chips.forEach((chip, i) => chip.addEventListener('click', () => { stop(); show(i); }));

        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        preload(visions[1]);
        if (!calm) {
          timer = setInterval(() => { if (!document.hidden) show(index + 1); }, 3500);
          root.addEventListener('focusin', stop);
          root.addEventListener('pointerenter', stop);
        }
      })();
    </script>`;
}
