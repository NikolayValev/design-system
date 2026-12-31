import React from "react";

export interface MotionSafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  /** What the image shows. Pass `""` when the text beside it already says so. */
  alt: string;
  /**
   * A still frame, shown instead of `src` to people who ask their device for
   * reduced motion. Only an animated image needs one.
   */
  still?: string;
}

/**
 * MotionSafeImage — an `img` that swaps an animated GIF or WebP for a still
 * under `prefers-reduced-motion`. The stylesheet can stop CSS animation but
 * not an animated file, so the file itself has to change. The browser makes
 * the choice before downloading, so only one of the two is fetched.
 *
 * @example
 * ```tsx
 * <MotionSafeImage src="/demo.gif" still="/demo.png" alt="Switching visions" />
 * ```
 */
export const MotionSafeImage = React.forwardRef<
  HTMLImageElement,
  MotionSafeImageProps
>(
  (
    { src, alt, still, loading = "lazy", decoding = "async", ...props },
    ref,
  ) => (
    <picture className="contents">
      {still ? (
        <source media="(prefers-reduced-motion: reduce)" srcSet={still} />
      ) : null}
      <img
        ref={ref}
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        {...props}
      />
    </picture>
  ),
);

MotionSafeImage.displayName = "MotionSafeImage";
