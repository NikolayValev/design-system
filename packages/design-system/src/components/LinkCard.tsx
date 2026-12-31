import React from "react";
import {
  aboveStretchedLinkClasses,
  metaClasses,
  stretchedLinkClasses,
} from "./stretched-link";

export interface LinkCardProps extends React.HTMLAttributes<HTMLElement> {
  href: string;
  heading: React.ReactNode;
  /** The heading's level, to fit the page around it. Defaults to `h3`. */
  headingAs?: "h2" | "h3" | "h4";
  description?: React.ReactNode;
  /**
   * An image or anything else, cropped from the top to `mediaRatio`. Decorative
   * by nature here, since the heading names the link: give an image `alt=""`.
   */
  media?: React.ReactNode;
  mediaRatio?: "wide" | "square";
  /** Beside the heading, such as a `Badge`. */
  badge?: React.ReactNode;
  /** One short line at the bottom edge: a type, a year, a stack. */
  meta?: React.ReactNode;
  /** A second link or button. It stays clickable on top of the card's own link. */
  action?: React.ReactNode;
  /** Your router's link component, such as Next's `Link`. Defaults to `a`. */
  linkAs?: React.ElementType;
}

const ratioClasses: Record<NonNullable<LinkCardProps["mediaRatio"]>, string> = {
  wide: "aspect-[16/10]",
  square: "aspect-square",
};

/**
 * LinkCard — a card that opens a page, with the whole card as the link. The
 * link's name is only the heading, so a screen reader doesn't read out the
 * entire card. Every image takes the same shape, whatever size the file is,
 * and `meta` sits on the bottom edge, so a row of cards lines up.
 *
 * @example
 * ```tsx
 * <LinkCard
 *   linkAs={Link}
 *   href="/projects/agora"
 *   heading="Agora"
 *   badge={<Badge>Active</Badge>}
 *   description="Turns a ticket into a pull request."
 *   media={<img src="/agora.webp" alt="" />}
 *   meta="App · TypeScript"
 * />
 * ```
 */
export const LinkCard = React.forwardRef<HTMLElement, LinkCardProps>(
  (
    {
      href,
      heading,
      headingAs: Heading = "h3",
      description,
      media,
      mediaRatio = "wide",
      badge,
      meta,
      action,
      linkAs: LinkComponent = "a",
      className = "",
      ...props
    },
    ref,
  ) => {
    const classes = [
      "group",
      "relative",
      "flex",
      "flex-col",
      "h-full",
      "min-w-0",
      "border",
      "[border-color:var(--vde-color-border)]",
      "[border-width:var(--vde-border-width)]",
      "[border-radius:var(--vde-radius-surface)]",
      "[background:var(--vde-color-surface)]",
      "[color:var(--vde-color-surface-foreground)]",
      "[font-family:var(--vde-font-body)]",
      "[box-shadow:var(--vde-link-card-shadow)]",
      "hover:[box-shadow:var(--vde-shadow-ambient)]",
      "focus-within:[box-shadow:var(--vde-shadow-ambient)]",
      "transition-[box-shadow]",
      "[transition-duration:var(--vde-motion-duration-fast)]",
      "[transition-timing-function:var(--vde-motion-easing-standard)]",
      className,
    ].join(" ");

    return (
      <article
        ref={ref}
        className={classes}
        data-vde-component="link-card"
        {...props}
      >
        {media ? (
          <div
            className={[
              "relative shrink-0 [border-bottom:var(--vde-border-width)_solid_var(--vde-color-border)]",
              ratioClasses[mediaRatio],
            ].join(" ")}
          >
            {/*
              Out of flow, so a tall image can't stretch the box past its ratio.
              The corners are the card's, less its border.
            */}
            <div className="absolute inset-0 overflow-hidden [background:var(--vde-color-muted)] [border-start-start-radius:max(0px,calc(var(--vde-radius-surface)-var(--vde-border-width)))] [border-start-end-radius:max(0px,calc(var(--vde-radius-surface)-var(--vde-border-width)))] [&_img]:block [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_img]:object-top">
              {media}
            </div>
          </div>
        ) : null}

        <div className="flex flex-1 flex-col [gap:var(--vde-space-xs)] [padding:var(--vde-space-md)]">
          <div className="flex items-start justify-between [gap:var(--vde-space-sm)]">
            <Heading className="m-0 min-w-0 font-semibold text-balance break-words [font-size:var(--vde-font-size-lead)] [line-height:var(--vde-line-height-normal)]">
              <LinkComponent
                href={href}
                className={`${stretchedLinkClasses} after:[outline-offset:2px] underline-offset-4 group-hover:underline`}
              >
                {heading}
              </LinkComponent>
            </Heading>
            {badge ? <span className="shrink-0">{badge}</span> : null}
          </div>

          {description ? (
            <p className="m-0 text-pretty [max-width:var(--vde-measure)] [font-size:var(--vde-font-size-body)] [line-height:var(--vde-line-height-normal)] [color:var(--vde-color-muted-foreground)]">
              {description}
            </p>
          ) : null}

          {meta || action ? (
            <div className="mt-auto flex flex-wrap items-center justify-between [gap:var(--vde-space-sm)] [padding-top:var(--vde-space-xs)]">
              {meta ? <p className={`m-0 ${metaClasses}`}>{meta}</p> : null}
              {action ? (
                <div className={aboveStretchedLinkClasses}>{action}</div>
              ) : null}
            </div>
          ) : null}
        </div>
      </article>
    );
  },
);

LinkCard.displayName = "LinkCard";
