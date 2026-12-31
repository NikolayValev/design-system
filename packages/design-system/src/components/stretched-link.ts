/*
 * A link whose click area is the whole card or row it sits in. The nearest
 * `relative` ancestor is the area. The text stays the link's accessible name,
 * and the focus ring is drawn around the area rather than around the words,
 * because the area is what will be opened.
 */
export const stretchedLinkClasses = [
  "[color:inherit]",
  "no-underline",
  "after:absolute",
  "after:inset-0",
  "after:content-['']",
  "after:[border-radius:inherit]",
  "focus-visible:[outline-color:transparent]",
  "focus-visible:after:[outline:2px_solid_var(--vde-color-ring)]",
].join(" ");

/** Lifts a second link or button above the stretched one, so it still works. */
export const aboveStretchedLinkClasses = "relative z-10";

/** Small mono text under or beside a heading: a type, a year, a stack. */
export const metaClasses = [
  "[font-family:var(--vde-font-mono)]",
  "[font-size:var(--vde-font-size-caption)]",
  "[line-height:var(--vde-line-height-normal)]",
  "[letter-spacing:var(--vde-letter-spacing-wide)]",
  "[text-transform:var(--vde-label-transform)]",
  "[color:var(--vde-color-muted-foreground)]",
].join(" ");
