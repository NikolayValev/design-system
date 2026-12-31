/*
 * Exports a vision as Design Tokens Community Group (DTCG) JSON, format
 * 2025.10: https://www.designtokens.org/tr/2025.10/format/
 *
 * One file per vision and mode, with the same token names in every file, so
 * a tool can switch visions or modes by swapping the file. Colours keep their
 * OKLCH value exactly and carry an sRGB hex fallback for tools that only read
 * hex. Values with no DTCG type (gradients, textures, the "physics" label) are
 * left out rather than forced into a type they don't fit.
 */
import type { ThemeMode, VisionColors, VisionTheme } from "./types";

export interface DTCGToken {
  $type: string;
  $value: unknown;
  $description?: string;
}

export interface DTCGGroup {
  [key: string]:
    | DTCGToken
    | DTCGGroup
    | string
    | Record<string, unknown>
    | undefined;
  $description?: string;
  $extensions?: Record<string, unknown>;
}

/** The DTCG format version these files follow. */
export const DTCG_FORMAT_VERSION = "2025.10";

const COLOR_NAMES: Record<keyof VisionColors, string> = {
  background: "background",
  foreground: "foreground",
  surface: "surface",
  surfaceForeground: "surface-foreground",
  accent: "accent",
  accentForeground: "accent-foreground",
  secondary: "secondary",
  secondaryForeground: "secondary-foreground",
  muted: "muted",
  mutedForeground: "muted-foreground",
  border: "border",
  input: "input",
  ring: "ring",
  danger: "danger",
  dangerForeground: "danger-foreground",
  chart1: "chart-1",
  chart2: "chart-2",
  chart3: "chart-3",
  chart4: "chart-4",
  chart5: "chart-5",
};

const round = (value: number, places = 4): number => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

/** sRGB hex for an OKLCH colour, clamped into gamut. */
function oklchToHex(L: number, C: number, H: number): string {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return (
    "#" +
    linear
      .map((v) => {
        const c = Math.max(0, Math.min(1, v));
        const srgb =
          c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
        return Math.round(srgb * 255)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}

function colorToken(value: string): DTCGToken {
  const match = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/i.exec(
    value.trim(),
  );
  if (!match) {
    throw new Error(`Expected an oklch() colour, got "${value}"`);
  }
  const [L, C, H] = [Number(match[1]), Number(match[2]), Number(match[3])];
  return {
    $type: "color",
    $value: {
      colorSpace: "oklch",
      components: [L, C, H],
      alpha: 1,
      hex: oklchToHex(L, C, H),
    },
  };
}

/** `"1rem"` or `"2px"` as a DTCG dimension. */
function dimensionToken(value: string): DTCGToken {
  const match = /^(-?[\d.]+)(px|rem)$/.exec(value.trim());
  if (!match) {
    throw new Error(`Expected a px or rem dimension, got "${value}"`);
  }
  return {
    $type: "dimension",
    $value: { value: Number(match[1]), unit: match[2] },
  };
}

function durationToken(value: string): DTCGToken {
  const match = /^([\d.]+)(ms|s)$/.exec(value.trim());
  if (!match) {
    throw new Error(`Expected a duration in ms or s, got "${value}"`);
  }
  return {
    $type: "duration",
    $value: { value: Number(match[1]), unit: match[2] },
  };
}

function cubicBezierToken(value: string): DTCGToken {
  if (value.trim() === "linear") {
    return { $type: "cubicBezier", $value: [0, 0, 1, 1] };
  }
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(value.trim());
  const points = match?.[1].split(",").map((n) => Number(n.trim()));
  if (!points || points.length !== 4 || points.some(Number.isNaN)) {
    throw new Error(`Expected cubic-bezier() or linear, got "${value}"`);
  }
  return { $type: "cubicBezier", $value: points };
}

function fontFamilyToken(stack: string): DTCGToken {
  const families = stack
    .split(",")
    .map((f) => f.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
  return { $type: "fontFamily", $value: families };
}

function numberToken(value: string, description?: string): DTCGToken {
  const n = Number(value);
  if (Number.isNaN(n)) {
    throw new Error(`Expected a number, got "${value}"`);
  }
  return description
    ? { $type: "number", $value: n, $description: description }
    : { $type: "number", $value: n };
}

/** `"-0.01em"` as a number of ems; DTCG dimensions allow only px and rem. */
function emToken(value: string): DTCGToken {
  const match = /^(-?[\d.]+)em$/.exec(value.trim());
  if (!match) {
    throw new Error(`Expected an em value, got "${value}"`);
  }
  return numberToken(
    match[1],
    "Letter spacing in em, relative to the font size.",
  );
}

/** Splits a CSS colour (oklch, or rgba or hsl with alpha) into a DTCG colour value. */
function cssColorValue(value: string): Record<string, unknown> | null {
  const rgba =
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(
      value,
    );
  if (rgba) {
    const [r, g, b] = [rgba[1], rgba[2], rgba[3]].map((n) =>
      round(Number(n) / 255),
    );
    return {
      colorSpace: "srgb",
      components: [r, g, b],
      alpha: rgba[4] === undefined ? 1 : Number(rgba[4]),
    };
  }
  const hsl =
    /^hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\s*(?:\/\s*([\d.]+)\s*)?\)$/.exec(
      value,
    );
  if (hsl) {
    return {
      colorSpace: "hsl",
      components: [Number(hsl[1]), Number(hsl[2]), Number(hsl[3])],
      alpha: hsl[4] === undefined ? 1 : Number(hsl[4]),
    };
  }
  if (/^oklch\(/.test(value)) {
    return colorToken(value).$value as Record<string, unknown>;
  }
  return null;
}

/** A CSS box-shadow list as a DTCG shadow, or `null` when a layer can't be read. */
function shadowToken(value: string): DTCGToken | null {
  const layers = value.split(/,(?![^()]*\))/).map((layer) => layer.trim());
  const parsed = layers.map((layer) => {
    const inset = /^inset\s+/.test(layer);
    const body = layer.replace(/^inset\s+/, "");
    const colorStart = body.search(/(rgba?|hsl|oklch)\(/);
    if (colorStart === -1) return null;
    const color = cssColorValue(body.slice(colorStart).trim());
    const lengths = body
      .slice(0, colorStart)
      .trim()
      .split(/\s+/)
      .map((part) => /^(-?[\d.]+)(px)?$/.exec(part));
    if (
      !color ||
      lengths.length < 2 ||
      lengths.length > 4 ||
      lengths.some((m) => !m)
    )
      return null;
    const [x, y, blur = 0, spread = 0] = lengths.map((m) => Number(m![1]));
    const px = (n: number) => ({ value: n, unit: "px" });
    return {
      color,
      offsetX: px(x),
      offsetY: px(y),
      blur: px(blur),
      spread: px(spread),
      inset,
    };
  });
  if (parsed.some((layer) => layer === null)) return null;
  return { $type: "shadow", $value: parsed.length === 1 ? parsed[0] : parsed };
}

/**
 * A `linear-gradient()` of rgba stops as a DTCG gradient. DTCG gradients hold
 * only stops, so the angle goes in the description.
 */
function gradientToken(value: string): DTCGToken | null {
  const match = /^linear-gradient\((.*)\)$/.exec(value.trim());
  if (!match) return null;
  const parts = match[1].split(/,(?![^()]*\))/).map((part) => part.trim());
  const angle = /^-?[\d.]+deg$/.test(parts[0]) ? parts.shift() : undefined;
  const stops = parts.map((part) => {
    const stop = /^(.*\))\s+([\d.]+)%$/.exec(part);
    const color = stop ? cssColorValue(stop[1]) : null;
    return stop && color
      ? { color, position: round(Number(stop[2]) / 100) }
      : null;
  });
  if (stops.length < 2 || stops.some((stop) => stop === null)) return null;
  return {
    $type: "gradient",
    $value: stops,
    ...(angle ? { $description: `A linear gradient at ${angle}.` } : {}),
  };
}

/**
 * A shadow may take its colour from the palette, such as
 * `var(--vde-color-border)`, so that it changes with the mode. DTCG files have
 * no CSS variables, so the reference becomes that mode's colour.
 */
function resolveColorVariables(css: string, colors: VisionColors): string {
  return css.replace(/var\(--vde-color-([a-z0-9-]+)\)/g, (match, name) => {
    const key = (Object.keys(COLOR_NAMES) as Array<keyof VisionColors>).find(
      (slot) => COLOR_NAMES[slot] === name,
    );
    return key ? colors[key] : match;
  });
}

function colorGroup(colors: VisionColors): DTCGGroup {
  const group: DTCGGroup = {};
  for (const key of Object.keys(COLOR_NAMES) as Array<keyof VisionColors>) {
    // A vision may paint a surface with a gradient; DTCG types that as a gradient, not a colour.
    group[COLOR_NAMES[key]] =
      gradientToken(colors[key]) ?? colorToken(colors[key]);
  }
  return group;
}

/**
 * One vision in one mode as a DTCG token document. Token names match the
 * `--vde-*` CSS variables where one exists (`color.accent` is
 * `--vde-color-accent`).
 */
export function visionToDTCG(
  vision: VisionTheme,
  mode: ThemeMode = vision.defaultMode,
): DTCGGroup {
  const {
    typographyArchitecture: type,
    boundaryLogic: edge,
    shadowLightEngine: light,
    motionSignature: motion,
  } = vision.artisticPillars;

  const shadow: DTCGGroup = {};
  for (const [name, css] of [
    ["ambient", light.ambientOcclusion],
    ["hard", light.hardOffset],
    ["neon", light.neonGlow],
  ] as const) {
    const token = shadowToken(resolveColorVariables(css, vision.colors[mode]));
    if (token) shadow[name] = token;
  }

  return {
    $description: `${vision.name} (${mode}): ${vision.tagline}`,
    $extensions: {
      "com.nikolayvalev.design-system": {
        vision: vision.id,
        mode,
        family: vision.family,
        format: DTCG_FORMAT_VERSION,
      },
    },
    color: colorGroup(vision.colors[mode]),
    font: {
      body: fontFamilyToken(type.fontStack.body),
      display: fontFamilyToken(type.fontStack.display),
      mono: fontFamilyToken(type.fontStack.mono),
    },
    "line-height": {
      tight: numberToken(type.lineHeight.tight),
      normal: numberToken(type.lineHeight.normal),
      relaxed: numberToken(type.lineHeight.relaxed),
    },
    "letter-spacing": {
      tight: emToken(type.letterSpacing.tight),
      normal: emToken(type.letterSpacing.normal),
      wide: emToken(type.letterSpacing.wide),
    },
    "type-scale": {
      body: numberToken(
        type.scale.body,
        "Multiplier on the core type scale for body text.",
      ),
      display: numberToken(
        type.scale.display,
        "Multiplier on the core type scale for display text.",
      ),
    },
    radius: {
      surface: dimensionToken(edge.radius.surface),
      control: dimensionToken(edge.radius.control),
      pill: dimensionToken(edge.radius.pill),
    },
    "border-width": dimensionToken(edge.borderWeight),
    shadow,
    motion: {
      duration: {
        fast: durationToken(motion.duration.fast),
        normal: durationToken(motion.duration.normal),
        slow: durationToken(motion.duration.slow),
      },
      easing: {
        standard: cubicBezierToken(motion.easing.standard),
        emphatic: cubicBezierToken(motion.easing.emphatic),
      },
    },
  };
}
