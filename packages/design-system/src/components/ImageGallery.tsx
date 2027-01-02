import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Button } from "./Button";
import { MotionSafeImage } from "./MotionSafeImage";

export interface GalleryImage {
  src: string;
  /** What the image shows. It names the button that opens it. */
  alt: string;
  /** A still frame for people who ask for reduced motion, if `src` is animated. */
  still?: string;
  /** A smaller file for the grid. Defaults to `src`. */
  thumbnail?: string;
}

export interface ImageGalleryLabels {
  /** Starts the name of the button on each image, before its `alt`. */
  enlarge: string;
  previous: string;
  next: string;
  close: string;
  /** Read out as you step through, with the image's place in the set. */
  position: (index: number, total: number) => string;
}

export interface ImageGalleryProps extends Omit<
  React.HTMLAttributes<HTMLUListElement>,
  "children"
> {
  /** Names the viewer for screen readers: "Agora screenshots". */
  label: string;
  images: GalleryImage[];
  /**
   * The shape every image is cropped to in the grid, from the top. The viewer
   * always shows the whole image. Use `tall` for phone screenshots.
   */
  ratio?: "wide" | "square" | "tall";
  /** The viewer's words, to translate them. */
  labels?: Partial<ImageGalleryLabels>;
  /**
   * Where the viewer is rendered. Defaults to `document.body`. Pass the element
   * you gave `VisionProvider` as `targetElement` when a vision is scoped to
   * part of the page.
   */
  container?: HTMLElement | null;
}

const defaultLabels: ImageGalleryLabels = {
  enlarge: "Enlarge",
  previous: "Previous image",
  next: "Next image",
  close: "Close",
  position: (index, total) => `Image ${index} of ${total}`,
};

const ratioClasses: Record<NonNullable<ImageGalleryProps["ratio"]>, string> = {
  wide: "aspect-[16/10]",
  square: "aspect-square",
  tall: "aspect-[4/5]",
};

/** Columns by how many images there are, so no row is left with one image. */
function columnClasses(count: number, tall: boolean): string {
  if (count === 1) return "";
  if (count === 2) return tall ? "grid-cols-2" : "sm:grid-cols-2";
  if (count === 3) return tall ? "grid-cols-3" : "sm:grid-cols-3";
  if (count % 4 === 0) return "grid-cols-2 lg:grid-cols-4";
  if (count % 3 === 0) return "grid-cols-2 sm:grid-cols-3";
  return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";
}

/*
 * Square, for an icon. The padding is marked important because it has to beat the
 * one from the button's size, and Tailwind v4 orders the two the other way round.
 */
const arrowButtonClasses = "w-11 shrink-0 !px-0";

function Arrow({ back = false }: { back?: boolean }): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d={back ? "M13 8H3M7 4 3 8l4 4" : "M3 8h10M9 4l4 4-4 4"} />
    </svg>
  );
}

/**
 * ImageGallery — a grid of screenshots or photos that open whole in a
 * full-screen viewer. The left and right arrow keys step through them, Escape
 * or a click beside the image closes the viewer, and focus goes back to the
 * image it was opened from. The viewer is one fixed size, so its buttons stay
 * under the pointer however the images differ.
 *
 * @example
 * ```tsx
 * <ImageGallery
 *   label="Agora screenshots"
 *   images={[
 *     { src: "/board.webp", alt: "The ticket board" },
 *     { src: "/run.gif", still: "/run.webp", alt: "A run in progress" },
 *   ]}
 * />
 * ```
 */
export const ImageGallery = React.forwardRef<
  HTMLUListElement,
  ImageGalleryProps
>(
  (
    {
      label,
      images,
      ratio = "wide",
      labels,
      container,
      className = "",
      ...props
    },
    ref,
  ) => {
    const words = { ...defaultLabels, ...labels };
    const [open, setOpen] = React.useState(false);
    const [index, setIndex] = React.useState(0);
    const opener = React.useRef<HTMLButtonElement | null>(null);
    const total = images.length;
    // Guards against a list that got shorter while the viewer was open.
    const current = images[Math.min(index, total - 1)];

    const step = (by: number): void =>
      setIndex((from) => (Math.min(from, total - 1) + by + total) % total);

    if (!current) return null;

    return (
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <ul
          ref={ref}
          className={[
            "m-0 grid list-none p-0 [gap:var(--vde-space-md)]",
            columnClasses(total, ratio === "tall"),
            className,
          ].join(" ")}
          data-vde-component="image-gallery"
          {...props}
        >
          {images.map((image, i) => (
            <li key={image.src} className="min-w-0">
              <button
                type="button"
                aria-label={`${words.enlarge}: ${image.alt}`}
                aria-haspopup="dialog"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setIndex(i);
                  setOpen(true);
                }}
                className="block w-full cursor-zoom-in overflow-hidden border p-0 [background:var(--vde-color-muted)] [border-color:var(--vde-color-border)] [border-width:var(--vde-border-width)] [border-radius:var(--vde-radius-surface)] focus-visible:[outline:2px_solid_var(--vde-color-ring)] focus-visible:[outline-offset:2px]"
              >
                <MotionSafeImage
                  src={image.thumbnail ?? image.src}
                  still={image.still}
                  alt=""
                  className={`block w-full object-cover object-top ${ratioClasses[ratio]}`}
                />
              </button>
            </li>
          ))}
        </ul>

        <DialogPrimitive.Portal container={container}>
          {/* Behind an opaque viewer, but it is what stops the page scrolling. */}
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 [background:var(--vde-color-background)]" />
          <DialogPrimitive.Content
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              opener.current?.focus();
            }}
            onKeyDown={(event) => {
              if (total < 2) return;
              if (event.key === "ArrowRight") step(1);
              if (event.key === "ArrowLeft") step(-1);
            }}
            className="fixed inset-0 z-50 flex flex-col [padding:var(--vde-space-md)] [padding-bottom:max(var(--vde-space-md),env(safe-area-inset-bottom))] [padding-top:max(var(--vde-space-md),env(safe-area-inset-top))] [background:var(--vde-color-background)] [color:var(--vde-color-foreground)] [font-family:var(--vde-font-body)]"
          >
            <DialogPrimitive.Title className="sr-only">
              {label}
            </DialogPrimitive.Title>

            <div className="flex shrink-0 [gap:var(--vde-space-sm)]">
              {total > 1 ? (
                <>
                  <Button
                    variant="outline"
                    size="lg"
                    className={arrowButtonClasses}
                    aria-label={words.previous}
                    onClick={() => step(-1)}
                  >
                    <Arrow back />
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className={arrowButtonClasses}
                    aria-label={words.next}
                    onClick={() => step(1)}
                  >
                    <Arrow />
                  </Button>
                </>
              ) : null}
              <DialogPrimitive.Close asChild>
                <Button variant="outline" size="lg" className="ms-auto">
                  {words.close}
                </Button>
              </DialogPrimitive.Close>
            </div>

            {/* The space around the image closes the viewer, as a backdrop would. */}
            <div
              data-vde-part="backdrop"
              onClick={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
              className="flex min-h-0 flex-1 items-center justify-center [padding-top:var(--vde-space-md)]"
            >
              <MotionSafeImage
                key={current.src}
                src={current.src}
                still={current.still}
                alt={current.alt}
                loading="eager"
                className="block max-h-full max-w-full border [border-color:var(--vde-color-border)] [border-width:var(--vde-border-width)]"
              />
            </div>

            {total > 1 ? (
              <p className="sr-only" aria-live="polite">
                {words.position(Math.min(index, total - 1) + 1, total)}
              </p>
            ) : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  },
);

ImageGallery.displayName = "ImageGallery";
