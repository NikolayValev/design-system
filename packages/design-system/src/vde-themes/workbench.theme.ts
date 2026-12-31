import type { VisionTheme } from "../vde-core";

export const workbenchTheme: VisionTheme = {
  id: "workbench",
  name: "Workbench",
  archetype: "Paper and Ink",
  description:
    "Off-white paper, black ink, 2px rules, hard offset shadows and one yellow.",
  family: "technical",
  tagline: "Black ink on paper, with one yellow to point with.",
  summary:
    "Workbench draws everything as a flat block with a 2px ink rule and a hard shadow. Buttons press down onto that shadow and nothing else moves. Yellow marks the one thing to look at, so use it once per view.",
  bestFor: ["Portfolios", "Project indexes", "Small tools"],
  mood: ["plain", "sturdy", "direct"],
  defaultMode: "light",
  colors: {
    light: {
      background: "oklch(0.952 0.0083 91.5)",
      foreground: "oklch(0.1776 0 0)",
      surface: "oklch(1 0 0)",
      surfaceForeground: "oklch(0.1776 0 0)",
      accent: "oklch(0.8789 0.1617 90.9)",
      accentForeground: "oklch(0.1776 0 0)",
      secondary: "oklch(0.9126 0.0125 91.5)",
      secondaryForeground: "oklch(0.1776 0 0)",
      muted: "oklch(0.9126 0.0125 91.5)",
      mutedForeground: "oklch(0.3985 0.0122 87.5)",
      border: "oklch(0.1776 0 0)",
      input: "oklch(0.1776 0 0)",
      ring: "oklch(0.1776 0 0)",
      danger: "oklch(0.5013 0.1783 28.7)",
      dangerForeground: "oklch(1 0 0)",
      chart1: "oklch(0.52 0.17 258)",
      chart2: "oklch(0.64 0.18 45)",
      chart3: "oklch(0.62 0.115 165)",
      chart4: "oklch(0.45 0.18 355)",
      chart5: "oklch(0.66 0.13 90)",
    },
    dark: {
      background: "oklch(0.1871 0.0043 84.6)",
      foreground: "oklch(0.9316 0.0128 86.8)",
      surface: "oklch(0.2307 0.0059 91.6)",
      surfaceForeground: "oklch(0.9316 0.0128 86.8)",
      // The same yellow in both modes, always with ink on it.
      accent: "oklch(0.8789 0.1617 90.9)",
      accentForeground: "oklch(0.1776 0 0)",
      secondary: "oklch(0.2805 0.0073 95.3)",
      secondaryForeground: "oklch(0.9316 0.0128 86.8)",
      muted: "oklch(0.2805 0.0073 95.3)",
      mutedForeground: "oklch(0.7495 0.0169 82.8)",
      border: "oklch(0.9316 0.0128 86.8)",
      input: "oklch(0.9316 0.0128 86.8)",
      ring: "oklch(0.9316 0.0128 86.8)",
      danger: "oklch(0.7582 0.1448 29)",
      dangerForeground: "oklch(0.1776 0 0)",
      chart1: "oklch(0.62 0.15 255)",
      chart2: "oklch(0.68 0.17 48)",
      chart3: "oklch(0.68 0.125 165)",
      chart4: "oklch(0.55 0.2 355)",
      chart5: "oklch(0.69 0.14 90)",
    },
  },
  artisticPillars: {
    typographyArchitecture: {
      // Archivo Black is wide, so it is set a step smaller than the core scale.
      scale: { body: "1", display: "0.8" },
      lineHeight: { tight: "1.1", normal: "1.5", relaxed: "1.6" },
      fontStack: {
        body: '"Space Grotesk", system-ui, sans-serif',
        display: '"Archivo Black", "Arial Black", sans-serif',
        mono: '"JetBrains Mono", "Consolas", monospace',
      },
      letterSpacing: { tight: "-0.01em", normal: "0em", wide: "0.02em" },
    },
    surfacePhysics: {
      transparency: "1",
      blur: "0px",
      texture: "none",
      grain: "0",
    },
    boundaryLogic: {
      borderWeight: "2px",
      // Square, chips included. The rule and the shadow are both straight lines.
      radius: {
        surface: "0px",
        control: "0px",
        pill: "0px",
      },
      sharpness: "1",
    },
    shadowLightEngine: {
      // The ink colour, so the shadow turns light with the text in dark mode.
      hardOffset: "5px 5px 0 0 var(--vde-color-border)",
      neonGlow: "0 0 0 rgba(0, 0, 0, 0)",
      ambientOcclusion: "5px 5px 0 0 var(--vde-color-border)",
    },
    motionSignature: {
      duration: { fast: "120ms", normal: "150ms", slow: "220ms" },
      easing: {
        standard: "cubic-bezier(0, 0, 0.2, 1)",
        emphatic: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      physics: "press",
    },
  },
  ornaments: {
    grain: false,
    glow: false,
    texture: false,
  },
};
