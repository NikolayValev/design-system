import React from "react";
import * as MenuPrimitive from "@radix-ui/react-dropdown-menu";
import {
  floatingPanelClasses,
  indicatorSlotClasses,
  listItemClasses,
  listLabelClasses,
  listSeparatorClasses,
} from "./menu-styles";

/**
 * DropdownMenu — a list of actions or options that opens from a button.
 * Behavior comes from Radix Primitives, following the WAI-ARIA menu button
 * pattern: Enter, Space or Down open it on the first item, Up opens it on
 * the last, the arrow keys move with wrapping, typing a letter jumps to the
 * matching item, Escape closes it and returns focus to the button.
 *
 * Use it for commands ("Rename", "Delete") and view settings. For picking a
 * value that a form submits, use Select.
 *
 * @example
 * ```tsx
 * <DropdownMenu>
 *   <DropdownMenuTrigger asChild><Button variant="outline">Actions</Button></DropdownMenuTrigger>
 *   <DropdownMenuContent>
 *     <DropdownMenuItem onSelect={rename}>Rename</DropdownMenuItem>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem onSelect={remove}>Delete</DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 * ```
 */
export const DropdownMenu = MenuPrimitive.Root;
export type DropdownMenuProps = MenuPrimitive.DropdownMenuProps;

/** The button that opens the menu. Use `asChild` to make your own Button the trigger. */
export const DropdownMenuTrigger = MenuPrimitive.Trigger;
export type DropdownMenuTriggerProps = MenuPrimitive.DropdownMenuTriggerProps;

/** Groups related items. Pair it with a `DropdownMenuLabel` to name the group. */
export const DropdownMenuGroup = MenuPrimitive.Group;
export type DropdownMenuGroupProps = MenuPrimitive.DropdownMenuGroupProps;

/** A set of `DropdownMenuRadioItem`s where one is chosen. */
export const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup;
export type DropdownMenuRadioGroupProps =
  MenuPrimitive.DropdownMenuRadioGroupProps;

export interface DropdownMenuContentProps
  extends MenuPrimitive.DropdownMenuContentProps {
  /**
   * Where the menu is rendered. Defaults to `document.body`. Pass the
   * element you gave `VisionProvider` as `targetElement` when a vision is
   * scoped to part of the page.
   */
  container?: HTMLElement | null;
}

/** The menu panel, rendered in a portal and placed against its trigger. */
export const DropdownMenuContent = React.forwardRef<
  HTMLDivElement,
  DropdownMenuContentProps
>(
  (
    { container, className = "", sideOffset = 6, align = "start", ...props },
    ref,
  ) => (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        align={align}
        collisionPadding={8}
        className={[floatingPanelClasses, className].join(" ")}
        {...props}
      />
    </MenuPrimitive.Portal>
  ),
);
DropdownMenuContent.displayName = "DropdownMenuContent";

export interface DropdownMenuItemProps
  extends MenuPrimitive.DropdownMenuItemProps {
  /** Paint the item in the danger color, for actions such as Delete. */
  destructive?: boolean;
}

/** One action. Runs `onSelect` on click, Enter or Space, then closes the menu. */
export const DropdownMenuItem = React.forwardRef<
  HTMLDivElement,
  DropdownMenuItemProps
>(({ className = "", destructive = false, ...props }, ref) => (
  <MenuPrimitive.Item
    ref={ref}
    className={[
      listItemClasses,
      destructive ? "text-[var(--vde-color-danger)]" : "",
      className,
    ].join(" ")}
    {...props}
  />
));
DropdownMenuItem.displayName = "DropdownMenuItem";

const checkIcon = (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className="h-4 w-4"
  >
    <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const dotIcon = (
  <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4">
    <circle cx="8" cy="8" r="3" fill="currentColor" />
  </svg>
);

export type DropdownMenuCheckboxItemProps =
  MenuPrimitive.DropdownMenuCheckboxItemProps;

/** An item that turns a setting on or off, shown with a check when on. */
export const DropdownMenuCheckboxItem = React.forwardRef<
  HTMLDivElement,
  DropdownMenuCheckboxItemProps
>(({ className = "", children, ...props }, ref) => (
  <MenuPrimitive.CheckboxItem
    ref={ref}
    className={[listItemClasses, className].join(" ")}
    {...props}
  >
    <span className={indicatorSlotClasses}>
      <MenuPrimitive.ItemIndicator>{checkIcon}</MenuPrimitive.ItemIndicator>
    </span>
    {children}
  </MenuPrimitive.CheckboxItem>
));
DropdownMenuCheckboxItem.displayName = "DropdownMenuCheckboxItem";

export type DropdownMenuRadioItemProps =
  MenuPrimitive.DropdownMenuRadioItemProps;

/** One choice in a `DropdownMenuRadioGroup`, shown with a dot when chosen. */
export const DropdownMenuRadioItem = React.forwardRef<
  HTMLDivElement,
  DropdownMenuRadioItemProps
>(({ className = "", children, ...props }, ref) => (
  <MenuPrimitive.RadioItem
    ref={ref}
    className={[listItemClasses, className].join(" ")}
    {...props}
  >
    <span className={indicatorSlotClasses}>
      <MenuPrimitive.ItemIndicator>{dotIcon}</MenuPrimitive.ItemIndicator>
    </span>
    {children}
  </MenuPrimitive.RadioItem>
));
DropdownMenuRadioItem.displayName = "DropdownMenuRadioItem";

export type DropdownMenuLabelProps = MenuPrimitive.DropdownMenuLabelProps;

/** A heading for a group of items. It can't be focused or chosen. */
export const DropdownMenuLabel = React.forwardRef<
  HTMLDivElement,
  DropdownMenuLabelProps
>(({ className = "", ...props }, ref) => (
  <MenuPrimitive.Label
    ref={ref}
    className={[listLabelClasses, className].join(" ")}
    {...props}
  />
));
DropdownMenuLabel.displayName = "DropdownMenuLabel";

export type DropdownMenuSeparatorProps =
  MenuPrimitive.DropdownMenuSeparatorProps;

/** A line between groups of items. */
export const DropdownMenuSeparator = React.forwardRef<
  HTMLDivElement,
  DropdownMenuSeparatorProps
>(({ className = "", ...props }, ref) => (
  <MenuPrimitive.Separator
    ref={ref}
    className={[listSeparatorClasses, className].join(" ")}
    {...props}
  />
));
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

export type DropdownMenuShortcutProps = React.HTMLAttributes<HTMLSpanElement>;

/**
 * The keyboard shortcut shown at the end of an item. It is only a hint:
 * wire the shortcut itself in your app.
 */
export function DropdownMenuShortcut({
  className = "",
  ...props
}: DropdownMenuShortcutProps): JSX.Element {
  return (
    <span
      className={[
        "ml-auto",
        "pl-4",
        "[font-family:var(--vde-font-mono)]",
        "[font-size:var(--vde-font-size-ui)]",
        "[letter-spacing:var(--vde-letter-spacing-wide)]",
        "text-[var(--vde-color-muted-foreground)]",
        className,
      ].join(" ")}
      {...props}
    />
  );
}
