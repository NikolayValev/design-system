import React from "react";

export interface SwitchProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onChange" | "value" | "type" | "role"
  > {
  /** Whether the switch is on, for a controlled switch. */
  checked?: boolean;
  /** Whether the switch starts on, for an uncontrolled switch. */
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

const trackClasses = [
  "relative",
  "inline-flex",
  "h-6",
  "w-11",
  "shrink-0",
  "cursor-pointer",
  "items-center",
  "border-2",
  "[border-color:var(--vde-control-edge)]",
  "[border-radius:var(--vde-radius-pill)]",
  "transition-[background-color]",
  "[transition-duration:var(--vde-motion-duration-fast)]",
  "[transition-timing-function:var(--vde-motion-easing-standard)]",
  "motion-reduce:transition-none",
  "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
  "focus-visible:[outline-offset:2px]",
  "disabled:cursor-not-allowed",
  "disabled:opacity-50",
  "aria-checked:[background:var(--vde-color-accent)]",
  "aria-[checked=false]:[background:var(--vde-switch-track)]",
].join(" ");

const thumbClasses = [
  "pointer-events-none",
  "block",
  "h-5",
  "w-5",
  "[border-radius:var(--vde-radius-pill)]",
  "[box-shadow:var(--vde-switch-thumb-shadow)]",
  "transition-transform",
  "[transition-duration:var(--vde-motion-duration-fast)]",
  "[transition-timing-function:var(--vde-motion-easing-standard)]",
  "motion-reduce:transition-none",
].join(" ");

/**
 * Switch — an on/off control for a setting that applies at once, built as a
 * `button` with `role="switch"` and `aria-checked`. Space and Enter toggle it,
 * as for any button. Name it with a `Label` pointing at its `id`, or with
 * `aria-label`. Use a Checkbox instead when the choice is only saved with a form.
 *
 * @example
 * ```tsx
 * <Label htmlFor="digest">Weekly digest</Label>
 * <Switch id="digest" defaultChecked onCheckedChange={save} />
 * ```
 */
export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    { checked, defaultChecked = false, onCheckedChange, onClick, className = "", ...props },
    ref,
  ) => {
    const [internal, setInternal] = React.useState(defaultChecked);
    const on = checked ?? internal;

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={on}
        className={[trackClasses, className].join(" ")}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (checked === undefined) setInternal(!on);
          onCheckedChange?.(!on);
        }}
        {...props}
      >
        <span
          aria-hidden="true"
          className={[
            thumbClasses,
            on
              ? "translate-x-5 [background:var(--vde-switch-thumb-checked)]"
              : "translate-x-0 [background:var(--vde-switch-thumb)]",
          ].join(" ")}
        />
      </button>
    );
  },
);

Switch.displayName = "Switch";
