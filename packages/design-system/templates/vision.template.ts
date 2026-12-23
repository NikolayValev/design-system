/*
 * A starting point for your own vision. Copy this file, rename the export and
 * the id, and change the values. Every field is required, because every
 * component reads every token.
 *
 * Then check it against the floors:
 *
 *   import { checkVisionFloors } from "@nikolayvalev/design-system";
 *   const { violations } = checkVisionFloors(harborTheme);
 *   // [] means it passes. Otherwise each entry says what failed and by how much,
 *   // e.g. "light: accentForeground on accent is 3.12:1 (needs 4.5:1)".
 *
 * The guide, docs/MAKE_YOUR_OWN_VISION.md, walks through each group below.
 *
 * In your app, change the import below to
 *   import type { VisionTheme } from "@nikolayvalev/design-system";
 * It points into this repo's source so the template is type-checked and tested
 * here (src/vde-core/floors.test.ts runs it through checkVisionFloors).
 */
import type { VisionTheme } from "../src/vde-core";

export const harborTheme: VisionTheme = {
  // ── Identity ──────────────────────────────────────────────────────────────
  // id is what VisionProvider and the CSS file name use: lowercase, underscores.
  id: "harbor",
  name: "Harbor",
  archetype: "Coastal Utility",
  description: "Sea-glass neutrals, firm corners and brisk, practical motion.",
  // One of: editorial, minimal, technical, atmospheric, expressive.
  family: "minimal",
  tagline: "Calm, salt-washed surfaces for tools people use all day.",
  summary:
    "Harbor pairs cool sea-glass neutrals with one deep navy accent. Corners stay crisp and motion stays short, so the interface feels sturdy rather than decorative.",
  bestFor: ["Operations dashboards", "Logistics tools", "Internal admin apps"],
  mood: ["steady", "practical", "cool"],
  // The mode used when the user hasn't picked one and the OS doesn't say.
  defaultMode: "light",

  // ── Colour ────────────────────────────────────────────────────────────────
  // OKLCH only: oklch(lightness chroma hue). Seven text pairs must reach
  // 4.5:1 in both modes: foreground and mutedForeground on background,
  // surfaceForeground and mutedForeground on surface, and each *Foreground on
  // accent, secondary and danger. Lightness does most of the work: keep text
  // and its background at least about 0.45 apart.
  colors: {
    light: {
      background: "oklch(0.97 0.008 215)",
      foreground: "oklch(0.25 0.03 240)",
      surface: "oklch(0.995 0.004 215)",
      surfaceForeground: "oklch(0.25 0.03 240)",
      accent: "oklch(0.42 0.11 250)",
      accentForeground: "oklch(0.98 0.005 215)",
      secondary: "oklch(0.91 0.02 200)",
      secondaryForeground: "oklch(0.27 0.03 240)",
      muted: "oklch(0.94 0.012 210)",
      mutedForeground: "oklch(0.47 0.03 235)",
      border: "oklch(0.87 0.015 215)",
      input: "oklch(0.96 0.008 215)",
      ring: "oklch(0.55 0.12 250)",
      danger: "oklch(0.53 0.18 27)",
      dangerForeground: "oklch(0.98 0.005 215)",
      chart1: "oklch(0.55 0.12 250)",
      chart2: "oklch(0.64 0.1 190)",
      chart3: "oklch(0.72 0.11 85)",
      chart4: "oklch(0.6 0.09 150)",
      chart5: "oklch(0.6 0.13 30)",
    },
    dark: {
      background: "oklch(0.19 0.02 240)",
      foreground: "oklch(0.93 0.01 215)",
      surface: "oklch(0.23 0.025 240)",
      surfaceForeground: "oklch(0.93 0.01 215)",
      accent: "oklch(0.74 0.11 235)",
      accentForeground: "oklch(0.18 0.02 240)",
      secondary: "oklch(0.31 0.025 230)",
      secondaryForeground: "oklch(0.93 0.01 215)",
      muted: "oklch(0.27 0.02 235)",
      mutedForeground: "oklch(0.72 0.02 220)",
      border: "oklch(0.35 0.025 235)",
      input: "oklch(0.27 0.02 235)",
      ring: "oklch(0.76 0.11 235)",
      danger: "oklch(0.55 0.17 27)",
      dangerForeground: "oklch(0.98 0.005 215)",
      chart1: "oklch(0.74 0.11 235)",
      chart2: "oklch(0.74 0.1 190)",
      chart3: "oklch(0.8 0.11 85)",
      chart4: "oklch(0.72 0.09 150)",
      chart5: "oklch(0.7 0.13 30)",
    },
  },

  artisticPillars: {
    // ── Type ────────────────────────────────────────────────────────────────
    // scale multiplies the core type scale. Body line-height must be 1.5 or
    // more, and body letter-spacing no tighter than -0.006em.
    typographyArchitecture: {
      scale: { body: "1", display: "1.06" },
      lineHeight: { tight: "1.2", normal: "1.55", relaxed: "1.75" },
      fontStack: {
        body: '"Inter", "Segoe UI", sans-serif',
        display: '"Inter", "Segoe UI", sans-serif',
        mono: '"IBM Plex Mono", "Consolas", monospace',
      },
      letterSpacing: { tight: "-0.01em", normal: "0em", wide: "0.04em" },
    },
    // ── Surface ─────────────────────────────────────────────────────────────
    surfacePhysics: {
      transparency: "1",
      blur: "0px",
      texture: "none",
      grain: "0",
    },
    // ── Edges ───────────────────────────────────────────────────────────────
    // Pick one device to define an edge: a hairline (borderWeight above 0)
    // with at most a 12px-blur shadow, or no hairline and a shadow. Surface
    // radius can't be a pill, because cards need corners to hold content.
    boundaryLogic: {
      borderWeight: "1px",
      radius: { surface: "0.5rem", control: "0.375rem", pill: "9999px" },
      sharpness: "0.6",
    },
    shadowLightEngine: {
      hardOffset: "2px 2px 0 rgba(20, 34, 56, 0.16)",
      neonGlow: "0 0 0 rgba(0, 0, 0, 0)",
      ambientOcclusion: "0 1px 3px -1px rgba(20, 34, 56, 0.18)",
    },
    // ── Motion ──────────────────────────────────────────────────────────────
    // The standard easing drives every control transition, so it can't
    // overshoot. Save springy curves for emphatic. Reduced motion collapses
    // every duration for users who ask for it.
    motionSignature: {
      duration: { fast: "110ms", normal: "180ms", slow: "280ms" },
      easing: {
        standard: "cubic-bezier(0.2, 0.7, 0.2, 1)",
        emphatic: "cubic-bezier(0.2, 1, 0.3, 1)",
      },
      physics: "brisk",
    },
  },

  // Optional decoration layers, used by the expressive components.
  ornaments: {
    grain: false,
    glow: false,
    texture: false,
  },
};
