import React from "react";
import {
  aboveStretchedLinkClasses,
  metaClasses,
  stretchedLinkClasses,
} from "./stretched-link";

export interface LinkListProps extends React.HTMLAttributes<HTMLUListElement> {
  children: React.ReactNode;
}

export interface LinkListItemProps extends Omit<
  React.LiHTMLAttributes<HTMLLIElement>,
  "children"
> {
  href: string;
  heading: React.ReactNode;
  description?: React.ReactNode;
  /** Beside the heading, such as a `Badge`. */
  badge?: React.ReactNode;
  /** One short word or two: a type, a year. Shown once there is room for its column. */
  meta?: React.ReactNode;
  /** A second link or button. It stays clickable on top of the row's own link. */
  action?: React.ReactNode;
  /** Your router's link component, such as Next's `Link`. Defaults to `a`. */
  linkAs?: React.ElementType;
}

/**
 * LinkList — one row per page to open, for a list where names and a line of
 * text do more than pictures. The whole row is the link. Rows share their
 * columns, so the text, the meta and the buttons line up down the list without
 * a fixed width. The layout follows the width of the list, not the screen: in
 * a narrow column each row stacks.
 *
 * @example
 * ```tsx
 * <LinkList>
 *   <LinkListItem
 *     href="/projects/agora"
 *     heading="Agora"
 *     badge={<Badge>Active</Badge>}
 *     description="Turns a ticket into a pull request."
 *     meta="App"
 *     action={<Button variant="outline">Open</Button>}
 *   />
 * </LinkList>
 * ```
 */
export const LinkList = React.forwardRef<HTMLUListElement, LinkListProps>(
  ({ className = "", children, ...props }, ref) => (
    <div className="[container-type:inline-size]">
      <ul
        ref={ref}
        className={[
          "m-0",
          "list-none",
          "p-0",
          "grid",
          "grid-cols-[minmax(0,1fr)_auto]",
          "[@container_(min-width:48rem)]:grid-cols-[fit-content(35%)_minmax(0,1fr)_auto_auto]",
          "border",
          "[border-color:var(--vde-color-border)]",
          "[border-width:var(--vde-border-width)]",
          "[border-radius:var(--vde-radius-surface)]",
          "[background:var(--vde-color-surface)]",
          "[color:var(--vde-color-surface-foreground)]",
          "[box-shadow:var(--vde-shadow-ambient)]",
          "[font-family:var(--vde-font-body)]",
          className,
        ].join(" ")}
        data-vde-component="link-list"
        {...props}
      >
        {children}
      </ul>
    </div>
  ),
);

LinkList.displayName = "LinkList";

const rowClasses = [
  "relative",
  "col-span-full",
  "grid",
  "grid-cols-subgrid",
  "items-center",
  "[column-gap:var(--vde-space-lg)]",
  "[row-gap:var(--vde-space-xs)]",
  "[padding-inline:var(--vde-space-md)]",
  "[padding-block:var(--vde-space-md)]",
  "[@container_(min-width:48rem)]:[padding-block:var(--vde-space-sm)]",
  "[&:not(:first-child)]:[border-top:var(--vde-border-width)_solid_var(--vde-color-border)]",
  // The rows' outer corners are the list's, less its border.
  "[--row-radius:max(0px,calc(var(--vde-radius-surface)-var(--vde-border-width)))]",
  "first:[border-start-start-radius:var(--row-radius)]",
  "first:[border-start-end-radius:var(--row-radius)]",
  "last:[border-end-start-radius:var(--row-radius)]",
  "last:[border-end-end-radius:var(--row-radius)]",
  "hover:[background:var(--vde-color-muted)]",
  "transition-[background-color]",
  "[transition-duration:var(--vde-motion-duration-fast)]",
  "[transition-timing-function:var(--vde-motion-easing-standard)]",
].join(" ");

/** One row of a `LinkList`. */
export const LinkListItem = React.forwardRef<HTMLLIElement, LinkListItemProps>(
  (
    {
      href,
      heading,
      description,
      badge,
      meta,
      action,
      linkAs: LinkComponent = "a",
      className = "",
      ...props
    },
    ref,
  ) => (
    <li ref={ref} className={[rowClasses, className].join(" ")} {...props}>
      <div className="col-start-1 row-start-1 flex min-w-0 flex-wrap items-center [gap:var(--vde-space-2xs)_var(--vde-space-sm)]">
        <LinkComponent
          href={href}
          className={`${stretchedLinkClasses} min-w-0 font-semibold break-words after:[outline-offset:-4px] [font-size:var(--vde-font-size-lead)] [line-height:var(--vde-line-height-normal)]`}
        >
          {heading}
        </LinkComponent>
        {badge}
      </div>
      {description ? (
        <p className="col-start-1 row-start-2 m-0 text-pretty [@container_(min-width:48rem)]:col-start-2 [@container_(min-width:48rem)]:row-start-1 [max-width:var(--vde-measure)] [font-size:var(--vde-font-size-body)] [line-height:var(--vde-line-height-normal)] [color:var(--vde-color-muted-foreground)]">
          {description}
        </p>
      ) : null}
      {meta ? (
        <p
          className={`m-0 hidden [@container_(min-width:48rem)]:col-start-3 [@container_(min-width:48rem)]:row-start-1 [@container_(min-width:48rem)]:block ${metaClasses}`}
        >
          {meta}
        </p>
      ) : null}
      {action ? (
        <div
          className={`col-start-2 row-span-2 row-start-1 grid [@container_(min-width:48rem)]:col-start-4 [@container_(min-width:48rem)]:row-span-1 ${aboveStretchedLinkClasses}`}
        >
          {action}
        </div>
      ) : null}
    </li>
  ),
);

LinkListItem.displayName = "LinkListItem";
