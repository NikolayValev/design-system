import type { ThemeMode, VisionColors, VisionTheme } from "./types";

/*
 * Contrast measurement for the floor. `scripts/validate-design-floors.mjs`
 * fails the build on anything below AA, and the portal's floor report renders
 * the same numbers, so both read them from here rather than each keeping a copy
 * of the colour maths.
 */

/** WCAG AA for body-sized text. */
export const AA_NORMAL_TEXT = 4.5;

/** Pairs that carry body-sized text in every vision, so each one owes AA. */
export const FLOOR_TEXT_PAIRS: ReadonlyArray<
  readonly [keyof VisionColors, keyof VisionColors]
> = [
  ["foreground", "background"],
  ["mutedForeground", "background"],
  ["surfaceForeground", "surface"],
  ["mutedForeground", "surface"],
  ["accentForeground", "accent"],
  ["secondaryForeground", "secondary"],
  ["dangerForeground", "danger"],
];

type LinearRGB = [number, number, number];

/** oklch(L C H) to linear sRGB, via Oklab. */
function oklchToLinearSRGB(L: number, C: number, H: number): LinearRGB {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);

  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function hslToLinearSRGB(h: number, s: number, l: number): LinearRGB {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  ) as LinearRGB;
}

/**
 * Parses an `oklch(L C H)` or `hsl(H S% L%)` colour into linear sRGB.
 * Returns `null` for anything that isn't one flat colour, such as a gradient.
 */
export function parseFlatColor(value: string): LinearRGB | null {
  const oklch = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/i.exec(
    value.trim(),
  );
  if (oklch) {
    return oklchToLinearSRGB(
      Number(oklch[1]),
      Number(oklch[2]),
      Number(oklch[3]),
    );
  }
  const hsl = /^hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\s*\)$/i.exec(
    value.trim(),
  );
  if (hsl) {
    return hslToLinearSRGB(
      Number(hsl[1]),
      Number(hsl[2]) / 100,
      Number(hsl[3]) / 100,
    );
  }
  return null;
}

function luminance([r, g, b]: LinearRGB): number {
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  return 0.2126 * clamp(r) + 0.7152 * clamp(g) + 0.0722 * clamp(b);
}

/** WCAG contrast ratio between two colour strings, or `null` if either isn't flat. */
export function contrastRatio(
  foreground: string,
  background: string,
): number | null {
  const fg = parseFlatColor(foreground);
  const bg = parseFlatColor(background);
  if (!fg || !bg) return null;
  const a = luminance(fg);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

export interface ContrastMeasurement {
  mode: ThemeMode;
  foreground: keyof VisionColors;
  background: keyof VisionColors;
  /** `null` when one side isn't a flat colour and can't be measured. */
  ratio: number | null;
  passes: boolean | null;
}

/** Measures every floor text pair of a vision, in both modes. */
export function measureVisionContrast(
  vision: VisionTheme,
): ContrastMeasurement[] {
  const modes: ThemeMode[] = ["light", "dark"];
  return modes.flatMap((mode) =>
    FLOOR_TEXT_PAIRS.map(([foreground, background]) => {
      const colors = vision.colors[mode];
      const ratio = contrastRatio(colors[foreground], colors[background]);
      return {
        mode,
        foreground,
        background,
        ratio,
        passes: ratio === null ? null : ratio >= AA_NORMAL_TEXT,
      };
    }),
  );
}
