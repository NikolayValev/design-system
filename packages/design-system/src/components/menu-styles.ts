/**
 * Shared classes for the floating lists in DropdownMenu and Select, so the
 * two read as one family. Items are highlighted through Radix's
 * `data-highlighted` attribute, which follows both the pointer and the
 * arrow keys.
 */
export const floatingPanelClasses = [
  "z-50",
  "min-w-[10rem]",
  "overflow-hidden",
  "p-1",
  "border",
  "[border-width:var(--vde-border-width)]",
  "[border-color:var(--vde-color-border)]",
  "[border-radius:var(--vde-radius-surface)]",
  "[background:var(--vde-color-surface)]",
  "text-[var(--vde-color-surface-foreground)]",
  "[box-shadow:var(--vde-shadow-ambient)]",
  "[font-family:var(--vde-font-body)]",
].join(" ");

export const listItemClasses = [
  "relative",
  "flex",
  "w-full",
  "cursor-pointer",
  "select-none",
  "items-center",
  "gap-2",
  "py-2",
  "pl-8",
  "pr-3",
  "outline-none",
  "[font-size:var(--vde-font-size-ui)]",
  "[line-height:var(--vde-line-height-ui)]",
  "[border-radius:var(--vde-radius-control)]",
  "data-[highlighted]:[background:var(--vde-color-muted)]",
  "data-[disabled]:pointer-events-none",
  "data-[disabled]:opacity-50",
].join(" ");

export const listLabelClasses = [
  "px-3",
  "pb-1",
  "pt-2",
  "pl-8",
  "font-medium",
  "[font-size:var(--vde-font-size-ui)]",
  "[line-height:var(--vde-line-height-ui)]",
  "text-[var(--vde-color-muted-foreground)]",
].join(" ");

export const listSeparatorClasses = [
  "-mx-1",
  "my-1",
  "h-px",
  "[background:var(--vde-color-border)]",
].join(" ");

/** Where the check or dot of a selected item sits, left of its text. */
export const indicatorSlotClasses = [
  "absolute",
  "left-2",
  "inline-flex",
  "h-4",
  "w-4",
  "items-center",
  "justify-center",
  "[color:var(--vde-control-marker)]",
].join(" ");
