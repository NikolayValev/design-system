import React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import {
  floatingPanelClasses,
  indicatorSlotClasses,
  listItemClasses,
  listLabelClasses,
  listSeparatorClasses,
} from "./menu-styles";

/**
 * Select — pick one value from a list, styled to match the vision. Behavior
 * comes from Radix Primitives, following the WAI-ARIA select-only combobox
 * pattern: the trigger is a combobox, Space, Enter and the arrow keys open
 * the list, typing jumps to a matching option, and Escape closes it. Give it
 * a `name` and it submits with its form through a hidden native select.
 *
 * Name it with a `Label` pointing at the trigger's `id`, or wrap it in a
 * `Field`. For a short list that should all stay visible, RadioGroup is
 * often the better choice.
 *
 * @example
 * ```tsx
 * <Label htmlFor="sort">Sort by</Label>
 * <Select defaultValue="recent" name="sort">
 *   <SelectTrigger id="sort"><SelectValue /></SelectTrigger>
 *   <SelectContent>
 *     <SelectItem value="recent">Recently added</SelectItem>
 *     <SelectItem value="title">Title</SelectItem>
 *   </SelectContent>
 * </Select>
 * ```
 */
export const Select = SelectPrimitive.Root;
export type SelectProps = SelectPrimitive.SelectProps;

/** Shows the chosen option's text inside the trigger, or `placeholder` when none is chosen. */
export const SelectValue = SelectPrimitive.Value;
export type SelectValueProps = SelectPrimitive.SelectValueProps;

/** Groups related options. Pair it with a `SelectLabel` to name the group. */
export const SelectGroup = SelectPrimitive.Group;
export type SelectGroupProps = SelectPrimitive.SelectGroupProps;

const triggerClasses = [
  "flex",
  "h-10",
  "w-full",
  "items-center",
  "justify-between",
  "gap-2",
  "px-3",
  "py-2",
  "cursor-pointer",
  "text-left",
  "border",
  "[border-width:var(--vde-border-width)]",
  "[border-color:var(--vde-color-input)]",
  "[border-radius:var(--vde-radius-control)]",
  "[background:var(--vde-color-background)]",
  "text-[var(--vde-color-foreground)]",
  "[font-family:var(--vde-font-body)]",
  "[font-size:var(--vde-font-size-ui)]",
  "[line-height:var(--vde-line-height-ui)]",
  "transition-[border-color,box-shadow]",
  "[transition-duration:var(--vde-motion-duration-fast)]",
  "[transition-timing-function:var(--vde-motion-easing-standard)]",
  "motion-reduce:transition-none",
  "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
  "focus-visible:[outline-offset:2px]",
  "data-[placeholder]:text-[var(--vde-color-muted-foreground)]",
  "aria-[invalid=true]:[border-color:var(--vde-color-danger)]",
  "disabled:cursor-not-allowed",
  "disabled:opacity-50",
].join(" ");

const chevron = (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    className="h-4 w-4 shrink-0 text-[var(--vde-color-muted-foreground)]"
  >
    <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export type SelectTriggerProps = SelectPrimitive.SelectTriggerProps;

/** The field-like button that shows the value and opens the list. */
export const SelectTrigger = React.forwardRef<
  HTMLButtonElement,
  SelectTriggerProps
>(({ className = "", children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={[triggerClasses, className].join(" ")}
    {...props}
  >
    <span className="min-w-0 truncate">{children}</span>
    <SelectPrimitive.Icon asChild>{chevron}</SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = "SelectTrigger";

export interface SelectContentProps extends SelectPrimitive.SelectContentProps {
  /**
   * Where the list is rendered. Defaults to `document.body`. Pass the
   * element you gave `VisionProvider` as `targetElement` when a vision is
   * scoped to part of the page.
   */
  container?: HTMLElement | null;
}

/**
 * The list of options, rendered in a portal. It opens below the trigger
 * and as wide as it (`position="popper"`); pass `position="item-aligned"`
 * for the native-style list that opens over the trigger.
 */
export const SelectContent = React.forwardRef<
  HTMLDivElement,
  SelectContentProps
>(
  (
    {
      container,
      className = "",
      position = "popper",
      sideOffset = 6,
      children,
      ...props
    },
    ref,
  ) => (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Content
        ref={ref}
        position={position}
        sideOffset={position === "popper" ? sideOffset : undefined}
        collisionPadding={8}
        className={[
          floatingPanelClasses,
          position === "popper"
            ? "w-[var(--radix-select-trigger-width)] max-h-[min(20rem,var(--radix-select-content-available-height))]"
            : "",
          className,
        ].join(" ")}
        {...props}
      >
        <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  ),
);
SelectContent.displayName = "SelectContent";

export type SelectItemProps = SelectPrimitive.SelectItemProps;

/** One option. Its children are the text shown in the list and in the trigger. */
export const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(
  ({ className = "", children, ...props }, ref) => (
    <SelectPrimitive.Item
      ref={ref}
      className={[listItemClasses, className].join(" ")}
      {...props}
    >
      <span className={indicatorSlotClasses}>
        <SelectPrimitive.ItemIndicator>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4"
          >
            <path
              d="M3.5 8.5l3 3 6-7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  ),
);
SelectItem.displayName = "SelectItem";

export type SelectLabelProps = SelectPrimitive.SelectLabelProps;

/** A heading for a group of options. It can't be chosen. */
export const SelectLabel = React.forwardRef<HTMLDivElement, SelectLabelProps>(
  ({ className = "", ...props }, ref) => (
    <SelectPrimitive.Label
      ref={ref}
      className={[listLabelClasses, className].join(" ")}
      {...props}
    />
  ),
);
SelectLabel.displayName = "SelectLabel";

export type SelectSeparatorProps = SelectPrimitive.SelectSeparatorProps;

/** A line between groups of options. */
export const SelectSeparator = React.forwardRef<
  HTMLDivElement,
  SelectSeparatorProps
>(({ className = "", ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={[listSeparatorClasses, className].join(" ")}
    {...props}
  />
));
SelectSeparator.displayName = "SelectSeparator";
