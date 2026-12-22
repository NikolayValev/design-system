import React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";

/**
 * Toast — a brief message about something that just happened ("List
 * deleted", "Couldn't save"). Behavior comes from Radix Primitives: toasts
 * are announced to screen readers through a live region, pause while
 * hovered or focused, can be swiped away, and F8 moves focus to them.
 *
 * Most apps need only `Toaster` and `useToast`:
 *
 * @example
 * ```tsx
 * <Toaster>
 *   <App />
 * </Toaster>
 *
 * function DeleteButton() {
 *   const { toast } = useToast();
 *   return (
 *     <Button onClick={() => toast({ title: "List deleted", description: "14 books moved to your library." })}>
 *       Delete
 *     </Button>
 *   );
 * }
 * ```
 *
 * The parts (`ToastProvider`, `ToastViewport`, `Toast`, `ToastTitle`,
 * `ToastDescription`, `ToastAction`, `ToastClose`) are exported for custom
 * layouts.
 */
export const ToastProvider = ToastPrimitive.Provider;
export type ToastProviderProps = ToastPrimitive.ToastProviderProps;

const viewportClasses = [
  "fixed",
  "bottom-0",
  "right-0",
  "z-[100]",
  "m-0",
  "flex",
  "w-full",
  "max-w-[26rem]",
  "list-none",
  "flex-col",
  "gap-2",
  "p-4",
  "outline-none",
].join(" ");

export type ToastViewportProps = ToastPrimitive.ToastViewportProps;

/** The corner where toasts stack: bottom right, newest last. */
export const ToastViewport = React.forwardRef<
  HTMLOListElement,
  ToastViewportProps
>(({ className = "", ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    className={[viewportClasses, className].join(" ")}
    {...props}
  />
));
ToastViewport.displayName = "ToastViewport";

const toastClasses = [
  "relative",
  "grid",
  "grid-cols-[1fr_auto]",
  "items-start",
  "gap-x-4",
  "gap-y-1",
  "p-4",
  "pr-10",
  "border",
  "[border-width:var(--vde-border-width)]",
  "[border-radius:var(--vde-radius-surface)]",
  "[background:var(--vde-color-surface)]",
  "text-[var(--vde-color-surface-foreground)]",
  "[box-shadow:var(--vde-shadow-ambient)]",
  "[font-family:var(--vde-font-body)]",
  "data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)]",
  "data-[swipe=cancel]:translate-x-0",
  "data-[swipe=cancel]:transition-transform",
  "motion-reduce:data-[swipe=cancel]:transition-none",
  "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
  "focus-visible:[outline-offset:2px]",
].join(" ");

const variantClasses = {
  default: "[border-color:var(--vde-color-border)]",
  danger: "[border-color:var(--vde-color-danger)] [border-left-width:4px]",
} as const;

export interface ToastProps extends ToastPrimitive.ToastProps {
  /** `danger` marks a failure with the danger color. Defaults to `default`. */
  variant?: keyof typeof variantClasses;
}

/**
 * One toast. Use `type="foreground"` (the default) for messages that follow
 * the user's own action, and `type="background"` for ones that don't, so
 * screen readers announce them less urgently.
 */
export const Toast = React.forwardRef<HTMLLIElement, ToastProps>(
  ({ className = "", variant = "default", ...props }, ref) => (
    <ToastPrimitive.Root
      ref={ref}
      className={[toastClasses, variantClasses[variant], className].join(" ")}
      {...props}
    />
  ),
);
Toast.displayName = "Toast";

export type ToastTitleProps = ToastPrimitive.ToastTitleProps;

export const ToastTitle = React.forwardRef<HTMLDivElement, ToastTitleProps>(
  ({ className = "", ...props }, ref) => (
    <ToastPrimitive.Title
      ref={ref}
      className={[
        "col-start-1",
        "font-semibold",
        "[font-size:var(--vde-font-size-ui)]",
        "[line-height:var(--vde-line-height-ui)]",
        className,
      ].join(" ")}
      {...props}
    />
  ),
);
ToastTitle.displayName = "ToastTitle";

export type ToastDescriptionProps = ToastPrimitive.ToastDescriptionProps;

export const ToastDescription = React.forwardRef<
  HTMLDivElement,
  ToastDescriptionProps
>(({ className = "", ...props }, ref) => (
  <ToastPrimitive.Description
    ref={ref}
    className={[
      "col-start-1",
      "[font-size:var(--vde-font-size-ui)]",
      "[line-height:var(--vde-line-height-normal)]",
      "text-[var(--vde-color-muted-foreground)]",
      className,
    ].join(" ")}
    {...props}
  />
));
ToastDescription.displayName = "ToastDescription";

export type ToastActionProps = ToastPrimitive.ToastActionProps;

/**
 * One action, such as Undo. `altText` is required: it tells screen reader
 * users how to do the same thing another way, since the toast may be gone
 * before they reach it.
 */
export const ToastAction = React.forwardRef<
  HTMLButtonElement,
  ToastActionProps
>(({ className = "", ...props }, ref) => (
  <ToastPrimitive.Action
    ref={ref}
    className={[
      "col-start-2",
      "row-span-2",
      "row-start-1",
      "self-center",
      "inline-flex",
      "h-9",
      "items-center",
      "px-3",
      "cursor-pointer",
      "font-medium",
      "bg-transparent",
      "border",
      "[border-width:var(--vde-border-width)]",
      "[border-color:var(--vde-color-border)]",
      "[border-radius:var(--vde-radius-control)]",
      "[font-size:var(--vde-font-size-ui)]",
      "text-[var(--vde-color-foreground)]",
      "hover:[background:var(--vde-color-muted)]",
      "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
      "focus-visible:[outline-offset:2px]",
      className,
    ].join(" ")}
    {...props}
  />
));
ToastAction.displayName = "ToastAction";

export interface ToastCloseProps extends ToastPrimitive.ToastCloseProps {
  /** The button's accessible name. Defaults to "Dismiss". */
  label?: string;
}

/** The dismiss button in the toast's corner. */
export const ToastClose = React.forwardRef<HTMLButtonElement, ToastCloseProps>(
  ({ className = "", label = "Dismiss", ...props }, ref) => (
    <ToastPrimitive.Close
      ref={ref}
      aria-label={label}
      className={[
        "absolute",
        "right-2",
        "top-2",
        "inline-flex",
        "h-8",
        "w-8",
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
        className,
      ].join(" ")}
      {...props}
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
    </ToastPrimitive.Close>
  ),
);
ToastClose.displayName = "ToastClose";

// ---------------------------------------------------------------------------
// Toaster and useToast: a queue of toasts behind one hook.
// ---------------------------------------------------------------------------

export interface ToastOptions {
  title: React.ReactNode;
  description?: React.ReactNode;
  variant?: ToastProps["variant"];
  /** An action button, such as Undo. `altText` says how else to do it. */
  action?: { label: string; altText: string; onClick: () => void };
  /** How long it stays, in milliseconds. Defaults to the provider's 5000. */
  duration?: number;
  type?: ToastProps["type"];
}

interface QueuedToast extends ToastOptions {
  id: number;
  open: boolean;
}

interface ToastContextValue {
  /** Shows a toast and returns a function that dismisses it. */
  toast: (options: ToastOptions) => () => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

/** Shows toasts from anywhere inside a `Toaster`. */
export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside a Toaster");
  return context;
}

export interface ToasterProps extends Omit<ToastProviderProps, "children"> {
  children?: React.ReactNode;
  /** Most toasts shown at once; older ones are dropped. Defaults to 3. */
  limit?: number;
}

/**
 * Wraps the app once: provides `useToast` and renders the viewport.
 * `label` names the toast region for screen readers, with the F8 hint
 * added by Radix. Defaults to "Notifications".
 */
export function Toaster({
  children,
  limit = 3,
  label = "Notifications",
  duration = 5000,
  ...props
}: ToasterProps): JSX.Element {
  const [toasts, setToasts] = React.useState<QueuedToast[]>([]);
  const nextId = React.useRef(0);

  const dismiss = React.useCallback((id: number) => {
    setToasts((current) =>
      current.map((t) => (t.id === id ? { ...t, open: false } : t)),
    );
  }, []);

  const toast = React.useCallback(
    (options: ToastOptions) => {
      const id = nextId.current++;
      setToasts((current) =>
        [...current, { ...options, id, open: true }].slice(-limit),
      );
      return () => dismiss(id);
    },
    [dismiss, limit],
  );

  const context = React.useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={context}>
      <ToastProvider label={label} duration={duration} {...props}>
        {children}
        {toasts.map(
          ({
            id,
            open,
            title,
            description,
            variant,
            action,
            duration: d,
            type,
          }) => (
            <Toast
              key={id}
              open={open}
              variant={variant}
              duration={d}
              type={type}
              onOpenChange={(next) => {
                if (!next) {
                  dismiss(id);
                  // Drop it once Radix has finished closing it.
                  setTimeout(
                    () =>
                      setToasts((current) =>
                        current.filter((t) => t.id !== id),
                      ),
                    300,
                  );
                }
              }}
            >
              <ToastTitle>{title}</ToastTitle>
              {description ? (
                <ToastDescription>{description}</ToastDescription>
              ) : null}
              {action ? (
                <ToastAction altText={action.altText} onClick={action.onClick}>
                  {action.label}
                </ToastAction>
              ) : null}
              <ToastClose />
            </Toast>
          ),
        )}
        <ToastViewport />
      </ToastProvider>
    </ToastContext.Provider>
  );
}
