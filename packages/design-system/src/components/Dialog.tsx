import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";

/**
 * Dialog — a modal window over the page. Behavior comes from Radix
 * Primitives: focus moves into the dialog and stays there, Escape and a
 * click outside close it, the page behind is hidden from screen readers
 * and stops scrolling, and focus goes back to the trigger on close.
 * Styling reads only `--vde-*` tokens.
 *
 * Every dialog needs a `DialogTitle`. Add a `DialogDescription` when there
 * is a sentence that explains it; it becomes the dialog's description.
 *
 * @example
 * ```tsx
 * <Dialog>
 *   <DialogTrigger asChild><Button>Delete list</Button></DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Delete "Summer reading"?</DialogTitle>
 *       <DialogDescription>The 14 books stay in your library.</DialogDescription>
 *     </DialogHeader>
 *     <DialogFooter>
 *       <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
 *       <Button variant="destructive" onClick={remove}>Delete</Button>
 *     </DialogFooter>
 *   </DialogContent>
 * </Dialog>
 * ```
 */
export const Dialog = DialogPrimitive.Root;
export type DialogProps = DialogPrimitive.DialogProps;

/** The control that opens the dialog. Use `asChild` to make your own Button the trigger. */
export const DialogTrigger = DialogPrimitive.Trigger;
export type DialogTriggerProps = DialogPrimitive.DialogTriggerProps;

/** Closes the dialog. Use `asChild` to make your own Button do it. */
export const DialogClose = DialogPrimitive.Close;
export type DialogCloseProps = DialogPrimitive.DialogCloseProps;

const overlayClasses = [
  "fixed",
  "inset-0",
  "z-50",
  "[background:color-mix(in_oklab,var(--vde-color-foreground)_45%,transparent)]",
  "[backdrop-filter:blur(2px)]",
].join(" ");

const contentClasses = [
  "fixed",
  "left-1/2",
  "top-1/2",
  "z-50",
  "grid",
  "w-[calc(100vw-2rem)]",
  "max-w-lg",
  "max-h-[calc(100dvh-2rem)]",
  "-translate-x-1/2",
  "-translate-y-1/2",
  "gap-4",
  "overflow-y-auto",
  "p-6",
  "border",
  "[border-width:var(--vde-border-width)]",
  "[border-color:var(--vde-color-border)]",
  "[border-radius:var(--vde-radius-surface)]",
  "[background:var(--vde-color-surface)]",
  "text-[var(--vde-color-surface-foreground)]",
  "[box-shadow:var(--vde-shadow-ambient)]",
  "[font-family:var(--vde-font-body)]",
  "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
  "focus-visible:[outline-offset:2px]",
].join(" ");

const closeButtonClasses = [
  "absolute",
  "right-3",
  "top-3",
  "inline-flex",
  "h-9",
  "w-9",
  "items-center",
  "justify-center",
  "cursor-pointer",
  "bg-transparent",
  "[border-radius:var(--vde-radius-control)]",
  "text-[var(--vde-color-muted-foreground)]",
  "hover:text-[var(--vde-color-foreground)]",
  "hover:[background:var(--vde-color-muted)]",
  "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
  "focus-visible:[outline-offset:2px]",
].join(" ");

export interface DialogContentProps extends DialogPrimitive.DialogContentProps {
  /**
   * Where the dialog is rendered. Defaults to `document.body`. Pass the
   * element you gave `VisionProvider` as `targetElement` when a vision is
   * scoped to part of the page, so the dialog picks up its tokens.
   */
  container?: HTMLElement | null;
  /** Hide the close button in the corner. Escape and a `DialogClose` still close it. */
  hideCloseButton?: boolean;
  /** The close button's accessible name. Defaults to "Close". */
  closeLabel?: string;
}

/** The dialog window, with its overlay, rendered in a portal. */
export const DialogContent = React.forwardRef<
  HTMLDivElement,
  DialogContentProps
>(
  (
    {
      container,
      hideCloseButton = false,
      closeLabel = "Close",
      className = "",
      children,
      ...props
    },
    ref,
  ) => (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className={overlayClasses} />
      <DialogPrimitive.Content
        ref={ref}
        className={[contentClasses, className].join(" ")}
        {...props}
      >
        {children}
        {hideCloseButton ? null : (
          <DialogPrimitive.Close
            className={closeButtonClasses}
            aria-label={closeLabel}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-4 w-4"
            >
              <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
            </svg>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  ),
);
DialogContent.displayName = "DialogContent";

export type DialogHeaderProps = React.HTMLAttributes<HTMLDivElement>;

/** Holds the title and description, with room for the close button. */
export function DialogHeader({
  className = "",
  ...props
}: DialogHeaderProps): JSX.Element {
  return (
    <div className={["grid gap-1.5 pr-10", className].join(" ")} {...props} />
  );
}

export type DialogFooterProps = React.HTMLAttributes<HTMLDivElement>;

/** Holds the actions: stacked on narrow screens, in a row on the right otherwise. */
export function DialogFooter({
  className = "",
  ...props
}: DialogFooterProps): JSX.Element {
  return (
    <div
      className={[
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      ].join(" ")}
      {...props}
    />
  );
}

export type DialogTitleProps = DialogPrimitive.DialogTitleProps;

/** The dialog's name. Required: screen readers announce it when the dialog opens. */
export const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  DialogTitleProps
>(({ className = "", ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={[
      "m-0",
      "font-semibold",
      "[font-family:var(--vde-font-display)]",
      "[font-synthesis-weight:var(--vde-heading-synthesis)]",
      "[font-size:var(--vde-font-size-title)]",
      "[line-height:var(--vde-line-height-tight)]",
      "[letter-spacing:var(--vde-letter-spacing-tight)]",
      className,
    ].join(" ")}
    {...props}
  />
));
DialogTitle.displayName = "DialogTitle";

export type DialogDescriptionProps = DialogPrimitive.DialogDescriptionProps;

/** One or two sentences that explain the dialog. */
export const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  DialogDescriptionProps
>(({ className = "", ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={[
      "m-0",
      "[font-size:var(--vde-font-size-body)]",
      "[line-height:var(--vde-line-height-normal)]",
      "text-[var(--vde-color-muted-foreground)]",
      className,
    ].join(" ")}
    {...props}
  />
));
DialogDescription.displayName = "DialogDescription";
