import React from "react";

export interface AtmosphereProviderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  fixedBackground?: boolean;
  intensity?: "soft" | "normal" | "strong";
  mode?: "auto" | "archive" | "nexus" | "none";
}

const archiveOpacityClass: Record<
  NonNullable<AtmosphereProviderProps["intensity"]>,
  string
> = {
  soft: "[opacity:calc(var(--vde-atmosphere-archive-layer,_1)_*_var(--vde-atmosphere-archive-opacity,_0.16)_*_0.6)]",
  normal:
    "[opacity:calc(var(--vde-atmosphere-archive-layer,_1)_*_var(--vde-atmosphere-archive-opacity,_0.16)_*_1)]",
  strong:
    "[opacity:calc(var(--vde-atmosphere-archive-layer,_1)_*_var(--vde-atmosphere-archive-opacity,_0.16)_*_1.45)]",
};

const noiseOpacityClass: Record<
  NonNullable<AtmosphereProviderProps["intensity"]>,
  string
> = {
  soft: "[opacity:calc(var(--vde-atmosphere-archive-layer,_1)_*_var(--vde-atmosphere-noise-opacity,_0.08)_*_0.6)]",
  normal:
    "[opacity:calc(var(--vde-atmosphere-archive-layer,_1)_*_var(--vde-atmosphere-noise-opacity,_0.08)_*_1)]",
  strong:
    "[opacity:calc(var(--vde-atmosphere-archive-layer,_1)_*_var(--vde-atmosphere-noise-opacity,_0.08)_*_1.45)]",
};

const nexusOpacityClass: Record<
  NonNullable<AtmosphereProviderProps["intensity"]>,
  string
> = {
  soft: "[opacity:calc(var(--vde-atmosphere-nexus-layer,_0)_*_var(--vde-atmosphere-nexus-opacity,_0.85)_*_0.6)]",
  normal:
    "[opacity:calc(var(--vde-atmosphere-nexus-layer,_0)_*_var(--vde-atmosphere-nexus-opacity,_0.85)_*_1)]",
  strong:
    "[opacity:calc(var(--vde-atmosphere-nexus-layer,_0)_*_var(--vde-atmosphere-nexus-opacity,_0.85)_*_1.45)]",
};

const NOISE_FILTER_ID = "vde-atmosphere-noise-filter";

/*
 * `mode="auto"` used to pick the archive or nexus layer by checking the
 * vision's id against a hardcoded list. Both layers now render, and the
 * `--vde-atmosphere-archive-layer` and `--vde-atmosphere-nexus-layer` tokens
 * (1 or 0) decide which one shows, so a new vision picks its atmosphere in its
 * tokens. An explicit `mode` overrides the two tokens on this element.
 */
const modeClasses = [
  "data-[atmosphere-mode=archive]:[--vde-atmosphere-archive-layer:1]",
  "data-[atmosphere-mode=archive]:[--vde-atmosphere-nexus-layer:0]",
  "data-[atmosphere-mode=nexus]:[--vde-atmosphere-archive-layer:0]",
  "data-[atmosphere-mode=nexus]:[--vde-atmosphere-nexus-layer:1]",
].join(" ");

export const AtmosphereProvider = React.forwardRef<
  HTMLDivElement,
  AtmosphereProviderProps
>(
  (
    {
      children,
      className = "",
      fixedBackground = false,
      intensity = "normal",
      mode = "auto",
      ...props
    },
    ref,
  ) => {
    const layerPositionClass = fixedBackground
      ? "fixed inset-0"
      : "absolute inset-0";

    const classes = [
      "relative",
      "isolate",
      "overflow-hidden",
      "bg-[var(--vde-color-background)]",
      "text-[var(--vde-color-foreground)]",
      modeClasses,
      className,
    ].join(" ");

    return (
      <section
        ref={ref}
        className={classes}
        data-vde-component="atmosphere-provider"
        data-atmosphere-mode={mode}
        {...props}
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute h-0 w-0"
        >
          <filter id={NOISE_FILTER_ID}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              seed="17"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </svg>

        {mode !== "none" ? (
          <>
            <span
              aria-hidden="true"
              className={`${layerPositionClass} pointer-events-none [background-image:var(--vde-surface-texture)] ${archiveOpacityClass[intensity]}`}
            />
            <span
              aria-hidden="true"
              className={`${layerPositionClass} pointer-events-none bg-black mix-blend-multiply [filter:url(#${NOISE_FILTER_ID})] ${noiseOpacityClass[intensity]}`}
            />
          </>
        ) : null}

        {mode !== "none" ? (
          <span
            aria-hidden="true"
            className={`${layerPositionClass} pointer-events-none [background:var(--vde-atmosphere-mesh-gradient,_none)] [animation:var(--vde-atmosphere-motion,_none)] ${nexusOpacityClass[intensity]}`}
          />
        ) : null}

        <div className="relative z-10">{children}</div>
      </section>
    );
  },
);

AtmosphereProvider.displayName = "AtmosphereProvider";
