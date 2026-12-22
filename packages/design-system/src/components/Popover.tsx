import React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

/**
 * Popover — a small panel anchored to a trigger, for content that does not
 * need to block the page: a filter, a short form, details on a chip.
 * Behavior comes from Radix Primitives: it positions itself against the
 * trigger and flips to stay on screen, Escape and a click outside close it,
 * and focus moves into it on open and back to the trigger on close. Unlike
 * Dialog, the page behind stays usable.
 *
 * @example
 * ```tsx
 * <Popover>
 *   <PopoverTrigger asChild><Button variant="outline">Filter</Button></PopoverTrigger>
 *   <PopoverContent aria-label="Filter books">…</PopoverContent>
 * </Popover>
 * ```
 */
export const Popover = PopoverPrimitive.Root;
export type PopoverProps = PopoverPrimitive.PopoverProps;

/** The control that opens the popover. Use `asChild` to make your own Button the trigger. */
export const PopoverTrigger = PopoverPrimitive.Trigger;
export type PopoverTriggerProps = PopoverPrimitive.PopoverTriggerProps;

/** Positions the popover against something other than its trigger. */
export const PopoverAnchor = PopoverPrimitive.Anchor;
export type PopoverAnchorProps = PopoverPrimitive.PopoverAnchorProps;

/** Closes the popover. Use `asChild` to make your own Button do it. */
export const PopoverClose = PopoverPrimitive.Close;
export type PopoverCloseProps = PopoverPrimitive.PopoverCloseProps;

const contentClasses = [
  "z-50",
  "w-72",
  "max-w-[calc(100vw-1rem)]",
  "p-4",
  "border",
  "[border-width:var(--vde-border-width)]",
  "[border-color:var(--vde-color-border)]",
  "[border-radius:var(--vde-radius-surface)]",
  "[background:var(--vde-color-surface)]",
  "text-[var(--vde-color-surface-foreground)]",
  "[box-shadow:var(--vde-shadow-ambient)]",
  "[font-family:var(--vde-font-body)]",
  "[font-size:var(--vde-font-size-body)]",
  "[line-height:var(--vde-line-height-normal)]",
  "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
  "focus-visible:[outline-offset:2px]",
].join(" ");

export interface PopoverContentProps
  extends PopoverPrimitive.PopoverContentProps {
  /**
   * Where the popover is rendered. Defaults to `document.body`. Pass the
   * element you gave `VisionProvider` as `targetElement` when a vision is
   * scoped to part of the page, so the popover picks up its tokens.
   */
  container?: HTMLElement | null;
}

/**
 * The popover panel, rendered in a portal. Name it with `aria-label`, or
 * with `aria-labelledby` pointing at a heading inside it, so screen readers
 * announce what opened.
 */
export const PopoverContent = React.forwardRef<
  HTMLDivElement,
  PopoverContentProps
>(
  (
    { container, className = "", align = "center", sideOffset = 8, ...props },
    ref,
  ) => (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={[contentClasses, className].join(" ")}
        {...props}
      />
    </PopoverPrimitive.Portal>
  ),
);
PopoverContent.displayName = "PopoverContent";
