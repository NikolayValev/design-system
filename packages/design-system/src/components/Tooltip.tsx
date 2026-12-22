import React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

/**
 * Tooltip — a short label that appears when a control is hovered or
 * focused. Behavior comes from Radix Primitives: it opens on keyboard focus
 * as well as hover, closes on Escape, and its text becomes the trigger's
 * accessible description.
 *
 * Use it to name an icon-only button or add a short hint. Never put the
 * only copy of important information in a tooltip, and nothing interactive
 * inside one: touch users can't hover, and the tooltip can't take focus.
 * For anything longer or interactive, use Popover.
 *
 * Wrap the app (or the part with tooltips) in one `TooltipProvider`, so
 * moving between tooltips skips the delay.
 *
 * @example
 * ```tsx
 * <TooltipProvider>
 *   <Tooltip>
 *     <TooltipTrigger asChild>
 *       <Button variant="ghost" aria-label="Share list"><ShareIcon /></Button>
 *     </TooltipTrigger>
 *     <TooltipContent>Share with your book club</TooltipContent>
 *   </Tooltip>
 * </TooltipProvider>
 * ```
 */
export const Tooltip = TooltipPrimitive.Root;
export type TooltipProps = TooltipPrimitive.TooltipProps;

/** Shares the open delay across tooltips. Defaults to a 300 ms delay. */
export function TooltipProvider({
  delayDuration = 300,
  ...props
}: TooltipPrimitive.TooltipProviderProps): JSX.Element {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />;
}
export type TooltipProviderProps = TooltipPrimitive.TooltipProviderProps;

/** The control the tooltip describes. Use `asChild` to make your own element the trigger. */
export const TooltipTrigger = TooltipPrimitive.Trigger;
export type TooltipTriggerProps = TooltipPrimitive.TooltipTriggerProps;

const contentClasses = [
  "z-50",
  "max-w-[18rem]",
  "px-3",
  "py-1.5",
  "[border-radius:var(--vde-radius-control)]",
  "[background:var(--vde-color-foreground)]",
  "text-[var(--vde-color-background)]",
  "[box-shadow:var(--vde-shadow-ambient)]",
  "[font-family:var(--vde-font-body)]",
  "[font-size:var(--vde-font-size-ui)]",
  "[line-height:var(--vde-line-height-ui)]",
].join(" ");

export interface TooltipContentProps
  extends TooltipPrimitive.TooltipContentProps {
  /**
   * Where the tooltip is rendered. Defaults to `document.body`. Pass the
   * element you gave `VisionProvider` as `targetElement` when a vision is
   * scoped to part of the page.
   */
  container?: HTMLElement | null;
}

/** The tooltip itself: plain text, a sentence at most. */
export const TooltipContent = React.forwardRef<
  HTMLDivElement,
  TooltipContentProps
>(({ container, className = "", sideOffset = 6, ...props }, ref) => (
  <TooltipPrimitive.Portal container={container}>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      collisionPadding={8}
      className={[contentClasses, className].join(" ")}
      {...props}
    />
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = "TooltipContent";
